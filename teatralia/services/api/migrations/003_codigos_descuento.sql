CREATE TABLE discount_codes (
  id              bigserial PRIMARY KEY,
  tenant_id       text NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  event_id        text REFERENCES events(id),
  code            text NOT NULL,
  discount_type   text NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value  integer NOT NULL,
  expires_at      timestamptz NOT NULL,
  max_uses        integer NOT NULL CHECK (max_uses > 0),
  uses_count      integer NOT NULL DEFAULT 0 CHECK (uses_count >= 0),
  created_at      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT discount_codes_value_valid CHECK (
    (discount_type = 'percentage' AND discount_value BETWEEN 1 AND 100)
    OR (discount_type = 'fixed' AND discount_value > 0)
  ),
  CONSTRAINT discount_codes_uses_valid CHECK (uses_count <= max_uses),
  UNIQUE (tenant_id, code)
);

ALTER TABLE orders
  ADD COLUMN discount_code_id bigint REFERENCES discount_codes(id) ON DELETE SET NULL,
  ADD COLUMN discount_cents integer NOT NULL DEFAULT 0 CHECK (discount_cents >= 0);
