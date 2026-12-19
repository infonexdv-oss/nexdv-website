-- ============================================================================
-- SL PRODUCT FACTS — Universal 1-Way Read-Only POS Product Sync API (SQL)
-- Safe Read-Only Feed for Any External POS / Billing / Inventory System
-- Run this OPTIONAL script in Supabase SQL Editor if you want dedicated RPC
-- functions in addition to the standard REST GET endpoints.
-- ============================================================================

-- 1. Read-Only Public View with clean POS-friendly column names
CREATE OR REPLACE VIEW public.sl_products_oneway_feed AS
SELECT
    barcode,
    name,
    brand,
    category,
    size,
    unit,
    description,
    image_url,
    mrp,
    country,
    verified,
    created_at,
    updated_at
FROM public.sl_products;

GRANT SELECT ON public.sl_products_oneway_feed TO anon, authenticated;

-- 2. Single Barcode Lookup RPC (1-Way Read-Only)
CREATE OR REPLACE FUNCTION public.lookup_oneway_pos_barcode(
    p_barcode text
)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT COALESCE(
        (
            SELECT jsonb_build_object(
                'found', true,
                'product', jsonb_build_object(
                    'barcode', barcode,
                    'name', name,
                    'brand', brand,
                    'category', category,
                    'size', size,
                    'unit', unit,
                    'description', description,
                    'image_url', image_url,
                    'mrp', mrp,
                    'country', country,
                    'verified', verified,
                    'updated_at', updated_at
                )
            )
            FROM public.sl_products
            WHERE barcode = btrim(coalesce(p_barcode, ''))
            LIMIT 1
        ),
        jsonb_build_object('found', false, 'product', NULL)
    );
$$;

-- 3. Paginated & Incremental 1-Way Catalog Sync RPC (Supports Delta Sync by updated_at)
CREATE OR REPLACE FUNCTION public.sync_oneway_pos_products(
    p_since timestamptz DEFAULT NULL,
    p_limit integer DEFAULT 200,
    p_offset integer DEFAULT 0,
    p_category text DEFAULT NULL,
    p_search text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    WITH filtered AS (
        SELECT
            barcode, name, brand, category, size, unit,
            description, image_url, mrp, country, verified, updated_at
        FROM public.sl_products
        WHERE (p_since IS NULL OR updated_at > p_since)
          AND (NULLIF(btrim(coalesce(p_category, '')), '') IS NULL OR category = btrim(p_category))
          AND (
              NULLIF(btrim(coalesce(p_search, '')), '') IS NULL
              OR barcode ILIKE '%' || btrim(p_search) || '%'
              OR name ILIKE '%' || btrim(p_search) || '%'
              OR brand ILIKE '%' || btrim(p_search) || '%'
          )
    ),
    paged AS (
        SELECT * FROM filtered
        ORDER BY updated_at ASC, barcode ASC
        LIMIT LEAST(GREATEST(coalesce(p_limit, 200), 1), 500)
        OFFSET GREATEST(coalesce(p_offset, 0), 0)
    )
    SELECT jsonb_build_object(
        'ok', true,
        'mode', 'one_way_read_only',
        'total_matching', (SELECT count(*) FROM filtered),
        'count', (SELECT count(*) FROM paged),
        'items', COALESCE((SELECT jsonb_agg(to_jsonb(paged.*)) FROM paged), '[]'::jsonb)
    );
$$;

GRANT EXECUTE ON FUNCTION public.lookup_oneway_pos_barcode(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sync_oneway_pos_products(timestamptz, integer, integer, text, text) TO anon, authenticated;
