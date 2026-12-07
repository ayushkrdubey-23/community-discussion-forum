# 19. Testing Guide

## Test Types

| Type | Tool | Location |
|------|------|----------|
| Unit | Jest | `apps/api/test/*.test.ts` |
| Integration | Supertest | `apps/api/test/*.test.ts` |
| E2E | Playwright | (to be added) |

## Running Tests

### API Tests
```bash
# Requires PostgreSQL running
npm run test:api
```

### Test Coverage

Authentication tests:
- ✅ Successful registration
- ✅ Duplicate email rejection
- ✅ Successful login
- ✅ Invalid login rejection
- ✅ Access token validation
- ✅ Refresh token rotation
- ✅ Logout

Forum tests:
- ✅ List posts
- ✅ Create post
- ✅ Vote on post
- ✅ Create comment
- ✅ List categories/tags
- ✅ Search posts

## Writing Tests

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Feature', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should work', async () => {
    const res = await request(app.getHttpServer())
      .get('/endpoint')
      .expect(200);
  });
});
```
