const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { PassThrough } = require('node:stream');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const { calculateSolar: backendCalc } = require('../src/utils/solarCalculator');
const { calculateSolarEstimateData } = require('../src/services/solarService');
const { generateSolarReportPdf } = require('../src/services/pdfService');

describe('Solar Calculations & PDF Generation', () => {
  it('matches frontend and backend solar calculator outputs exactly', async () => {
    const frontendModUrl = pathToFileURL(
      path.resolve(__dirname, '../../frontend/src/utils/solarCalculator.js')
    ).href;
    const { calculateSolar: frontendCalc } = await import(frontendModUrl);

    const cases = [
      { inputMode: 'bill', inputValue: 5000, customerType: 'residential', pincode: '390020' },
      { inputMode: 'units', inputValue: 1200, customerType: 'commercial', pincode: '400001' },
      { inputMode: 'area', inputValue: 1000, customerType: 'residential', pincode: '560001' },
    ];

    for (const c of cases) {
      const fe = frontendCalc(c);
      const be = backendCalc(c);
      assert.deepEqual(fe, be);
    }
  });

  it('produces consistent service wrapper metrics', () => {
    const data = calculateSolarEstimateData({
      inputMode: 'bill',
      inputValue: 5000,
      customerType: 'residential',
      pincode: '390020',
    });
    assert.equal(data.plantSizeKw, 4);
    assert.equal(data.netCost, 200000);
    assert(data.lifetimeSavings > data.netCost);
    assert(data.paybackPeriodYears > 0 && data.paybackPeriodYears < 10);
  });

  it('generates valid WinAnsi-safe PDFs across residential, commercial, and zero edge cases', async () => {
    const cases = [
      calculateSolarEstimateData({ inputMode: 'bill', inputValue: 5000, customerType: 'residential', pincode: '390020' }),
      calculateSolarEstimateData({ inputMode: 'bill', inputValue: 150000, customerType: 'commercial', pincode: '400001' }),
      {
        plantSizeKw: 1,
        yearlyGenerationKw: 0,
        lifetimeGenerationKw: 0,
        netCost: 0,
        yearlySavings: 0,
        lifetimeSavings: 0,
        paybackPeriodYears: 0,
        roi: 0,
        co2ReductionKg: 0,
        treesPlanted: 0,
        carbonOffsetTonnes: 0,
        environmentalScore: 0,
      },
    ];

    for (const sample of cases) {
      const buffer = await new Promise((resolve, reject) => {
        const stream = new PassThrough();
        const chunks = [];
        stream.on('data', (c) => chunks.push(c));
        stream.on('end', () => resolve(Buffer.concat(chunks)));
        stream.on('error', reject);
        generateSolarReportPdf(
          { ...sample, name: 'Test User', phone: '9876543210', state: 'Gujarat', pincode: '390020' },
          stream
        );
      });

      assert(buffer.slice(0, 5).toString('ascii').startsWith('%PDF-'));
      assert.equal(buffer.toString('latin1').includes('\u20b9'), false);
    }
  });
});
