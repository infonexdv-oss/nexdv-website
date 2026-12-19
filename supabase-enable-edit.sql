-- ============================================================================
-- SL PRODUCT FACTS — Enable Safe Product Details Editing (Locked Barcode)
-- Run this ONCE in Supabase SQL Editor on project: lijrqsrlymljjtrnwpom
-- ============================================================================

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

GRANT EXECUTE ON FUNCTION public.update_sl_product(text, text, text, text, text, text, text, text, numeric, text) TO anon, authenticated;
