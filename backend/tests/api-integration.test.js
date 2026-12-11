const { after, before, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_automated_suite_32chars';
process.env.ADMIN_USERNAME = 'testadmin';
process.env.ADMIN_PASSWORD_HASH = bcrypt.hashSync('TestPassword#2026', 8);

const app = require('../src/app');

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe('API Security & Integration Tests', () => {
  it('returns health status and services list under /api and /api/v1', async () => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.success, true);
    assert.equal(healthJson.data.status, 'ok');

    const svcRes = await fetch(`${baseUrl}/api/v1/services`);
    assert.equal(svcRes.status, 200);
    const svcJson = await svcRes.json();
    assert.equal(svcJson.data.services.length, 10);
  });

  it('serves resilient default projects and team when DB is disconnected', async () => {
    const projRes = await fetch(`${baseUrl}/api/projects`);
    assert.equal(projRes.status, 200);
    const projJson = await projRes.json();
    assert(projJson.data.projects.length > 0);

    const teamRes = await fetch(`${baseUrl}/api/team`);
    assert.equal(teamRes.status, 200);
    const teamJson = await teamRes.json();
    assert(teamJson.data.teamMembers.length > 0);
  });

  it('enforces auth login, /me check, protected routes, and JWT revocation on logout', async () => {
    const unauthMe = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(unauthMe.status, 401);

    const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'testadmin', password: 'wrong' }),
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'testadmin', password: 'TestPassword#2026' }),
    });
    assert.equal(goodLogin.status, 200);
    const setCookie = goodLogin.headers.get('set-cookie') || '';
    assert(setCookie.includes('atish_admin_token='));
    assert(setCookie.includes('HttpOnly'));

    const { data } = await goodLogin.json();
    assert(data.token);

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${data.token}` },
    });
    assert.equal(meRes.status, 200);

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${data.token}` },
    });
    assert.equal(logoutRes.status, 200);

    const afterLogoutMe = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${data.token}` },
    });
    assert.equal(afterLogoutMe.status, 401);
  });

  it('calculates solar estimate, streams PDF download, and handles email report stream cleanly', async () => {
    const calcRes = await fetch(`${baseUrl}/api/solar/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        phone: '+91 9876543210',
        pincode: '390020',
        inputMode: 'bill',
        inputValue: 5000,
        customerType: 'residential',
      }),
    });
    assert.equal(calcRes.status, 200);
    const calcJson = await calcRes.json();
    assert.equal(calcJson.data.estimate.plantSizeKw, 4);

    const pdfRes = await fetch(
      `${baseUrl}/api/solar/download-pdf?inputMode=bill&inputValue=5000&customerType=residential&pincode=390020`
    );
    assert.equal(pdfRes.status, 200);
    assert.equal(pdfRes.headers.get('content-type'), 'application/pdf');

    const badEmailRes = await fetch(`${baseUrl}/api/solar/email-report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inputMode: 'bill', inputValue: 5000, email: 'invalid' }),
    });
    assert.equal(badEmailRes.status, 400);

    const goodEmailRes = await fetch(`${baseUrl}/api/solar/email-report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        pincode: '390020',
        inputMode: 'bill',
        inputValue: 5000,
        customerType: 'residential',
        email: 'user@example.com',
      }),
    });
    assert.equal(goodEmailRes.status, 200);
  });

  it('rejects disallowed CORS origins with 403 and SVG uploads with 400', async () => {
    const corsRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://evil-attacker.vercel.app' },
    });
    assert.equal(corsRes.status, 403);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'testadmin', password: 'TestPassword#2026' }),
    });
    const { data } = await loginRes.json();

    const form = new FormData();
    form.append('image', new Blob(['<svg><script>alert(1)</script></svg>'], { type: 'image/svg+xml' }), 'evil.svg');
    const uploadRes = await fetch(`${baseUrl}/api/upload-image`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${data.token}` },
      body: form,
    });
    assert.equal(uploadRes.status, 400);
  });

  it('protects bulk delete-all and seed-defaults routes with admin auth', async () => {
    const delLeads = await fetch(`${baseUrl}/api/leads`, { method: 'DELETE' });
    assert.equal(delLeads.status, 401);

    const delProjects = await fetch(`${baseUrl}/api/projects`, { method: 'DELETE' });
    assert.equal(delProjects.status, 401);

    const delTeam = await fetch(`${baseUrl}/api/team`, { method: 'DELETE' });
    assert.equal(delTeam.status, 401);

    const seedDefaults = await fetch(`${baseUrl}/api/projects/seed-defaults`, { method: 'POST' });
    assert.equal(seedDefaults.status, 401);
  });
});
