import { formatDate, formatEuros } from '@teatralia/ui';
import { useEffect, useState, type FormEvent } from 'react';
import { admin } from './api.js';

interface DiscountCode {
  id: string;
  code: string;
  event_id: string | null;
  event_title: string | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  expires_at: string;
  max_uses: number;
  uses_count: number;
}

interface EventOption {
  id: string;
  title: string;
}

function useAdmin<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = async () => {
    try {
      setData(await admin<T>(path));
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  };
  useEffect(() => {
    void reload();
  }, [path]);
  return { data, error, reload };
}

export function Discounts() {
  const { data, error, reload } = useAdmin<DiscountCode[]>('/discount-codes');
  const { data: events, error: eventsError } = useAdmin<EventOption[]>('/events');
  const [code, setCode] = useState('');
  const [eventId, setEventId] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [maxUses, setMaxUses] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [messageIsError, setMessageIsError] = useState(false);

  async function create(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    try {
      const value = Number(discountValue);
      const discount_value = discountType === 'fixed' ? Math.round(value * 100) : value;
      await admin('/discount-codes', {
        method: 'POST',
        body: JSON.stringify({
          code,
          event_id: eventId || null,
          discount_type: discountType,
          discount_value,
          expires_at: new Date(expiresAt).toISOString(),
          max_uses: Number(maxUses),
        }),
      });
      setCode('');
      setDiscountValue('');
      setExpiresAt('');
      setMaxUses('');
      setMessage('Código creado');
      setMessageIsError(false);
      await reload();
    } catch (err) {
      setMessage((err as Error).message);
      setMessageIsError(true);
    }
  }

  return (
    <section className="card">
      <h2>Descuentos</h2>
      {error && <p role="alert">{error}</p>}
      {eventsError && <p role="alert">{eventsError}</p>}
      <table>
        <thead>
          <tr><th>Código</th><th>Evento</th><th>Descuento</th><th>Usos</th><th>Caducidad</th></tr>
        </thead>
        <tbody>
          {data?.map((discount) => (
            <tr key={discount.id}>
              <td>{discount.code}</td>
              <td>{discount.event_title ?? 'Todos los eventos'}</td>
              <td>
                {discount.discount_type === 'percentage'
                  ? `${discount.discount_value} %`
                  : formatEuros(discount.discount_value)}
              </td>
              <td>{discount.uses_count} / {discount.max_uses}</td>
              <td>{formatDate(discount.expires_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Crear código</h3>
      <form onSubmit={create} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'end' }}>
        <label>
          Código{' '}
          <input required maxLength={64} value={code} onChange={(e) => setCode(e.target.value)} />
        </label>
        <label>
          Evento{' '}
          <select value={eventId} onChange={(e) => setEventId(e.target.value)}>
            <option value="">Todos los eventos</option>
            {events?.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}
          </select>
        </label>
        <label>
          Tipo{' '}
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'fixed')}
          >
            <option value="percentage">Porcentaje</option>
            <option value="fixed">Importe fijo</option>
          </select>
        </label>
        <label>
          {discountType === 'percentage' ? 'Porcentaje' : 'Importe en euros'}{' '}
          <input
            required
            type="number"
            min={discountType === 'percentage' ? 1 : 0.01}
            max={discountType === 'percentage' ? 100 : undefined}
            step={discountType === 'percentage' ? 1 : 0.01}
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
          />
        </label>
        <label>
          Caducidad{' '}
          <input
            required
            type="datetime-local"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
          />
        </label>
        <label>
          Máximo de usos{' '}
          <input
            required
            type="number"
            min={1}
            step={1}
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
          />
        </label>
        <button type="submit">Crear descuento</button>
      </form>
      {message && <p role={messageIsError ? 'alert' : 'status'}>{message}</p>}
    </section>
  );
}
