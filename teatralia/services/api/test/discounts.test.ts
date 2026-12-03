import { describe, expect, it } from 'vitest';
import { calcDiscount } from '../src/orders/discounts.js';

describe('calcDiscount', () => {
  it('calcula porcentajes y redondea al céntimo', () => {
    expect(calcDiscount(101, { type: 'percentage', value: 50 })).toBe(51);
  });

  it('limita el importe fijo al subtotal', () => {
    expect(calcDiscount(500, { type: 'fixed', value: 800 })).toBe(500);
  });

  it('no produce un descuento negativo para un subtotal cero', () => {
    expect(calcDiscount(0, { type: 'percentage', value: 100 })).toBe(0);
  });
});
