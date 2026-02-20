-- Esquema completo para facturas y tickets (Argentina).
-- Ejecutar en el SQL Editor de Supabase.
-- Si la tabla ya existe con menos columnas, usa los ALTER TABLE del segundo bloque.

-- ========== Crear tabla desde cero (todos los campos) ==========
CREATE TABLE IF NOT EXISTS public.auditoria_facturas (
    id BIGSERIAL PRIMARY KEY,
    comercio TEXT NOT NULL,
    fecha DATE,
    total NUMERIC(12, 2) NOT NULL,
    impuestos NUMERIC(12, 2) DEFAULT 0,
    categoria TEXT NOT NULL,
    url_factura TEXT NOT NULL UNIQUE,
    procesado_el TIMESTAMPTZ DEFAULT NOW(),
    -- Comprobante (Argentina)
    tipo_comprobante TEXT,
    letra TEXT,
    punto_venta TEXT,
    numero_comprobante TEXT,
    numero_operacion TEXT,
    cae TEXT,
    vencimiento_cae DATE,
    -- Fechas y hora
    hora TEXT,
    fecha_emision DATE,
    fecha_vencimiento DATE,
    -- Emisor
    razon_social TEXT,
    domicilio TEXT,
    localidad TEXT,
    provincia TEXT,
    codigo_postal TEXT,
    condicion_iva TEXT,
    cuit TEXT,
    ingresos_brutos TEXT,
    inicio_actividad TEXT,
    -- Receptor
    razon_social_receptor TEXT,
    domicilio_receptor TEXT,
    cuit_receptor TEXT,
    condicion_iva_receptor TEXT,
    -- Pago / ticket
    titular TEXT,
    tipo_pago TEXT,
    numero_cbu TEXT,
    numero_tarjeta_enmascarado TEXT,
    moneda TEXT,
    importe NUMERIC(12, 2),
    -- Detalle
    condicion_venta TEXT,
    domicilio_producto_servicio TEXT,
    cantidad NUMERIC(12, 2),
    precio_unitario NUMERIC(12, 2),
    codigo_producto TEXT,
    descripcion_producto TEXT,
    subtotal NUMERIC(12, 2),
    otros_tributos NUMERIC(12, 2),
    items JSONB DEFAULT '[]'::jsonb
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_auditoria_facturas_procesado_el ON public.auditoria_facturas (procesado_el);
CREATE INDEX IF NOT EXISTS idx_auditoria_facturas_fecha ON public.auditoria_facturas (fecha);

-- ========== Si la tabla ya existe: añadir columnas que falten ==========
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS tipo_comprobante TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS letra TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS punto_venta TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS numero_comprobante TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS numero_operacion TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS cae TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS vencimiento_cae DATE;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS hora TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS fecha_emision DATE;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS fecha_vencimiento DATE;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS razon_social TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS domicilio TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS localidad TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS provincia TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS codigo_postal TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS condicion_iva TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS cuit TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS ingresos_brutos TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS inicio_actividad TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS razon_social_receptor TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS domicilio_receptor TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS cuit_receptor TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS condicion_iva_receptor TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS titular TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS tipo_pago TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS numero_cbu TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS numero_tarjeta_enmascarado TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS moneda TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS importe NUMERIC(12, 2);
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS condicion_venta TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS domicilio_producto_servicio TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS cantidad NUMERIC(12, 2);
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS precio_unitario NUMERIC(12, 2);
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS codigo_producto TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS descripcion_producto TEXT;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS subtotal NUMERIC(12, 2);
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS otros_tributos NUMERIC(12, 2);
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS items JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.auditoria_facturas ADD COLUMN IF NOT EXISTS procesado_el TIMESTAMPTZ DEFAULT NOW();

-- Idempotencia: evita duplicados por url_factura (si el mensaje se reprocesa).
-- Solo ejecutar si la tabla ya existía sin UNIQUE y no tiene url_factura duplicados.
-- ALTER TABLE public.auditoria_facturas ADD CONSTRAINT unique_auditoria_url_factura UNIQUE (url_factura);
