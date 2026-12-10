const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * Formats a number to INR currency representation using WinAnsi-safe ASCII prefix for Helvetica PDF fonts
 * @param {number} value
 * @returns {string}
 */
function formatINR(value) {
  const num = Math.round(Number(value) || 0);
  return `Rs. ${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(num)}`;
}

/**
 * Formats compact INR values for PDF chart axis labels
 * @param {number} value
 * @returns {string}
 */
function formatCompactINR(value) {
  const num = Number(value) || 0;
  if (num >= 10000000) {
    return `Rs. ${(num / 10000000).toFixed(1).replace(/\.0$/, '')}Cr`;
  }
  if (num >= 100000) {
    return `Rs. ${(num / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  }
  if (num >= 1000) {
    return `Rs. ${Math.round(num / 1000)}K`;
  }
  return `Rs. ${Math.round(num)}`;
}

/**
 * Generates a branded professional solar calculator estimate PDF report
 * @param {object} data - Estimated solar calculator metrics
 * @param {object} stream - Target writable stream (response or file)
 */
function generateSolarReportPdf(data, stream) {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  doc.pipe(stream);

  // Constants for styling
  const PRIMARY_COLOR = '#005058';
  const SECONDARY_COLOR = '#0f6a73';
  const ACCENT_COLOR = '#fdbc13';
  const TEXT_COLOR = '#142126';
  const MUTED_COLOR = '#4a5b61';
  const BORDER_COLOR = '#cfd8dc';
  const BG_LIGHT = '#f4fafd';

  // Draw Page border/accent header band
  doc.rect(0, 0, 595, 15).fill(PRIMARY_COLOR);

  // Logo insertion (with text fallback)
  const logoPath = path.join(__dirname, '..', '..', '..', 'frontend', 'public', 'logo.png');
  let headerX = 50;

  if (fs.existsSync(logoPath)) {
    try {
      doc.image(logoPath, 50, 35, { width: 55 });
      headerX = 120;
    } catch (e) {
      // Fallback if image parsing fails
    }
  }

  // Branded Header Title
  doc.fillColor(PRIMARY_COLOR);
  doc.font('Helvetica-Bold').fontSize(20);
  doc.text('ATISH RENEWABLES', headerX, 35);
  doc.font('Helvetica-Bold').fontSize(8).fillColor(ACCENT_COLOR).text('transparent delivery • engineering • performance'.toUpperCase(), headerX, 56);
  
  doc.fillColor(MUTED_COLOR).font('Helvetica').fontSize(8.5);
  doc.text('Atish Renewables, SF-14, Laxmipura, Gotri, Vadodara, Gujarat 390020', headerX, 70);
  doc.text('Phone: +91 63592 60330  |  Email: atishrenewables@gmail.com', headerX, 82);

  // Draw line separator
  doc.moveTo(50, 105).lineTo(545, 105).strokeColor(BORDER_COLOR).lineWidth(1.5).stroke();

  // Document Title
  doc.fillColor(TEXT_COLOR).font('Helvetica-Bold').fontSize(14).text('SOLAR SYSTEM ESTIMATION REPORT', 50, 125, { align: 'center' });

  // Customer Information Box
  doc.rect(50, 155, 495, 75).fill(BG_LIGHT);
  doc.rect(50, 155, 495, 75).strokeColor(BORDER_COLOR).lineWidth(1).stroke();

  doc.fillColor(PRIMARY_COLOR).font('Helvetica-Bold').fontSize(9.5).text('CUSTOMER & PROJECT OVERVIEW', 65, 167);
  
  doc.fillColor(TEXT_COLOR).font('Helvetica').fontSize(9);
  doc.text(`Customer Name: ${data.name || 'Valued Customer'}`, 65, 187);
  doc.text(`Contact Phone: ${data.phone || 'N/A'}`, 65, 203);
  
  doc.text(`Installation Location: ${data.location !== 'default' ? `${data.location}, ` : ''}${data.state || 'N/A'} (Pincode: ${data.pincode || 'N/A'})`, 280, 187);
  doc.text(`Customer Type: ${data.customerType === 'commercial' ? 'Commercial / Industrial' : 'Residential'}`, 280, 203);

  // Section: Technical Recommendation
  doc.fillColor(PRIMARY_COLOR).font('Helvetica-Bold').fontSize(11).text('1. TECHNICAL SYSTEM DESIGN', 50, 250);
  
  // Design Parameters Table
  const tableTop = 270;
  doc.rect(50, tableTop, 495, 20).fill(PRIMARY_COLOR);
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(8.5);
  doc.text('PARAMETER', 60, tableTop + 6);
  doc.text('RECOMMENDED SPECIFICATION', 320, tableTop + 6);

  const row1Y = tableTop + 20;
  doc.rect(50, row1Y, 495, 20).fill('#ffffff');
  doc.fillColor(TEXT_COLOR).font('Helvetica').fontSize(8.5);
  doc.text('Recommended Solar Plant Size (kW)', 60, row1Y + 6);
  doc.font('Helvetica-Bold').text(`${data.plantSizeKw} kW`, 320, row1Y + 6);

  const row2Y = tableTop + 40;
  doc.rect(50, row2Y, 495, 20).fill(BG_LIGHT);
  doc.fillColor(TEXT_COLOR).font('Helvetica').fontSize(8.5);
  doc.text('Estimated Required Rooftop Area', 60, row2Y + 6);
  doc.font('Helvetica-Bold').text(`${data.plantSizeKw * 100} Sq. Ft. (Shade-Free)`, 320, row2Y + 6);

  const row3Y = tableTop + 60;
  doc.rect(50, row3Y, 495, 20).fill('#ffffff');
  doc.fillColor(TEXT_COLOR).font('Helvetica').fontSize(8.5);
  doc.text('Estimated Annual Energy Generation', 60, row3Y + 6);
  doc.font('Helvetica-Bold').text(`${new Intl.NumberFormat('en-IN').format(Math.round(data.yearlyGenerationKw))} kWh (Units) / Year`, 320, row3Y + 6);

  const row4Y = tableTop + 80;
  doc.rect(50, row4Y, 495, 20).fill(BG_LIGHT);
  doc.fillColor(TEXT_COLOR).font('Helvetica').fontSize(8.5);
  doc.text('Estimated 30-Year Cumulative Generation', 60, row4Y + 6);
  doc.font('Helvetica-Bold').text(`${new Intl.NumberFormat('en-IN').format(Math.round(data.lifetimeGenerationKw))} kWh (Units)`, 320, row4Y + 6);

  doc.rect(50, tableTop, 495, 100).strokeColor(BORDER_COLOR).lineWidth(1).stroke();

  // Section: Financial Savings & Investment Breakdown
  doc.fillColor(PRIMARY_COLOR).font('Helvetica-Bold').fontSize(11).text('2. FINANCIAL ANALYSIS & ROI', 50, 390);

  const finTableTop = 410;
  doc.rect(50, finTableTop, 495, 20).fill(SECONDARY_COLOR);
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(8.5);
  doc.text('FINANCIAL METRIC', 60, finTableTop + 6);
  doc.text('VALUATION (INR / SCORES)', 320, finTableTop + 6);

  const fRow1Y = finTableTop + 20;
  doc.rect(50, fRow1Y, 495, 20).fill('#ffffff');
  doc.fillColor(TEXT_COLOR).font('Helvetica-Bold').fontSize(8.5);
  doc.text('Total Project Cost', 60, fRow1Y + 6);
  doc.font('Helvetica-Bold').fillColor(PRIMARY_COLOR).text(formatINR(data.netCost), 320, fRow1Y + 6);

  const fRow2Y = finTableTop + 40;
  doc.rect(50, fRow2Y, 495, 20).fill(BG_LIGHT);
  doc.fillColor(TEXT_COLOR).font('Helvetica').fontSize(8.5);
  doc.text('Yearly Electricity Bill Savings', 60, fRow2Y + 6);
  doc.font('Helvetica-Bold').fillColor(TEXT_COLOR).text(formatINR(data.yearlySavings), 320, fRow2Y + 6);

  const fRow3Y = finTableTop + 60;
  doc.rect(50, fRow3Y, 495, 20).fill('#ffffff');
  doc.fillColor(TEXT_COLOR).font('Helvetica').fontSize(8.5);
  doc.text('Estimated Payback Period', 60, fRow3Y + 6);
  doc.font('Helvetica-Bold').text(`${(Number(data.paybackPeriodYears) || 0).toFixed(1)} Years`, 320, fRow3Y + 6);

  const fRow4Y = finTableTop + 80;
  doc.rect(50, fRow4Y, 495, 20).fill(BG_LIGHT);
  doc.fillColor(TEXT_COLOR).font('Helvetica').fontSize(8.5);
  doc.text('System Return on Investment (ROI)', 60, fRow4Y + 6);
  doc.font('Helvetica-Bold').text(`${(Number(data.roi) || 0).toFixed(1)}%`, 320, fRow4Y + 6);

  const fRow5Y = finTableTop + 100;
  doc.rect(50, fRow5Y, 495, 20).fill('#ffffff');
  doc.fillColor(TEXT_COLOR).font('Helvetica-Bold').fontSize(8.5);
  doc.text('30-Year Cumulative Financial Savings', 60, fRow5Y + 6);
  doc.font('Helvetica-Bold').fillColor(PRIMARY_COLOR).text(formatINR(data.lifetimeSavings), 320, fRow5Y + 6);

  doc.rect(50, finTableTop, 495, 120).strokeColor(BORDER_COLOR).lineWidth(1).stroke();

  // Footer on Page 1
  doc.fillColor(MUTED_COLOR).font('Helvetica').fontSize(8);
  doc.text('Atish Renewables  •  Confidential Solar Assessment  •  Page 1 of 2', 50, 755, { align: 'center' });

  // Add Page 2
  doc.addPage();
  doc.rect(0, 0, 595, 15).fill(PRIMARY_COLOR);

  // Page 2 header
  doc.fillColor(PRIMARY_COLOR).font('Helvetica-Bold').fontSize(14).text('SOLAR RETURN & GREEN METRICS', 50, 35);
  doc.moveTo(50, 55).lineTo(545, 55).strokeColor(BORDER_COLOR).lineWidth(1).stroke();

  // Section: Visual savings curve (Vector graph)
  doc.fillColor(PRIMARY_COLOR).font('Helvetica-Bold').fontSize(11).text('3. RETURN ON INVESTMENT PROJECTION (30 YEARS)', 50, 75);

  const chartX = 110;
  const chartY = 102;
  const chartW = 395;
  const chartH = 138;

  // Draw chart box background
  doc.rect(chartX, chartY, chartW, chartH).fill(BG_LIGHT);
  doc.rect(chartX, chartY, chartW, chartH).strokeColor(BORDER_COLOR).lineWidth(1).stroke();

  // Safe numeric values
  const years = 30;
  const yearlySav = Math.max(0, Number(data.yearlySavings) || 0);
  const maxSav = Math.max(0, Number(data.lifetimeSavings) || 0);
  const netCst = Math.max(0, Number(data.netCost) || 0);
  const paybackYrs = Number(data.paybackPeriodYears) || 0;
  const graphMaxVal = Math.max(maxSav, netCst, 1) * 1.15;

  const getPdfX = (yr) => chartX + (yr / years) * chartW;
  const getPdfY = (val) => chartY + chartH - (val / graphMaxVal) * chartH;

  // Y-axis gridlines & labels
  for (let step = 0; step <= 1; step += 0.25) {
    const yGrid = chartY + chartH - chartH * step;
    if (step > 0 && step < 1) {
      doc.moveTo(chartX, yGrid).lineTo(chartX + chartW, yGrid).strokeColor('#e2e8f0').lineWidth(0.5).stroke();
    }
    doc.fillColor(MUTED_COLOR).font('Helvetica').fontSize(7).text(
      formatCompactINR(graphMaxVal * step),
      50,
      yGrid - 3.5,
      { width: chartX - 56, align: 'right' }
    );
  }

  // Shaded area under savings curve
  doc.save();
  doc.fillOpacity(0.12).fillColor(PRIMARY_COLOR);
  doc.moveTo(getPdfX(0), chartY + chartH);
  for (let yr = 0; yr <= years; yr++) {
    doc.lineTo(getPdfX(yr), getPdfY(yearlySav * yr));
  }
  doc.lineTo(getPdfX(years), chartY + chartH).closePath().fill();
  doc.restore();

  // Plot investment cost line (dashed)
  const costY = getPdfY(netCst);
  doc.save();
  doc.moveTo(chartX, costY).lineTo(chartX + chartW, costY).strokeColor('#f59e0b').lineWidth(1.5).dash(4, { space: 3 }).stroke();
  doc.restore();

  // Draw payback year vertical marker & break-even dot if payback is in range
  const hasPayback = paybackYrs > 0 && paybackYrs <= years;
  if (hasPayback) {
    const paybackX = getPdfX(paybackYrs);
    const paybackY = getPdfY(yearlySav * paybackYrs);
    doc.save();
    doc.moveTo(paybackX, paybackY).lineTo(paybackX, chartY + chartH).strokeColor('#12b04a').lineWidth(1.2).dash(3, { space: 2 }).stroke();
    doc.restore();

    doc.circle(paybackX, paybackY, 3.2).fillAndStroke('#12b04a', '#ffffff');

    const labelW = 78;
    const labelX = Math.min(Math.max(paybackX - labelW / 2, chartX + 4), chartX + chartW - labelW - 4);
    const labelY = Math.max(chartY + 4, paybackY - 14);
    doc.fillColor('#12b04a').font('Helvetica-Bold').fontSize(7).text(
      `Payback (${paybackYrs.toFixed(1)} yrs)`,
      labelX,
      labelY,
      { width: labelW, align: 'center' }
    );
  }

  // Plot savings line
  doc.save();
  doc.strokeColor(PRIMARY_COLOR).lineWidth(2).lineCap('round').lineJoin('round');
  for (let yr = 0; yr <= years; yr++) {
    const ptX = getPdfX(yr);
    const ptY = getPdfY(yearlySav * yr);
    if (yr === 0) {
      doc.moveTo(ptX, ptY);
    } else {
      doc.lineTo(ptX, ptY);
    }
  }
  doc.stroke();
  doc.restore();

  // X-axis ticks & centered labels
  for (const yr of [0, 6, 12, 18, 24, 30]) {
    const tickX = getPdfX(yr);
    doc.moveTo(tickX, chartY + chartH).lineTo(tickX, chartY + chartH + 3).strokeColor(BORDER_COLOR).lineWidth(1).stroke();
    doc.fillColor(TEXT_COLOR).font('Helvetica-Bold').fontSize(7).text(
      `Year ${yr}`,
      tickX - 22,
      chartY + chartH + 6,
      { width: 44, align: 'center' }
    );
  }

  // Clean chart legend below X-axis (centered within 50..545 margins, prevents text collisions)
  const legendY = chartY + chartH + 22;
  const legendStartX = 55;

  doc.moveTo(legendStartX, legendY + 4).lineTo(legendStartX + 14, legendY + 4).strokeColor(PRIMARY_COLOR).lineWidth(2).stroke();
  doc.fillColor(PRIMARY_COLOR).font('Helvetica-Bold').fontSize(7.5).text(
    `30-Yr Savings: ${formatINR(maxSav)}`,
    legendStartX + 18,
    legendY,
    { width: 160 }
  );

  const legendCol2X = legendStartX + 182;
  doc.save();
  doc.moveTo(legendCol2X, legendY + 4).lineTo(legendCol2X + 14, legendY + 4).strokeColor('#f59e0b').lineWidth(1.5).dash(3, { space: 2 }).stroke();
  doc.restore();
  doc.fillColor('#b45309').font('Helvetica-Bold').fontSize(7.5).text(
    `Net Cost: ${formatINR(netCst)}`,
    legendCol2X + 18,
    legendY,
    { width: 145 }
  );

  if (hasPayback) {
    const legendCol3X = legendCol2X + 166;
    doc.circle(legendCol3X + 4, legendY + 4, 2.8).fill('#12b04a');
    doc.fillColor('#12b04a').font('Helvetica-Bold').fontSize(7.5).text(
      `Break-even: ${paybackYrs.toFixed(1)} yrs`,
      legendCol3X + 12,
      legendY,
      { width: 130 }
    );
  }

  // Section: Environmental Impact
  doc.fillColor(PRIMARY_COLOR).font('Helvetica-Bold').fontSize(11).text('4. ENVIRONMENTAL BENEFIT SUMMARY', 50, 290);

  doc.rect(50, 310, 495, 95).fill(BG_LIGHT);
  doc.rect(50, 310, 495, 95).strokeColor(BORDER_COLOR).lineWidth(1).stroke();

  doc.fillColor(TEXT_COLOR).font('Helvetica-Bold').fontSize(9);
  doc.text('Annual CO2 Offsets & Metrics', 65, 323);

  doc.font('Helvetica').fontSize(9);
  doc.text(`- Carbon Dioxide Offset:`, 65, 342);
  doc.font('Helvetica-Bold').text(`${Math.round(data.co2ReductionKg).toLocaleString('en-IN')} kg / Year`, 210, 342);
  
  doc.font('Helvetica').text(`- Equivalent Trees Planted:`, 65, 358);
  doc.font('Helvetica-Bold').text(`${Math.round(data.treesPlanted).toLocaleString('en-IN')} Trees / Year`, 210, 358);

  doc.font('Helvetica').text(`- Carbon Offsetting Metric:`, 65, 374);
  doc.font('Helvetica-Bold').text(`${(Number(data.carbonOffsetTonnes) || 0).toFixed(2)} Metric Tonnes / Year`, 210, 374);

  // Environmental Impact Score block
  const clampedScore = Math.min(100, Math.max(0, Number(data.environmentalScore) || 0));
  doc.rect(385, 323, 140, 70).fill(PRIMARY_COLOR);
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(8.5).text('GREEN IMPACT SCORE', 395, 335);
  doc.fontSize(22).text(`${clampedScore}`, 395, 350);
  doc.fontSize(8.5).text('/ 100 points', 442, 362);
  
  // Small progress bar in the score block
  doc.rect(395, 380, 120, 5).fill('#ffffff');
  doc.rect(395, 380, 1.2 * clampedScore, 5).fill(ACCENT_COLOR);

  // Section: Terms & Signature
  doc.fillColor(PRIMARY_COLOR).font('Helvetica-Bold').fontSize(11).text('5. NEXT STEPS & TERMS', 50, 435);

  doc.fillColor(TEXT_COLOR).font('Helvetica').fontSize(8.2).text(
    '1. This estimation report is indicative and based on standardized local daily solar radiation data (4.8 kWh/day per kW plant size).\n' +
    '2. Standard roof layout spacing rules and structural loads were assumed. Variations may apply based on on-site roof condition.\n' +
    '3. To proceed with the engineering review and obtain a custom commercial quotation, please schedule a free physical site survey.',
    50, 455, { lineGap: 3.5 }
  );

  // Signature Block
  const sigY = 575;
  doc.moveTo(50, sigY).lineTo(220, sigY).strokeColor(BORDER_COLOR).stroke();
  doc.moveTo(375, sigY).lineTo(545, sigY).strokeColor(BORDER_COLOR).stroke();

  doc.fillColor(MUTED_COLOR).font('Helvetica').fontSize(8);
  doc.text('Prepared & Approved by', 50, sigY + 6);
  doc.font('Helvetica-Bold').text('Atish Renewables Engineering Team', 50, sigY + 16);

  doc.font('Helvetica').text('Accepted by Customer', 375, sigY + 6);
  doc.font('Helvetica-Bold').text(data.name || 'Valued Client', 375, sigY + 16);

  // Disclaimer Note Box
  doc.rect(50, 640, 495, 75).fill('#fff9e6');
  doc.rect(50, 640, 495, 75).strokeColor('#ffe28c').lineWidth(1).stroke();

  doc.fillColor('#855d00').font('Helvetica-Bold').fontSize(8).text('IMPORTANT NOTICE', 60, 650);
  doc.font('Helvetica').fontSize(7.6).text(
    'Solar panel yield varies depending on shading conditions, module angles, temperature, inverter efficiency, and utility grid stability. Atish Renewables engineers use premium Tier-1 components (high-efficiency modules, smart monitoring) to maximize output. A physical site survey is required to finalize hardware design.',
    60, 663, { width: 475, lineGap: 2.2 }
  );

  // Footer on Page 2
  doc.fillColor(MUTED_COLOR).font('Helvetica').fontSize(8);
  doc.text('Atish Renewables  •  Confidential Solar Assessment  •  Page 2 of 2', 50, 755, { align: 'center' });

  doc.end();
}

module.exports = {
  generateSolarReportPdf,
};
