-- ============================================================================
-- SL PRODUCT FACTS — Sri Lanka Super Products Database (Supabase Schema)
-- 100% Free-Tier Friendly • 2-Way POS Sync • Zero Duplicate Guarantee
-- ============================================================================
-- Run this entire script ONCE inside your new Supabase Project -> SQL Editor.
-- ============================================================================

-- 1. Main Global Product Catalog Table
CREATE TABLE IF NOT EXISTS public.sl_products (
    barcode text PRIMARY KEY,
    name text NOT NULL,
    brand text NOT NULL DEFAULT '',
    category text NOT NULL DEFAULT 'General',
    size text NOT NULL DEFAULT '',
    unit text NOT NULL DEFAULT 'Pcs',
    description text NOT NULL DEFAULT '',
    image_url text NOT NULL DEFAULT '',
    mrp numeric(12, 2) DEFAULT NULL,
    country text NOT NULL DEFAULT 'Sri Lanka',
    source text NOT NULL DEFAULT 'web',
    verified boolean NOT NULL DEFAULT false,
    report_count integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    -- Enforce valid barcode (3 to 64 chars: EAN-8, UPC-A, EAN-13, GTIN-14, Code 128, Code 39, custom)
    CONSTRAINT sl_products_valid_barcode CHECK (btrim(barcode) <> '' AND barcode ~ '^[A-Za-z0-9 ._/+*$%-]{3,64}$'),
    CONSTRAINT sl_products_valid_name CHECK (char_length(btrim(name)) >= 2 AND char_length(name) <= 180),
    CONSTRAINT sl_products_valid_mrp CHECK (mrp IS NULL OR mrp >= 0)
);

-- Fast search & filtering indexes
CREATE INDEX IF NOT EXISTS idx_sl_products_created_at ON public.sl_products (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sl_products_category ON public.sl_products (category);
CREATE INDEX IF NOT EXISTS idx_sl_products_brand ON public.sl_products (brand);
CREATE INDEX IF NOT EXISTS idx_sl_products_name_lower ON public.sl_products (lower(name));

-- Auto-update updated_at timestamp on row changes
CREATE OR REPLACE FUNCTION public.sl_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sl_products_updated_at ON public.sl_products;
CREATE TRIGGER trg_sl_products_updated_at
    BEFORE UPDATE ON public.sl_products
    FOR EACH ROW
    EXECUTE FUNCTION public.sl_set_updated_at();

-- 2. Community Quality Reports Table (keeps catalog clean without allowing overwrites)
CREATE TABLE IF NOT EXISTS public.sl_product_reports (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    barcode text NOT NULL REFERENCES public.sl_products(barcode) ON DELETE CASCADE,
    reason text NOT NULL,
    suggested_name text NOT NULL DEFAULT '',
    notes text NOT NULL DEFAULT '',
    reported_by text NOT NULL DEFAULT 'anonymous',
    status text NOT NULL DEFAULT 'pending',
    created_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT sl_reports_valid_reason CHECK (
        reason IN ('wrong_name', 'wrong_image', 'wrong_category', 'wrong_brand', 'spam', 'other')
    )
);

CREATE INDEX IF NOT EXISTS idx_sl_reports_barcode ON public.sl_product_reports (barcode);

-- Increment report_count safely when a report is submitted
CREATE OR REPLACE FUNCTION public.sl_increment_report_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.sl_products
    SET report_count = report_count + 1
    WHERE barcode = NEW.barcode;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sl_report_increment ON public.sl_product_reports;
CREATE TRIGGER trg_sl_report_increment
    AFTER INSERT ON public.sl_product_reports
    FOR EACH ROW
    EXECUTE FUNCTION public.sl_increment_report_count();

-- 3. Atomic Duplicate-Safe Contribute Function (2-Way POS & Web Insert)
-- Guarantees: Inserts ONLY if barcode does NOT exist. Never overwrites existing rows.
CREATE OR REPLACE FUNCTION public.contribute_sl_product(
    p_barcode text,
    p_name text,
    p_brand text DEFAULT '',
    p_category text DEFAULT 'General',
    p_size text DEFAULT '',
    p_unit text DEFAULT 'Pcs',
    p_description text DEFAULT '',
    p_image_url text DEFAULT '',
    p_mrp numeric DEFAULT NULL,
    p_country text DEFAULT 'Sri Lanka',
    p_source text DEFAULT 'web'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_barcode text := btrim(coalesce(p_barcode, ''));
    v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
    v_inserted public.sl_products;
    v_existing public.sl_products;
BEGIN
    IF v_barcode !~ '^[A-Za-z0-9 ._/+*$%-]{3,64}$' THEN
        RETURN jsonb_build_object(
            'ok', false,
            'error', 'INVALID_BARCODE',
            'message', 'Barcode must be 3 to 64 characters (digits, letters, spaces, or - _ . /).'
        );
    END IF;

    IF char_length(v_name) < 2 THEN
        RETURN jsonb_build_object(
            'ok', false,
            'error', 'INVALID_NAME',
            'message', 'Product name must be at least 2 characters.'
        );
    END IF;

    INSERT INTO public.sl_products (
        barcode, name, brand, category, size, unit,
        description, image_url, mrp, country, source
    )
    VALUES (
        v_barcode,
        left(v_name, 180),
        left(btrim(coalesce(p_brand, '')), 100),
        COALESCE(NULLIF(left(btrim(coalesce(p_category, '')), 80), ''), 'General'),
        left(btrim(coalesce(p_size, '')), 60),
        COALESCE(NULLIF(left(btrim(coalesce(p_unit, '')), 24), ''), 'Pcs'),
        left(btrim(coalesce(p_description, '')), 500),
        left(btrim(coalesce(p_image_url, '')), 600),
        CASE WHEN p_mrp IS NOT NULL AND p_mrp > 0 THEN p_mrp ELSE NULL END,
        COALESCE(NULLIF(left(btrim(coalesce(p_country, '')), 60), ''), 'Sri Lanka'),
        COALESCE(NULLIF(left(btrim(coalesce(p_source, '')), 30), ''), 'web')
    )
    ON CONFLICT (barcode) DO NOTHING
    RETURNING * INTO v_inserted;

    IF FOUND THEN
        RETURN jsonb_build_object(
            'ok', true,
            'inserted', true,
            'duplicate', false,
            'product', to_jsonb(v_inserted)
        );
    END IF;

    SELECT * INTO v_existing FROM public.sl_products WHERE barcode = v_barcode;
    RETURN jsonb_build_object(
        'ok', true,
        'inserted', false,
        'duplicate', true,
        'message', 'Product already exists in SL Product Facts. Existing record preserved.',
        'product', to_jsonb(v_existing)
    );
END;
$$;

-- 3B. Safe Product Edit Function (Barcode locked — cannot be changed)
-- Updates ONLY product metadata & image where barcode matches. Existing local POS items are untouched.
CREATE OR REPLACE FUNCTION public.update_sl_product(
    p_barcode text,
    p_name text,
    p_brand text DEFAULT '',
    p_category text DEFAULT 'General',
    p_size text DEFAULT '',
    p_unit text DEFAULT 'Pcs',
    p_description text DEFAULT '',
    p_image_url text DEFAULT NULL,
    p_mrp numeric DEFAULT NULL,
    p_country text DEFAULT 'Sri Lanka'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_barcode text := btrim(coalesce(p_barcode, ''));
    v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
    v_updated public.sl_products;
BEGIN
    IF v_barcode !~ '^[A-Za-z0-9 ._/+*$%-]{3,64}$' THEN
        RETURN jsonb_build_object(
            'ok', false,
            'error', 'INVALID_BARCODE',
            'message', 'Barcode must be 3 to 64 characters (digits, letters, spaces, or - _ . /).'
        );
    END IF;

    IF char_length(v_name) < 2 THEN
        RETURN jsonb_build_object(
            'ok', false,
            'error', 'INVALID_NAME',
            'message', 'Product name must be at least 2 characters.'
        );
    END IF;

    UPDATE public.sl_products
    SET
        name = left(v_name, 180),
        brand = left(btrim(coalesce(p_brand, '')), 100),
        category = COALESCE(NULLIF(left(btrim(coalesce(p_category, '')), 80), ''), 'General'),
        size = left(btrim(coalesce(p_size, '')), 60),
        unit = COALESCE(NULLIF(left(btrim(coalesce(p_unit, '')), 24), ''), 'Pcs'),
        description = left(btrim(coalesce(p_description, '')), 500),
        image_url = CASE
            WHEN p_image_url IS NOT NULL AND btrim(p_image_url) <> '' THEN left(btrim(p_image_url), 600)
            ELSE image_url
        END,
        mrp = CASE WHEN p_mrp IS NOT NULL AND p_mrp > 0 THEN p_mrp ELSE NULL END,
        country = COALESCE(NULLIF(left(btrim(coalesce(p_country, '')), 60), ''), 'Sri Lanka'),
        updated_at = now()
    WHERE barcode = v_barcode
    RETURNING * INTO v_updated;

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'ok', false,
            'error', 'NOT_FOUND',
            'message', 'Product barcode not found in SL Product Facts.'
        );
    END IF;

    RETURN jsonb_build_object(
        'ok', true,
        'updated', true,
        'product', to_jsonb(v_updated)
    );
END;
$$;

-- 4. Fast Live Stats Function for Website Dashboard
CREATE OR REPLACE FUNCTION public.get_sl_products_stats()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT jsonb_build_object(
        'total_products', count(*),
        'verified_products', count(*) FILTER (WHERE verified = true),
        'sri_lanka_prefix', count(*) FILTER (WHERE barcode LIKE '479%'),
        'with_images', count(*) FILTER (WHERE image_url <> ''),
        'categories_count', count(DISTINCT category)
    )
    FROM public.sl_products;
$$;

-- 5. Row Level Security (RLS) Policies
ALTER TABLE public.sl_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sl_product_reports ENABLE ROW LEVEL SECURITY;

-- Anyone can read products
DROP POLICY IF EXISTS "sl_products_public_read" ON public.sl_products;
CREATE POLICY "sl_products_public_read"
    ON public.sl_products
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- Anyone can insert a NEW product (never update/delete existing rows via anon)
DROP POLICY IF EXISTS "sl_products_public_insert" ON public.sl_products;
CREATE POLICY "sl_products_public_insert"
    ON public.sl_products
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        barcode ~ '^[A-Za-z0-9 ._/+*$%-]{3,64}$'
        AND char_length(btrim(name)) >= 2
    );

-- Anyone can submit an inaccuracy report
DROP POLICY IF EXISTS "sl_reports_public_insert" ON public.sl_product_reports;
CREATE POLICY "sl_reports_public_insert"
    ON public.sl_product_reports
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        char_length(btrim(barcode)) BETWEEN 3 AND 64
    );

-- Grant RPC execution to anon & authenticated clients
GRANT EXECUTE ON FUNCTION public.contribute_sl_product(text, text, text, text, text, text, text, text, numeric, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_sl_product(text, text, text, text, text, text, text, text, numeric, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_sl_products_stats() TO anon, authenticated;

-- 6. Public Storage Bucket for Compressed Product Photos (1 MB max per image)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'product-images',
    'product-images',
    true,
    1048576,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 1048576,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Public read access for product images
DROP POLICY IF EXISTS "sl_images_public_read" ON storage.objects;
CREATE POLICY "sl_images_public_read"
    ON storage.objects
    FOR SELECT
    TO anon, authenticated
    USING (bucket_id = 'product-images');

-- Allow uploading new product images into product-images bucket (no overwrite/delete for anon)
DROP POLICY IF EXISTS "sl_images_public_insert" ON storage.objects;
CREATE POLICY "sl_images_public_insert"
    ON storage.objects
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (bucket_id = 'product-images');
