import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pool, withTransaction } from '../src/db.js';
import { buildServer } from '../src/server.js';
import { resolveAdminTenant } from '../src/tenants/resolve.js';

vi.mock('../src/db.js', () => ({
  pool: { query: vi.fn() },
  withTransaction: vi.fn(),
}));

vi.mock('../src/tenants/resolve.js', () => ({
  resolveAdminTenant: vi.fn(),
}));

const tenant = {
  id: 'TN-FARO',
  slug: 'sala-faro',
  name: 'Sala Faro',
  email_provider: 'smtp',
  email_from: 'entradas@ejemplo.test',
  email_config: {},
};

const ticketId = 'PED-2026-0107-1';
const transactionQuery = vi.fn();
let ticket = { id: ticketId, status: 'valid', event_started: false };
let app: ReturnType<typeof buildServer>;

async function requestHolder(body?: Record<string, string>, authorization = 'Bearer test-token') {
  return await app.inject({
    method: 'PATCH',
    url: `/api/admin/tickets/${ticketId}/holder`,
    headers: { authorization },
    payload: body,
  });
}

describe('cambio de titular de entrada', () => {
  beforeEach(async () => {
    ticket = { id: ticketId, status: 'valid', event_started: false };
    vi.mocked(resolveAdminTenant).mockImplementation(async (req) =>
      req.headers.authorization === 'Bearer test-token' ? tenant : null,
    );
    vi.mocked(withTransaction).mockImplementation(async (callback) => callback({ query: transactionQuery } as never));
    transactionQuery.mockReset();
    transactionQuery.mockImplementation(async (sql: string) => {
      if (sql.includes('FOR UPDATE OF t')) return { rows: [ticket] };
      if (sql.includes('UPDATE tickets')) return { rows: [{ id: ticketId, holder_name: 'Lucía Pérez' }] };
      return { rows: [] };
    });

    app = buildServer();
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
  });

  it('actualiza el nombre recortado y consulta la entrada dentro del tenant', async () => {
    const response = await requestHolder({ holder_name: '  Lucía Pérez  ' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ ticket_id: ticketId, holder_name: 'Lucía Pérez' });
    expect(transactionQuery.mock.calls[0][0]).toContain('JOIN orders o');
    expect(transactionQuery.mock.calls[0][0]).toContain('o.tenant_id = $2');
    expect(transactionQuery.mock.calls[1][1]).toEqual(['Lucía Pérez', ticketId, tenant.id]);
  });

  it.each(['', 'AB', 'A'.repeat(81)])('rechaza un nombre con longitud no válida: %s', async (holder_name) => {
    const response = await requestHolder({ holder_name });

    expect(response.statusCode).toBe(400);
    expect(transactionQuery).not.toHaveBeenCalled();
  });

  it('rechaza una solicitud sin token válido', async () => {
    const response = await requestHolder({ holder_name: 'Lucía Pérez' }, 'Bearer invalid');

    expect(response.statusCode).toBe(401);
    expect(transactionQuery).not.toHaveBeenCalled();
  });

  it('oculta si una entrada pertenece a otro promotor', async () => {
    transactionQuery.mockImplementationOnce(async () => ({ rows: [] }));

    const response = await requestHolder({ holder_name: 'Lucía Pérez' });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({ error: 'entrada no encontrada' });
  });

  it('rechaza entradas cuyo estado no es valid', async () => {
    ticket = { ...ticket, status: 'refunded' };

    const response = await requestHolder({ holder_name: 'Lucía Pérez' });

    expect(response.statusCode).toBe(409);
  });

  it('rechaza entradas cuyo evento ya ha empezado', async () => {
    ticket = { ...ticket, event_started: true };

    const response = await requestHolder({ holder_name: 'Lucía Pérez' });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({ error: 'el evento ya ha empezado' });
  });

  it('incluye holder_name en las entradas del detalle del pedido', async () => {
    vi.mocked(pool.query).mockImplementation(async (sql) => {
      if (sql.includes('FROM orders o JOIN events')) return { rows: [{ id: 'PED-2026-0107' }] } as never;
      if (sql.includes('FROM tickets')) return { rows: [{ id: ticketId, holder_name: 'Lucía Pérez' }] } as never;
      return { rows: [] } as never;
    });

    const response = await app.inject({
      method: 'GET',
      url: '/api/admin/orders/PED-2026-0107',
      headers: { authorization: 'Bearer test-token' },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().tickets).toEqual([{ id: ticketId, holder_name: 'Lucía Pérez' }]);
    expect(vi.mocked(pool.query).mock.calls[1][0]).toContain('holder_name');
  });
});
