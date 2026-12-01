import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from './server';

/** MSW fails an unhandled request with a "fetch failed" whose cause names the "error" strategy. */
const blockedByMsw = { cause: { message: expect.stringContaining('[MSW]') as unknown } };

describe('shared MSW server', () => {
  it('blocks a request that has no handler instead of reaching the network', async () => {
    await expect(fetch('https://unhandled.example.test/ping')).rejects.toMatchObject(blockedByMsw);
  });

  it('answers a request through a handler registered by the test', async () => {
    server.use(http.get('https://api.example.test/ping', () => HttpResponse.json({ ok: true })));

    const response = await fetch('https://api.example.test/ping');

    expect(await response.json()).toEqual({ ok: true });
  });

  it('forgets per-test handlers between tests', async () => {
    await expect(fetch('https://api.example.test/ping')).rejects.toMatchObject(blockedByMsw);
  });
});
