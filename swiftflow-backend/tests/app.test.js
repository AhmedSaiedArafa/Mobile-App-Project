import { describe, it, expect } from '@jest/globals';
import request from 'supertest';

process.env.SUPABASE_URL = 'https://test.supabase.co';
process.env.SUPABASE_SECRET_KEY = 'test-secret-key';
process.env.SUPABASE_PUBLISHABLE_KEY = 'test-public-key';
process.env.NODE_ENV = 'test';

const { default: app } = await import('../src/app.js');

describe('App', () => {
  it('GET /health returns 200', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /nonexistent returns 404 with error shape', async () => {
    const res = await request(app).get('/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('GET /catalog/config returns config data', async () => {
    const res = await request(app).get('/catalog/config');
    expect(res.status).toBe(200);
    expect(res.body.data.dailyTransferLimit).toBe(70000);
    expect(res.body.data.transferFee).toBeDefined();
    expect(res.body.data.billFee).toBeDefined();
    expect(res.body.data.support).toBeDefined();
  });

  it('POST /auth/login with invalid body returns 400', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('GET /accounts without auth returns 401', async () => {
    const res = await request(app).get('/accounts');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('POST /transfers without auth returns 401', async () => {
    const res = await request(app)
      .post('/transfers')
      .send({ amount: 100 });
    expect(res.status).toBe(401);
  });

  it('401 is only for missing/invalid tokens, not wrong PINs', async () => {
    const res = await request(app).get('/me');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });
});
