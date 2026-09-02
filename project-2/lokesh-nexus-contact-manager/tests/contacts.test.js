const request = require('supertest');
const app = require('../server/app');

const userA = { name: 'User A', email: 'usera@example.com', password: 'PasswordA1' };
const userB = { name: 'User B', email: 'userb@example.com', password: 'PasswordB1' };

const baseContact = {
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane.doe@example.com',
  phone: '+91-9000000001',
  company: 'Acme Corp',
  category: 'Professional',
};

const registerAndLogin = async (user) => {
  const res = await request(app).post('/api/auth/register').send(user);
  return res.body.data.token;
};

describe('Contacts API', () => {
  let tokenA;
  let tokenB;

  beforeEach(async () => {
    tokenA = await registerAndLogin(userA);
    tokenB = await registerAndLogin(userB);
  });

  describe('POST /api/contacts', () => {
    it('creates a contact for the authenticated user', async () => {
      const res = await request(app)
        .post('/api/contacts')
        .set('Authorization', `Bearer ${tokenA}`)
        .send(baseContact);

      expect(res.statusCode).toBe(201);
      expect(res.body.data.firstName).toBe('Jane');
      expect(res.body.data.userId).toBeDefined();
    });

    it('rejects a contact with no email and no phone', async () => {
      const res = await request(app)
        .post('/api/contacts')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ firstName: 'NoContactInfo' });

      expect(res.statusCode).toBe(422);
    });

    it('prevents duplicate contacts for the same user (409)', async () => {
      await request(app).post('/api/contacts').set('Authorization', `Bearer ${tokenA}`).send(baseContact);
      const res = await request(app)
        .post('/api/contacts')
        .set('Authorization', `Bearer ${tokenA}`)
        .send(baseContact);

      expect(res.statusCode).toBe(409);
      expect(res.body.errorCode).toBe('DUPLICATE_CONTACT');
    });

    it('allows two different users to have contacts with the same email', async () => {
      await request(app).post('/api/contacts').set('Authorization', `Bearer ${tokenA}`).send(baseContact);
      const res = await request(app)
        .post('/api/contacts')
        .set('Authorization', `Bearer ${tokenB}`)
        .send(baseContact);

      expect(res.statusCode).toBe(201);
    });

    it('rejects contact creation without authentication', async () => {
      const res = await request(app).post('/api/contacts').send(baseContact);
      expect(res.statusCode).toBe(401);
    });
  });

  describe('GET /api/contacts', () => {
    beforeEach(async () => {
      for (let i = 0; i < 15; i += 1) {
        await request(app)
          .post('/api/contacts')
          .set('Authorization', `Bearer ${tokenA}`)
          .send({ ...baseContact, firstName: `Contact${i}`, email: `contact${i}@example.com`, phone: `+91-90000000${i < 10 ? '0' + i : i}` });
      }
    });

    it('returns a paginated list with metadata', async () => {
      const res = await request(app)
        .get('/api/contacts?page=1&limit=10')
        .set('Authorization', `Bearer ${tokenA}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.length).toBe(10);
      expect(res.body.pagination).toMatchObject({
        page: 1,
        limit: 10,
        totalItems: 15,
        totalPages: 2,
        hasNextPage: true,
        hasPreviousPage: false,
      });
    });

    it('only returns contacts belonging to the authenticated user', async () => {
      const res = await request(app).get('/api/contacts').set('Authorization', `Bearer ${tokenB}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.length).toBe(0);
    });

    it('supports sorting by firstName ascending', async () => {
      const res = await request(app)
        .get('/api/contacts?sortBy=firstName&order=asc&limit=100')
        .set('Authorization', `Bearer ${tokenA}`);

      const names = res.body.data.map((c) => c.firstName);
      const sorted = [...names].sort();
      expect(names).toEqual(sorted);
    });

    it('rejects an unsafe sortBy field', async () => {
      const res = await request(app)
        .get('/api/contacts?sortBy=password')
        .set('Authorization', `Bearer ${tokenA}`);
      expect(res.statusCode).toBe(422);
    });
  });

  describe('GET /api/contacts/search', () => {
    beforeEach(async () => {
      await request(app).post('/api/contacts').set('Authorization', `Bearer ${tokenA}`).send(baseContact);
    });

    it('finds a contact by partial, case-insensitive name match', async () => {
      const res = await request(app)
        .get('/api/contacts/search?q=jan')
        .set('Authorization', `Bearer ${tokenA}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].firstName).toBe('Jane');
    });

    it('requires a query parameter', async () => {
      const res = await request(app).get('/api/contacts/search').set('Authorization', `Bearer ${tokenA}`);
      expect(res.statusCode).toBe(422);
    });
  });

  describe('PATCH /api/contacts/:id and DELETE /api/contacts/:id', () => {
    let contactId;

    beforeEach(async () => {
      const res = await request(app).post('/api/contacts').set('Authorization', `Bearer ${tokenA}`).send(baseContact);
      contactId = res.body.data._id;
    });

    it('updates a contact', async () => {
      const res = await request(app)
        .patch(`/api/contacts/${contactId}`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ jobTitle: 'Senior Engineer' });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.jobTitle).toBe('Senior Engineer');
    });

    it('prevents another user from updating the contact', async () => {
      const res = await request(app)
        .patch(`/api/contacts/${contactId}`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ jobTitle: 'Hacked' });

      expect(res.statusCode).toBe(404);
    });

    it('toggles favorite status', async () => {
      const res = await request(app)
        .patch(`/api/contacts/${contactId}/favorite`)
        .set('Authorization', `Bearer ${tokenA}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.favorite).toBe(true);
    });

    it('soft-deletes a contact and excludes it from future reads', async () => {
      const deleteRes = await request(app)
        .delete(`/api/contacts/${contactId}`)
        .set('Authorization', `Bearer ${tokenA}`);
      expect(deleteRes.statusCode).toBe(200);

      const getRes = await request(app)
        .get(`/api/contacts/${contactId}`)
        .set('Authorization', `Bearer ${tokenA}`);
      expect(getRes.statusCode).toBe(404);
    });

    it('returns 404 for a non-existent contact', async () => {
      const res = await request(app)
        .get('/api/contacts/64b8f9e2a1c4d5e6f7a8b9c0')
        .set('Authorization', `Bearer ${tokenA}`);
      expect(res.statusCode).toBe(404);
    });
  });
});
