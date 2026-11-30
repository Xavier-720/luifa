-- V2: adapta la base al nuevo modelo de la tienda (el mismo que se ve en la web pública).
-- Flyway ejecuta este archivo UNA sola vez, después de V1. No se edita V1: los cambios van acá.

-- ─────────────────────────────────────────────────────────────────────────────
-- 1) PRODUCTOS
--    Se suman los campos de la ficha nueva (código, tipo, prenda, dorsal, versión,
--    precio de lista, últimas unidades, agotado y destacado) y se quitan los del
--    modelo viejo (categoría, marca, emoji, badges, stock y fin de oferta).
-- ─────────────────────────────────────────────────────────────────────────────
ALTER TABLE products ADD COLUMN code          VARCHAR(40);
ALTER TABLE products ADD COLUMN type          VARCHAR(20);
ALTER TABLE products ADD COLUMN shirt         VARCHAR(80)  NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN number_name   VARCHAR(80)  NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN version       VARCHAR(60)  NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN description   VARCHAR(2000) NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN list_price    BIGINT;
ALTER TABLE products ADD COLUMN last_units    JSONB        NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE products ADD COLUMN sold_out      BOOLEAN      NOT NULL DEFAULT FALSE;
ALTER TABLE products ADD COLUMN featured      BOOLEAN      NOT NULL DEFAULT FALSE;

-- Los productos que ya existían reciben un código provisorio y quedan como fútbol.
UPDATE products SET code = 'P' || LPAD(id::text, 4, '0') WHERE code IS NULL;
UPDATE products SET type = 'FUTBOL' WHERE type IS NULL;
UPDATE products SET list_price = original_price
WHERE original_price IS NOT NULL AND original_price > price;

ALTER TABLE products ALTER COLUMN code SET NOT NULL;
ALTER TABLE products ALTER COLUMN type SET NOT NULL;
ALTER TABLE products ADD CONSTRAINT uk_products_code UNIQUE (code);

ALTER TABLE products DROP COLUMN category;
ALTER TABLE products DROP COLUMN brand;
ALTER TABLE products DROP COLUMN original_price;
ALTER TABLE products DROP COLUMN emoji;
ALTER TABLE products DROP COLUMN badges;
ALTER TABLE products DROP COLUMN stock;
ALTER TABLE products DROP COLUMN sale_ends_at;

DROP INDEX IF EXISTS idx_products_category;
CREATE INDEX idx_products_type ON products (type);

-- ─────────────────────────────────────────────────────────────────────────────
-- 2) MYSTERY BOXES
--    Ahora son "packs" ordenables y con una caja destacada. Se quita el emoji
--    (el diseño de la sección se edita desde el contenido del sitio).
-- ─────────────────────────────────────────────────────────────────────────────
ALTER TABLE mystery_boxes ADD COLUMN featured   BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE mystery_boxes ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0;
UPDATE mystery_boxes SET sort_order = id;
ALTER TABLE mystery_boxes DROP COLUMN icon;

-- ─────────────────────────────────────────────────────────────────────────────
-- 3) PEDIDOS
--    Se simplifican a los datos que pide la tienda nueva: nombre, entrega (texto
--    libre), localidad y comentario. El pago se coordina por WhatsApp.
-- ─────────────────────────────────────────────────────────────────────────────
ALTER TABLE orders ADD COLUMN customer_name VARCHAR(100);
ALTER TABLE orders ADD COLUMN delivery      VARCHAR(60);

UPDATE orders
SET customer_name = TRIM(customer_first_name || ' ' || customer_last_name)
WHERE customer_name IS NULL;

UPDATE orders
SET delivery = CASE WHEN delivery_method = 'RETIRO'
                    THEN 'Retiro en Charata'
                    ELSE 'Envío a domicilio' END
WHERE delivery IS NULL;

UPDATE orders SET customer_name = 'Cliente' WHERE customer_name IS NULL OR customer_name = '';
UPDATE orders SET delivery = 'A coordinar' WHERE delivery IS NULL;

ALTER TABLE orders ALTER COLUMN customer_name SET NOT NULL;
ALTER TABLE orders ALTER COLUMN delivery SET NOT NULL;

ALTER TABLE orders DROP COLUMN customer_first_name;
ALTER TABLE orders DROP COLUMN customer_last_name;
ALTER TABLE orders DROP COLUMN customer_phone;
ALTER TABLE orders DROP COLUMN delivery_method;
ALTER TABLE orders DROP COLUMN address;
ALTER TABLE orders DROP COLUMN payment_method;

-- ─────────────────────────────────────────────────────────────────────────────
-- 4) CONTENIDO EDITABLE DE LA TIENDA
--    Un único documento JSON (id = 1) con textos, imágenes y secciones. El
--    frontend trae valores por defecto y los combina con lo que se guarde acá.
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE site_content (
    id         BIGINT      PRIMARY KEY,
    data       JSONB       NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO site_content (id, data) VALUES (1, '{}'::jsonb) ON CONFLICT (id) DO NOTHING;
