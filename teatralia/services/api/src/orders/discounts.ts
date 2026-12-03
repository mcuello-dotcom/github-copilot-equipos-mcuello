import type { Db } from '../db.js';
import { HttpError } from '../errors.js';

export type DiscountRule =
  | { type: 'percentage'; value: number }
  | { type: 'fixed'; value: number };

export function calcDiscount(subtotalCents: number, rule: DiscountRule): number {
  if (!Number.isSafeInteger(subtotalCents) || subtotalCents < 0) {
    throw new RangeError('subtotal no válido');
  }
  if (!Number.isSafeInteger(rule.value)) {
    throw new RangeError('regla de descuento no válida');
  }
  if (rule.type === 'percentage') {
    if (rule.value < 1 || rule.value > 100) throw new RangeError('porcentaje no válido');
    return Math.min(subtotalCents, Math.round((subtotalCents * rule.value) / 100));
  }
  if (rule.value < 0) throw new RangeError('importe de descuento no válido');
  return Math.min(subtotalCents, rule.value);
}

export async function validateDiscountCode(
  db: Db,
  tenantId: string,
  eventId: string,
  code: string,
): Promise<{ id: string; rule: DiscountRule }> {
  const normalizedCode = typeof code === 'string' ? code.replace(/\s+/g, '').toUpperCase() : '';
  if (!normalizedCode) throw new HttpError(400, 'código de descuento no válido');

  const result = await db.query<{
    id: string;
    event_id: string | null;
    discount_type: 'percentage' | 'fixed';
    discount_value: number;
    expired: boolean;
    exhausted: boolean;
  }>(
    `SELECT id, event_id, discount_type, discount_value,
            expires_at <= now() AS expired, uses_count >= max_uses AS exhausted
       FROM discount_codes
      WHERE tenant_id = $1 AND code = $2
      FOR UPDATE`,
    [tenantId, normalizedCode],
  );
  const discount = result.rows[0];
  if (!discount) throw new HttpError(400, 'código de descuento no válido');
  if (discount.event_id && discount.event_id !== eventId) {
    throw new HttpError(400, 'el código no es válido para este evento');
  }
  if (discount.expired) throw new HttpError(400, 'el código de descuento ha caducado');
  if (discount.exhausted) throw new HttpError(400, 'el código de descuento ya no tiene usos');

  await db.query('UPDATE discount_codes SET uses_count = uses_count + 1 WHERE id = $1', [discount.id]);
  return {
    id: discount.id,
    rule: {
      type: discount.discount_type,
      value: discount.discount_value,
    },
  };
}
