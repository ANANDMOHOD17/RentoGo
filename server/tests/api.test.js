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

  test('Guest GET /api/properties and GET /api/properties/:id must hide restricted details', async () => {
    const listRes = await request(app).get('/api/properties?limit=1');
    assert.strictEqual(listRes.status, 200);
    assert.strictEqual(listRes.body.success, true);
    const listProp = listRes.body.data[0];

    assert.strictEqual(listProp.isRestricted, true);
    assert.ok(listProp.title);
    assert.ok(listProp.rent);
    assert.ok(listProp.city);
    assert.ok(listProp.locality);
    assert.strictEqual(listProp.description, undefined);
    assert.strictEqual(listProp.address, undefined);
    assert.strictEqual(listProp.postalCode, undefined);
    assert.strictEqual(listProp.amenities, undefined);
    assert.strictEqual(listProp.deposit, undefined);
    assert.strictEqual(listProp.availableFrom, undefined);
    assert.strictEqual(listProp.ownerId, undefined);
    assert.strictEqual(listProp.contact, undefined);

    const detailRes = await request(app).get(`/api/properties/${listProp._id}`);
    assert.strictEqual(detailRes.status, 200);
    assert.strictEqual(detailRes.body.success, true);
    const detailProp = detailRes.body.data;

    assert.strictEqual(detailProp.isRestricted, true);
    assert.ok(detailProp.title);
    assert.ok(detailProp.images.length > 0);
    assert.strictEqual(detailProp.description, undefined);
    assert.strictEqual(detailProp.address, undefined);
    assert.strictEqual(detailProp.postalCode, undefined);
    assert.strictEqual(detailProp.amenities, undefined);
    assert.strictEqual(detailProp.deposit, undefined);
    assert.strictEqual(detailProp.availableFrom, undefined);
    assert.strictEqual(detailProp.ownerId, undefined);
    assert.strictEqual(detailProp.contact, undefined);
    assert.strictEqual(detailProp.location, undefined);
  });

  test('Authenticated GET /api/properties/:id must unlock full property details', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'tenant@example.com', password: 'Rentogo@123' });

    assert.strictEqual(loginRes.status, 200);
    const token = loginRes.body.data.token;
    assert.ok(token);

    const listRes = await request(app).get('/api/properties?limit=1');
    const propertyId = listRes.body.data[0]._id;

    const detailRes = await request(app)
      .get(`/api/properties/${propertyId}`)
      .set('Authorization', `Bearer ${token}`);

    assert.strictEqual(detailRes.status, 200);
    assert.strictEqual(detailRes.body.success, true);
    const unlockedProp = detailRes.body.data;

    assert.strictEqual(unlockedProp.isRestricted, false);
    assert.ok(typeof unlockedProp.description === 'string' && unlockedProp.description.length > 0);
    assert.ok(typeof unlockedProp.address === 'string' && unlockedProp.address.length > 0);
    assert.ok(typeof unlockedProp.postalCode === 'string' && unlockedProp.postalCode.length > 0);
    assert.ok(Array.isArray(unlockedProp.amenities));
    assert.ok(unlockedProp.ownerId && unlockedProp.ownerId.name);
    assert.ok(unlockedProp.contact);
    assert.ok(unlockedProp.location);
  });
});
