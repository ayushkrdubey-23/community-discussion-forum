import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Forum API', () => {
  let app: INestApplication;
  let accessToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Register and login to get token
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'Forum User', email: 'forum@example.com', password: 'Password123', confirmPassword: 'Password123' });

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'forum@example.com', password: 'Password123' });
    accessToken = loginRes.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /posts - should list posts', async () => {
    const res = await request(app.getHttpServer()).get('/posts');
    expect(res.status).toBe(200);
    expect(res.body.items).toBeDefined();
  });

  it('POST /posts - should create a post (auth required)', async () => {
    // First create a category
    const catRes = await request(app.getHttpServer())
      .post('/categories')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ name: 'Test Category', slug: 'test-category', desc: 'A test category' });
    
    const categoryId = catRes.body.id;

    const res = await request(app.getHttpServer())
      .post('/posts')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ title: 'Test Post', contentMd: 'Hello world', categoryId });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Test Post');
  });

  it('POST /posts/:id/vote - should vote on a post', async () => {
    // Create a post first
    const catRes = await request(app.getHttpServer())
      .post('/categories')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ name: 'Vote Category', slug: 'vote-category' });
    
    const postRes = await request(app.getHttpServer())
      .post('/posts')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ title: 'Vote Post', contentMd: 'Vote me', categoryId: catRes.body.id });

    const voteRes = await request(app.getHttpServer())
      .post(`/posts/${postRes.body.id}/vote`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ type: 'UP' });
    expect(voteRes.status).toBe(200);
    expect(voteRes.body.score).toBe(1);
  });

  it('POST /comments - should create a comment', async () => {
    const catRes = await request(app.getHttpServer())
      .post('/categories')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ name: 'Comment Category', slug: 'comment-category' });
    
    const postRes = await request(app.getHttpServer())
      .post('/posts')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ title: 'Comment Post', contentMd: 'Comment on me', categoryId: catRes.body.id });

    const res = await request(app.getHttpServer())
      .post('/comments')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ postId: postRes.body.id, contentMd: 'Great post!' });
    expect(res.status).toBe(201);
    expect(res.body.contentMd).toBe('Great post!');
  });

  it('GET /categories - should list categories', async () => {
    const res = await request(app.getHttpServer()).get('/categories');
    expect(res.status).toBe(200);
  });

  it('GET /tags - should list tags', async () => {
    const res = await request(app.getHttpServer()).get('/tags');
    expect(res.status).toBe(200);
  });

  it('GET /search/posts?q= - should search posts', async () => {
    const res = await request(app.getHttpServer())
      .get('/search/posts?q=test')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
  });
});
