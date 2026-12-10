import { SELF } from 'cloudflare:test';
import { describe, it, expect } from 'vitest';

describe('TMDB Portal Worker API', () => {
  it('returns health status on root', async () => {
    const response = await SELF.fetch('https://example.com/');
    expect(response.status).toBe(200);
    const body = (await response.json()) as { status: string };
    expect(body.status).toBe('ok');
  });

  it('rejects unauthenticated /api/me requests with 401', async () => {
    const response = await SELF.fetch('https://example.com/api/me');
    expect(response.status).toBe(401);
  });
});
