-- ============================================================================
-- SL PRODUCT FACTS — Admin Auth, Google User Permissions, Taxonomy & Customizer
-- Run this script ONCE in Supabase Dashboard -> SQL Editor
-- Safe & Idempotent: Can be re-run without losing existing product data
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Ensure sl_product_reports cascades barcode updates when Admin edits a barcode
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE table_schema = 'public'
          AND table_name = 'sl_product_reports'
          AND constraint_name = 'sl_product_reports_barcode_fkey'
    ) THEN
        ALTER TABLE public.sl_product_reports DROP CONSTRAINT sl_product_reports_barcode_fkey;
    END IF;
    ALTER TABLE public.sl_product_reports
        ADD CONSTRAINT sl_product_reports_barcode_fkey
        FOREIGN KEY (barcode) REFERENCES public.sl_products(barcode)
        ON UPDATE CASCADE ON DELETE CASCADE;
EXCEPTION WHEN OTHERS THEN
    NULL;
END $$;

-- 1b. Expand barcode constraint to support Code 128 / Code 39 / custom barcodes (e.g. "Z-Tea 50 g") alongside EAN/UPC
DO $$
BEGIN
    ALTER TABLE public.sl_products DROP CONSTRAINT IF EXISTS sl_products_valid_barcode;
    ALTER TABLE public.sl_products
        ADD CONSTRAINT sl_products_valid_barcode
        CHECK (btrim(barcode) <> '' AND barcode ~ '^[A-Za-z0-9 ._/+*$%-]{3,64}$');
EXCEPTION WHEN OTHERS THEN
    NULL;
END $$;

DROP POLICY IF EXISTS "sl_products_public_insert" ON public.sl_products;
CREATE POLICY "sl_products_public_insert"
    ON public.sl_products
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        barcode ~ '^[A-Za-z0-9 ._/+*$%-]{3,64}$'
        AND char_length(btrim(name)) >= 2
    );

DROP POLICY IF EXISTS "sl_reports_public_insert" ON public.sl_product_reports;
CREATE POLICY "sl_reports_public_insert"
    ON public.sl_product_reports
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        char_length(btrim(barcode)) BETWEEN 3 AND 64
    );

-- 2. Managed Categories & Brands Tables
CREATE TABLE IF NOT EXISTS public.sl_categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL UNIQUE,
    short_label text NOT NULL DEFAULT '',
    sort_order integer NOT NULL DEFAULT 100,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sl_brands (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL UNIQUE,
    logo_url text NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.sl_brands ADD COLUMN IF NOT EXISTS logo_url text NOT NULL DEFAULT '';

-- Deduplicate any case-variant rows in sl_categories and sl_brands before adding case-insensitive unique indexes
DO $$
BEGIN
    WITH ranked_cats AS (
        SELECT id,
               btrim(name) AS clean_name,
               first_value(id) OVER (PARTITION BY lower(btrim(name)) ORDER BY (btrim(short_label) <> '') DESC, created_at ASC, id ASC) AS keep_id
        FROM public.sl_categories
    )
    DELETE FROM public.sl_categories c
    USING ranked_cats r
    WHERE c.id = r.id AND r.id <> r.keep_id;

    WITH ranked_brands AS (
        SELECT id,
               first_value(id) OVER (PARTITION BY lower(btrim(name)) ORDER BY (logo_url LIKE 'https://%') DESC, (btrim(logo_url) <> '') DESC, created_at ASC, id ASC) AS keep_id,
               first_value(NULLIF(btrim(logo_url), '')) OVER (PARTITION BY lower(btrim(name)) ORDER BY (logo_url LIKE 'https://%') DESC, (btrim(logo_url) <> '') DESC, created_at ASC, id ASC) AS best_logo
        FROM public.sl_brands
    )
    UPDATE public.sl_brands b
    SET logo_url = COALESCE(NULLIF(btrim(b.logo_url), ''), r.best_logo, '')
    FROM ranked_brands r
    WHERE b.id = r.keep_id AND b.id = r.id;

    WITH ranked_brands AS (
        SELECT id,
               first_value(id) OVER (PARTITION BY lower(btrim(name)) ORDER BY (logo_url LIKE 'https://%') DESC, (btrim(logo_url) <> '') DESC, created_at ASC, id ASC) AS keep_id
        FROM public.sl_brands
    )
    DELETE FROM public.sl_brands b
    USING ranked_brands r
    WHERE b.id = r.id AND r.id <> r.keep_id;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS sl_categories_name_lower_uidx ON public.sl_categories (lower(btrim(name)));
CREATE UNIQUE INDEX IF NOT EXISTS sl_brands_name_lower_uidx ON public.sl_brands (lower(btrim(name)));

-- Seed default categories + existing categories from sl_products
INSERT INTO public.sl_categories (name, short_label, sort_order)
VALUES
    ('Grocery', 'Grocery', 10),
    ('Beverages', 'Beverages', 20),
    ('Biscuits & Bakery', 'Biscuits', 30),
    ('Dairy', 'Dairy', 40),
    ('Snacks', 'Snacks', 50),
    ('Confectionery', 'Confectionery', 60),
    ('Noodles & Pasta', 'Noodles', 70),
    ('Spices', 'Spices', 80),
    ('Sauces & Spreads', 'Sauces', 90),
    ('Cooking Oils', 'Oils', 100),
    ('Personal Care', 'Personal Care', 110),
    ('Household', 'Household', 120),
    ('Baby Care', 'Baby Care', 130),
    ('Frozen Foods', 'Frozen', 140),
    ('Stationery', 'Stationery', 150),
    ('Electronics', 'Electronics', 160),
    ('General', 'General', 170)
ON CONFLICT DO NOTHING;

INSERT INTO public.sl_categories (name, short_label, sort_order)
SELECT DISTINCT btrim(p.category), btrim(p.category), 200
FROM public.sl_products p
WHERE NULLIF(btrim(p.category), '') IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM public.sl_categories c WHERE lower(btrim(c.name)) = lower(btrim(p.category)))
ON CONFLICT DO NOTHING;

-- Seed default brands + existing brands from sl_products
INSERT INTO public.sl_brands (name)
VALUES
    ('Maliban'), ('Munchee'), ('Anchor'), ('Ratthi'), ('Nestomalt'),
    ('Milo'), ('Nescafe'), ('Maggi'), ('Prima'), ('Kist'), ('MD'),
    ('Elephant House'), ('Kotmale'), ('Highland'), ('Ambewela'), ('Astra'),
    ('Sunlight'), ('Lifebuoy'), ('Signal'), ('Clogard'), ('Lux'),
    ('Sunsilk'), ('Dettol'), ('Harpic'), ('Coca-Cola'), ('Pepsi'), ('Sprite')
ON CONFLICT DO NOTHING;

INSERT INTO public.sl_brands (name)
SELECT DISTINCT btrim(p.brand)
FROM public.sl_products p
WHERE NULLIF(btrim(p.brand), '') IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM public.sl_brands b WHERE lower(btrim(b.name)) = lower(btrim(p.brand)))
ON CONFLICT DO NOTHING;

-- Seed built-in official brand logo paths where logo_url is still blank
UPDATE public.sl_brands b
SET logo_url = v.logo_url
FROM (VALUES
    ('Anchor', 'brand-logos/anchor.png'),
    ('Astra', 'brand-logos/astra.png'),
    ('Bagrrys', 'brand-logos/bagrrys.png'),
    ('Catch', 'brand-logos/catch.png'),
    ('CBL', 'brand-logos/cbl.png'),
    ('Clogard', 'brand-logos/clogard.png'),
    ('Coca-Cola', 'brand-logos/coca-cola.png'),
    ('Delmage', 'brand-logos/delmage.png'),
    ('Dettol', 'brand-logos/dettol.png'),
    ('Edinborough', 'brand-logos/edinborough.png'),
    ('Elephant House', 'brand-logos/elephant-house.png'),
    ('Heyleys', 'brand-logos/heyleys.webp'),
    ('Highland', 'brand-logos/highland.png'),
    ('Janet', 'brand-logos/janet.png'),
    ('Kotmale', 'brand-logos/kotmale.png'),
    ('Lifebuoy', 'brand-logos/lifebuoy.jpg'),
    ('Maggi', 'brand-logos/maggi.png'),
    ('Maliban', 'brand-logos/maliban.png'),
    ('Marmite', 'brand-logos/marmite.png'),
    ('MD', 'brand-logos/md.png'),
    ('Milo', 'brand-logos/milo.webp'),
    ('Munchee', 'brand-logos/munchee.png'),
    ('Nescafe', 'brand-logos/nescafe.png'),
    ('Nestle', 'brand-logos/nestle.jpg'),
    ('Pepsi', 'brand-logos/pepsi.png'),
    ('Prima', 'brand-logos/prima.svg'),
    ('Pure Dale', 'brand-logos/pure-dale.png'),
    ('Renuka', 'brand-logos/renuka.svg'),
    ('Rich Life', 'brand-logos/rich-life.svg'),
    ('Ruhunu Products', 'brand-logos/ruhunu-products.png'),
    ('Signal', 'brand-logos/signal.png'),
    ('Sprite', 'brand-logos/sprite.png'),
    ('Sunshine', 'brand-logos/sunshine.png'),
    ('Unilever', 'brand-logos/unilever.png'),
    ('Watawala', 'brand-logos/watawala.png'),
    ('Wijaya Products', 'brand-logos/wijaya-products.png')
) AS v(brand_name, logo_url)
WHERE lower(b.name) = lower(v.brand_name)
  AND (b.logo_url IS NULL OR btrim(b.logo_url) = '');

-- 3. Public Site Config Table (Customization & Access Rules — safe for public SELECT)
CREATE TABLE IF NOT EXISTS public.sl_site_config (
    id text PRIMARY KEY DEFAULT 'main',
    config jsonb NOT NULL DEFAULT '{}'::jsonb,
    updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.sl_site_config (id, config)
VALUES (
    'main',
    jsonb_build_object(
        'allow_product_add', true,
        'product_add_audience', 'all',
        'allow_product_edit', true,
        'product_edit_audience', 'all',
        'allow_inline_category_add', true,
        'category_add_audience', 'all',
        'allow_category_edit', true,
        'category_edit_audience', 'admin_only',
        'allow_inline_brand_add', true,
        'brand_add_audience', 'all',
        'allow_brand_edit', true,
        'brand_edit_audience', 'admin_only',
        'require_login_for_report', false,
        'site_name', 'SL Product Facts',
        'brand_badge', '1-Way API',
        'brand_sub', 'SL Retail Barcode Registry',
        'hero_pill', 'SL Product Database • 1-Way POS Sync API',
        'hero_title', 'One Barcode Registry for Every SL Product',
        'hero_subtitle', 'Browse Sri Lankan retail products or connect our 1-Way Read-Only API to sync verified barcodes, names, brands, categories, and photos into any POS system.',
        'search_placeholder', 'Search barcode, name, or brand...',
        'footer_text', 'SL Product Facts — Open SL Retail Barcode Registry.',
        'accent_preset', 'emerald',
        'custom_accent_hex', '#10b981',
        'default_theme', 'dark',
        'show_stats', true,
        'show_api_btn', true,
        'show_theme_toggle', true,
        'show_scanner', true,
        'show_ai_bg', true,
        'show_report_btn', true,
        'announcement', jsonb_build_object(
            'enabled', false,
            'text', '',
            'style', 'info',
            'cta_label', '',
            'cta_url', ''
        ),
        'custom_sections', '[]'::jsonb,
        'custom_nav_links', '[]'::jsonb,
        'custom_units', '["Pcs","Pack","Bottle","Box","g","kg","ml","L"]'::jsonb
    )
)
ON CONFLICT (id) DO NOTHING;

-- 4. Private Admin Panel Secrets & Admin Users Tables (NEVER directly readable by anon/authenticated)
CREATE TABLE IF NOT EXISTS public.sl_admin_secrets (
    id text PRIMARY KEY DEFAULT 'panel',
    panel_username text NOT NULL UNIQUE,
    panel_password_hash text NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Default Admin Panel Login: username = adminpanel | password = AdminPanel@2026
-- (Change immediately inside Admin Panel -> Security & Credentials)
INSERT INTO public.sl_admin_secrets (id, panel_username, panel_password_hash)
VALUES (
    'panel',
    'adminpanel',
    crypt('AdminPanel@2026', gen_salt('bf', 10))
)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.sl_admin_users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    username text NOT NULL UNIQUE,
    display_name text NOT NULL DEFAULT 'Administrator',
    password_hash text NOT NULL,
    role_label text NOT NULL DEFAULT 'Admin',
    is_super_admin boolean NOT NULL DEFAULT false,
    is_active boolean NOT NULL DEFAULT true,
    services jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Default Admin Account Login: username = admin | password = Admin@2026
-- (Change immediately inside Admin Panel -> Security & Credentials)
INSERT INTO public.sl_admin_users (
    username, display_name, password_hash, role_label, is_super_admin, is_active, services
)
VALUES (
    'admin',
    'Super Admin',
    crypt('Admin@2026', gen_salt('bf', 10)),
    'Super Admin',
    true,
    true,
    jsonb_build_object(
        'product_add', true,
        'product_edit', true,
        'product_edit_barcode', true,
        'product_delete', true,
        'product_verify', true,
        'category_add', true,
        'category_edit', true,
        'category_delete', true,
        'brand_add', true,
        'brand_edit', true,
        'brand_delete', true,
        'reports_manage', true,
        'access_controls', true,
        'site_customize', true,
        'manage_admins', true,
        'admin_panel_access', true
    )
)
ON CONFLICT (username) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.sl_admin_sessions (
    token text PRIMARY KEY,
    admin_id uuid REFERENCES public.sl_admin_users(id) ON DELETE CASCADE,
    session_type text NOT NULL DEFAULT 'account',
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- 4b. Website Users Registry (Google Sign-In + Email/Username Accounts — never directly readable by anon)
CREATE TABLE IF NOT EXISTS public.sl_website_users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_uid uuid UNIQUE,
    email text NOT NULL UNIQUE,
    username text UNIQUE,
    full_name text NOT NULL DEFAULT '',
    avatar_url text NOT NULL DEFAULT '',
    provider text NOT NULL DEFAULT 'email',
    password_hash text,
    is_active boolean NOT NULL DEFAULT true,
    last_login_at timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sl_website_sessions (
    token text PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.sl_website_users(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Link columns on sl_admin_users so Super Admin can grant Admin Services to any Website / Google User
ALTER TABLE public.sl_admin_users ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.sl_admin_users ADD COLUMN IF NOT EXISTS website_user_id uuid REFERENCES public.sl_website_users(id) ON DELETE SET NULL;
ALTER TABLE public.sl_admin_users ALTER COLUMN password_hash DROP NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS sl_admin_users_email_uniq
    ON public.sl_admin_users (lower(email))
    WHERE email IS NOT NULL AND btrim(email) <> '';

-- 5. RLS Policies
ALTER TABLE public.sl_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sl_brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sl_site_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sl_admin_secrets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sl_admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sl_admin_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sl_website_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sl_website_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sl_categories_public_read" ON public.sl_categories;
CREATE POLICY "sl_categories_public_read" ON public.sl_categories
    FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "sl_brands_public_read" ON public.sl_brands;
CREATE POLICY "sl_brands_public_read" ON public.sl_brands
    FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "sl_site_config_public_read" ON public.sl_site_config;
CREATE POLICY "sl_site_config_public_read" ON public.sl_site_config
    FOR SELECT TO anon, authenticated USING (true);

-- Note: sl_admin_secrets, sl_admin_users, and sl_admin_sessions intentionally have NO SELECT/INSERT/UPDATE/DELETE policies!
-- All access goes strictly through SECURITY DEFINER RPC functions below.

-- 6. Internal Helper: Validate Admin Session & Service Permission
CREATE OR REPLACE FUNCTION public._verify_admin_session(
    p_token text,
    p_required_service text DEFAULT NULL
)
RETURNS public.sl_admin_users
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_sess public.sl_admin_sessions;
    v_admin public.sl_admin_users;
BEGIN
    IF NULLIF(btrim(coalesce(p_token, '')), '') IS NULL THEN
        RAISE EXCEPTION 'UNAUTHORIZED: Missing admin session token';
    END IF;

    DELETE FROM public.sl_admin_sessions WHERE expires_at < now();

    SELECT * INTO v_sess
    FROM public.sl_admin_sessions
    WHERE token = btrim(p_token) AND expires_at > now();

    IF NOT FOUND THEN
        RAISE EXCEPTION 'UNAUTHORIZED: Admin session expired or invalid';
    END IF;

    SELECT * INTO v_admin
    FROM public.sl_admin_users
    WHERE id = v_sess.admin_id;

    IF NOT FOUND OR NOT v_admin.is_active THEN
        RAISE EXCEPTION 'FORBIDDEN: Admin account is inactive or removed';
    END IF;

    IF p_required_service IS NOT NULL AND NOT v_admin.is_super_admin THEN
        IF (
            CASE
                WHEN coalesce(v_admin.services, '{}'::jsonb) ? p_required_service
                    THEN coalesce((v_admin.services ->> p_required_service)::boolean, false)
                WHEN p_required_service IN ('category_add', 'category_edit', 'category_delete')
                    THEN coalesce((v_admin.services ->> 'category_manage')::boolean, false)
                WHEN p_required_service IN ('brand_add', 'brand_edit', 'brand_delete')
                    THEN coalesce((v_admin.services ->> 'brand_manage')::boolean, false)
                ELSE false
            END
        ) IS NOT TRUE THEN
            RAISE EXCEPTION 'FORBIDDEN: Service "%" is not enabled for this admin', p_required_service;
        END IF;
    END IF;

    RETURN v_admin;
END;
$$;

CREATE OR REPLACE FUNCTION public._admin_json(v_admin public.sl_admin_users)
RETURNS jsonb
LANGUAGE sql
IMMUTABLE
AS $$
    SELECT jsonb_build_object(
        'id', v_admin.id,
        'username', v_admin.username,
        'email', coalesce(v_admin.email, ''),
        'website_user_id', v_admin.website_user_id,
        'display_name', v_admin.display_name,
        'role_label', v_admin.role_label,
        'is_super_admin', v_admin.is_super_admin,
        'has_password', (v_admin.password_hash IS NOT NULL AND v_admin.password_hash <> ''),
        'services', v_admin.services
    );
$$;

CREATE OR REPLACE FUNCTION public._website_user_json(v_user public.sl_website_users)
RETURNS jsonb
LANGUAGE sql
IMMUTABLE
AS $$
    SELECT jsonb_build_object(
        'id', v_user.id,
        'auth_uid', v_user.auth_uid,
        'email', v_user.email,
        'username', coalesce(v_user.username, ''),
        'full_name', coalesce(nullif(v_user.full_name, ''), split_part(v_user.email, '@', 1)),
        'avatar_url', coalesce(v_user.avatar_url, ''),
        'provider', coalesce(v_user.provider, 'email'),
        'last_login_at', v_user.last_login_at
    );
$$;

CREATE OR REPLACE FUNCTION public._resolve_admin_for_website_user(v_site_user public.sl_website_users)
RETURNS public.sl_admin_users
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
BEGIN
    IF v_site_user.id IS NULL THEN
        RETURN NULL;
    END IF;

    SELECT * INTO v_admin
    FROM public.sl_admin_users
    WHERE is_active = true
      AND (
          website_user_id = v_site_user.id
          OR (NULLIF(btrim(coalesce(email, '')), '') IS NOT NULL AND lower(btrim(email)) = lower(btrim(v_site_user.email)))
          OR (NULLIF(btrim(coalesce(v_site_user.username, '')), '') IS NOT NULL AND lower(btrim(username)) = lower(btrim(v_site_user.username)))
      )
    ORDER BY is_super_admin DESC, created_at ASC
    LIMIT 1;

    IF FOUND AND v_admin.website_user_id IS NULL THEN
        UPDATE public.sl_admin_users
        SET website_user_id = v_site_user.id,
            email = COALESCE(NULLIF(btrim(email), ''), v_site_user.email),
            updated_at = now()
        WHERE id = v_admin.id;
        v_admin.website_user_id := v_site_user.id;
    END IF;

    RETURN v_admin;
END;
$$;

-- 7. Authentication RPCs (Unified Account Login, Sign-Up, Google Sync, Admin Gate)
CREATE OR REPLACE FUNCTION public.admin_account_login(
    p_username text,
    p_password text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_user text := lower(btrim(coalesce(p_username, '')));
    v_pass text := coalesce(p_password, '');
    v_admin public.sl_admin_users;
    v_token text;
BEGIN
    SELECT * INTO v_admin
    FROM public.sl_admin_users
    WHERE lower(username) = v_user
       OR (NULLIF(btrim(coalesce(email, '')), '') IS NOT NULL AND lower(btrim(email)) = v_user)
    LIMIT 1;

    IF NOT FOUND OR v_admin.password_hash IS NULL OR v_admin.password_hash = '' OR v_admin.password_hash <> crypt(v_pass, v_admin.password_hash) THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Invalid username/email or password.');
    END IF;

    IF NOT v_admin.is_active THEN
        RETURN jsonb_build_object('ok', false, 'message', 'This admin account has been disabled.');
    END IF;

    v_token := encode(gen_random_bytes(32), 'hex');
    INSERT INTO public.sl_admin_sessions (token, admin_id, session_type, expires_at)
    VALUES (v_token, v_admin.id, 'account', now() + interval '24 hours');

    RETURN jsonb_build_object(
        'ok', true,
        'token', v_token,
        'session_type', 'account',
        'admin', public._admin_json(v_admin)
    );
END;
$$;

CREATE OR REPLACE FUNCTION public.website_user_signup(
    p_full_name text,
    p_username text,
    p_email text,
    p_password text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_name text := regexp_replace(btrim(coalesce(p_full_name, '')), '\s+', ' ', 'g');
    v_user text := lower(btrim(coalesce(p_username, '')));
    v_email text := lower(btrim(coalesce(p_email, '')));
    v_pass text := coalesce(p_password, '');
    v_site_user public.sl_website_users;
    v_user_token text;
    v_admin public.sl_admin_users;
    v_admin_token text := NULL;
BEGIN
    IF char_length(v_name) < 2 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Full name must be at least 2 characters.');
    END IF;
    IF v_user !~ '^[a-z0-9._-]{3,32}$' THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Username must be 3-32 characters (letters, numbers, ., _, -).');
    END IF;
    IF v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Please enter a valid email address.');
    END IF;
    IF char_length(v_pass) < 6 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Password must be at least 6 characters.');
    END IF;

    IF EXISTS (SELECT 1 FROM public.sl_website_users WHERE lower(email) = v_email) THEN
        RETURN jsonb_build_object('ok', false, 'message', 'An account with this email already exists. Please sign in.');
    END IF;
    IF EXISTS (SELECT 1 FROM public.sl_website_users WHERE lower(username) = v_user)
       OR EXISTS (SELECT 1 FROM public.sl_admin_users WHERE lower(username) = v_user AND (email IS NULL OR lower(email) <> v_email)) THEN
        RETURN jsonb_build_object('ok', false, 'message', 'That username is already taken.');
    END IF;

    INSERT INTO public.sl_website_users (email, username, full_name, provider, password_hash, last_login_at)
    VALUES (v_email, v_user, left(v_name, 80), 'email', crypt(v_pass, gen_salt('bf', 10)), now())
    RETURNING * INTO v_site_user;

    v_user_token := encode(gen_random_bytes(32), 'hex');
    INSERT INTO public.sl_website_sessions (token, user_id, expires_at)
    VALUES (v_user_token, v_site_user.id, now() + interval '30 days');

    v_admin := public._resolve_admin_for_website_user(v_site_user);
    IF v_admin.id IS NOT NULL THEN
        v_admin_token := encode(gen_random_bytes(32), 'hex');
        INSERT INTO public.sl_admin_sessions (token, admin_id, session_type, expires_at)
        VALUES (v_admin_token, v_admin.id, 'account', now() + interval '24 hours');
    END IF;

    RETURN jsonb_build_object(
        'ok', true,
        'user_token', v_user_token,
        'user', public._website_user_json(v_site_user),
        'admin_token', v_admin_token,
        'session_type', CASE WHEN v_admin_token IS NOT NULL THEN 'account' ELSE NULL END,
        'admin', CASE WHEN v_admin.id IS NOT NULL THEN public._admin_json(v_admin) ELSE NULL END
    );
END;
$$;

CREATE OR REPLACE FUNCTION public.unified_account_login(
    p_identifier text,
    p_password text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_ident text := lower(btrim(coalesce(p_identifier, '')));
    v_pass text := coalesce(p_password, '');
    v_admin public.sl_admin_users;
    v_site_user public.sl_website_users;
    v_admin_token text := NULL;
    v_user_token text := NULL;
BEGIN
    IF v_ident = '' OR v_pass = '' THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Please enter your username or email and password.');
    END IF;

    -- 1. Try matching an Admin account directly (username or email + admin password)
    SELECT * INTO v_admin
    FROM public.sl_admin_users
    WHERE lower(username) = v_ident
       OR (NULLIF(btrim(coalesce(email, '')), '') IS NOT NULL AND lower(btrim(email)) = v_ident)
    LIMIT 1;

    IF FOUND AND v_admin.password_hash IS NOT NULL AND v_admin.password_hash <> '' AND v_admin.password_hash = crypt(v_pass, v_admin.password_hash) THEN
        IF NOT v_admin.is_active THEN
            RETURN jsonb_build_object('ok', false, 'message', 'This account has been disabled.');
        END IF;

        v_admin_token := encode(gen_random_bytes(32), 'hex');
        INSERT INTO public.sl_admin_sessions (token, admin_id, session_type, expires_at)
        VALUES (v_admin_token, v_admin.id, 'account', now() + interval '24 hours');

        IF v_admin.website_user_id IS NOT NULL THEN
            SELECT * INTO v_site_user FROM public.sl_website_users WHERE id = v_admin.website_user_id;
            IF FOUND AND v_site_user.is_active THEN
                UPDATE public.sl_website_users SET last_login_at = now() WHERE id = v_site_user.id;
                v_user_token := encode(gen_random_bytes(32), 'hex');
                INSERT INTO public.sl_website_sessions (token, user_id, expires_at)
                VALUES (v_user_token, v_site_user.id, now() + interval '30 days');
            END IF;
        END IF;

        RETURN jsonb_build_object(
            'ok', true,
            'user_token', v_user_token,
            'user', CASE WHEN v_site_user.id IS NOT NULL THEN public._website_user_json(v_site_user) ELSE NULL END,
            'admin_token', v_admin_token,
            'session_type', 'account',
            'admin', public._admin_json(v_admin)
        );
    END IF;

    -- 2. Try Website User account (email or username + password), and attach any Admin services granted to them
    SELECT * INTO v_site_user
    FROM public.sl_website_users
    WHERE lower(email) = v_ident
       OR (NULLIF(btrim(coalesce(username, '')), '') IS NOT NULL AND lower(btrim(username)) = v_ident)
    LIMIT 1;

    IF FOUND THEN
        IF NOT v_site_user.is_active THEN
            RETURN jsonb_build_object('ok', false, 'message', 'This account has been disabled.');
        END IF;
        IF v_site_user.password_hash IS NULL OR v_site_user.password_hash = '' THEN
            RETURN jsonb_build_object('ok', false, 'message', 'This account uses Google Sign-In. Please click "Continue with Google" below.');
        END IF;
        IF v_site_user.password_hash <> crypt(v_pass, v_site_user.password_hash) THEN
            RETURN jsonb_build_object('ok', false, 'message', 'Invalid username/email or password.');
        END IF;

        UPDATE public.sl_website_users SET last_login_at = now() WHERE id = v_site_user.id;
        v_user_token := encode(gen_random_bytes(32), 'hex');
        INSERT INTO public.sl_website_sessions (token, user_id, expires_at)
        VALUES (v_user_token, v_site_user.id, now() + interval '30 days');

        v_admin := public._resolve_admin_for_website_user(v_site_user);
        IF v_admin.id IS NOT NULL THEN
            v_admin_token := encode(gen_random_bytes(32), 'hex');
            INSERT INTO public.sl_admin_sessions (token, admin_id, session_type, expires_at)
            VALUES (v_admin_token, v_admin.id, 'account', now() + interval '24 hours');
        END IF;

        RETURN jsonb_build_object(
            'ok', true,
            'user_token', v_user_token,
            'user', public._website_user_json(v_site_user),
            'admin_token', v_admin_token,
            'session_type', CASE WHEN v_admin_token IS NOT NULL THEN 'account' ELSE NULL END,
            'admin', CASE WHEN v_admin.id IS NOT NULL THEN public._admin_json(v_admin) ELSE NULL END
        );
    END IF;

    RETURN jsonb_build_object('ok', false, 'message', 'Invalid username/email or password.');
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_google_user_session(
    p_full_name text DEFAULT NULL,
    p_avatar_url text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_uid uuid := auth.uid();
    v_email text := lower(btrim(coalesce(auth.jwt() ->> 'email', '')));
    v_name text := btrim(coalesce(p_full_name, auth.jwt() -> 'user_metadata' ->> 'full_name', auth.jwt() -> 'user_metadata' ->> 'name', ''));
    v_avatar text := btrim(coalesce(p_avatar_url, auth.jwt() -> 'user_metadata' ->> 'avatar_url', auth.jwt() -> 'user_metadata' ->> 'picture', ''));
    v_base_user text;
    v_candidate_user text;
    v_site_user public.sl_website_users;
    v_admin public.sl_admin_users;
    v_admin_token text := NULL;
    v_suffix integer := 0;
BEGIN
    IF v_uid IS NULL OR v_email = '' THEN
        RETURN jsonb_build_object('ok', false, 'message', 'No authenticated Google session.');
    END IF;

    SELECT * INTO v_site_user
    FROM public.sl_website_users
    WHERE auth_uid = v_uid OR lower(email) = v_email
    LIMIT 1;

    IF NOT FOUND THEN
        v_base_user := regexp_replace(lower(split_part(v_email, '@', 1)), '[^a-z0-9._-]', '', 'g');
        IF char_length(v_base_user) < 3 THEN v_base_user := 'user_' || substr(replace(v_uid::text, '-', ''), 1, 6); END IF;
        v_candidate_user := left(v_base_user, 26);
        WHILE EXISTS (SELECT 1 FROM public.sl_website_users WHERE lower(username) = lower(v_candidate_user)) LOOP
            v_suffix := v_suffix + 1;
            v_candidate_user := left(v_base_user, 22) || '_' || v_suffix::text;
        END LOOP;

        INSERT INTO public.sl_website_users (auth_uid, email, username, full_name, avatar_url, provider, last_login_at)
        VALUES (
            v_uid,
            v_email,
            v_candidate_user,
            coalesce(nullif(v_name, ''), split_part(v_email, '@', 1)),
            v_avatar,
            'google',
            now()
        )
        RETURNING * INTO v_site_user;
    ELSE
        UPDATE public.sl_website_users
        SET
            auth_uid = coalesce(auth_uid, v_uid),
            full_name = CASE WHEN v_name <> '' THEN v_name ELSE full_name END,
            avatar_url = CASE WHEN v_avatar <> '' THEN v_avatar ELSE avatar_url END,
            provider = CASE WHEN password_hash IS NULL OR password_hash = '' THEN 'google' ELSE provider END,
            last_login_at = now(),
            updated_at = now()
        WHERE id = v_site_user.id
        RETURNING * INTO v_site_user;
    END IF;

    v_admin := public._resolve_admin_for_website_user(v_site_user);
    IF v_admin.id IS NOT NULL THEN
        v_admin_token := encode(gen_random_bytes(32), 'hex');
        INSERT INTO public.sl_admin_sessions (token, admin_id, session_type, expires_at)
        VALUES (v_admin_token, v_admin.id, 'account', now() + interval '24 hours');
    END IF;

    RETURN jsonb_build_object(
        'ok', true,
        'user', public._website_user_json(v_site_user),
        'admin_token', v_admin_token,
        'session_type', CASE WHEN v_admin_token IS NOT NULL THEN 'account' ELSE NULL END,
        'admin', CASE WHEN v_admin.id IS NOT NULL THEN public._admin_json(v_admin) ELSE NULL END
    );
END;
$$;

CREATE OR REPLACE FUNCTION public.verify_website_user_session(p_user_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_sess public.sl_website_sessions;
    v_site_user public.sl_website_users;
    v_admin public.sl_admin_users;
    v_admin_token text := NULL;
BEGIN
    IF NULLIF(btrim(coalesce(p_user_token, '')), '') IS NULL THEN
        RETURN jsonb_build_object('ok', false);
    END IF;

    DELETE FROM public.sl_website_sessions WHERE expires_at < now();

    SELECT * INTO v_sess
    FROM public.sl_website_sessions
    WHERE token = btrim(p_user_token) AND expires_at > now();

    IF NOT FOUND THEN
        RETURN jsonb_build_object('ok', false);
    END IF;

    SELECT * INTO v_site_user FROM public.sl_website_users WHERE id = v_sess.user_id;
    IF NOT FOUND OR NOT v_site_user.is_active THEN
        RETURN jsonb_build_object('ok', false);
    END IF;

    v_admin := public._resolve_admin_for_website_user(v_site_user);
    IF v_admin.id IS NOT NULL THEN
        v_admin_token := encode(gen_random_bytes(32), 'hex');
        INSERT INTO public.sl_admin_sessions (token, admin_id, session_type, expires_at)
        VALUES (v_admin_token, v_admin.id, 'account', now() + interval '24 hours');
    END IF;

    RETURN jsonb_build_object(
        'ok', true,
        'user', public._website_user_json(v_site_user),
        'admin_token', v_admin_token,
        'session_type', CASE WHEN v_admin_token IS NOT NULL THEN 'account' ELSE NULL END,
        'admin', CASE WHEN v_admin.id IS NOT NULL THEN public._admin_json(v_admin) ELSE NULL END
    );
END;
$$;

CREATE OR REPLACE FUNCTION public.website_user_logout(p_user_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    DELETE FROM public.sl_website_sessions WHERE token = btrim(coalesce(p_user_token, ''));
    RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_panel_login(
    p_username text,
    p_password text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_user text := lower(btrim(coalesce(p_username, '')));
    v_pass text := coalesce(p_password, '');
    v_secret public.sl_admin_secrets;
    v_admin public.sl_admin_users;
    v_token text;
    v_panel_user text;
BEGIN
    SELECT * INTO v_secret FROM public.sl_admin_secrets WHERE id = 'panel' LIMIT 1;
    v_panel_user := coalesce(v_secret.panel_username, 'adminpanel');

    -- 1. Check dedicated Admin Panel credentials first -> logs in as Super Admin session
    IF FOUND AND lower(v_secret.panel_username) = v_user AND v_secret.panel_password_hash = crypt(v_pass, v_secret.panel_password_hash) THEN
        SELECT * INTO v_admin FROM public.sl_admin_users WHERE is_super_admin = true ORDER BY created_at ASC LIMIT 1;
        IF NOT FOUND THEN
            RETURN jsonb_build_object('ok', false, 'message', 'Primary super admin record missing.');
        END IF;
    ELSE
        -- 2. Also allow an active Admin User who has 'admin_panel_access' enabled
        SELECT * INTO v_admin FROM public.sl_admin_users WHERE lower(username) = v_user LIMIT 1;
        IF NOT FOUND OR v_admin.password_hash <> crypt(v_pass, v_admin.password_hash) THEN
            RETURN jsonb_build_object('ok', false, 'message', 'Invalid Admin Panel username or password.');
        END IF;
        IF NOT v_admin.is_active THEN
            RETURN jsonb_build_object('ok', false, 'message', 'This admin account is disabled.');
        END IF;
        IF NOT v_admin.is_super_admin AND coalesce((v_admin.services ->> 'admin_panel_access')::boolean, false) IS NOT TRUE THEN
            RETURN jsonb_build_object('ok', false, 'message', 'Admin Panel access is not enabled for this admin.');
        END IF;
    END IF;

    v_token := encode(gen_random_bytes(32), 'hex');
    INSERT INTO public.sl_admin_sessions (token, admin_id, session_type, expires_at)
    VALUES (v_token, v_admin.id, 'panel', now() + interval '24 hours');

    RETURN jsonb_build_object(
        'ok', true,
        'token', v_token,
        'session_type', 'panel',
        'panel_username', v_panel_user,
        'admin', jsonb_build_object(
            'id', v_admin.id,
            'username', v_admin.username,
            'display_name', v_admin.display_name,
            'role_label', v_admin.role_label,
            'is_super_admin', v_admin.is_super_admin,
            'services', v_admin.services
        )
    );
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_verify_session(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_sess public.sl_admin_sessions;
    v_panel_user text;
BEGIN
    v_admin := public._verify_admin_session(p_token, NULL);
    SELECT * INTO v_sess FROM public.sl_admin_sessions WHERE token = btrim(p_token);
    SELECT panel_username INTO v_panel_user FROM public.sl_admin_secrets WHERE id = 'panel';

    RETURN jsonb_build_object(
        'ok', true,
        'session_type', v_sess.session_type,
        'panel_username', coalesce(v_panel_user, 'adminpanel'),
        'admin', public._admin_json(v_admin)
    );
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('ok', false, 'message', SQLERRM);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_logout(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    DELETE FROM public.sl_admin_sessions WHERE token = btrim(coalesce(p_token, ''));
    RETURN jsonb_build_object('ok', true);
END;
$$;

-- 8. Credentials Management RPCs (Admin Panel & Admin Account)
CREATE OR REPLACE FUNCTION public.admin_update_panel_credentials(
    p_token text,
    p_current_password text,
    p_new_username text,
    p_new_password text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_secret public.sl_admin_secrets;
    v_new_user text := btrim(coalesce(p_new_username, ''));
    v_new_pass text := coalesce(p_new_password, '');
BEGIN
    v_admin := public._verify_admin_session(p_token, 'manage_admins');
    SELECT * INTO v_secret FROM public.sl_admin_secrets WHERE id = 'panel';

    IF NOT v_admin.is_super_admin THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Only Super Admin can change Admin Panel credentials.');
    END IF;

    IF v_secret.panel_password_hash <> crypt(coalesce(p_current_password, ''), v_secret.panel_password_hash) THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Current Admin Panel password is incorrect.');
    END IF;

    IF char_length(v_new_user) < 3 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Panel username must be at least 3 characters.');
    END IF;

    IF v_new_pass <> '' AND char_length(v_new_pass) < 6 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'New password must be at least 6 characters.');
    END IF;

    UPDATE public.sl_admin_secrets
    SET
        panel_username = v_new_user,
        panel_password_hash = CASE WHEN v_new_pass <> '' THEN crypt(v_new_pass, gen_salt('bf', 10)) ELSE panel_password_hash END,
        updated_at = now()
    WHERE id = 'panel';

    RETURN jsonb_build_object('ok', true, 'panel_username', v_new_user, 'message', 'Admin Panel credentials updated.');
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_update_account_credentials(
    p_token text,
    p_current_password text,
    p_new_username text,
    p_new_password text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_new_user text := btrim(coalesce(p_new_username, ''));
    v_new_pass text := coalesce(p_new_password, '');
BEGIN
    v_admin := public._verify_admin_session(p_token, NULL);

    IF v_admin.password_hash <> crypt(coalesce(p_current_password, ''), v_admin.password_hash) THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Current Admin Account password is incorrect.');
    END IF;

    IF char_length(v_new_user) < 3 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Username must be at least 3 characters.');
    END IF;

    IF EXISTS (SELECT 1 FROM public.sl_admin_users WHERE lower(username) = lower(v_new_user) AND id <> v_admin.id) THEN
        RETURN jsonb_build_object('ok', false, 'message', 'That username is already in use.');
    END IF;

    IF v_new_pass <> '' AND char_length(v_new_pass) < 6 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'New password must be at least 6 characters.');
    END IF;

    UPDATE public.sl_admin_users
    SET
        username = v_new_user,
        password_hash = CASE WHEN v_new_pass <> '' THEN crypt(v_new_pass, gen_salt('bf', 10)) ELSE password_hash END,
        updated_at = now()
    WHERE id = v_admin.id;

    RETURN jsonb_build_object('ok', true, 'username', v_new_user, 'message', 'Admin Account credentials updated.');
END;
$$;

-- 9. Sub-Admin Users & Website Users CRUD RPCs
CREATE OR REPLACE FUNCTION public.admin_list_users(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_rows jsonb;
    v_web_rows jsonb;
BEGIN
    v_admin := public._verify_admin_session(p_token, 'manage_admins');
    SELECT coalesce(jsonb_agg(
        jsonb_build_object(
            'id', u.id,
            'username', u.username,
            'email', coalesce(u.email, ''),
            'website_user_id', u.website_user_id,
            'display_name', u.display_name,
            'role_label', u.role_label,
            'is_super_admin', u.is_super_admin,
            'is_active', u.is_active,
            'has_password', (u.password_hash IS NOT NULL AND u.password_hash <> ''),
            'services', u.services,
            'created_at', u.created_at
        ) ORDER BY u.is_super_admin DESC, u.created_at ASC
    ), '[]'::jsonb)
    INTO v_rows
    FROM public.sl_admin_users u;

    SELECT coalesce(jsonb_agg(
        jsonb_build_object(
            'id', w.id,
            'email', w.email,
            'username', coalesce(w.username, ''),
            'full_name', coalesce(nullif(w.full_name, ''), split_part(w.email, '@', 1)),
            'avatar_url', coalesce(w.avatar_url, ''),
            'provider', coalesce(w.provider, 'email'),
            'is_active', w.is_active,
            'last_login_at', w.last_login_at,
            'created_at', w.created_at,
            'admin_id', (
                SELECT a.id FROM public.sl_admin_users a
                WHERE a.website_user_id = w.id
                   OR (NULLIF(btrim(coalesce(a.email, '')), '') IS NOT NULL AND lower(btrim(a.email)) = lower(w.email))
                LIMIT 1
            )
        ) ORDER BY w.last_login_at DESC
    ), '[]'::jsonb)
    INTO v_web_rows
    FROM public.sl_website_users w;

    RETURN jsonb_build_object('ok', true, 'users', v_rows, 'website_users', v_web_rows);
END;
$$;

DROP FUNCTION IF EXISTS public.admin_upsert_user(text, uuid, text, text, text, text, boolean, jsonb);
CREATE OR REPLACE FUNCTION public.admin_upsert_user(
    p_token text,
    p_id uuid DEFAULT NULL,
    p_username text DEFAULT '',
    p_display_name text DEFAULT '',
    p_password text DEFAULT '',
    p_role_label text DEFAULT 'Moderator',
    p_is_active boolean DEFAULT true,
    p_services jsonb DEFAULT '{}'::jsonb,
    p_email text DEFAULT NULL,
    p_website_user_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_caller public.sl_admin_users;
    v_user text := btrim(coalesce(p_username, ''));
    v_email text := NULLIF(lower(btrim(coalesce(p_email, ''))), '');
    v_disp text := btrim(coalesce(p_display_name, ''));
    v_pass text := coalesce(p_password, '');
    v_role text := COALESCE(NULLIF(btrim(coalesce(p_role_label, '')), ''), 'Moderator');
    v_web_user public.sl_website_users;
    v_web_uid uuid := p_website_user_id;
    v_target public.sl_admin_users;
BEGIN
    v_caller := public._verify_admin_session(p_token, 'manage_admins');

    IF v_web_uid IS NOT NULL THEN
        SELECT * INTO v_web_user FROM public.sl_website_users WHERE id = v_web_uid;
        IF FOUND THEN
            v_email := COALESCE(v_email, lower(v_web_user.email));
            IF v_user = '' THEN
                v_user := COALESCE(NULLIF(btrim(v_web_user.username), ''), split_part(v_web_user.email, '@', 1));
            END IF;
            IF v_disp = '' THEN
                v_disp := COALESCE(NULLIF(btrim(v_web_user.full_name), ''), v_user);
            END IF;
        END IF;
    ELSIF v_email IS NOT NULL THEN
        SELECT * INTO v_web_user FROM public.sl_website_users WHERE lower(email) = v_email LIMIT 1;
        IF FOUND THEN
            v_web_uid := v_web_user.id;
        END IF;
    END IF;

    IF v_user = '' AND v_email IS NOT NULL THEN
        v_user := split_part(v_email, '@', 1);
    END IF;

    IF char_length(v_user) < 3 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Admin username must be at least 3 characters.');
    END IF;
    IF char_length(v_disp) < 2 THEN
        v_disp := v_user;
    END IF;

    IF p_id IS NULL THEN
        -- Password is required only when creating a standalone username-only admin (not linked to a Website/Google user)
        IF v_web_uid IS NULL AND v_email IS NULL AND char_length(v_pass) < 6 THEN
            RETURN jsonb_build_object('ok', false, 'message', 'Password (min 6 chars) or a linked Website/Google Email is required.');
        END IF;
        IF v_pass <> '' AND char_length(v_pass) < 6 THEN
            RETURN jsonb_build_object('ok', false, 'message', 'Password must be at least 6 characters.');
        END IF;
        IF EXISTS (SELECT 1 FROM public.sl_admin_users WHERE lower(username) = lower(v_user)) THEN
            RETURN jsonb_build_object('ok', false, 'message', 'Admin username already exists.');
        END IF;
        IF v_email IS NOT NULL AND EXISTS (SELECT 1 FROM public.sl_admin_users WHERE lower(email) = v_email) THEN
            RETURN jsonb_build_object('ok', false, 'message', 'An admin entry with that email already exists.');
        END IF;

        INSERT INTO public.sl_admin_users (
            username, email, website_user_id, display_name, password_hash,
            role_label, is_super_admin, is_active, services
        )
        VALUES (
            v_user,
            v_email,
            v_web_uid,
            v_disp,
            CASE WHEN v_pass <> '' THEN crypt(v_pass, gen_salt('bf', 10)) ELSE NULL END,
            v_role,
            false,
            coalesce(p_is_active, true),
            coalesce(p_services, '{}'::jsonb)
        )
        RETURNING * INTO v_target;
    ELSE
        SELECT * INTO v_target FROM public.sl_admin_users WHERE id = p_id;
        IF NOT FOUND THEN
            RETURN jsonb_build_object('ok', false, 'message', 'Admin user not found.');
        END IF;
        IF v_target.is_super_admin AND NOT v_caller.is_super_admin THEN
            RETURN jsonb_build_object('ok', false, 'message', 'Cannot modify Super Admin.');
        END IF;
        IF EXISTS (SELECT 1 FROM public.sl_admin_users WHERE lower(username) = lower(v_user) AND id <> p_id) THEN
            RETURN jsonb_build_object('ok', false, 'message', 'Another admin already uses that username.');
        END IF;
        IF v_email IS NOT NULL AND EXISTS (SELECT 1 FROM public.sl_admin_users WHERE lower(email) = v_email AND id <> p_id) THEN
            RETURN jsonb_build_object('ok', false, 'message', 'Another admin already uses that email.');
        END IF;
        IF v_pass <> '' AND char_length(v_pass) < 6 THEN
            RETURN jsonb_build_object('ok', false, 'message', 'New password must be at least 6 characters.');
        END IF;

        UPDATE public.sl_admin_users
        SET
            username = v_user,
            email = v_email,
            website_user_id = COALESCE(v_web_uid, website_user_id),
            display_name = v_disp,
            password_hash = CASE WHEN v_pass <> '' THEN crypt(v_pass, gen_salt('bf', 10)) ELSE password_hash END,
            role_label = CASE WHEN is_super_admin THEN role_label ELSE v_role END,
            is_active = CASE WHEN is_super_admin THEN true ELSE coalesce(p_is_active, true) END,
            services = CASE WHEN is_super_admin THEN services ELSE coalesce(p_services, '{}'::jsonb) END,
            updated_at = now()
        WHERE id = p_id
        RETURNING * INTO v_target;
    END IF;

    RETURN jsonb_build_object('ok', true, 'user', public._admin_json(v_target));
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_delete_user(p_token text, p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_caller public.sl_admin_users;
    v_target public.sl_admin_users;
BEGIN
    v_caller := public._verify_admin_session(p_token, 'manage_admins');
    SELECT * INTO v_target FROM public.sl_admin_users WHERE id = p_id;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Admin user not found.');
    END IF;
    IF v_target.is_super_admin THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Primary Super Admin cannot be deleted.');
    END IF;
    IF v_target.id = v_caller.id THEN
        RETURN jsonb_build_object('ok', false, 'message', 'You cannot delete your own currently logged-in account.');
    END IF;

    DELETE FROM public.sl_admin_users WHERE id = p_id;
    RETURN jsonb_build_object('ok', true, 'message', 'Admin user deleted.');
END;
$$;

-- 10. Site Config Save RPC
CREATE OR REPLACE FUNCTION public.admin_save_site_config(
    p_token text,
    p_config jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_existing jsonb;
    v_merged jsonb;
BEGIN
    v_admin := public._verify_admin_session(p_token, NULL);
    IF NOT v_admin.is_super_admin
       AND coalesce((v_admin.services ->> 'site_customize')::boolean, false) IS NOT TRUE
       AND coalesce((v_admin.services ->> 'access_controls')::boolean, false) IS NOT TRUE THEN
        RETURN jsonb_build_object('ok', false, 'message', 'You do not have permission to save site settings.');
    END IF;

    SELECT config INTO v_existing FROM public.sl_site_config WHERE id = 'main';
    v_merged := coalesce(v_existing, '{}'::jsonb) || coalesce(p_config, '{}'::jsonb);

    INSERT INTO public.sl_site_config (id, config, updated_at)
    VALUES ('main', v_merged, now())
    ON CONFLICT (id) DO UPDATE SET config = EXCLUDED.config, updated_at = now();

    RETURN jsonb_build_object('ok', true, 'config', v_merged);
END;
$$;

-- 11. Admin Product Management (Delete, Barcode Edit, Verify)
CREATE OR REPLACE FUNCTION public.admin_delete_product(
    p_token text,
    p_barcode text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_bc text := btrim(coalesce(p_barcode, ''));
BEGIN
    v_admin := public._verify_admin_session(p_token, 'product_delete');

    DELETE FROM public.sl_products WHERE barcode = v_bc;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Product not found.');
    END IF;

    RETURN jsonb_build_object('ok', true, 'barcode', v_bc, 'message', 'Product deleted permanently.');
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_update_product(
    p_token text,
    p_old_barcode text,
    p_new_barcode text,
    p_name text,
    p_brand text DEFAULT '',
    p_category text DEFAULT 'General',
    p_size text DEFAULT '',
    p_unit text DEFAULT 'Pcs',
    p_description text DEFAULT '',
    p_image_url text DEFAULT NULL,
    p_mrp numeric DEFAULT NULL,
    p_country text DEFAULT 'Sri Lanka',
    p_verified boolean DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_old_bc text := btrim(coalesce(p_old_barcode, ''));
    v_new_bc text := btrim(coalesce(p_new_barcode, ''));
    v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
    v_updated public.sl_products;
BEGIN
    v_admin := public._verify_admin_session(p_token, 'product_edit');

    IF v_new_bc !~ '^[A-Za-z0-9 ._/+*$%-]{3,64}$' THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Barcode must be 3 to 64 characters (digits, letters, spaces, or - _ . /).');
    END IF;

    IF v_new_bc <> v_old_bc THEN
        IF NOT v_admin.is_super_admin AND coalesce((v_admin.services ->> 'product_edit_barcode')::boolean, false) IS NOT TRUE THEN
            RETURN jsonb_build_object('ok', false, 'message', 'Barcode editing permission is not enabled for your admin account.');
        END IF;
        IF EXISTS (SELECT 1 FROM public.sl_products WHERE barcode = v_new_bc) THEN
            RETURN jsonb_build_object('ok', false, 'message', 'Another product already uses barcode ' || v_new_bc || '.');
        END IF;
    END IF;

    IF char_length(v_name) < 2 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Product name must be at least 2 characters.');
    END IF;

    UPDATE public.sl_products
    SET
        barcode = v_new_bc,
        name = left(v_name, 180),
        brand = left(btrim(coalesce(p_brand, '')), 100),
        category = COALESCE(NULLIF(left(btrim(coalesce(p_category, '')), 80), ''), 'General'),
        size = left(btrim(coalesce(p_size, '')), 60),
        unit = COALESCE(NULLIF(left(btrim(coalesce(p_unit, '')), 24), ''), 'Pcs'),
        description = left(btrim(coalesce(p_description, '')), 500),
        image_url = CASE WHEN p_image_url IS NOT NULL AND btrim(p_image_url) <> '' THEN left(btrim(p_image_url), 600) ELSE image_url END,
        mrp = CASE WHEN p_mrp IS NOT NULL AND p_mrp > 0 THEN p_mrp ELSE NULL END,
        country = COALESCE(NULLIF(left(btrim(coalesce(p_country, '')), 60), ''), 'Sri Lanka'),
        verified = CASE WHEN p_verified IS NOT NULL THEN p_verified ELSE verified END,
        updated_at = now()
    WHERE barcode = v_old_bc
    RETURNING * INTO v_updated;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Original product not found.');
    END IF;

    -- Keep managed taxonomy synced (case-insensitive guard avoids creating duplicate-case rows)
    IF NULLIF(v_updated.category, '') IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM public.sl_categories WHERE lower(btrim(name)) = lower(btrim(v_updated.category))) THEN
        INSERT INTO public.sl_categories (name, short_label) VALUES (v_updated.category, v_updated.category) ON CONFLICT DO NOTHING;
    END IF;
    IF NULLIF(v_updated.brand, '') IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM public.sl_brands WHERE lower(btrim(name)) = lower(btrim(v_updated.brand))) THEN
        INSERT INTO public.sl_brands (name) VALUES (v_updated.brand) ON CONFLICT DO NOTHING;
    END IF;

    RETURN jsonb_build_object('ok', true, 'product', to_jsonb(v_updated));
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_toggle_product_verified(
    p_token text,
    p_barcode text,
    p_verified boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_updated public.sl_products;
BEGIN
    v_admin := public._verify_admin_session(p_token, 'product_verify');
    UPDATE public.sl_products SET verified = coalesce(p_verified, true), updated_at = now()
    WHERE barcode = btrim(coalesce(p_barcode, ''))
    RETURNING * INTO v_updated;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Product not found.');
    END IF;
    RETURN jsonb_build_object('ok', true, 'product', to_jsonb(v_updated));
END;
$$;

-- 12. Category Management RPCs (Strictly Block Delete if >= 1 Product Assigned)
CREATE OR REPLACE FUNCTION public.admin_create_category(
    p_token text,
    p_name text,
    p_short_label text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
    v_short text := regexp_replace(btrim(coalesce(p_short_label, '')), '\s+', ' ', 'g');
    v_row public.sl_categories;
BEGIN
    v_admin := public._verify_admin_session(p_token, 'category_add');
    IF char_length(v_name) < 2 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Category name must be at least 2 characters.');
    END IF;
    IF EXISTS (SELECT 1 FROM public.sl_categories WHERE lower(name) = lower(v_name)) THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Category "' || v_name || '" already exists.');
    END IF;
    INSERT INTO public.sl_categories (name, short_label)
    VALUES (left(v_name, 80), COALESCE(NULLIF(left(v_short, 40), ''), left(v_name, 80)))
    RETURNING * INTO v_row;
    RETURN jsonb_build_object('ok', true, 'category', to_jsonb(v_row));
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_rename_category(
    p_token text,
    p_old_name text,
    p_new_name text,
    p_short_label text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_old text := regexp_replace(btrim(coalesce(p_old_name, '')), '\s+', ' ', 'g');
    v_new text := regexp_replace(btrim(coalesce(p_new_name, '')), '\s+', ' ', 'g');
    v_short text := regexp_replace(btrim(coalesce(p_short_label, '')), '\s+', ' ', 'g');
    v_target_id uuid;
    v_affected integer := 0;
BEGIN
    v_admin := public._verify_admin_session(p_token, 'category_edit');
    IF char_length(v_new) < 2 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Category name must be at least 2 characters.');
    END IF;

    IF lower(v_old) <> lower(v_new) AND EXISTS (SELECT 1 FROM public.sl_categories WHERE lower(btrim(name)) = lower(v_new)) THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Another category named "' || v_new || '" already exists.');
    END IF;

    SELECT id INTO v_target_id
    FROM public.sl_categories
    WHERE lower(btrim(name)) = lower(v_old)
    ORDER BY (name = v_old) DESC, (btrim(short_label) <> '') DESC, created_at ASC, id ASC
    LIMIT 1;

    IF v_target_id IS NOT NULL THEN
        DELETE FROM public.sl_categories
        WHERE lower(btrim(name)) = lower(v_old)
          AND id <> v_target_id;

        UPDATE public.sl_categories
        SET name = left(v_new, 80),
            short_label = COALESCE(NULLIF(left(v_short, 40), ''), left(v_new, 80))
        WHERE id = v_target_id;
    ELSE
        INSERT INTO public.sl_categories (name, short_label)
        VALUES (left(v_new, 80), COALESCE(NULLIF(left(v_short, 40), ''), left(v_new, 80)))
        ON CONFLICT DO NOTHING;
    END IF;

    UPDATE public.sl_products
    SET category = left(v_new, 80), updated_at = now()
    WHERE lower(btrim(category)) = lower(v_old)
      AND category IS DISTINCT FROM left(v_new, 80);
    GET DIAGNOSTICS v_affected = ROW_COUNT;

    RETURN jsonb_build_object('ok', true, 'updated_products', v_affected, 'name', left(v_new, 80));
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_delete_category(
    p_token text,
    p_name text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_name text := btrim(coalesce(p_name, ''));
    v_cnt integer := 0;
BEGIN
    v_admin := public._verify_admin_session(p_token, 'category_delete');

    SELECT count(*)::integer INTO v_cnt
    FROM public.sl_products
    WHERE lower(btrim(category)) = lower(v_name);

    IF v_cnt > 0 THEN
        RETURN jsonb_build_object(
            'ok', false,
            'error', 'CATEGORY_IN_USE',
            'count', v_cnt,
            'message', format('Cannot delete "%s": %s product(s) are assigned to this category.', v_name, v_cnt)
        );
    END IF;

    DELETE FROM public.sl_categories WHERE lower(name) = lower(v_name);
    RETURN jsonb_build_object('ok', true, 'message', format('Category "%s" deleted.', v_name));
END;
$$;

-- 13. Brand Management RPCs (With Logo Upload URL & Protected Delete)
DROP FUNCTION IF EXISTS public.admin_create_brand(text, text);
CREATE OR REPLACE FUNCTION public.admin_create_brand(
    p_token text,
    p_name text,
    p_logo_url text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
    v_logo text := left(btrim(coalesce(p_logo_url, '')), 600);
    v_row public.sl_brands;
BEGIN
    v_admin := public._verify_admin_session(p_token, 'brand_add');
    IF char_length(v_name) < 2 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Brand name must be at least 2 characters.');
    END IF;
    IF EXISTS (SELECT 1 FROM public.sl_brands WHERE lower(name) = lower(v_name)) THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Brand "' || v_name || '" already exists.');
    END IF;
    INSERT INTO public.sl_brands (name, logo_url) VALUES (left(v_name, 100), v_logo) RETURNING * INTO v_row;
    RETURN jsonb_build_object('ok', true, 'brand', to_jsonb(v_row));
END;
$$;

DROP FUNCTION IF EXISTS public.admin_rename_brand(text, text, text);
CREATE OR REPLACE FUNCTION public.admin_rename_brand(
    p_token text,
    p_old_name text,
    p_new_name text,
    p_logo_url text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_old text := regexp_replace(btrim(coalesce(p_old_name, '')), '\s+', ' ', 'g');
    v_new text := regexp_replace(btrim(coalesce(p_new_name, '')), '\s+', ' ', 'g');
    v_logo text := CASE WHEN p_logo_url IS NULL THEN NULL ELSE left(btrim(p_logo_url), 600) END;
    v_target_id uuid;
    v_best_logo text := '';
    v_affected integer := 0;
BEGIN
    v_admin := public._verify_admin_session(p_token, 'brand_edit');
    IF char_length(v_new) < 2 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Brand name must be at least 2 characters.');
    END IF;

    IF lower(v_old) <> lower(v_new) AND EXISTS (SELECT 1 FROM public.sl_brands WHERE lower(btrim(name)) = lower(v_new)) THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Another brand named "' || v_new || '" already exists.');
    END IF;

    SELECT id INTO v_target_id
    FROM public.sl_brands
    WHERE lower(btrim(name)) = lower(v_old)
    ORDER BY (logo_url LIKE 'https://%') DESC, (btrim(logo_url) <> '') DESC, (name = v_old) DESC, created_at ASC, id ASC
    LIMIT 1;

    IF v_target_id IS NOT NULL THEN
        SELECT coalesce(max(NULLIF(btrim(logo_url), '')), '') INTO v_best_logo
        FROM public.sl_brands
        WHERE lower(btrim(name)) = lower(v_old);

        DELETE FROM public.sl_brands
        WHERE lower(btrim(name)) = lower(v_old)
          AND id <> v_target_id;

        UPDATE public.sl_brands
        SET name = left(v_new, 100),
            logo_url = COALESCE(v_logo, NULLIF(btrim(logo_url), ''), v_best_logo, '')
        WHERE id = v_target_id;
    ELSE
        INSERT INTO public.sl_brands (name, logo_url)
        VALUES (left(v_new, 100), coalesce(v_logo, ''))
        ON CONFLICT DO NOTHING;
    END IF;

    IF v_old IS DISTINCT FROM left(v_new, 100) THEN
        UPDATE public.sl_products
        SET brand = left(v_new, 100), updated_at = now()
        WHERE lower(btrim(brand)) = lower(v_old)
          AND brand IS DISTINCT FROM left(v_new, 100);
        GET DIAGNOSTICS v_affected = ROW_COUNT;
    END IF;

    RETURN jsonb_build_object('ok', true, 'updated_products', v_affected, 'name', left(v_new, 100));
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_delete_brand(
    p_token text,
    p_name text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_name text := btrim(coalesce(p_name, ''));
    v_cnt integer := 0;
BEGIN
    v_admin := public._verify_admin_session(p_token, 'brand_delete');

    SELECT count(*)::integer INTO v_cnt
    FROM public.sl_products
    WHERE lower(btrim(brand)) = lower(v_name);

    IF v_cnt > 0 THEN
        RETURN jsonb_build_object(
            'ok', false,
            'error', 'BRAND_IN_USE',
            'count', v_cnt,
            'message', format('Cannot delete "%s": %s product(s) are assigned to this brand.', v_name, v_cnt)
        );
    END IF;

    DELETE FROM public.sl_brands WHERE lower(name) = lower(v_name);
    RETURN jsonb_build_object('ok', true, 'message', format('Brand "%s" deleted.', v_name));
END;
$$;

-- 13b. Public / Logged-in Brand Edit RPC (Enforces Super Admin's Brand Edit Access Rules)
DROP FUNCTION IF EXISTS public.public_update_brand(text, text, text, text);
CREATE OR REPLACE FUNCTION public.public_update_brand(
    p_old_name text,
    p_new_name text,
    p_logo_url text DEFAULT NULL,
    p_user_token text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_old text := regexp_replace(btrim(coalesce(p_old_name, '')), '\s+', ' ', 'g');
    v_new text := regexp_replace(btrim(coalesce(p_new_name, '')), '\s+', ' ', 'g');
    v_logo text := CASE WHEN p_logo_url IS NULL THEN NULL ELSE left(btrim(p_logo_url), 600) END;
    v_cfg jsonb;
    v_allow_edit boolean;
    v_audience text;
    v_is_logged_in boolean := false;
    v_target_id uuid;
    v_best_logo text := '';
    v_affected integer := 0;
BEGIN
    SELECT config INTO v_cfg FROM public.sl_site_config WHERE id = 'main';
    v_allow_edit := coalesce((v_cfg ->> 'allow_brand_edit')::boolean, true);
    v_audience := coalesce(v_cfg ->> 'brand_edit_audience', 'admin_only');
    v_is_logged_in := (auth.uid() IS NOT NULL) OR EXISTS (
        SELECT 1 FROM public.sl_website_sessions s
        JOIN public.sl_website_users u ON u.id = s.user_id
        WHERE s.token = btrim(coalesce(p_user_token, ''))
          AND s.expires_at > now()
          AND u.is_active = true
    );

    IF NOT v_allow_edit THEN
        RETURN jsonb_build_object('ok', false, 'error', 'BRAND_EDIT_DISABLED', 'message', 'Brand editing is currently disabled by administrator.');
    END IF;
    IF v_audience = 'admin_only' THEN
        RETURN jsonb_build_object('ok', false, 'error', 'ADMIN_ONLY', 'message', 'Brand editing is currently restricted to Admin users only.');
    END IF;
    IF v_audience = 'logged_in' AND NOT v_is_logged_in THEN
        RETURN jsonb_build_object('ok', false, 'error', 'LOGIN_REQUIRED', 'message', 'Please sign in to edit brands.');
    END IF;
    IF v_audience = 'guest_only' AND v_is_logged_in THEN
        RETURN jsonb_build_object('ok', false, 'error', 'GUEST_ONLY', 'message', 'Brand editing is currently restricted to guest (unlogged) users.');
    END IF;

    IF char_length(v_new) < 2 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Brand name must be at least 2 characters.');
    END IF;

    IF lower(v_old) <> lower(v_new) AND EXISTS (SELECT 1 FROM public.sl_brands WHERE lower(btrim(name)) = lower(v_new)) THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Another brand named "' || v_new || '" already exists.');
    END IF;

    SELECT id INTO v_target_id
    FROM public.sl_brands
    WHERE lower(btrim(name)) = lower(v_old)
    ORDER BY (logo_url LIKE 'https://%') DESC, (btrim(logo_url) <> '') DESC, (name = v_old) DESC, created_at ASC, id ASC
    LIMIT 1;

    IF v_target_id IS NOT NULL THEN
        SELECT coalesce(max(NULLIF(btrim(logo_url), '')), '') INTO v_best_logo
        FROM public.sl_brands
        WHERE lower(btrim(name)) = lower(v_old);

        DELETE FROM public.sl_brands
        WHERE lower(btrim(name)) = lower(v_old)
          AND id <> v_target_id;

        UPDATE public.sl_brands
        SET name = left(v_new, 100),
            logo_url = COALESCE(v_logo, NULLIF(btrim(logo_url), ''), v_best_logo, '')
        WHERE id = v_target_id;
    ELSE
        INSERT INTO public.sl_brands (name, logo_url)
        VALUES (left(v_new, 100), coalesce(v_logo, ''))
        ON CONFLICT DO NOTHING;
    END IF;

    IF v_old IS DISTINCT FROM left(v_new, 100) THEN
        UPDATE public.sl_products
        SET brand = left(v_new, 100), updated_at = now()
        WHERE lower(btrim(brand)) = lower(v_old)
          AND brand IS DISTINCT FROM left(v_new, 100);
        GET DIAGNOSTICS v_affected = ROW_COUNT;
    END IF;

    RETURN jsonb_build_object('ok', true, 'updated_products', v_affected, 'name', left(v_new, 100));
END;
$$;

-- Public Category Create/Edit & Brand Create (enforces sl_site_config access rules)
CREATE OR REPLACE FUNCTION public.public_create_category(
    p_name text,
    p_short_label text DEFAULT '',
    p_user_token text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
    v_short text := regexp_replace(btrim(coalesce(p_short_label, '')), '\s+', ' ', 'g');
    v_cfg jsonb;
    v_allow boolean;
    v_audience text;
    v_is_logged_in boolean := false;
    v_row public.sl_categories;
BEGIN
    SELECT config INTO v_cfg FROM public.sl_site_config WHERE id = 'main';
    v_allow := coalesce((v_cfg ->> 'allow_inline_category_add')::boolean, true);
    v_audience := coalesce(NULLIF(v_cfg ->> 'category_add_audience', ''), 'all');
    v_is_logged_in := (auth.uid() IS NOT NULL) OR EXISTS (
        SELECT 1 FROM public.sl_website_sessions s
        JOIN public.sl_website_users u ON u.id = s.user_id
        WHERE s.token = btrim(coalesce(p_user_token, ''))
          AND s.expires_at > now()
          AND u.is_active = true
    );

    IF NOT v_allow THEN
        RETURN jsonb_build_object('ok', false, 'error', 'CATEGORY_ADD_DISABLED', 'message', 'Adding new categories is currently disabled by administrator.');
    END IF;
    IF v_audience = 'admin_only' THEN
        RETURN jsonb_build_object('ok', false, 'error', 'ADMIN_ONLY', 'message', 'Adding new categories is currently restricted to Admin users only.');
    END IF;
    IF v_audience = 'logged_in' AND NOT v_is_logged_in THEN
        RETURN jsonb_build_object('ok', false, 'error', 'LOGIN_REQUIRED', 'message', 'Please sign in to add categories.');
    END IF;
    IF v_audience = 'guest_only' AND v_is_logged_in THEN
        RETURN jsonb_build_object('ok', false, 'error', 'GUEST_ONLY', 'message', 'Adding new categories is currently restricted to guest (unlogged) users.');
    END IF;

    IF char_length(v_name) < 2 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Category name must be at least 2 characters.');
    END IF;

    SELECT * INTO v_row FROM public.sl_categories WHERE lower(btrim(name)) = lower(v_name) LIMIT 1;
    IF FOUND THEN
        RETURN jsonb_build_object('ok', true, 'existing', true, 'category', to_jsonb(v_row));
    END IF;

    INSERT INTO public.sl_categories (name, short_label)
    VALUES (left(v_name, 80), COALESCE(NULLIF(left(v_short, 40), ''), left(v_name, 80)))
    RETURNING * INTO v_row;

    RETURN jsonb_build_object('ok', true, 'category', to_jsonb(v_row));
END;
$$;

CREATE OR REPLACE FUNCTION public.public_update_category(
    p_old_name text,
    p_new_name text,
    p_short_label text DEFAULT '',
    p_user_token text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_old text := regexp_replace(btrim(coalesce(p_old_name, '')), '\s+', ' ', 'g');
    v_new text := regexp_replace(btrim(coalesce(p_new_name, '')), '\s+', ' ', 'g');
    v_short text := regexp_replace(btrim(coalesce(p_short_label, '')), '\s+', ' ', 'g');
    v_cfg jsonb;
    v_allow_edit boolean;
    v_audience text;
    v_is_logged_in boolean := false;
    v_target_id uuid;
    v_affected integer := 0;
BEGIN
    SELECT config INTO v_cfg FROM public.sl_site_config WHERE id = 'main';
    v_allow_edit := coalesce((v_cfg ->> 'allow_category_edit')::boolean, true);
    v_audience := coalesce(NULLIF(v_cfg ->> 'category_edit_audience', ''), 'admin_only');
    v_is_logged_in := (auth.uid() IS NOT NULL) OR EXISTS (
        SELECT 1 FROM public.sl_website_sessions s
        JOIN public.sl_website_users u ON u.id = s.user_id
        WHERE s.token = btrim(coalesce(p_user_token, ''))
          AND s.expires_at > now()
          AND u.is_active = true
    );

    IF NOT v_allow_edit THEN
        RETURN jsonb_build_object('ok', false, 'error', 'CATEGORY_EDIT_DISABLED', 'message', 'Category editing is currently disabled by administrator.');
    END IF;
    IF v_audience = 'admin_only' THEN
        RETURN jsonb_build_object('ok', false, 'error', 'ADMIN_ONLY', 'message', 'Category editing is currently restricted to Admin users only.');
    END IF;
    IF v_audience = 'logged_in' AND NOT v_is_logged_in THEN
        RETURN jsonb_build_object('ok', false, 'error', 'LOGIN_REQUIRED', 'message', 'Please sign in to edit categories.');
    END IF;
    IF v_audience = 'guest_only' AND v_is_logged_in THEN
        RETURN jsonb_build_object('ok', false, 'error', 'GUEST_ONLY', 'message', 'Category editing is currently restricted to guest (unlogged) users.');
    END IF;

    IF char_length(v_new) < 2 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Category name must be at least 2 characters.');
    END IF;

    IF lower(v_old) <> lower(v_new) AND EXISTS (SELECT 1 FROM public.sl_categories WHERE lower(btrim(name)) = lower(v_new)) THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Another category named "' || v_new || '" already exists.');
    END IF;

    SELECT id INTO v_target_id
    FROM public.sl_categories
    WHERE lower(btrim(name)) = lower(v_old)
    ORDER BY (name = v_old) DESC, (btrim(short_label) <> '') DESC, created_at ASC, id ASC
    LIMIT 1;

    IF v_target_id IS NOT NULL THEN
        DELETE FROM public.sl_categories
        WHERE lower(btrim(name)) = lower(v_old)
          AND id <> v_target_id;

        UPDATE public.sl_categories
        SET name = left(v_new, 80),
            short_label = COALESCE(NULLIF(left(v_short, 40), ''), left(v_new, 80))
        WHERE id = v_target_id;
    ELSE
        INSERT INTO public.sl_categories (name, short_label)
        VALUES (left(v_new, 80), COALESCE(NULLIF(left(v_short, 40), ''), left(v_new, 80)))
        ON CONFLICT DO NOTHING;
    END IF;

    UPDATE public.sl_products
    SET category = left(v_new, 80), updated_at = now()
    WHERE lower(btrim(category)) = lower(v_old)
      AND category IS DISTINCT FROM left(v_new, 80);
    GET DIAGNOSTICS v_affected = ROW_COUNT;

    RETURN jsonb_build_object('ok', true, 'updated_products', v_affected, 'name', left(v_new, 80));
END;
$$;

CREATE OR REPLACE FUNCTION public.public_create_brand(
    p_name text,
    p_logo_url text DEFAULT '',
    p_user_token text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
    v_logo text := left(btrim(coalesce(p_logo_url, '')), 600);
    v_cfg jsonb;
    v_allow boolean;
    v_audience text;
    v_is_logged_in boolean := false;
    v_row public.sl_brands;
BEGIN
    SELECT config INTO v_cfg FROM public.sl_site_config WHERE id = 'main';
    v_allow := coalesce((v_cfg ->> 'allow_inline_brand_add')::boolean, true);
    v_audience := coalesce(NULLIF(v_cfg ->> 'brand_add_audience', ''), 'all');
    v_is_logged_in := (auth.uid() IS NOT NULL) OR EXISTS (
        SELECT 1 FROM public.sl_website_sessions s
        JOIN public.sl_website_users u ON u.id = s.user_id
        WHERE s.token = btrim(coalesce(p_user_token, ''))
          AND s.expires_at > now()
          AND u.is_active = true
    );

    IF NOT v_allow THEN
        RETURN jsonb_build_object('ok', false, 'error', 'BRAND_ADD_DISABLED', 'message', 'Adding new brands is currently disabled by administrator.');
    END IF;
    IF v_audience = 'admin_only' THEN
        RETURN jsonb_build_object('ok', false, 'error', 'ADMIN_ONLY', 'message', 'Adding new brands is currently restricted to Admin users only.');
    END IF;
    IF v_audience = 'logged_in' AND NOT v_is_logged_in THEN
        RETURN jsonb_build_object('ok', false, 'error', 'LOGIN_REQUIRED', 'message', 'Please sign in to add brands.');
    END IF;
    IF v_audience = 'guest_only' AND v_is_logged_in THEN
        RETURN jsonb_build_object('ok', false, 'error', 'GUEST_ONLY', 'message', 'Adding new brands is currently restricted to guest (unlogged) users.');
    END IF;

    IF char_length(v_name) < 2 THEN
        RETURN jsonb_build_object('ok', false, 'message', 'Brand name must be at least 2 characters.');
    END IF;

    SELECT * INTO v_row FROM public.sl_brands WHERE lower(btrim(name)) = lower(v_name) LIMIT 1;
    IF FOUND THEN
        RETURN jsonb_build_object('ok', true, 'existing', true, 'brand', to_jsonb(v_row));
    END IF;

    INSERT INTO public.sl_brands (name, logo_url)
    VALUES (left(v_name, 100), v_logo)
    RETURNING * INTO v_row;

    RETURN jsonb_build_object('ok', true, 'brand', to_jsonb(v_row));
END;
$$;

-- 14. Reports Management RPCs for Admin Panel
CREATE OR REPLACE FUNCTION public.admin_list_reports(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_rows jsonb;
BEGIN
    v_admin := public._verify_admin_session(p_token, 'reports_manage');
    SELECT coalesce(jsonb_agg(
        jsonb_build_object(
            'id', r.id,
            'barcode', r.barcode,
            'product_name', coalesce(p.name, ''),
            'reason', r.reason,
            'suggested_name', r.suggested_name,
            'notes', r.notes,
            'reported_by', r.reported_by,
            'status', r.status,
            'created_at', r.created_at
        ) ORDER BY (r.status = 'pending') DESC, r.created_at DESC
    ), '[]'::jsonb)
    INTO v_rows
    FROM public.sl_product_reports r
    LEFT JOIN public.sl_products p ON p.barcode = r.barcode;

    RETURN jsonb_build_object('ok', true, 'reports', v_rows);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_update_report_status(
    p_token text,
    p_report_id uuid,
    p_status text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
BEGIN
    v_admin := public._verify_admin_session(p_token, 'reports_manage');
    UPDATE public.sl_product_reports
    SET status = CASE WHEN lower(p_status) IN ('pending', 'resolved', 'dismissed') THEN lower(p_status) ELSE 'resolved' END
    WHERE id = p_report_id;
    RETURN jsonb_build_object('ok', true);
END;
$$;

-- 15. Enforce Site Access Control Rules in contribute_sl_product & update_sl_product
DROP FUNCTION IF EXISTS public.contribute_sl_product(text, text, text, text, text, text, text, text, numeric, text, text);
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
    p_source text DEFAULT 'web',
    p_user_token text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_barcode text := btrim(coalesce(p_barcode, ''));
    v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
    v_cat text := COALESCE(NULLIF(left(btrim(coalesce(p_category, '')), 80), ''), 'General');
    v_brand text := left(btrim(coalesce(p_brand, '')), 100);
    v_cfg jsonb;
    v_allow_add boolean;
    v_audience text;
    v_is_logged_in boolean := false;
    v_inserted public.sl_products;
    v_existing public.sl_products;
BEGIN
    SELECT config INTO v_cfg FROM public.sl_site_config WHERE id = 'main';
    v_allow_add := coalesce((v_cfg ->> 'allow_product_add')::boolean, true);
    v_audience := coalesce(v_cfg ->> 'product_add_audience', 'all');
    v_is_logged_in := (auth.uid() IS NOT NULL) OR EXISTS (
        SELECT 1 FROM public.sl_website_sessions s
        JOIN public.sl_website_users u ON u.id = s.user_id
        WHERE s.token = btrim(coalesce(p_user_token, ''))
          AND s.expires_at > now()
          AND u.is_active = true
    );

    IF NOT v_allow_add THEN
        RETURN jsonb_build_object('ok', false, 'error', 'ADD_DISABLED', 'message', 'Adding new products is currently disabled by administrator.');
    END IF;
    IF v_audience = 'admin_only' THEN
        RETURN jsonb_build_object('ok', false, 'error', 'ADMIN_ONLY', 'message', 'Adding products is currently restricted to Admin users only.');
    END IF;
    IF v_audience = 'logged_in' AND NOT v_is_logged_in THEN
        RETURN jsonb_build_object('ok', false, 'error', 'LOGIN_REQUIRED', 'message', 'Please sign in to your account to add products.');
    END IF;
    IF v_audience = 'guest_only' AND v_is_logged_in THEN
        RETURN jsonb_build_object('ok', false, 'error', 'GUEST_ONLY', 'message', 'Product additions are currently restricted to guest (unlogged) users.');
    END IF;

    IF v_barcode !~ '^[A-Za-z0-9 ._/+*$%-]{3,64}$' THEN
        RETURN jsonb_build_object('ok', false, 'error', 'INVALID_BARCODE', 'message', 'Barcode must be 3 to 64 characters (digits, letters, spaces, or - _ . /).');
    END IF;
    IF char_length(v_name) < 2 THEN
        RETURN jsonb_build_object('ok', false, 'error', 'INVALID_NAME', 'message', 'Product name must be at least 2 characters.');
    END IF;

    INSERT INTO public.sl_products (
        barcode, name, brand, category, size, unit,
        description, image_url, mrp, country, source
    )
    VALUES (
        v_barcode,
        left(v_name, 180),
        v_brand,
        v_cat,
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
        IF NOT EXISTS (SELECT 1 FROM public.sl_categories WHERE lower(btrim(name)) = lower(v_cat)) THEN
            INSERT INTO public.sl_categories (name, short_label) VALUES (v_cat, v_cat) ON CONFLICT DO NOTHING;
        END IF;
        IF v_brand <> '' AND NOT EXISTS (SELECT 1 FROM public.sl_brands WHERE lower(btrim(name)) = lower(v_brand)) THEN
            INSERT INTO public.sl_brands (name) VALUES (v_brand) ON CONFLICT DO NOTHING;
        END IF;
        RETURN jsonb_build_object('ok', true, 'inserted', true, 'duplicate', false, 'product', to_jsonb(v_inserted));
    END IF;

    SELECT * INTO v_existing FROM public.sl_products WHERE barcode = v_barcode;
    RETURN jsonb_build_object(
        'ok', true, 'inserted', false, 'duplicate', true,
        'message', 'Product already exists in SL Product Facts. Existing record preserved.',
        'product', to_jsonb(v_existing)
    );
END;
$$;

DROP FUNCTION IF EXISTS public.update_sl_product(text, text, text, text, text, text, text, text, numeric, text);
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
    p_country text DEFAULT 'Sri Lanka',
    p_user_token text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_barcode text := btrim(coalesce(p_barcode, ''));
    v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
    v_cat text := COALESCE(NULLIF(left(btrim(coalesce(p_category, '')), 80), ''), 'General');
    v_brand text := left(btrim(coalesce(p_brand, '')), 100);
    v_cfg jsonb;
    v_allow_edit boolean;
    v_audience text;
    v_is_logged_in boolean := false;
    v_updated public.sl_products;
BEGIN
    SELECT config INTO v_cfg FROM public.sl_site_config WHERE id = 'main';
    v_allow_edit := coalesce((v_cfg ->> 'allow_product_edit')::boolean, true);
    v_audience := coalesce(v_cfg ->> 'product_edit_audience', 'all');
    v_is_logged_in := (auth.uid() IS NOT NULL) OR EXISTS (
        SELECT 1 FROM public.sl_website_sessions s
        JOIN public.sl_website_users u ON u.id = s.user_id
        WHERE s.token = btrim(coalesce(p_user_token, ''))
          AND s.expires_at > now()
          AND u.is_active = true
    );

    IF NOT v_allow_edit THEN
        RETURN jsonb_build_object('ok', false, 'error', 'EDIT_DISABLED', 'message', 'Product editing is currently disabled by administrator.');
    END IF;
    IF v_audience = 'admin_only' THEN
        RETURN jsonb_build_object('ok', false, 'error', 'ADMIN_ONLY', 'message', 'Product editing is currently restricted to Admin users only.');
    END IF;
    IF v_audience = 'logged_in' AND NOT v_is_logged_in THEN
        RETURN jsonb_build_object('ok', false, 'error', 'LOGIN_REQUIRED', 'message', 'Please sign in to your account to edit products.');
    END IF;
    IF v_audience = 'guest_only' AND v_is_logged_in THEN
        RETURN jsonb_build_object('ok', false, 'error', 'GUEST_ONLY', 'message', 'Product editing is currently restricted to guest (unlogged) users.');
    END IF;

    IF v_barcode !~ '^[A-Za-z0-9 ._/+*$%-]{3,64}$' THEN
        RETURN jsonb_build_object('ok', false, 'error', 'INVALID_BARCODE', 'message', 'Barcode must be 3 to 64 characters (digits, letters, spaces, or - _ . /).');
    END IF;
    IF char_length(v_name) < 2 THEN
        RETURN jsonb_build_object('ok', false, 'error', 'INVALID_NAME', 'message', 'Product name must be at least 2 characters.');
    END IF;

    UPDATE public.sl_products
    SET
        name = left(v_name, 180),
        brand = v_brand,
        category = v_cat,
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
        RETURN jsonb_build_object('ok', false, 'error', 'NOT_FOUND', 'message', 'Product barcode not found in SL Product Facts.');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM public.sl_categories WHERE lower(btrim(name)) = lower(v_cat)) THEN
        INSERT INTO public.sl_categories (name, short_label) VALUES (v_cat, v_cat) ON CONFLICT DO NOTHING;
    END IF;
    IF v_brand <> '' AND NOT EXISTS (SELECT 1 FROM public.sl_brands WHERE lower(btrim(name)) = lower(v_brand)) THEN
        INSERT INTO public.sl_brands (name) VALUES (v_brand) ON CONFLICT DO NOTHING;
    END IF;

    RETURN jsonb_build_object('ok', true, 'updated', true, 'product', to_jsonb(v_updated));
END;
$$;

-- 16. Admin Add Product RPC (Bypasses public add restrictions for authenticated Admins)
CREATE OR REPLACE FUNCTION public.admin_contribute_product(
    p_token text,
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
    p_verified boolean DEFAULT true
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_admin public.sl_admin_users;
    v_barcode text := btrim(coalesce(p_barcode, ''));
    v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
    v_cat text := COALESCE(NULLIF(left(btrim(coalesce(p_category, '')), 80), ''), 'General');
    v_brand text := left(btrim(coalesce(p_brand, '')), 100);
    v_inserted public.sl_products;
BEGIN
    v_admin := public._verify_admin_session(p_token, 'product_add');

    IF v_barcode !~ '^[A-Za-z0-9 ._/+*$%-]{3,64}$' THEN
        RETURN jsonb_build_object('ok', false, 'error', 'INVALID_BARCODE', 'message', 'Barcode must be 3 to 64 characters (digits, letters, spaces, or - _ . /).');
    END IF;
    IF char_length(v_name) < 2 THEN
        RETURN jsonb_build_object('ok', false, 'error', 'INVALID_NAME', 'message', 'Product name must be at least 2 characters.');
    END IF;
    IF EXISTS (SELECT 1 FROM public.sl_products WHERE barcode = v_barcode) THEN
        RETURN jsonb_build_object('ok', false, 'error', 'DUPLICATE', 'message', 'Barcode already exists.');
    END IF;

    INSERT INTO public.sl_products (
        barcode, name, brand, category, size, unit,
        description, image_url, mrp, country, source, verified
    )
    VALUES (
        v_barcode, left(v_name, 180), v_brand, v_cat,
        left(btrim(coalesce(p_size, '')), 60),
        COALESCE(NULLIF(left(btrim(coalesce(p_unit, '')), 24), ''), 'Pcs'),
        left(btrim(coalesce(p_description, '')), 500),
        left(btrim(coalesce(p_image_url, '')), 600),
        CASE WHEN p_mrp IS NOT NULL AND p_mrp > 0 THEN p_mrp ELSE NULL END,
        COALESCE(NULLIF(left(btrim(coalesce(p_country, '')), 60), ''), 'Sri Lanka'),
        'admin',
        coalesce(p_verified, true)
    )
    RETURNING * INTO v_inserted;

    IF NOT EXISTS (SELECT 1 FROM public.sl_categories WHERE lower(btrim(name)) = lower(v_cat)) THEN
        INSERT INTO public.sl_categories (name, short_label) VALUES (v_cat, v_cat) ON CONFLICT DO NOTHING;
    END IF;
    IF v_brand <> '' AND NOT EXISTS (SELECT 1 FROM public.sl_brands WHERE lower(btrim(name)) = lower(v_brand)) THEN
        INSERT INTO public.sl_brands (name) VALUES (v_brand) ON CONFLICT DO NOTHING;
    END IF;

    RETURN jsonb_build_object('ok', true, 'inserted', true, 'product', to_jsonb(v_inserted));
END;
$$;

-- 17. Grants
GRANT EXECUTE ON FUNCTION public.admin_account_login(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.website_user_signup(text, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.unified_account_login(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sync_google_user_session(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_website_user_session(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.website_user_logout(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_panel_login(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_verify_session(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_logout(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_panel_credentials(text, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_account_credentials(text, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_users(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_upsert_user(text, uuid, text, text, text, text, boolean, jsonb, text, uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_delete_user(text, uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_save_site_config(text, jsonb) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_delete_product(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_product(text, text, text, text, text, text, text, text, text, text, numeric, text, boolean) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_toggle_product_verified(text, text, boolean) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_create_category(text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_rename_category(text, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_delete_category(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_create_brand(text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_rename_brand(text, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.public_create_category(text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.public_update_category(text, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.public_create_brand(text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.public_update_brand(text, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_delete_brand(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_reports(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_report_status(text, uuid, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.contribute_sl_product(text, text, text, text, text, text, text, text, numeric, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_sl_product(text, text, text, text, text, text, text, text, numeric, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_contribute_product(text, text, text, text, text, text, text, text, text, numeric, text, boolean) TO anon, authenticated;
