import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { getTestApp } from '../setup/test-app.js';
import { authHeader, signUpUser } from '../setup/helpers.js';
import {
  parseApiError,
  parseDocumentListSuccess,
  parseDocumentSuccess,
} from '../setup/api-response.js';

describe('Documents API E2E', () => {
  const app = getTestApp();

  it('runs full document lifecycle with ownership isolation', async () => {
    const userA = await signUpUser(app);
    const userB = await signUpUser(app);

    const createRes = await request(app)
      .post('/api/v1/documents')
      .set(authHeader(userA.accessToken))
      .send({ title: 'My Doc', contentHtml: '<p>Hello</p>' })
      .expect(201);

    const created = parseDocumentSuccess(createRes.body);
    const docId = created.id;
    expect(created.contentHtml).toBe('<p>Hello</p>');

    const listRes = await request(app)
      .get('/api/v1/documents')
      .set(authHeader(userA.accessToken))
      .expect(200);

    const listData = parseDocumentListSuccess(listRes.body);
    expect(listData.items).toHaveLength(1);
    expect(listData.items[0]?.contentHtml).toBeUndefined();

    const getRes = await request(app)
      .get(`/api/v1/documents/${docId}`)
      .set(authHeader(userA.accessToken))
      .expect(200);

    expect(parseDocumentSuccess(getRes.body).contentHtml).toBe('<p>Hello</p>');

    const patchRes = await request(app)
      .patch(`/api/v1/documents/${docId}`)
      .set(authHeader(userA.accessToken))
      .send({ contentHtml: '<p>Updated</p>' })
      .expect(200);

    const patched = parseDocumentSuccess(patchRes.body);
    expect(patched.contentHtml).toBe('<p>Updated</p>');
    expect(patched.contentByteLength).toBeGreaterThan(0);

    await request(app)
      .get(`/api/v1/documents/${docId}`)
      .set(authHeader(userB.accessToken))
      .expect(404);

    await request(app)
      .patch(`/api/v1/documents/${docId}`)
      .set(authHeader(userB.accessToken))
      .send({ title: 'Hacked' })
      .expect(404);

    await request(app)
      .delete(`/api/v1/documents/${docId}`)
      .set(authHeader(userB.accessToken))
      .expect(404);

    await request(app)
      .delete(`/api/v1/documents/${docId}`)
      .set(authHeader(userA.accessToken))
      .expect(204);

    await request(app)
      .get(`/api/v1/documents/${docId}`)
      .set(authHeader(userA.accessToken))
      .expect(404);
  });

  it('returns 401 without auth', async () => {
    await request(app).get('/api/v1/documents').expect(401);
  });

  it('returns 413 for oversize content', async () => {
    const user = await signUpUser(app);
    const huge = 'x'.repeat(2000);
    const res = await request(app)
      .post('/api/v1/documents')
      .set(authHeader(user.accessToken))
      .send({ contentHtml: huge })
      .expect(413);
    expect(parseApiError(res.body).code).toBe('DOCUMENT_TOO_LARGE');
  });

  it('persists inline base64 image under size cap', async () => {
    const user = await signUpUser(app);
    const html =
      '<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==" />';

    const createRes = await request(app)
      .post('/api/v1/documents')
      .set(authHeader(user.accessToken))
      .send({ contentHtml: html })
      .expect(201);

    const docId = parseDocumentSuccess(createRes.body).id;

    const getRes = await request(app)
      .get(`/api/v1/documents/${docId}`)
      .set(authHeader(user.accessToken))
      .expect(200);

    expect(parseDocumentSuccess(getRes.body).contentHtml).toContain('data:image/png;base64,');
  });
});
