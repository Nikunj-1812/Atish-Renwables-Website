const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const {
  escapeHtml,
  sanitizeCsvCell,
  isSafeHttpUrl,
  isSafeImageReference,
  detectImageMimeFromMagicBytes,
} = require('../src/utils/sanitize');
const {
  validateContactPayload,
  validateProjectPayload,
  validateTeamPayload,
  validateSolarPayload,
} = require('../src/utils/requestValidators');
const { buildVCard } = require('../src/services/vcardService');

describe('Sanitization & Upload Security', () => {
  it('escapes HTML special characters against email XSS', () => {
    assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  });

  it('neutralizes CSV formula injection prefixes', () => {
    assert.equal(sanitizeCsvCell('=1+1'), '"\'=1+1"');
    assert.equal(sanitizeCsvCell('+SUM(A1)'), '"\'+SUM(A1)"');
    assert.equal(sanitizeCsvCell('-cmd'), '"\'-cmd"');
    assert.equal(sanitizeCsvCell('@macro'), '"\'@macro"');
    assert.equal(sanitizeCsvCell('Normal "Text"'), '"Normal ""Text"""');
  });

  it('allows only http/https URLs and safe upload paths', () => {
    assert.equal(isSafeHttpUrl('https://atishrenewables.com/card'), true);
    assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
    assert.equal(isSafeHttpUrl('data:text/html,<svg onload=alert(1)>'), false);
    assert.equal(isSafeImageReference('/uploads/123.png'), true);
    assert.equal(isSafeImageReference('/uploads/../secret.txt'), false);
  });

  it('verifies image magic bytes and rejects SVG/script payloads', () => {
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const jpgHeader = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const svgPayload = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    assert.equal(detectImageMimeFromMagicBytes(pngHeader), 'image/png');
    assert.equal(detectImageMimeFromMagicBytes(jpgHeader), 'image/jpeg');
    assert.equal(detectImageMimeFromMagicBytes(svgPayload), null);
  });

  it('strips CR/LF header injection in vCard output', () => {
    const result = buildVCard({
      name: 'Arjun\r\nEMAIL:evil@attacker.com',
      phone: '+91 63592 60330',
      email: 'arjun@atishrenewables.com',
      company: 'Atish Renewables',
    });
    assert.equal(result.vcard.includes('\r\nEMAIL:evil@attacker.com'), false);
  });
});

describe('Request Validators', () => {
  it('validates contact form payloads strictly', () => {
    const bad = validateContactPayload({
      name: '',
      phone: 'abc',
      email: 'not-an-email',
      city: '',
      requirement: 'invalid',
    });
    assert.deepEqual(bad, ['name', 'phone', 'email', 'city', 'requirement']);

    const good = validateContactPayload({
      name: 'Nikunj Patel',
      phone: '+91 98765 43210',
      email: 'nikunj@example.com',
      city: 'Vadodara',
      requirement: 'residential',
      monthlyBill: 5000,
    });
    assert.deepEqual(good, []);
  });

  it('supports full POST and partial PATCH project validation', () => {
    const createErrors = validateProjectPayload({ projectName: 'Test' }, { requireImageUrl: true, partial: false });
    assert(createErrors.includes('imageUrl'));
    assert(createErrors.includes('systemSizeKw'));

    const patchErrors = validateProjectPayload({ projectName: 'Updated Name' }, { requireImageUrl: false, partial: true });
    assert.deepEqual(patchErrors, []);
  });

  it('rejects unsafe virtualCardLink protocols in team payloads', () => {
    const errs = validateTeamPayload(
      {
        name: 'Member',
        role: 'Engineer',
        imageUrl: 'https://cdn.example.com/a.jpg',
        virtualCardLink: 'javascript:alert(1)',
      },
      { requireImageUrl: true }
    );
    assert(errs.includes('virtualCardLink'));
  });

  it('validates solar email when provided', () => {
    const errs = validateSolarPayload({ pincode: '390020', inputValue: 5000, email: 'bad-email' });
    assert(errs.includes('email'));
  });
});
