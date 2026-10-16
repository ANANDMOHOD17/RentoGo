import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { seedDatabase } from '../src/utils/seedData.js';

describe('Rentogo Backend API Test Suite', () => {
  before(async () => {
    await connectDB();
    await seedDatabase();
  });

  after(async () => {
    await disconnectDB();
  });

  test('GET /api/health should return healthy system status', async () => {
    const res = await request(app).get('/api/health');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'healthy');
    assert.ok(res.body.database);
  });

  test('GET /api/properties should return approved properties with pagination', async () => {
    const res = await request(app).get('/api/properties?limit=5');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length > 0);
    assert.ok(res.body.meta.total > 0);
    // Ensure all returned properties are approved
    for (const prop of res.body.data) {
      assert.strictEqual(prop.status, 'approved');
    }
  });

  test('GET /api/properties?city=Nagpur should return only Nagpur properties', async () => {
    const res = await request(app).get('/api/properties?city=Nagpur');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    for (const prop of res.body.data) {
      assert.strictEqual(prop.city.toLowerCase(), 'nagpur');
    }
  });

  test('GET /api/properties with minRent and maxRent filter', async () => {
    const res = await request(app).get('/api/properties?minRent=20000&maxRent=50000');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    for (const prop of res.body.data) {
      assert.ok(prop.rent >= 20000 && prop.rent <= 50000);
    }
  });

  test('GET /api/properties with geographic bbox filter', async () => {
    // Nagpur area approx bounds: west 78.9, south 21.0, east 79.3, north 21.3
    const res = await request(app).get('/api/properties?bbox=78.9,21.0,79.3,21.3');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.length > 0);
    for (const prop of res.body.data) {
      assert.strictEqual(prop.city.toLowerCase(), 'nagpur');
    }
  });

  test('POST /api/auth/login with valid admin credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@rentogo.in', password: 'Admin@Rentogo2026' });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.user.role, 'admin');
    assert.ok(res.body.data.token);
  });

  test('POST /api/auth/login with invalid password returns 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@rentogo.in', password: 'WrongPassword' });

    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.body.success, false);
    assert.strictEqual(res.body.error.code, 'INVALID_CREDENTIALS');
  });

  test('GET /api/geocode?q=Dharampeth should return geocoded coordinates', async () => {
    const res = await request(app).get('/api/geocode?q=Dharampeth');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length > 0);
    assert.ok(typeof res.body.data[0].lat === 'number');
    assert.ok(typeof res.body.data[0].lng === 'number');
  });

  test('POST /api/inquiries should validate and store inquiry', async () => {
    // Get a property ID first
    const propRes = await request(app).get('/api/properties?limit=1');
    const propertyId = propRes.body.data[0]._id;

    const res = await request(app)
      .post('/api/inquiries')
      .send({
        propertyId,
        name: 'Suresh Patil',
        email: 'suresh@example.com',
        phone: '+91 9988776655',
        message: 'Hello, I would like to schedule a visit this weekend.',
        type: 'visit',
        preferredVisitDate: '2026-10-25'
      });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.inquiryId);
  });
});
