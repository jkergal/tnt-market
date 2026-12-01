import { setupServer } from 'msw/node';

/** Shared MSW server: no default handlers, so any HTTP call a test did not declare fails. */
export const server = setupServer();
