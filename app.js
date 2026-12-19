/* ============================================================================
   SL PRODUCT FACTS — Frontend Application Logic
   Zero-dependency ES6+ • Works statically on GitHub Pages / Cloudflare / Local
   ============================================================================ */

(() => {
    'use strict';

    const LS_THEME_KEY = 'SL_FACTS_THEME';
    const LS_CATS_KEY = 'SL_FACTS_CUSTOM_CATEGORIES';
    const LS_BRANDS_KEY = 'SL_FACTS_CUSTOM_BRANDS';
    const LS_USER_SESSION_KEY = 'SL_FACTS_USER_SESSION';
    const LS_ADMIN_SESSION_KEY = 'SL_FACTS_ADMIN_SESSION';
    const LS_SITE_CONFIG_KEY = 'SL_FACTS_SITE_CONFIG_CACHE';

    const DEFAULT_SITE_CONFIG = {
        allow_product_add: true,
        product_add_audience: 'all', // 'all' | 'logged_in' | 'guest_only' | 'admin_only'
        allow_product_edit: true,
        product_edit_audience: 'all', // 'all' | 'logged_in' | 'guest_only' | 'admin_only'
        allow_inline_category_add: true,
        category_add_audience: 'all', // 'all' | 'logged_in' | 'guest_only' | 'admin_only'
        allow_category_edit: true,
        category_edit_audience: 'admin_only', // 'all' | 'logged_in' | 'guest_only' | 'admin_only'
        allow_inline_brand_add: true,
        brand_add_audience: 'all', // 'all' | 'logged_in' | 'guest_only' | 'admin_only'
        allow_brand_edit: true,
        brand_edit_audience: 'admin_only', // 'all' | 'logged_in' | 'guest_only' | 'admin_only'
        require_login_for_report: false,
        site_name: 'SL Product Facts',
        brand_badge: '1-Way API',
        brand_sub: 'SL Retail Barcode Registry',
        hero_pill: 'SL Product Database • 1-Way POS Sync API',
        hero_title: 'One Barcode Registry for Every SL Product',
        hero_subtitle: 'Browse Sri Lankan retail products or connect our 1-Way Read-Only API to sync verified barcodes, names, brands, categories, and photos into any POS system.',
        search_placeholder: 'Search barcode, name, or brand...',
        footer_text: 'SL Product Facts — Open SL Retail Barcode Registry.',
        accent_preset: 'emerald',
        custom_accent_hex: '#10b981',
        default_theme: 'dark',
        show_stats: true,
        show_api_btn: true,
        show_theme_toggle: true,
        show_scanner: true,
        show_ai_bg: true,
        show_report_btn: true,
        announcement: {
            enabled: false,
            text: '',
            style: 'info',
            cta_label: '',
            cta_url: ''
        },
        custom_sections: [],
        custom_nav_links: [],
        custom_units: ['Pcs', 'Pack', 'Bottle', 'Box', 'g', 'kg', 'ml', 'L']
    };

    const LEGACY_SERVICE_ALIASES = {
        category_add: 'category_manage',
        category_edit: 'category_manage',
        category_delete: 'category_manage',
        brand_add: 'brand_manage',
        brand_edit: 'brand_manage',
        brand_delete: 'brand_manage'
    };

    const ADMIN_SERVICES_META = [
        { key: 'product_add', label: 'Add Products', desc: 'Add products bypassing public locks' },
        { key: 'product_edit', label: 'Edit Products', desc: 'Modify product metadata & images' },
        { key: 'product_edit_barcode', label: 'Edit Barcode', desc: 'Unlock & rename product barcodes' },
        { key: 'product_delete', label: 'Delete Products', desc: 'Permanently remove catalog items' },
        { key: 'product_verify', label: 'Verify Products', desc: 'Toggle official ✓ Verified status' },
        { key: 'category_add', label: 'Add Categories', desc: 'Create new categories inline or in directory' },
        { key: 'category_edit', label: 'Edit Categories', desc: 'Rename categories & short labels' },
        { key: 'category_delete', label: 'Delete Categories', desc: 'Remove unused categories' },
        { key: 'brand_add', label: 'Add Brands', desc: 'Register new brands inline or in directory' },
        { key: 'brand_edit', label: 'Edit Brands & Logos', desc: 'Rename brands & upload/remove logos' },
        { key: 'brand_delete', label: 'Delete Brands', desc: 'Remove unused brands' },
        { key: 'reports_manage', label: 'Manage Reports', desc: 'Review & resolve issue reports' },
        { key: 'access_controls', label: 'Access Rules', desc: 'Control Add/Edit ON/OFF & audience' },
        { key: 'site_customize', label: 'Website Customizer', desc: 'Branding, colors & custom blocks' },
        { key: 'manage_admins', label: 'Manage Admins', desc: 'Add/delete admins & credentials' },
        { key: 'admin_panel_access', label: 'Secret Admin Panel', desc: 'Allow unlocking the Admin Panel' }
    ];

    const ACCENT_PRESETS = {
        emerald: { name: 'Emerald', primary: '#10b981', bright: '#34d399', secondary: '#06b6d4', tertiary: '#3b82f6' },
        ocean: { name: 'Ocean Blue', primary: '#0ea5e9', bright: '#38bdf8', secondary: '#2563eb', tertiary: '#06b6d4' },
        indigo: { name: 'Royal Indigo', primary: '#6366f1', bright: '#818cf8', secondary: '#8b5cf6', tertiary: '#ec4899' },
        amber: { name: 'Amber Gold', primary: '#f59e0b', bright: '#fbbf24', secondary: '#ea580c', tertiary: '#eab308' },
        rose: { name: 'Rose Crimson', primary: '#f43f5e', bright: '#fb7185', secondary: '#ec4899', tertiary: '#8b5cf6' }
    };

    const DEFAULT_CATEGORIES = [
        'Grocery',
        'Beverages',
        'Biscuits & Bakery',
        'Dairy',
        'Snacks',
        'Confectionery',
        'Noodles & Pasta',
        'Spices',
        'Sauces & Spreads',
        'Cooking Oils',
        'Personal Care',
        'Household',
        'Baby Care',
        'Frozen Foods',
        'Stationery',
        'Electronics',
        'General'
    ];

    const DEFAULT_BRANDS = [
        'Maliban',
        'Munchee',
        'Anchor',
        'Ratthi',
        'Nestomalt',
        'Milo',
        'Nescafe',
        'Maggi',
        'Prima',
        'Kist',
        'MD',
        'Elephant House',
        'Kotmale',
        'Highland',
        'Ambewela',
        'Astra',
        'Sunlight',
        'Lifebuoy',
        'Signal',
        'Clogard',
        'Lux',
        'Sunsilk',
        'Dettol',
        'Harpic',
        'Coca-Cola',
        'Pepsi',
        'Sprite'
    ];

    const DEFAULT_BRAND_LOGOS = {
        'anchor': 'brand-logos/anchor.png',
        'astra': 'brand-logos/astra.png',
        'bagrrys': 'brand-logos/bagrrys.png',
        'catch': 'brand-logos/catch.png',
        'cbl': 'brand-logos/cbl.png',
        'clogard': 'brand-logos/clogard.png',
        'coca-cola': 'brand-logos/coca-cola.png',
        'delmage': 'brand-logos/delmage.png',
        'dettol': 'brand-logos/dettol.png',
        'edinborough': 'brand-logos/edinborough.png',
        'elephant house': 'brand-logos/elephant-house.png',
        'heyleys': 'brand-logos/heyleys.webp',
        'highland': 'brand-logos/highland.png',
        'janet': 'brand-logos/janet.png',
        'kotmale': 'brand-logos/kotmale.png',
        'lifebuoy': 'brand-logos/lifebuoy.jpg',
        'maggi': 'brand-logos/maggi.png',
        'maliban': 'brand-logos/maliban.png',
        'marmite': 'brand-logos/marmite.png',
        'md': 'brand-logos/md.png',
        'milo': 'brand-logos/milo.webp',
        'munchee': 'brand-logos/munchee.png',
        'nescafe': 'brand-logos/nescafe.png',
        'nestle': 'brand-logos/nestle.jpg',
        'pepsi': 'brand-logos/pepsi.png',
        'prima': 'brand-logos/prima.svg',
        'pure dale': 'brand-logos/pure-dale.png',
        'renuka': 'brand-logos/renuka.svg',
        'rich life': 'brand-logos/rich-life.svg',
        'ruhunu products': 'brand-logos/ruhunu-products.png',
        'signal': 'brand-logos/signal.png',
        'sprite': 'brand-logos/sprite.png',
        'sunshine': 'brand-logos/sunshine.png',
        'unilever': 'brand-logos/unilever.png',
        'watawala': 'brand-logos/watawala.png',
        'wijaya products': 'brand-logos/wijaya-products.png'
    };

    const state = {
        products: [],
        categories: [...DEFAULT_CATEGORIES],
        brands: [...DEFAULT_BRANDS],
        brandLogos: {},
        brandLogoBlob: null,
        brandLogoExt: 'webp',
        brandLogoPreviewUrl: '',
        brandLogoOrigBlob: null,
        brandLogoOrigExt: 'webp',
        brandLogoOrigUrl: '',
        directoryTab: 'brands',
        brandsPageFilter: 'all',
        offset: 0,
        hasMore: false,
        loading: false,
        category: 'ALL',
        search: '',
        sort: 'created_at.desc',
        selectedProduct: null,
        compressedImageBlob: null,
        compressedImageExt: 'webp',
        addOrigBlob: null,
        addOrigExt: 'webp',
        addOrigPreviewUrl: '',
        addImageJobId: 0,
        addImagePromise: null,
        editCompressedImageBlob: null,
        editCompressedImageExt: 'webp',
        editOrigBlob: null,
        editOrigExt: 'webp',
        editOrigImageUrl: '',
        editImageJobId: 0,
        editImagePromise: null,
        scannerInstance: null,
        scannerTarget: 'search',
        scannerTorchOn: false,
        scannerZoom: 1,
        scannerHwZoomCaps: null,
        barcodeCheckTimer: null,
        barcodeExists: false,
        editBarcodeCheckTimer: null,
        editBarcodeConflict: false,
        userSession: null,
        adminSession: null,
        siteConfig: { ...DEFAULT_SITE_CONFIG },
        categoryShortLabels: {},
        taxonomyCounts: { categories: {}, brands: {} },
        adminPanelTab: 'overview',
        adminTaxSubTab: 'categories',
        adminTaxSearch: '',
        adminProdSubTab: 'products',
        adminUsersCache: [],
        websiteUsersCache: [],
        websiteUserSearch: '',
        adminReportsCache: [],
        adminProductsCache: []
    };

    // ================= CONFIG & THEME HELPERS =================
    function getConfig() {
        const base = window.SL_FACTS_CONFIG || {};
        const url = String(base.SUPABASE_URL || '').trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
        const key = String(base.SUPABASE_ANON_KEY || '').trim();
        const isConfigured = Boolean(
            url &&
            key &&
            !url.includes('YOUR_PROJECT_ID') &&
            !key.includes('YOUR_SUPABASE_ANON_KEY') &&
            /^https?:\/\//i.test(url)
        );

        return {
            SITE_NAME: base.SITE_NAME || 'SL Product Facts',
            SUPABASE_URL: url,
            SUPABASE_ANON_KEY: key,
            STORAGE_BUCKET: base.STORAGE_BUCKET || 'product-images',
            PAGE_SIZE: Number(base.PAGE_SIZE) || 24,
            IMAGE_MAX_WIDTH: Number(base.IMAGE_MAX_WIDTH) || 720,
            IMAGE_MAX_HEIGHT: Number(base.IMAGE_MAX_HEIGHT) || 720,
            IMAGE_QUALITY: Number(base.IMAGE_QUALITY) || 0.82,
            isConfigured
        };
    }

    function applyTheme(theme) {
        const t = theme === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', t);
        localStorage.setItem(LS_THEME_KEY, t);
    }

    window.toggleTheme = function toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        applyTheme(current === 'dark' ? 'light' : 'dark');
    };

    // ================= SECURITY / SANITIZATION =================
    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function safeImageUrl(url) {
        const s = String(url || '').trim();
        if (!s) return '';
        if (/^https?:\/\//i.test(s)) return s;
        return '';
    }

    function safeBrandLogoUrl(url) {
        const s = String(url || '').trim();
        if (!s) return '';
        if (/^https?:\/\//i.test(s)) return s;
        if (/^brand-logos\/[a-z0-9._-]+\.(png|jpe?g|webp|svg)$/i.test(s)) return s;
        return '';
    }

    function getBrandLogoUrl(brandName) {
        const key = String(brandName || '').trim().toLowerCase();
        if (!key) return '';
        if (Object.prototype.hasOwnProperty.call(state.brandLogos, key)) {
            return safeBrandLogoUrl(state.brandLogos[key]);
        }
        return safeBrandLogoUrl(DEFAULT_BRAND_LOGOS[key] || '');
    }

    function validateBarcode(raw) {
        const clean = String(raw || '').trim().replace(/\s+/g, ' ');
        if (!/^[A-Za-z0-9 ._/+*$%-]{3,64}$/.test(clean)) {
            return {
                valid: false,
                barcode: clean,
                message: 'Barcode must be 3–64 characters (digits, letters, spaces, or - _ . /).'
            };
        }
        return { valid: true, barcode: clean, isSL: clean.startsWith('479') };
    }

    // ================= TOASTS & MODALS =================
    function showToast(msg, type = 'success') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        while (container.children.length >= 3) {
            container.firstElementChild.remove();
        }
        const kind = type === 'error' ? 'error' : type === 'warn' ? 'warn' : 'success';
        const iconChar = kind === 'error' ? '✕' : kind === 'warn' ? '!' : '✓';
        const el = document.createElement('div');
        el.className = `toast ${kind === 'success' ? '' : kind}`;
        el.innerHTML = `
            <span class="toast-icon" aria-hidden="true">${iconChar}</span>
            <span class="toast-msg">${escapeHtml(msg)}</span>
            <button type="button" class="toast-close" aria-label="Dismiss">&times;</button>
        `;
        let dismissed = false;
        const dismiss = () => {
            if (dismissed) return;
            dismissed = true;
            el.style.opacity = '0';
            el.style.transform = 'translateY(-10px) scale(0.97)';
            el.style.transition = 'all 0.18s ease';
            setTimeout(() => el.remove(), 200);
        };
        el.addEventListener('click', dismiss);
        container.appendChild(el);
        setTimeout(dismiss, 3400);
    }

    let savedModalScrollY = 0;

    function syncModalBodyLock() {
        const hasOpenModal = document.querySelector('.modal-backdrop.open') !== null;
        const wasOpen = document.body.classList.contains('modal-open');

        if (hasOpenModal && !wasOpen) {
            savedModalScrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
            const scrollbarW = Math.max(0, (window.innerWidth || 0) - (document.documentElement.clientWidth || 0));
            document.body.classList.add('modal-open');
            document.body.style.position = 'fixed';
            document.body.style.top = `-${savedModalScrollY}px`;
            document.body.style.left = '0';
            document.body.style.right = '0';
            document.body.style.width = '100%';
            if (scrollbarW > 0) document.body.style.paddingRight = `${scrollbarW}px`;
        } else if (!hasOpenModal && wasOpen) {
            const restoreY = savedModalScrollY || 0;
            document.body.classList.remove('modal-open');
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.left = '';
            document.body.style.right = '';
            document.body.style.width = '';
            document.body.style.paddingRight = '';

            const prevBehavior = document.documentElement.style.scrollBehavior;
            document.documentElement.style.scrollBehavior = 'auto';
            window.scrollTo(0, restoreY);
            document.documentElement.style.scrollBehavior = prevBehavior;
        }
    }

    window.openModal = function openModal(id) {
        const el = document.getElementById(id);
        if (el) el.classList.add('open');
        syncModalBodyLock();
    };

    window.closeModal = function closeModal(id) {
        const el = document.getElementById(id);
        if (el) el.classList.remove('open');
        syncModalBodyLock();
    };

    // Modals close strictly via explicit Close / Cancel / Done buttons (or Escape key), never on outside backdrop click

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (activePortalInfo) {
                closeActivePremiumSelect();
                return;
            }
            const openModals = document.querySelectorAll('.modal-backdrop.open');
            if (openModals.length > 0) {
                const top = openModals[openModals.length - 1];
                if (top.id === 'scanner-modal') {
                    window.closeScannerModal();
                } else {
                    top.classList.remove('open');
                    syncModalBodyLock();
                }
            }
        }
    });

    // ================= SUPABASE REST HELPERS =================
    function loadStoredSessions() {
        try {
            const rawU = localStorage.getItem(LS_USER_SESSION_KEY);
            if (rawU) state.userSession = JSON.parse(rawU);
        } catch (e) { state.userSession = null; }
        try {
            const rawA = localStorage.getItem(LS_ADMIN_SESSION_KEY);
            if (rawA) state.adminSession = JSON.parse(rawA);
        } catch (e) { state.adminSession = null; }
        try {
            const rawCfg = localStorage.getItem(LS_SITE_CONFIG_KEY);
            if (rawCfg) {
                const parsed = JSON.parse(rawCfg);
                if (parsed && typeof parsed === 'object') {
                    state.siteConfig = mergeSiteConfig(parsed);
                }
            }
        } catch (e) {}
    }

    function mergeSiteConfig(raw = {}) {
        const src = raw || {};
        const merged = {
            ...DEFAULT_SITE_CONFIG,
            ...src,
            announcement: {
                ...DEFAULT_SITE_CONFIG.announcement,
                ...(src.announcement || {})
            }
        };
        if (!src.category_add_audience) {
            merged.category_add_audience = 'all';
        }
        if (!src.brand_add_audience) {
            merged.brand_add_audience = 'all';
        }
        if (!src.category_edit_audience) {
            merged.category_edit_audience = 'admin_only';
        }
        if (!src.brand_edit_audience) {
            merged.brand_edit_audience = 'admin_only';
        }
        if (!Array.isArray(merged.custom_sections)) merged.custom_sections = [];
        if (!Array.isArray(merged.custom_nav_links)) merged.custom_nav_links = [];
        if (!Array.isArray(merged.custom_units) || !merged.custom_units.length) {
            merged.custom_units = [...DEFAULT_SITE_CONFIG.custom_units];
        }
        return merged;
    }

    function saveUserSession(sess) {
        state.userSession = sess || null;
        try {
            if (sess) localStorage.setItem(LS_USER_SESSION_KEY, JSON.stringify(sess));
            else localStorage.removeItem(LS_USER_SESSION_KEY);
        } catch (e) {}
    }

    function saveAdminSession(sess) {
        state.adminSession = sess || null;
        try {
            if (sess) localStorage.setItem(LS_ADMIN_SESSION_KEY, JSON.stringify(sess));
            else localStorage.removeItem(LS_ADMIN_SESSION_KEY);
        } catch (e) {}
    }

    async function refreshUserTokenIfNeeded() {
        const sess = state.userSession;
        if (!sess || !sess.refresh_token) return false;
        const nowSec = Math.floor(Date.now() / 1000);
        if (sess.expires_at && sess.expires_at - 60 > nowSec) return true;

        const cfg = getConfig();
        if (!cfg.isConfigured) return false;
        try {
            const resp = await fetch(`${cfg.SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
                method: 'POST',
                headers: {
                    apikey: cfg.SUPABASE_ANON_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ refresh_token: sess.refresh_token })
            });
            if (!resp.ok) {
                saveUserSession(null);
                return false;
            }
            const json = await resp.json();
            if (json && json.access_token) {
                saveUserSession({
                    access_token: json.access_token,
                    refresh_token: json.refresh_token || sess.refresh_token,
                    expires_at: Math.floor(Date.now() / 1000) + (Number(json.expires_in) || 3600),
                    user: json.user || sess.user
                });
                return true;
            }
        } catch (e) {}
        return false;
    }

    async function supaFetch(path, options = {}) {
        const cfg = getConfig();
        if (!cfg.isConfigured) {
            throw new Error('Supabase is not configured yet.');
        }

        let authBearer = cfg.SUPABASE_ANON_KEY;
        if (!options.useAnon && state.userSession && state.userSession.access_token) {
            const valid = await refreshUserTokenIfNeeded();
            if (valid && state.userSession?.access_token) {
                authBearer = state.userSession.access_token;
            }
        }

        const headers = {
            apikey: cfg.SUPABASE_ANON_KEY,
            Authorization: `Bearer ${authBearer}`,
            ...(options.headers || {})
        };

        const resp = await fetch(`${cfg.SUPABASE_URL}${path}`, {
            ...options,
            headers
        });

        const text = await resp.text();
        let data = null;
        try {
            data = text ? JSON.parse(text) : null;
        } catch (e) {
            data = text;
        }

        if (!resp.ok) {
            const errMsg = (data && (data.message || data.error_description || data.error || data.hint)) || `HTTP ${resp.status}`;
            const err = new Error(errMsg);
            err.status = resp.status;
            err.data = data;
            throw err;
        }

        return { data, headers: resp.headers };
    }

    // ================= STATS & CATALOG LOADING =================
    async function loadStats() {
        const cfg = getConfig();
        if (!cfg.isConfigured) {
            setStats({ total_products: 0, sri_lanka_prefix: 0, with_images: 0, categories_count: 0 });
            return;
        }

        try {
            const { data } = await supaFetch('/rest/v1/rpc/get_sl_products_stats', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: '{}'
            });
            if (data && typeof data === 'object') {
                setStats(data);
            }
        } catch (err) {
            console.warn('Stats fetch warning:', err.message);
        }
    }

    function setStats(stats) {
        const fmt = (n) => Number(n || 0).toLocaleString('en-US');
        document.getElementById('stat-total').textContent = fmt(stats.total_products);
        document.getElementById('stat-sl').textContent = fmt(stats.sri_lanka_prefix);
        document.getElementById('stat-images').textContent = fmt(stats.with_images);
        document.getElementById('stat-cats').textContent = fmt(stats.categories_count);
    }

    function renderSkeletons(count = 8) {
        const grid = document.getElementById('products-grid');
        grid.innerHTML = Array.from({ length: count }).map(() => '<div class="skeleton"></div>').join('');
    }

    window.reloadProducts = async function reloadProducts(reset = true) {
        const cfg = getConfig();
        if (!cfg.isConfigured) {
            renderUnconfiguredState();
            return;
        }

        if (state.loading) return;
        state.loading = true;

        if (reset) {
            state.offset = 0;
            state.products = [];
            renderSkeletons(8);
        }

        const sortVal = document.getElementById('sort-select')?.value || 'created_at.desc';
        state.sort = sortVal;

        const params = new URLSearchParams();
        params.set('select', 'barcode,name,brand,category,size,unit,description,image_url,mrp,country,source,verified,created_at');
        params.set('order', state.sort);
        params.set('limit', String(cfg.PAGE_SIZE));
        params.set('offset', String(state.offset));

        if (state.category === 'SL479') {
            params.set('barcode', 'like.479*');
        } else if (state.category !== 'ALL') {
            params.set('category', `eq.${state.category}`);
        }

        const q = state.search.trim();
        if (q) {
            const safeQ = q.replace(/[(),]/g, ' ').trim();
            if (/^\d+$/.test(safeQ)) {
                params.set('or', `(barcode.like.*${safeQ}*,name.ilike.*${safeQ}*)`);
            } else {
                params.set('or', `(name.ilike.*${safeQ}*,brand.ilike.*${safeQ}*,barcode.ilike.*${safeQ}*)`);
            }
        }

        try {
            const { data } = await supaFetch(`/rest/v1/sl_products?${params.toString()}`, {
                method: 'GET'
            });
            const rows = Array.isArray(data) ? data : [];
            state.products = reset ? rows : [...state.products, ...rows];
            state.offset += rows.length;
            state.hasMore = rows.length === cfg.PAGE_SIZE;
            renderProducts();
        } catch (err) {
            console.error('Catalog load error:', err);
            showToast(`Failed to load products: ${err.message}`, 'error');
            renderErrorState(err.message);
        } finally {
            state.loading = false;
        }
    };

    window.loadMoreProducts = function loadMoreProducts() {
        window.reloadProducts(false);
    };

    function getSavedCustomList(lsKey) {
        try {
            const list = JSON.parse(localStorage.getItem(lsKey) || '[]');
            return Array.isArray(list) ? list : [];
        } catch (e) {
            return [];
        }
    }

    function buildMergedList(defaults, lsKey, extraList = [], sortAlpha = false) {
        const seen = new Set();
        const merged = [];
        [...defaults, ...getSavedCustomList(lsKey), ...extraList].forEach((item) => {
            const clean = String(item || '').trim().replace(/\s+/g, ' ');
            if (!clean) return;
            const key = clean.toLowerCase();
            if (!seen.has(key)) {
                seen.add(key);
                merged.push(clean);
            }
        });
        if (sortAlpha) merged.sort((a, b) => a.localeCompare(b));
        return merged;
    }

    function mergeCategories(extraList = []) {
        state.categories = buildMergedList(DEFAULT_CATEGORIES, LS_CATS_KEY, extraList, false);
        populateCategorySelect(document.getElementById('f-category')?.value || 'Grocery', 'f-category');
        populateCategorySelect(document.getElementById('e-category')?.value || 'Grocery', 'e-category');
        renderCategoryPills();
    }

    function mergeBrands(extraList = []) {
        state.brands = buildMergedList(DEFAULT_BRANDS, LS_BRANDS_KEY, extraList, true);
        populateBrandSelect(document.getElementById('f-brand')?.value || '', 'f-brand');
        populateBrandSelect(document.getElementById('e-brand')?.value || '', 'e-brand');
    }

    async function loadCategoriesFromDB() {
        mergeCategories();
        mergeBrands();
        const cfg = getConfig();
        if (!cfg.isConfigured) return;

        const managedCats = [];
        const managedBrands = [];
        const shortMap = {};
        const brandLogoMap = {};
        const catCounts = {};
        const brandCounts = {};

        try {
            const [catRes, brandRes, prodRes] = await Promise.allSettled([
                supaFetch('/rest/v1/sl_categories?select=name,short_label,sort_order&order=sort_order.asc,name.asc&limit=500', { method: 'GET', useAnon: true }),
                supaFetch('/rest/v1/sl_brands?select=name,logo_url&order=name.asc&limit=500', { method: 'GET', useAnon: true }).catch(() =>
                    supaFetch('/rest/v1/sl_brands?select=name&order=name.asc&limit=500', { method: 'GET', useAnon: true })
                ),
                supaFetch('/rest/v1/sl_products?select=category,brand&limit=5000', { method: 'GET', useAnon: true })
            ]);

            if (catRes.status === 'fulfilled' && Array.isArray(catRes.value?.data)) {
                catRes.value.data.forEach((c) => {
                    if (c && c.name) {
                        managedCats.push(c.name);
                        if (c.short_label) shortMap[c.name] = c.short_label;
                    }
                });
            }
            if (brandRes.status === 'fulfilled' && Array.isArray(brandRes.value?.data)) {
                brandRes.value.data.forEach((b) => {
                    if (b && b.name) {
                        const cleanName = String(b.name).trim().replace(/\s+/g, ' ');
                        if (!cleanName) return;
                        managedBrands.push(cleanName);
                        const k = cleanName.toLowerCase();
                        const safeL = safeBrandLogoUrl(b.logo_url);
                        if (!Object.prototype.hasOwnProperty.call(brandLogoMap, k) || (!brandLogoMap[k] && safeL)) {
                            brandLogoMap[k] = safeL;
                        }
                    }
                });
            }
            if (prodRes.status === 'fulfilled' && Array.isArray(prodRes.value?.data)) {
                prodRes.value.data.forEach((r) => {
                    if (!r) return;
                    const c = String(r.category || '').trim();
                    const b = String(r.brand || '').trim();
                    if (c) {
                        managedCats.push(c);
                        const ck = c.toLowerCase();
                        catCounts[ck] = (catCounts[ck] || 0) + 1;
                    }
                    if (b) {
                        managedBrands.push(b);
                        const bk = b.toLowerCase();
                        brandCounts[bk] = (brandCounts[bk] || 0) + 1;
                    }
                });
            }

            state.categoryShortLabels = shortMap;
            state.brandLogos = brandLogoMap;
            state.taxonomyCounts = { categories: catCounts, brands: brandCounts };

            if (catRes.status === 'fulfilled' && Array.isArray(catRes.value?.data) && catRes.value.data.length > 0) {
                // Use managed categories table + any product categories (excludes deleted categories)
                const seen = new Set();
                const merged = [];
                managedCats.forEach((item) => {
                    const clean = String(item || '').trim().replace(/\s+/g, ' ');
                    if (!clean) return;
                    const key = clean.toLowerCase();
                    if (!seen.has(key)) { seen.add(key); merged.push(clean); }
                });
                state.categories = merged;
                populateCategorySelect(document.getElementById('f-category')?.value || state.categories[0] || 'General', 'f-category');
                populateCategorySelect(document.getElementById('e-category')?.value || state.categories[0] || 'General', 'e-category');
                renderCategoryPills();
            } else {
                mergeCategories(managedCats);
            }

            if (brandRes.status === 'fulfilled' && Array.isArray(brandRes.value?.data) && brandRes.value.data.length > 0) {
                const seenB = new Set();
                const mergedB = [];
                managedBrands.forEach((item) => {
                    const clean = String(item || '').trim().replace(/\s+/g, ' ');
                    if (!clean) return;
                    const key = clean.toLowerCase();
                    if (!seenB.has(key)) { seenB.add(key); mergedB.push(clean); }
                });
                mergedB.sort((a, b) => a.localeCompare(b));
                state.brands = mergedB;
                populateBrandSelect(document.getElementById('f-brand')?.value || '', 'f-brand');
                populateBrandSelect(document.getElementById('e-brand')?.value || '', 'e-brand');
            } else {
                mergeBrands(managedBrands);
            }
            if (document.body.classList.contains('brands-page-active')) {
                renderBrandsPageGrid();
            }
        } catch (e) {}
    }

    function populateTaxonomySelect({ list, selectedVal, defaultVal, selectId, emptyLabel, addLabel, allowAddNew = true }) {
        const sel = document.getElementById(selectId);
        if (!sel) return;
        const rawTarget = String(selectedVal ?? defaultVal).trim();
        const targetLower = rawTarget.toLowerCase();
        let matchedValue = defaultVal;
        const emptyOpt = emptyLabel ? `<option value="">${escapeHtml(emptyLabel)}</option>` : '';
        const optionsHtml = list.map((item) => {
            if (targetLower && item.toLowerCase() === targetLower) matchedValue = item;
            return `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`;
        }).join('');
        const addNewOpt = allowAddNew ? `<option value="__ADD_NEW__">${escapeHtml(addLabel)}</option>` : '';
        sel.innerHTML = emptyOpt + optionsHtml + addNewOpt;
        sel.value = matchedValue;
        refreshPremiumSelect(sel);
    }

    function populateCategorySelect(selectedVal = 'Grocery', selectId = 'f-category') {
        const canAdd = canUserAddCategory().allowed;
        populateTaxonomySelect({
            list: state.categories,
            selectedVal,
            defaultVal: state.categories[0] || 'General',
            selectId,
            emptyLabel: '',
            addLabel: '+ New Category...',
            allowAddNew: canAdd
        });
    }

    function populateBrandSelect(selectedVal = '', selectId = 'f-brand') {
        const canAdd = canUserAddBrand().allowed;
        populateTaxonomySelect({
            list: state.brands,
            selectedVal,
            defaultVal: '',
            selectId,
            emptyLabel: '— No Brand —',
            addLabel: '+ New Brand...',
            allowAddNew: canAdd
        });
    }

    const SHORT_CATEGORY_LABELS = {
        'Biscuits & Bakery': 'Biscuits',
        'Noodles & Pasta': 'Noodles',
        'Sauces & Spreads': 'Sauces',
        'Frozen Foods': 'Frozen',
        'Cooking Oils': 'Oils'
    };

    function getShortCategoryLabel(cat) {
        const clean = String(cat || 'General').trim();
        return state.categoryShortLabels[clean] || SHORT_CATEGORY_LABELS[clean] || clean;
    }

    function renderCategoryPills() {
        const bar = document.getElementById('category-pills');
        if (!bar) return;
        const fixed = [
            { val: 'ALL', label: 'All' },
            { val: 'SL479', label: '🇱🇰 SL (479)' }
        ];
        const fixedHtml = fixed.map((item) => {
            const active = state.category === item.val ? 'active' : '';
            return `<button type="button" class="pill ${active}" data-cat="${escapeHtml(item.val)}" onclick="selectCategory(this.dataset.cat, this)">${item.label}</button>`;
        }).join('');
        const catHtml = state.categories.map((cat) => {
            const active = state.category === cat ? 'active' : '';
            const label = getShortCategoryLabel(cat);
            return `<button type="button" class="pill ${active}" data-cat="${escapeHtml(cat)}" onclick="selectCategory(this.dataset.cat, this)">${escapeHtml(label)}</button>`;
        }).join('');
        bar.innerHTML = fixedHtml + catHtml;
    }

    function toggleNewTaxonomyInput(kind, show, prefix = 'f') {
        const isBrand = kind === 'brand';
        if (show) {
            const perm = isBrand ? canUserAddBrand() : canUserAddCategory();
            if (!perm.allowed) {
                if (perm.reason === 'login_required') {
                    showToast(perm.message, 'warn');
                    window.openAuthModal('login');
                } else {
                    showToast(perm.message, 'warn');
                }
                const sel = document.getElementById(`${prefix}-${kind}`);
                if (sel && sel.value === '__ADD_NEW__') {
                    sel.value = isBrand ? '' : 'Grocery';
                    refreshPremiumSelect(sel);
                }
                return;
            }
        }
        const wrap = document.getElementById(`${prefix}-new-${kind}-wrap`);
        const input = document.getElementById(`${prefix}-new-${kind}-input`);
        if (!wrap) return;
        wrap.style.display = show ? 'flex' : 'none';
        if (show && input) {
            input.value = '';
            setTimeout(() => input.focus(), 40);
        } else {
            const sel = document.getElementById(`${prefix}-${kind}`);
            if (sel && sel.value === '__ADD_NEW__') {
                sel.value = isBrand ? '' : 'Grocery';
                refreshPremiumSelect(sel);
            }
        }
    }

    function confirmNewTaxonomy(kind, prefix = 'f') {
        const isBrand = kind === 'brand';
        const perm = isBrand ? canUserAddBrand() : canUserAddCategory();
        if (!perm.allowed) {
            if (perm.reason === 'login_required') {
                showToast(perm.message, 'warn');
                window.openAuthModal('login');
            } else {
                showToast(perm.message, 'warn');
            }
            toggleNewTaxonomyInput(kind, false, prefix);
            return null;
        }
        const input = document.getElementById(`${prefix}-new-${kind}-input`);
        const raw = (input ? input.value : '').trim().replace(/\s+/g, ' ');
        if (raw.length < 2) {
            showToast(`${isBrand ? 'Brand' : 'Category'} name must be at least 2 characters.`, 'warn');
            if (input) input.focus();
            return null;
        }
        const list = isBrand ? state.brands : state.categories;
        const lsKey = isBrand ? LS_BRANDS_KEY : LS_CATS_KEY;
        const existing = list.find((item) => item.toLowerCase() === raw.toLowerCase());
        const finalVal = existing || raw;
        if (!existing) {
            const custom = getSavedCustomList(lsKey);
            custom.push(finalVal);
            localStorage.setItem(lsKey, JSON.stringify(custom));
            if (isBrand) mergeBrands([finalVal]);
            else mergeCategories([finalVal]);

            const useAdminTaxRpc = Boolean(
                state.adminSession?.token &&
                hasAdminService(isBrand ? 'brand_add' : 'category_add')
            );
            const rpcName = useAdminTaxRpc
                ? (isBrand ? 'admin_create_brand' : 'admin_create_category')
                : (isBrand ? 'public_create_brand' : 'public_create_category');
            const body = useAdminTaxRpc
                ? (isBrand
                    ? { p_token: state.adminSession.token, p_name: finalVal, p_logo_url: '' }
                    : { p_token: state.adminSession.token, p_name: finalVal, p_short_label: finalVal })
                : (isBrand
                    ? { p_name: finalVal, p_logo_url: '', p_user_token: state.userSession?.user_token || null }
                    : { p_name: finalVal, p_short_label: finalVal, p_user_token: state.userSession?.user_token || null });

            supaFetch(`/rest/v1/rpc/${rpcName}`, {
                method: 'POST',
                useAnon: useAdminTaxRpc,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            }).then(({ data: rpcRes }) => {
                if (rpcRes && rpcRes.ok === false && rpcRes.message) {
                    showToast(rpcRes.message, 'warn');
                } else {
                    loadCategoriesFromDB();
                    try { localStorage.setItem('SL_FACTS_TAXONOMY_SYNC_PING', String(Date.now())); } catch (e) {}
                }
            }).catch(() => {});
        }
        if (isBrand) populateBrandSelect(finalVal, `${prefix}-brand`);
        else populateCategorySelect(finalVal, `${prefix}-category`);
        toggleNewTaxonomyInput(kind, false, prefix);
        showToast(existing ? `Selected existing ${kind} "${finalVal}"` : `Added new ${kind} "${finalVal}"`);
        return finalVal;
    }

    function resolveTaxonomyValue(kind, prefix = 'f', fallback = '') {
        const selEl = document.getElementById(`${prefix}-${kind}`);
        const wrap = document.getElementById(`${prefix}-new-${kind}-wrap`);
        const inp = document.getElementById(`${prefix}-new-${kind}-input`);
        let chosen = (selEl ? selEl.value : '').trim();
        if ((chosen === '__ADD_NEW__' || (wrap && wrap.style.display !== 'none')) && inp && inp.value.trim()) {
            chosen = confirmNewTaxonomy(kind, prefix) || inp.value.trim();
        }
        if (!chosen || chosen === '__ADD_NEW__') return fallback;
        return chosen;
    }

    window.toggleNewCategoryInput = (show, prefix = 'f') => toggleNewTaxonomyInput('category', show, prefix);
    window.handleCategorySelectChange = (val, prefix = 'f') => { if (val === '__ADD_NEW__') toggleNewTaxonomyInput('category', true, prefix); };
    window.confirmNewCategory = (prefix = 'f') => confirmNewTaxonomy('category', prefix);

    window.toggleNewBrandInput = (show, prefix = 'f') => toggleNewTaxonomyInput('brand', show, prefix);
    window.handleBrandSelectChange = (val, prefix = 'f') => { if (val === '__ADD_NEW__') toggleNewTaxonomyInput('brand', true, prefix); };
    window.confirmNewBrand = (prefix = 'f') => confirmNewTaxonomy('brand', prefix);

    window.refreshAll = function refreshAll() {
        loadSiteConfigFromDB();
        loadStats();
        loadCategoriesFromDB();
        window.reloadProducts(true);
    };

    function renderUnconfiguredState() {
        document.getElementById('load-more-wrap').style.display = 'none';
        document.getElementById('products-grid').innerHTML = `
            <div class="empty-state">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="1.8"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
                <h3>Service Temporarily Unavailable</h3>
                <p>Registry configuration is currently unavailable. Please try again later.</p>
            </div>
        `;
    }

    function renderErrorState(message) {
        document.getElementById('load-more-wrap').style.display = 'none';
        document.getElementById('products-grid').innerHTML = `
            <div class="empty-state">
                <h3>Unable to Connect to Registry</h3>
                <p>${escapeHtml(message)}</p>
                <button type="button" class="btn btn-ghost" onclick="refreshAll()">Try Again</button>
            </div>
        `;
    }

    function renderProducts() {
        const grid = document.getElementById('products-grid');
        const loadMoreWrap = document.getElementById('load-more-wrap');
        loadMoreWrap.style.display = state.hasMore ? 'block' : 'none';

        if (!state.products.length) {
            const q = state.search.trim();
            const isBarcodeQuery = /^[0-9]{6,14}$/.test(q) || (/^[A-Za-z0-9._/-]{3,32}$/.test(q) && /\d/.test(q));
            grid.innerHTML = `
                <div class="empty-state">
                    <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1.8"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    <h3>${q ? `No product found for "${escapeHtml(q)}"` : 'No products in this catalog yet'}</h3>
                    <p>${isBarcodeQuery
                        ? 'This barcode is not in SL Product Facts yet. Add it once so it is available across the public product database and 1-Way POS Sync API!'
                        : 'Be the first to contribute retail products with barcodes and photos.'}</p>
                    <button type="button" class="btn btn-primary" onclick="openAddModal('${isBarcodeQuery ? escapeHtml(q) : ''}')">
                        ${isBarcodeQuery ? `+ Add ${escapeHtml(q)}` : '+ Add Product'}
                    </button>
                </div>
            `;
            return;
        }

        grid.innerHTML = state.products.map((p, idx) => {
            const img = safeImageUrl(p.image_url);
            const isSL = String(p.barcode || '').startsWith('479');
            const verifiedBadge = p.verified
                ? `<span class="badge badge-verified">✓ Verified</span>`
                : (String(p.source || '').toLowerCase().includes('pos') ? `<span class="badge badge-source">POS Sync</span>` : '');
            return `
                <article class="product-card" onclick="openProductDetail(${idx})" tabindex="0" onkeydown="if(event.key==='Enter')openProductDetail(${idx})">
                    <div class="product-thumb">
                        <div class="card-badges">
                            <div>${isSL ? '<span class="badge badge-sl">🇱🇰 479 SL</span>' : ''}</div>
                            <div>${verifiedBadge}</div>
                        </div>
                        ${img
                            ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
                               <div class="product-placeholder" style="display:none;"><span>No Photo</span></div>`
                            : `<div class="product-placeholder">
                                   <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
                                   <span>No Photo</span>
                               </div>`
                        }
                    </div>
                    <div class="product-body">
                        <div class="product-meta-top">
                            <span class="product-brand">
                                ${(() => {
                                    const bLogo = getBrandLogoUrl(p.brand);
                                    return bLogo ? `<img src="${escapeHtml(bLogo)}" alt="" class="brand-logo-inline" loading="lazy" onerror="this.style.display='none'" />` : '';
                                })()}
                                <span style="overflow:hidden; text-overflow:ellipsis;">${escapeHtml(p.brand || 'No Brand')}</span>
                            </span>
                            <span class="product-cat" title="${escapeHtml(p.category || 'General')}">${escapeHtml(getShortCategoryLabel(p.category || 'General'))}</span>
                        </div>
                        <h3 class="product-title">${escapeHtml(p.name)}</h3>
                        <div class="product-footer">
                            <span class="barcode-chip">${escapeHtml(p.barcode)}</span>
                            <span class="size-chip">${escapeHtml(p.size || p.unit || 'Pcs')}</span>
                        </div>
                    </div>
                </article>
            `;
        }).join('');
    }

    // ================= SEARCH & FILTERING =================
    let searchLookupSeq = 0;
    let searchAutoLookupTimer = null;
    let searchAutoNotFoundTimer = null;
    let lastAutoOpenedBarcode = '';
    let lastNotFoundPromptedBarcode = '';

    function isSearchBarcodeCandidate(raw) {
        const clean = String(raw || '').trim();
        return /^(?=.*\d)[A-Za-z0-9._/*+$-]{3,64}$/.test(clean);
    }

    function isFullNumericBarcodeCandidate(raw) {
        const clean = String(raw || '').trim();
        return /^\d{8,64}$/.test(clean);
    }

    async function lookupAndOpenByBarcode(rawCode, { promptIfNotFound = false, syncCatalog = true } = {}) {
        const clean = String(rawCode || '').trim();
        if (!clean || !isSearchBarcodeCandidate(clean)) return false;
        const check = validateBarcode(clean);
        if (!check.valid) return false;
        const cfg = getConfig();
        if (!cfg.isConfigured) return false;

        const seq = ++searchLookupSeq;
        let found = (Array.isArray(state.products) ? state.products : []).find(
            (p) => p && String(p.barcode || '').trim() === check.barcode
        ) || null;

        if (!found) {
            try {
                const { data } = await supaFetch(
                    `/rest/v1/sl_products?barcode=eq.${encodeURIComponent(check.barcode)}&select=barcode,name,brand,category,size,unit,description,image_url,mrp,country,source,verified,created_at&limit=1`,
                    { method: 'GET' }
                );
                if (Array.isArray(data) && data.length > 0) {
                    found = data[0];
                }
            } catch (err) {
                return false;
            }
        }

        const currentSearch = String(document.getElementById('search-input')?.value || '').trim();
        if (seq !== searchLookupSeq && currentSearch !== check.barcode) {
            return false;
        }
        if (currentSearch !== check.barcode) {
            return false;
        }

        if (found) {
            clearTimeout(searchAutoNotFoundTimer);
            if (syncCatalog && state.search !== check.barcode) {
                state.search = check.barcode;
                const clearBtn = document.getElementById('clear-search-btn');
                if (clearBtn) clearBtn.style.display = 'inline-flex';
                window.reloadProducts(true);
            }
            const detailModal = document.getElementById('detail-modal');
            const alreadyShowingSame = detailModal?.classList.contains('open')
                && String(state.selectedProduct?.barcode || '').trim() === String(found.barcode || '').trim();
            if (!alreadyShowingSame && (promptIfNotFound || lastAutoOpenedBarcode !== check.barcode)) {
                lastAutoOpenedBarcode = check.barcode;
                renderProductDetailModal(found);
                window.openModal('detail-modal');
            }
            return true;
        }

        if (promptIfNotFound && lastNotFoundPromptedBarcode !== check.barcode) {
            const anyAddOrConfirmOpen = document.getElementById('add-modal')?.classList.contains('open')
                || document.getElementById('sl-confirm-modal')?.classList.contains('open');
            if (anyAddOrConfirmOpen) return false;
            lastNotFoundPromptedBarcode = check.barcode;
            if (syncCatalog && state.search !== check.barcode) {
                state.search = check.barcode;
                const clearBtn = document.getElementById('clear-search-btn');
                if (clearBtn) clearBtn.style.display = 'inline-flex';
                window.reloadProducts(true);
            }
            const wantAdd = await showCustomConfirm({
                title: 'Not Found in Database',
                message: `Barcode "${check.barcode}" was not found in the SL Product Facts database. Would you like to add a new product for this barcode?`,
                confirmText: '+ Add Product',
                danger: false
            });
            if (wantAdd) {
                window.openAddModal(check.barcode);
            }
        }
        return false;
    }

    window.handleSearchInput = function handleSearchInput(val) {
        const clean = String(val || '').trim();
        const clearBtn = document.getElementById('clear-search-btn');
        if (clearBtn) clearBtn.style.display = clean ? 'inline-flex' : 'none';

        lastAutoOpenedBarcode = '';
        lastNotFoundPromptedBarcode = '';
        clearTimeout(searchAutoLookupTimer);
        clearTimeout(searchAutoNotFoundTimer);

        if (!clean) {
            searchLookupSeq += 1;
            if (state.search) {
                state.search = '';
                window.reloadProducts(true);
            }
        }
    };

    window.handleSearchSubmit = function handleSearchSubmit(e) {
        if (e) e.preventDefault();
        clearTimeout(searchAutoLookupTimer);
        clearTimeout(searchAutoNotFoundTimer);
        lastAutoOpenedBarcode = '';
        lastNotFoundPromptedBarcode = '';
        const input = document.getElementById('search-input');
        state.search = (input ? input.value : '').trim();
        document.getElementById('clear-search-btn').style.display = state.search ? 'inline-flex' : 'none';
        window.reloadProducts(true);
        if (isSearchBarcodeCandidate(state.search)) {
            lookupAndOpenByBarcode(state.search, { promptIfNotFound: true, syncCatalog: false });
        }
    };

    window.clearSearch = function clearSearch() {
        clearTimeout(searchAutoLookupTimer);
        clearTimeout(searchAutoNotFoundTimer);
        searchLookupSeq += 1;
        lastAutoOpenedBarcode = '';
        lastNotFoundPromptedBarcode = '';
        const input = document.getElementById('search-input');
        if (input) input.value = '';
        state.search = '';
        document.getElementById('clear-search-btn').style.display = 'none';
        window.reloadProducts(true);
    };

    window.selectCategory = function selectCategory(cat, btnEl) {
        state.category = cat;
        document.querySelectorAll('#category-pills .pill').forEach((el) => el.classList.remove('active'));
        if (btnEl) btnEl.classList.add('active');
        window.reloadProducts(true);
    };

    // ================= BARCODE SVG GENERATOR (REAL EAN-13 / EAN-8 / UPC-A / CODE 128) =================
    const EAN_L_CODES = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
    const EAN_G_CODES = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
    const EAN_R_CODES = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
    const EAN13_PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

    // ISO/IEC 15417 Code 128 module widths (values 0..105 + STOP 106)
    const CODE128_PATTERNS = [
        '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
        '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
        '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
        '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
        '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
        '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
        '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
        '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
        '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
        '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
        '114131', '311141', '411131', '211412', '211214', '211232', '2331112'
    ];

    function hasValidGs1CheckDigit(digits) {
        if (!/^\d+$/.test(digits) || digits.length < 2) return false;
        let sum = 0;
        for (let i = digits.length - 2, pos = 0; i >= 0; i--, pos++) {
            const d = digits.charCodeAt(i) - 48;
            sum += (pos % 2 === 0) ? d * 3 : d;
        }
        const expected = (10 - (sum % 10)) % 10;
        return expected === (digits.charCodeAt(digits.length - 1) - 48);
    }

    function encodeEanBits(digits) {
        const len = digits.length;
        if (len === 13 && hasValidGs1CheckDigit(digits)) {
            const parity = EAN13_PARITY[digits.charCodeAt(0) - 48];
            let bits = '101';
            const guardFlags = [1, 0, 1];
            for (let i = 1; i <= 6; i++) {
                const d = digits.charCodeAt(i) - 48;
                const enc = parity[i - 1] === 'L' ? EAN_L_CODES[d] : EAN_G_CODES[d];
                bits += enc;
                for (let k = 0; k < 7; k++) guardFlags.push(0);
            }
            bits += '01010';
            guardFlags.push(0, 1, 0, 1, 0);
            for (let i = 7; i <= 12; i++) {
                const d = digits.charCodeAt(i) - 48;
                bits += EAN_R_CODES[d];
                for (let k = 0; k < 7; k++) guardFlags.push(0);
            }
            bits += '101';
            guardFlags.push(1, 0, 1);
            return { format: 'EAN-13', bits, guardFlags };
        }
        if (len === 8 && hasValidGs1CheckDigit(digits)) {
            let bits = '101';
            const guardFlags = [1, 0, 1];
            for (let i = 0; i < 4; i++) {
                const d = digits.charCodeAt(i) - 48;
                bits += EAN_L_CODES[d];
                for (let k = 0; k < 7; k++) guardFlags.push(0);
            }
            bits += '01010';
            guardFlags.push(0, 1, 0, 1, 0);
            for (let i = 4; i < 8; i++) {
                const d = digits.charCodeAt(i) - 48;
                bits += EAN_R_CODES[d];
                for (let k = 0; k < 7; k++) guardFlags.push(0);
            }
            bits += '101';
            guardFlags.push(1, 0, 1);
            return { format: 'EAN-8', bits, guardFlags };
        }
        if (len === 12 && hasValidGs1CheckDigit(digits)) {
            let bits = '101';
            const guardFlags = [1, 0, 1];
            for (let i = 0; i < 6; i++) {
                const d = digits.charCodeAt(i) - 48;
                bits += EAN_L_CODES[d];
                const isOuter = i === 0 ? 1 : 0;
                for (let k = 0; k < 7; k++) guardFlags.push(isOuter);
            }
            bits += '01010';
            guardFlags.push(0, 1, 0, 1, 0);
            for (let i = 6; i < 12; i++) {
                const d = digits.charCodeAt(i) - 48;
                bits += EAN_R_CODES[d];
                const isOuter = i === 11 ? 1 : 0;
                for (let k = 0; k < 7; k++) guardFlags.push(isOuter);
            }
            bits += '101';
            guardFlags.push(1, 0, 1);
            return { format: 'UPC-A', bits, guardFlags };
        }
        return null;
    }

    function encodeCode128Bits(text) {
        const clean = String(text || '00000000').replace(/[^\x20-\x7e]/g, '') || '00000000';
        const values = [];
        let mode = /^\d{2}/.test(clean) ? 'C' : 'B';
        values.push(mode === 'C' ? 105 : 104);

        let i = 0;
        while (i < clean.length) {
            if (mode === 'C') {
                if (i + 1 < clean.length && /^\d{2}$/.test(clean.slice(i, i + 2))) {
                    values.push(Number(clean.slice(i, i + 2)));
                    i += 2;
                } else {
                    values.push(100); // Switch to Code Set B
                    mode = 'B';
                }
            } else {
                const rem = clean.slice(i);
                const digitRun = rem.match(/^\d+/);
                if (digitRun && digitRun[0].length >= 4) {
                    values.push(99); // Switch to Code Set C
                    mode = 'C';
                } else {
                    const chCode = clean.charCodeAt(i) - 32;
                    values.push(Math.max(0, Math.min(94, chCode)));
                    i += 1;
                }
            }
        }

        let checksum = values[0];
        for (let idx = 1; idx < values.length; idx++) {
            checksum += values[idx] * idx;
        }
        values.push(checksum % 103);
        values.push(106); // Stop pattern

        let bits = '';
        for (const v of values) {
            const pat = CODE128_PATTERNS[v];
            for (let k = 0; k < pat.length; k++) {
                const width = Number(pat[k]);
                bits += (k % 2 === 0 ? '1' : '0').repeat(width);
            }
        }
        return { format: 'CODE 128', bits, guardFlags: null };
    }

    function getBarcodeEncoding(code) {
        const str = String(code || '').trim() || '00000000';
        return encodeEanBits(str) || encodeCode128Bits(str);
    }

    function generateBarcodeSvg(code, { height = 52, guardExtra = 7, quietLeft = 11, quietRight = 11 } = {}) {
        const str = String(code || '').trim() || '00000000';
        const encoded = getBarcodeEncoding(str);
        const { bits, guardFlags, format } = encoded;
        const totalModules = bits.length + quietLeft + quietRight;
        const guardHeight = height + guardExtra;
        const totalHeight = height + 19;
        const textY = height + 14.5;
        const els = [`<rect x="0" y="0" width="${totalModules}" height="${totalHeight}" fill="#ffffff"/>`];

        let i = 0;
        while (i < bits.length) {
            if (bits[i] !== '1') {
                i++;
                continue;
            }
            const isGuard = guardFlags ? guardFlags[i] === 1 : false;
            let j = i + 1;
            while (j < bits.length && bits[j] === '1' && ((guardFlags ? guardFlags[j] === 1 : false) === isGuard)) {
                j++;
            }
            const w = j - i;
            const barH = isGuard ? guardHeight : height;
            els.push(`<rect x="${quietLeft + i}" y="0" width="${w}" height="${barH}" fill="#000000" shape-rendering="crispEdges"/>`);
            i = j;
        }

        const textStyle = 'font-family="JetBrains Mono, Consolas, monospace" font-weight="700" fill="#000000"';
        if (format === 'EAN-13' && str.length === 13) {
            els.push(`<text x="${quietLeft - 2.5}" y="${textY}" font-size="9.5" text-anchor="end" ${textStyle}>${escapeHtml(str[0])}</text>`);
            els.push(`<text x="${quietLeft + 24}" y="${textY}" font-size="10.2" text-anchor="middle" letter-spacing="0.4" ${textStyle}>${escapeHtml(str.slice(1, 7))}</text>`);
            els.push(`<text x="${quietLeft + 71}" y="${textY}" font-size="10.2" text-anchor="middle" letter-spacing="0.4" ${textStyle}>${escapeHtml(str.slice(7, 13))}</text>`);
        } else if (format === 'EAN-8' && str.length === 8) {
            els.push(`<text x="${quietLeft + 17}" y="${textY}" font-size="9.5" text-anchor="middle" letter-spacing="0.3" ${textStyle}>${escapeHtml(str.slice(0, 4))}</text>`);
            els.push(`<text x="${quietLeft + 50}" y="${textY}" font-size="9.5" text-anchor="middle" letter-spacing="0.3" ${textStyle}>${escapeHtml(str.slice(4, 8))}</text>`);
        } else if (format === 'UPC-A' && str.length === 12) {
            els.push(`<text x="${quietLeft - 2.5}" y="${textY}" font-size="8.2" text-anchor="end" ${textStyle}>${escapeHtml(str[0])}</text>`);
            els.push(`<text x="${quietLeft + 27.5}" y="${textY}" font-size="9.8" text-anchor="middle" letter-spacing="0.3" ${textStyle}>${escapeHtml(str.slice(1, 6))}</text>`);
            els.push(`<text x="${quietLeft + 67.5}" y="${textY}" font-size="9.8" text-anchor="middle" letter-spacing="0.3" ${textStyle}>${escapeHtml(str.slice(6, 11))}</text>`);
            els.push(`<text x="${quietLeft + bits.length + 2.5}" y="${textY}" font-size="8.2" text-anchor="start" ${textStyle}>${escapeHtml(str[11])}</text>`);
        } else {
            els.push(`<text x="${totalModules / 2}" y="${textY}" font-size="10" text-anchor="middle" letter-spacing="1.1" ${textStyle}>${escapeHtml(str)}</text>`);
        }

        return {
            format,
            svg: `<svg viewBox="0 0 ${totalModules} ${totalHeight}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${format} barcode ${escapeHtml(str)}">${els.join('')}</svg>`
        };
    }

    // ================= PRODUCT DETAIL, EDIT & REPORT =================
    function renderProductDetailModal(p) {
        if (!p) return;
        state.selectedProduct = p;

        document.getElementById('d-title').textContent = p.name;
        const img = safeImageUrl(p.image_url);
        const mrpDisplay = p.mrp ? `Rs. ${Number(p.mrp).toFixed(2)}` : '—';
        const bcRendered = generateBarcodeSvg(p.barcode);

        const editPerm = canUserEditProduct();
        const editBtn = document.getElementById('d-edit-btn');
            if (editBtn) {
                const showEdit = editPerm.allowed || editPerm.reason === 'login_required';
                editBtn.style.display = showEdit ? 'inline-flex' : 'none';
                editBtn.title = editPerm.reason === 'login_required' ? 'Sign in to edit' : 'Edit Product';
            }
        const verifyBtn = document.getElementById('d-verify-btn');
        const verifyLbl = document.getElementById('d-verify-label');
        if (verifyBtn) {
            verifyBtn.style.display = hasAdminService('product_verify') ? 'inline-flex' : 'none';
            if (verifyLbl) verifyLbl.textContent = p.verified ? 'Unverify' : 'Verify';
        }
        const delBtn = document.getElementById('d-delete-btn');
        if (delBtn) {
            delBtn.style.display = hasAdminService('product_delete') ? 'inline-flex' : 'none';
        }
        const repBtn = document.getElementById('d-report-btn');
        if (repBtn) {
            repBtn.style.display = state.siteConfig.show_report_btn !== false ? 'inline-flex' : 'none';
        }

        document.getElementById('detail-body').innerHTML = `
            <div class="detail-layout">
                <div class="detail-img-box">
                    ${img
                        ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(p.name)}" onclick="openDetailPhotoZoom()" title="Tap photo to zoom & preview" />`
                        : `<div class="product-placeholder">
                               <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
                               <span>No Photo</span>
                           </div>`
                    }
                    <div class="barcode-visual" onclick="openDetailBarcodeZoom()" title="Tap to enlarge barcode (${escapeHtml(bcRendered.format)}) for scanning">
                        ${bcRendered.svg}
                    </div>
                </div>
                <div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
                        ${String(p.barcode).startsWith('479') ? '<span class="badge badge-sl">🇱🇰 SL GS1 (479)</span>' : ''}
                        ${p.verified ? '<span class="badge badge-verified">✓ Verified</span>' : '<span class="badge badge-source">Community</span>'}
                        <span class="badge badge-source">${escapeHtml(p.source || 'web')}</span>
                    </div>
                    <h3 style="margin:0 0 6px; font-size:1.25rem;">${escapeHtml(p.name)}</h3>
                    <p style="margin:0; color:var(--text-secondary); font-size:0.88rem;">
                        ${escapeHtml(p.description || 'Registered in SL Product Facts for POS auto-fill.')}
                    </p>
                    <div class="spec-list">
                        <div class="spec-item">
                            <small>Brand</small>
                            ${(() => {
                                const bLogo = getBrandLogoUrl(p.brand);
                                if (!bLogo) return `<strong>${escapeHtml(p.brand || '—')}</strong>`;
                                return `
                                    <div class="detail-brand-row">
                                        <img src="${escapeHtml(bLogo)}" alt="${escapeHtml(p.brand)}" class="detail-brand-logo" onclick="openDetailBrandLogoZoom()" title="Tap logo to zoom" onerror="this.style.display='none'" />
                                        <strong>${escapeHtml(p.brand || '—')}</strong>
                                    </div>
                                `;
                            })()}
                        </div>
                        <div class="spec-item">
                            <small>Category</small>
                            <strong>${escapeHtml(p.category || 'General')}</strong>
                        </div>
                        <div class="spec-item">
                            <small>Size / Weight</small>
                            <strong>${escapeHtml(p.size || '—')}</strong>
                        </div>
                        <div class="spec-item">
                            <small>POS Unit</small>
                            <strong>${escapeHtml(p.unit || 'Pcs')}</strong>
                        </div>
                        <div class="spec-item">
                            <small>MRP</small>
                            <strong>${escapeHtml(mrpDisplay)}</strong>
                        </div>
                        <div class="spec-item">
                            <small>Origin</small>
                            <strong>${escapeHtml(p.country || 'Sri Lanka')}</strong>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    window.openProductDetail = function openProductDetail(idx) {
        const p = state.products[idx];
        if (!p) return;
        renderProductDetailModal(p);
        window.openModal('detail-modal');
    };

    window.openEditFromDetail = function openEditFromDetail() {
        const p = state.selectedProduct;
        if (!p) return;

        const perm = canUserEditProduct();
        if (!perm.allowed) {
            if (perm.reason === 'login_required') {
                showToast('Please sign in with Google to edit products.', 'warn');
                window.openAuthModal('login');
            } else {
                showToast(perm.message, 'warn');
            }
            return;
        }

        state.editCompressedImageBlob = null;
        state.editCompressedImageExt = 'webp';
        state.editOrigBlob = null;
        state.editOrigExt = 'webp';
        if (state.editOrigImageUrl && state.editOrigImageUrl.startsWith('blob:')) {
            try { URL.revokeObjectURL(state.editOrigImageUrl); } catch (e) {}
        }
        state.editOrigImageUrl = safeImageUrl(p.image_url);
        state.editImageJobId += 1;
        state.editImagePromise = null;
        state.editBarcodeConflict = false;
        const fileInp = document.getElementById('e-image-file');
        if (fileInp) fileInp.value = '';

        const canEditBarcode = hasAdminService('product_edit_barcode');
        const bcInput = document.getElementById('e-barcode');
        const bcLbl = document.getElementById('e-barcode-label');
        const bcBadge = document.getElementById('e-barcode-badge');
        const bcStatus = document.getElementById('e-barcode-status');
        if (bcInput) {
            bcInput.value = p.barcode || '';
            bcInput.readOnly = !canEditBarcode;
            bcInput.disabled = !canEditBarcode;
            bcInput.style.opacity = canEditBarcode ? '1' : '0.78';
            bcInput.style.cursor = canEditBarcode ? 'text' : 'not-allowed';
        }
        if (bcLbl) bcLbl.textContent = canEditBarcode ? 'Barcode (Admin Editable) *' : 'Barcode (Locked)';
        if (bcBadge) {
            bcBadge.textContent = canEditBarcode ? 'Admin Unlocked' : '🔒 Locked';
            bcBadge.className = canEditBarcode ? 'badge badge-verified' : 'badge badge-source';
        }
        if (bcStatus) {
            bcStatus.className = 'barcode-status-box';
            bcStatus.textContent = '';
        }

        const verGroup = document.getElementById('e-verified-group');
        const verCheck = document.getElementById('e-verified');
        if (verGroup && verCheck) {
            verGroup.style.display = hasAdminService('product_verify') ? 'block' : 'none';
            verCheck.checked = Boolean(p.verified);
        }

        document.getElementById('e-name').value = p.name || '';
        document.getElementById('e-size').value = p.size || '';
        document.getElementById('e-mrp').value = (p.mrp !== null && p.mrp !== undefined && Number(p.mrp) > 0) ? String(p.mrp) : '';
        document.getElementById('e-country').value = p.country || 'Sri Lanka';
        document.getElementById('e-desc').value = p.description || '';

        const brandVal = String(p.brand || '').trim();
        if (brandVal && !state.brands.some(b => b.toLowerCase() === brandVal.toLowerCase())) {
            mergeBrands([brandVal]);
        }
        populateBrandSelect(brandVal, 'e-brand');
        window.toggleNewBrandInput(false, 'e');

        const catVal = p.category || 'General';
        if (catVal && !state.categories.some(c => c.toLowerCase() === catVal.toLowerCase())) {
            mergeCategories([catVal]);
        }
        populateCategorySelect(catVal, 'e-category');
        window.toggleNewCategoryInput(false, 'e');

        const unitSel = document.getElementById('e-unit');
        if (unitSel) {
            const targetUnit = String(p.unit || 'Pcs').trim();
            const hasOpt = Array.from(unitSel.options).some(o => o.value.toLowerCase() === targetUnit.toLowerCase());
            if (hasOpt) {
                unitSel.value = Array.from(unitSel.options).find(o => o.value.toLowerCase() === targetUnit.toLowerCase()).value;
            } else {
                unitSel.value = 'Pcs';
            }
            refreshPremiumSelect(unitSel);
        }

        const previewEl = document.getElementById('e-image-preview');
        const metaEl = document.getElementById('e-image-meta');
        const existingImg = safeImageUrl(p.image_url);
        if (previewEl) {
            previewEl.classList.remove('transparent-bg');
            previewEl.innerHTML = existingImg
                ? `<img src="${escapeHtml(existingImg)}" alt="${escapeHtml(p.name)}" />`
                : `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="color:var(--text-muted)"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;
        }
        if (metaEl) {
            metaEl.textContent = existingImg
                ? 'Keeps current photo if unchanged'
                : 'No photo • Tap to upload';
        }
        updatePhotoButtons('edit', { hasImage: Boolean(existingImg), canUndo: false });

        const btn = document.getElementById('e-submit-btn');
        if (btn) {
            btn.disabled = false;
            btn.textContent = 'Save Changes';
        }

        window.openModal('edit-modal');
        setTimeout(() => document.getElementById('e-name')?.focus(), 90);
    };

    window.submitEditProduct = async function submitEditProduct(e) {
        e.preventDefault();
        const p = state.selectedProduct;
        if (!p || !p.barcode) return;

        const perm = canUserEditProduct();
        if (!perm.allowed) {
            showToast(perm.message, 'warn');
            return;
        }

        const oldBarcode = String(p.barcode).trim();
        const canEditBarcode = hasAdminService('product_edit_barcode');
        let targetBarcode = oldBarcode;
        if (canEditBarcode) {
            const bcCheck = validateBarcode(document.getElementById('e-barcode')?.value || '');
            if (!bcCheck.valid) {
                showToast(bcCheck.message, 'error');
                return;
            }
            if (state.editBarcodeConflict) {
                showToast('Another product already uses that barcode.', 'warn');
                return;
            }
            targetBarcode = bcCheck.barcode;
        }

        const btn = document.getElementById('e-submit-btn');
        btn.disabled = true;
        btn.textContent = 'Saving...';

        try {
            if (state.editImagePromise) {
                btn.textContent = 'Processing photo...';
                await state.editImagePromise.catch(() => null);
            }
            let newImageUrl = null;
            if (state.editCompressedImageBlob) {
                btn.textContent = 'Uploading photo...';
                newImageUrl = await uploadProductImage(targetBarcode, state.editCompressedImageBlob, state.editCompressedImageExt);
            }

            const chosenCategory = resolveTaxonomyValue('category', 'e', 'General');
            const cleanBrand = resolveTaxonomyValue('brand', 'e', '');

            const mrpVal = parseFloat(document.getElementById('e-mrp').value);
            const cleanName = document.getElementById('e-name').value.trim();
            const cleanSize = document.getElementById('e-size').value.trim();
            const cleanUnit = document.getElementById('e-unit').value || 'Pcs';
            const cleanDesc = document.getElementById('e-desc').value.trim();
            const cleanCountry = document.getElementById('e-country').value.trim() || 'Sri Lanka';
            const cleanMrp = Number.isFinite(mrpVal) && mrpVal > 0 ? mrpVal : null;

            btn.textContent = 'Updating...';
            let updatedProduct = null;

            if (hasAdminService('product_edit') && state.adminSession?.token) {
                const verVal = hasAdminService('product_verify')
                    ? Boolean(document.getElementById('e-verified')?.checked)
                    : null;
                const { data: admRes } = await supaFetch('/rest/v1/rpc/admin_update_product', {
                    method: 'POST',
                    useAnon: true,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        p_token: state.adminSession.token,
                        p_old_barcode: oldBarcode,
                        p_new_barcode: targetBarcode,
                        p_name: cleanName,
                        p_brand: cleanBrand,
                        p_category: chosenCategory,
                        p_size: cleanSize,
                        p_unit: cleanUnit,
                        p_description: cleanDesc,
                        p_image_url: newImageUrl,
                        p_mrp: cleanMrp,
                        p_country: cleanCountry,
                        p_verified: verVal
                    })
                });
                if (admRes && admRes.ok && admRes.product) {
                    updatedProduct = admRes.product;
                } else {
                    throw new Error((admRes && admRes.message) || 'Admin update rejected');
                }
            } else {
                try {
                    const { data: rpcRes } = await supaFetch('/rest/v1/rpc/update_sl_product', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            p_barcode: oldBarcode,
                            p_name: cleanName,
                            p_brand: cleanBrand,
                            p_category: chosenCategory,
                            p_size: cleanSize,
                            p_unit: cleanUnit,
                            p_description: cleanDesc,
                            p_image_url: newImageUrl,
                            p_mrp: cleanMrp,
                            p_country: cleanCountry,
                            p_user_token: state.userSession?.user_token || null
                        })
                    });
                    if (rpcRes && rpcRes.ok && rpcRes.product) {
                        updatedProduct = rpcRes.product;
                    } else {
                        throw new Error((rpcRes && rpcRes.message) || 'Update rejected');
                    }
                } catch (rpcErr) {
                    if (rpcErr.status === 404 || String(rpcErr.message || '').includes('PGRST202') || String(rpcErr.message || '').includes('update_sl_product')) {
                        const patchBody = {
                            name: cleanName,
                            brand: cleanBrand,
                            category: chosenCategory,
                            size: cleanSize,
                            unit: cleanUnit,
                            description: cleanDesc,
                            mrp: cleanMrp,
                            country: cleanCountry
                        };
                        if (newImageUrl) patchBody.image_url = newImageUrl;
                        const { data: patchRows } = await supaFetch(`/rest/v1/sl_products?barcode=eq.${encodeURIComponent(oldBarcode)}`, {
                            method: 'PATCH',
                            headers: {
                                'Content-Type': 'application/json',
                                'Prefer': 'return=representation'
                            },
                            body: JSON.stringify(patchBody)
                        });
                        if (Array.isArray(patchRows) && patchRows.length > 0) {
                            updatedProduct = patchRows[0];
                        } else {
                            throw new Error('Edit permission not enabled in Supabase yet. Run sl-product-facts/supabase-admin-auth.sql in Supabase SQL Editor.');
                        }
                    } else {
                        throw rpcErr;
                    }
                }
            }

            const idx = state.products.findIndex(item => String(item.barcode) === oldBarcode);
            if (idx !== -1) {
                state.products[idx] = updatedProduct;
            }
            renderProductDetailModal(updatedProduct);
            renderProducts();
            loadStats();
            loadCategoriesFromDB();
            if (isAdminPanelPageOpen() && state.adminPanelTab === 'products') {
                await loadAdminProductsList(document.getElementById('admin-prod-search')?.value || '');
                renderAdminProductsRows();
            }
            if (document.getElementById('taxonomy-detail-modal')?.classList.contains('open') && state.taxDetailState) {
                window.openTaxonomyDetailModal(state.taxDetailState.kind, state.taxDetailState.name);
            }
            window.closeModal('edit-modal');
            showToast(`Updated "${updatedProduct.name}"!`);
        } catch (err) {
            showToast(`Update failed: ${err.message}`, 'error');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Save Changes';
        }
    };

    window.copyDetailBarcode = async function copyDetailBarcode() {
        if (!state.selectedProduct) return;
        try {
            await navigator.clipboard.writeText(state.selectedProduct.barcode);
            showToast(`Copied barcode ${state.selectedProduct.barcode}`);
        } catch (e) {
            showToast(`Barcode: ${state.selectedProduct.barcode}`);
        }
    };

    window.openReportFromDetail = function openReportFromDetail() {
        if (!state.selectedProduct) return;
        if (state.siteConfig.require_login_for_report && !state.userSession && !state.adminSession) {
            showToast('Please sign in with Google to submit a report.', 'warn');
            window.openAuthModal('user');
            return;
        }
        document.getElementById('r-barcode').value = state.selectedProduct.barcode;
        document.getElementById('r-suggested').value = '';
        document.getElementById('r-notes').value = '';
        window.openModal('report-modal');
    };

    window.submitProductReport = async function submitProductReport(e) {
        e.preventDefault();
        const btn = document.getElementById('r-submit-btn');
        btn.disabled = true;
        try {
            const reporter = state.userSession?.user?.email
                || state.adminSession?.admin?.username
                || 'web_user';
            await supaFetch('/rest/v1/sl_product_reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    barcode: document.getElementById('r-barcode').value,
                    reason: document.getElementById('r-reason').value,
                    suggested_name: document.getElementById('r-suggested').value.trim(),
                    notes: document.getElementById('r-notes').value.trim(),
                    reported_by: reporter
                })
            });
            window.closeModal('report-modal');
            showToast('Thank you! Your correction report has been logged.');
        } catch (err) {
            showToast(`Report failed: ${err.message}`, 'error');
        } finally {
            btn.disabled = false;
        }
    };

    // ================= ADD / CONTRIBUTE PRODUCT =================
    window.openAddModal = function openAddModal(prefillBarcode = '') {
        const cfg = getConfig();
        if (!cfg.isConfigured) {
            showToast('Registry service is currently unavailable.', 'warn');
            return;
        }

        const perm = canUserAddProduct();
        if (!perm.allowed) {
            if (perm.reason === 'login_required') {
                showToast('Please sign in with Google to add products.', 'warn');
                window.openAuthModal('login');
            } else {
                showToast(perm.message, 'warn');
            }
            return;
        }

        const form = document.getElementById('add-product-form');
        if (form) form.reset();
        document.getElementById('f-country').value = 'Sri Lanka';
        populateBrandSelect('', 'f-brand');
        populateCategorySelect('Grocery', 'f-category');
        refreshPremiumSelect(document.getElementById('f-unit'));
        window.toggleNewBrandInput(false, 'f');
        window.toggleNewCategoryInput(false, 'f');
        state.compressedImageBlob = null;
        state.addOrigBlob = null;
        if (state.addOrigPreviewUrl && state.addOrigPreviewUrl.startsWith('blob:')) {
            try { URL.revokeObjectURL(state.addOrigPreviewUrl); } catch (e) {}
        }
        state.addOrigPreviewUrl = '';
        state.addImageJobId += 1;
        state.addImagePromise = null;
        state.barcodeExists = false;
        setAddFormDuplicateLocked(false);
        const fPreview = document.getElementById('f-image-preview');
        if (fPreview) {
            fPreview.classList.remove('transparent-bg');
            fPreview.innerHTML = `
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="color:var(--text-muted)"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            `;
        }
        document.getElementById('f-image-meta').textContent = 'All photo formats (JPG, PNG, HEIC, WebP...) • Auto-compressed';
        updatePhotoButtons('add', { hasImage: false, canUndo: false });

        const statusBox = document.getElementById('f-barcode-status');
        statusBox.className = 'barcode-status-box';
        statusBox.textContent = '';

        if (prefillBarcode) {
            document.getElementById('f-barcode').value = prefillBarcode;
            window.checkBarcodeAvailability(prefillBarcode);
        }

        window.openModal('add-modal');
        loadCategoriesFromDB();
        setTimeout(() => {
            const target = (prefillBarcode && !state.barcodeExists) ? document.getElementById('f-name') : document.getElementById('f-barcode');
            if (target && !target.disabled) target.focus();
        }, 120);
    };

    function setAddFormDuplicateLocked(locked) {
        const isLocked = Boolean(locked);
        const form = document.getElementById('add-product-form');
        const submitBtn = document.getElementById('f-submit-btn');
        if (form) {
            form.classList.toggle('is-dup-locked', isLocked);
            const detailGroups = form.querySelectorAll('.form-grid > .form-group:not(:first-child)');
            detailGroups.forEach((grp) => {
                grp.querySelectorAll('input, select, textarea, button').forEach((el) => {
                    el.disabled = isLocked;
                });
            });
            if (isLocked && document.activeElement && form.contains(document.activeElement)) {
                const barcodeEl = document.getElementById('f-barcode');
                if (document.activeElement !== barcodeEl && !document.activeElement.closest('.form-group:first-child') && document.activeElement.id !== 'add-modal') {
                    try { document.activeElement.blur(); } catch (e) {}
                }
            }
        }
        if (submitBtn) {
            submitBtn.disabled = isLocked;
        }
    }

    let barcodeCheckSeq = 0;

    window.debouncedBarcodeCheck = function debouncedBarcodeCheck(val) {
        clearTimeout(state.barcodeCheckTimer);
        state.barcodeExists = false;
        setAddFormDuplicateLocked(false);
        const cleanImmediate = String(val || '').trim();
        if (cleanImmediate.length < 3) {
            barcodeCheckSeq += 1;
            const box = document.getElementById('f-barcode-status');
            if (box) {
                box.className = 'barcode-status-box';
                box.textContent = '';
            }
            return;
        }
        state.barcodeCheckTimer = setTimeout(() => {
            const clean = String(val || '').trim();
            if (clean.length >= 3) {
                window.checkBarcodeAvailability(clean);
            }
        }, 280);
    };

    window.checkBarcodeAvailability = async function checkBarcodeAvailability(rawCode) {
        const box = document.getElementById('f-barcode-status');
        const check = validateBarcode(rawCode);
        const seq = ++barcodeCheckSeq;

        if (!check.valid) {
            box.className = 'barcode-status-box err';
            box.textContent = check.message;
            state.barcodeExists = false;
            setAddFormDuplicateLocked(false);
            return false;
        }

        try {
            const { data } = await supaFetch(`/rest/v1/sl_products?barcode=eq.${encodeURIComponent(check.barcode)}&select=barcode,name,brand,size&limit=1`);
            const curVal = validateBarcode(document.getElementById('f-barcode')?.value || '').barcode;
            if (seq !== barcodeCheckSeq && curVal !== check.barcode) {
                return false;
            }
            if (Array.isArray(data) && data.length > 0) {
                const existing = data[0];
                state.barcodeExists = true;
                setAddFormDuplicateLocked(true);
                box.className = 'barcode-status-box warn';
                box.textContent = `Already exists: "${existing.name}" (${existing.brand || 'No brand'}). Duplicates blocked.`;
                return false;
            }
            state.barcodeExists = false;
            setAddFormDuplicateLocked(false);
            box.className = 'barcode-status-box ok';
            box.textContent = `Available! ${check.barcode}${check.isSL ? ' (SL 479)' : ''} — Ready to add.`;
            return true;
        } catch (err) {
            box.className = 'barcode-status-box err';
            box.textContent = `Could not check barcode: ${err.message}`;
            return false;
        }
    };

    function updatePhotoButtons(mode, { hasImage, canUndo }) {
        const prefix = mode === 'edit' ? 'e' : 'f';
        const aiBtn = document.getElementById(`${prefix}-ai-bg-btn`);
        const undoBtn = document.getElementById(`${prefix}-undo-bg-btn`);
        const previewEl = document.getElementById(`${prefix}-image-preview`);
        const showAi = state.siteConfig.show_ai_bg !== false;
        if (aiBtn) aiBtn.style.display = (hasImage && showAi) ? 'inline-flex' : 'none';
        if (undoBtn) undoBtn.style.display = canUndo ? 'inline-flex' : 'none';
        if (previewEl) {
            const hasRenderedImg = Boolean(hasImage && previewEl.querySelector('img'));
            previewEl.classList.toggle('has-photo', hasRenderedImg);
        }
    }

    const openImageZoom = window.openImageZoom = function openImageZoom({ src, title = 'Photo Preview', subtitle = '', isTransparent = false, badge = 'Full Preview', isBrandLogo = false }) {
        if (!src) return;
        const stage = document.getElementById('zoom-stage');
        const titleEl = document.getElementById('zoom-modal-title');
        const subEl = document.getElementById('zoom-modal-sub');
        const badgeEl = document.getElementById('zoom-modal-badge');
        if (!stage) return;

        const hasAlphaBackdrop = Boolean(isTransparent) && !/\.(jpe?g)(\?|$)/i.test(src);
        if (titleEl) titleEl.textContent = title;
        if (subEl) subEl.textContent = subtitle;
        if (badgeEl) {
            badgeEl.textContent = badge;
            badgeEl.className = hasAlphaBackdrop ? 'badge badge-sl' : 'badge badge-source';
        }
        stage.classList.toggle('transparent-bg', hasAlphaBackdrop);
        stage.classList.toggle('zoom-brand-stage', Boolean(isBrandLogo));
        stage.innerHTML = `<img src="${escapeHtml(src)}" alt="${escapeHtml(title)}" />`;
        window.openModal('image-zoom-modal');
    };

    window.handleDropzonePreviewClick = function handleDropzonePreviewClick(event, mode = 'add') {
        const isEdit = mode === 'edit';
        const prefix = isEdit ? 'e' : 'f';
        const previewEl = document.getElementById(`${prefix}-image-preview`);
        const imgEl = previewEl ? previewEl.querySelector('img') : null;
        if (!imgEl || !imgEl.getAttribute('src')) {
            if (event) event.preventDefault();
            document.getElementById(`${prefix}-image-file`)?.click();
            return;
        }
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }
        const nameInput = document.getElementById(`${prefix}-name`);
        const metaEl = document.getElementById(`${prefix}-image-meta`);
        const isTransparent = previewEl.classList.contains('transparent-bg');
        const productTitle = String(nameInput?.value || '').trim();
        openImageZoom({
            src: imgEl.getAttribute('src'),
            title: productTitle || (isTransparent ? 'BG Removed Photo' : 'Product Photo Preview'),
            subtitle: metaEl ? metaEl.textContent : '',
            isTransparent,
            badge: isTransparent ? '✦ BG Removed Cutout' : 'Full Photo Preview'
        });
    };

    window.openDetailPhotoZoom = function openDetailPhotoZoom() {
        const p = state.selectedProduct;
        const img = safeImageUrl(p?.image_url);
        if (!p || !img) return;
        const subParts = [p.brand, p.category, p.barcode].filter(Boolean);
        openImageZoom({
            src: img,
            title: p.name || 'Product Photo',
            subtitle: subParts.join(' • '),
            isTransparent: /\.png(\?|$)/i.test(img),
            badge: 'Product Photo'
        });
    };

    window.openDetailBrandLogoZoom = function openDetailBrandLogoZoom() {
        const p = state.selectedProduct;
        const bLogo = getBrandLogoUrl(p?.brand);
        if (!p || !bLogo) return;
        openImageZoom({
            src: bLogo,
            title: p.brand || 'Brand Logo',
            subtitle: 'Official Brand Logo',
            isTransparent: true,
            badge: 'Brand Logo',
            isBrandLogo: true
        });
    };

    window.openDetailBarcodeZoom = function openDetailBarcodeZoom() {
        const p = state.selectedProduct;
        if (!p || !p.barcode) return;
        const stage = document.getElementById('zoom-stage');
        const titleEl = document.getElementById('zoom-modal-title');
        const subEl = document.getElementById('zoom-modal-sub');
        const badgeEl = document.getElementById('zoom-modal-badge');
        if (!stage) return;

        const rendered = generateBarcodeSvg(p.barcode, { height: 74, guardExtra: 8, quietLeft: 12, quietRight: 12 });
        if (titleEl) titleEl.textContent = p.name || 'Scan Barcode';
        if (subEl) subEl.textContent = `Hold scanner or camera 15–25cm away from screen`;
        if (badgeEl) {
            badgeEl.textContent = `${rendered.format} • Scannable`;
            badgeEl.className = 'badge badge-verified';
        }
        stage.classList.remove('transparent-bg', 'zoom-brand-stage');
        stage.innerHTML = `
            <div class="zoom-barcode-sheet">
                ${rendered.svg}
            </div>
        `;
        window.openModal('image-zoom-modal');
    };

    const MAX_UPLOAD_IMAGE_BYTES = 900 * 1024; // Keep safely below Supabase 1 MB bucket limit
    const HEIC_TO_URLS = [
        'https://cdn.jsdelivr.net/npm/heic-to@1.6.7/dist/iife/heic-to.js',
        'https://unpkg.com/heic-to@1.6.7/dist/iife/heic-to.js'
    ];
    const UTIF_URLS = [
        'https://cdn.jsdelivr.net/npm/utif@3.1.0/UTIF.js',
        'https://unpkg.com/utif@3.1.0/UTIF.js'
    ];
    const HEIC_FTYP_BRANDS = new Set([
        'heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1', 'heim', 'heis', 'hevm', 'hevs', 'mif2'
    ]);
    const externalScriptCache = new Map();

    function loadExternalScript(cacheKey, urls, getExport) {
        const existing = getExport();
        if (existing) return Promise.resolve(existing);
        if (externalScriptCache.has(cacheKey)) return externalScriptCache.get(cacheKey);

        const promise = (async () => {
            let lastErr = null;
            for (const url of urls) {
                try {
                    await new Promise((resolve, reject) => {
                        const script = document.createElement('script');
                        script.src = url;
                        script.async = true;
                        script.crossOrigin = 'anonymous';
                        script.onload = () => resolve();
                        script.onerror = () => {
                            script.remove();
                            reject(new Error(`Failed to load ${url}`));
                        };
                        document.head.appendChild(script);
                    });
                    const exported = getExport();
                    if (exported) return exported;
                } catch (err) {
                    lastErr = err;
                }
            }
            externalScriptCache.delete(cacheKey);
            throw lastErr || new Error(`Unable to load ${cacheKey} decoder`);
        })();

        externalScriptCache.set(cacheKey, promise);
        return promise;
    }

    function getHeicToGlobal() {
        if (typeof window.HeicTo === 'function') return window.HeicTo;
        if (window.HeicTo && typeof window.HeicTo.default === 'function') return window.HeicTo.default;
        return null;
    }

    function ensureHeicDecoder() {
        return loadExternalScript('heic-to', HEIC_TO_URLS, getHeicToGlobal);
    }

    function ensureUtifDecoder() {
        return loadExternalScript('utif', UTIF_URLS, () => window.UTIF || null);
    }

    async function inspectImageBlob(blob) {
        const mime = String(blob.type || '').toLowerCase();
        const name = String(blob.name || '').toLowerCase();
        const headerBuf = await blob.slice(0, 64).arrayBuffer();
        const bytes = new Uint8Array(headerBuf);

        let isFtyp = false;
        let isHeicByBytes = false;
        if (bytes.length >= 12 && bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
            isFtyp = true;
            const readBrand = (offset) => {
                if (offset + 4 > bytes.length) return '';
                return String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]).toLowerCase();
            };
            const major = readBrand(8);
            if (HEIC_FTYP_BRANDS.has(major)) isHeicByBytes = true;
            for (let off = 16; off + 4 <= bytes.length; off += 4) {
                if (HEIC_FTYP_BRANDS.has(readBrand(off))) {
                    isHeicByBytes = true;
                    break;
                }
            }
        }

        const isTiffByBytes = bytes.length >= 4 && (
            (bytes[0] === 0x49 && bytes[1] === 0x49 && bytes[2] === 0x2A && bytes[3] === 0x00) ||
            (bytes[0] === 0x4D && bytes[1] === 0x4D && bytes[2] === 0x00 && bytes[3] === 0x2A)
        );

        let isSvgByText = false;
        if (bytes.length >= 4) {
            const headText = new TextDecoder('utf-8', { fatal: false }).decode(bytes).trimStart().toLowerCase();
            if (headText.startsWith('<svg') || (headText.startsWith('<?xml') && (mime.includes('svg') || name.endsWith('.svg')))) {
                isSvgByText = true;
            }
        }

        const isHeic = isHeicByBytes ||
            /image\/hei[cf]/i.test(mime) ||
            /\.(heic|heif|hif)$/i.test(name);
        const isTiff = isTiffByBytes ||
            /image\/tif{1,2}/i.test(mime) ||
            /\.(tiff?|dng)$/i.test(name);
        const isSvg = isSvgByText || mime.includes('svg') || /\.svg$/i.test(name);

        return { mime, name, isFtyp, isHeic, isTiff, isSvg };
    }

    function loadImageElement(src, { isSvg = false, maxW = 720, maxH = 720 } = {}) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            if (typeof src === 'string' && /^https?:\/\//i.test(src)) {
                img.crossOrigin = 'anonymous';
            }
            img.onerror = () => reject(new Error('Unsupported image format'));
            img.onload = () => {
                let w = img.naturalWidth || img.width || 0;
                let h = img.naturalHeight || img.height || 0;
                if ((!w || !h) && isSvg) {
                    w = maxW || 720;
                    h = maxH || 720;
                }
                if (!w || !h) {
                    reject(new Error('Image has empty dimensions'));
                    return;
                }
                resolve({
                    source: img,
                    width: w,
                    height: h,
                    cleanup: () => {}
                });
            };
            img.src = src;
        });
    }

    async function decodeBlobNatively(blob, maxW, maxH, isSvg = false) {
        if (!isSvg && typeof createImageBitmap === 'function') {
            let bitmap = null;
            try {
                try {
                    bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
                } catch (optErr) {
                    bitmap = await createImageBitmap(blob);
                }

                const origW = bitmap.width;
                const origH = bitmap.height;
                if (!origW || !origH) {
                    bitmap.close();
                    throw new Error('Empty image dimensions');
                }

                // Downsample huge camera photos (e.g., 48MP/108MP) in native memory before canvas draw
                if (origW > maxW * 2 || origH > maxH * 2) {
                    const ratio = Math.min(maxW / origW, maxH / origH, 1);
                    const targetW = Math.max(1, Math.round(origW * ratio));
                    const targetH = Math.max(1, Math.round(origH * ratio));
                    try {
                        const resized = await createImageBitmap(bitmap, {
                            resizeWidth: targetW,
                            resizeHeight: targetH,
                            resizeQuality: 'high'
                        });
                        bitmap.close();
                        return {
                            source: resized,
                            width: resized.width || targetW,
                            height: resized.height || targetH,
                            cleanup: () => { try { resized.close(); } catch (e) {} }
                        };
                    } catch (resizeErr) {
                        // Fall through with original bitmap for canvas downscaling
                    }
                }

                return {
                    source: bitmap,
                    width: origW,
                    height: origH,
                    cleanup: () => { try { bitmap.close(); } catch (e) {} }
                };
            } catch (bitmapErr) {
                if (bitmap) {
                    try { bitmap.close(); } catch (e) {}
                }
            }
        }

        const objUrl = URL.createObjectURL(blob);
        try {
            const loaded = await loadImageElement(objUrl, { isSvg, maxW, maxH });
            const origCleanup = loaded.cleanup;
            loaded.cleanup = () => {
                origCleanup();
                try { URL.revokeObjectURL(objUrl); } catch (e) {}
            };
            return loaded;
        } catch (err) {
            try { URL.revokeObjectURL(objUrl); } catch (e) {}
            throw err;
        }
    }

    async function decodeHeicBlob(blob, maxW, maxH, onStatus) {
        if (onStatus) onStatus('Converting HEIC / iPhone photo...');
        const heicTo = await ensureHeicDecoder();

        if (typeof createImageBitmap === 'function') {
            try {
                const bitmap = await heicTo({ blob, type: 'bitmap' });
                if (bitmap && bitmap.width && bitmap.height) {
                    if (bitmap.width > maxW * 2 || bitmap.height > maxH * 2) {
                        const ratio = Math.min(maxW / bitmap.width, maxH / bitmap.height, 1);
                        const targetW = Math.max(1, Math.round(bitmap.width * ratio));
                        const targetH = Math.max(1, Math.round(bitmap.height * ratio));
                        try {
                            const resized = await createImageBitmap(bitmap, {
                                resizeWidth: targetW,
                                resizeHeight: targetH,
                                resizeQuality: 'high'
                            });
                            bitmap.close();
                            return {
                                source: resized,
                                width: resized.width || targetW,
                                height: resized.height || targetH,
                                cleanup: () => { try { resized.close(); } catch (e) {} }
                            };
                        } catch (resizeErr) {
                            // Keep full bitmap and downscale via canvas
                        }
                    }
                    return {
                        source: bitmap,
                        width: bitmap.width,
                        height: bitmap.height,
                        cleanup: () => { try { bitmap.close(); } catch (e) {} }
                    };
                }
            } catch (bitmapModeErr) {
                // Fall through to Blob-based conversion below
            }
        }

        const convertedBlob = await heicTo({ blob, type: 'image/png' }).catch(() => heicTo({ blob, type: 'image/jpeg', quality: 0.92 }));
        return decodeBlobNatively(convertedBlob, maxW, maxH, false);
    }

    async function decodeTiffBlob(blob, onStatus) {
        if (onStatus) onStatus('Decoding TIFF photo...');
        const UTIF = await ensureUtifDecoder();
        const buf = await blob.arrayBuffer();
        const ifds = UTIF.decode(buf);
        if (!Array.isArray(ifds) || ifds.length === 0) {
            throw new Error('Unable to read TIFF image');
        }

        const candidates = [...ifds].sort((a, b) => (Number(b.width || 0) * Number(b.height || 0)) - (Number(a.width || 0) * Number(a.height || 0)));
        let decodedIfd = null;
        let rgba = null;
        for (const ifd of candidates) {
            try {
                UTIF.decodeImage(buf, ifd);
                if (ifd.width > 0 && ifd.height > 0) {
                    const pixels = UTIF.toRGBA8(ifd);
                    if (pixels && pixels.length === ifd.width * ifd.height * 4) {
                        decodedIfd = ifd;
                        rgba = pixels;
                        break;
                    }
                }
            } catch (e) {}
        }

        if (!decodedIfd || !rgba) {
            throw new Error('Unsupported TIFF / RAW compression');
        }

        const rawW = decodedIfd.width;
        const rawH = decodedIfd.height;
        const rawCanvas = document.createElement('canvas');
        rawCanvas.width = rawW;
        rawCanvas.height = rawH;
        const rawCtx = rawCanvas.getContext('2d');
        const imgData = rawCtx.createImageData(rawW, rawH);
        imgData.data.set(new Uint8ClampedArray(rgba));
        rawCtx.putImageData(imgData, 0, 0);

        const orientation = Number(decodedIfd.t274 && decodedIfd.t274[0]) || 1;
        if (orientation <= 1 || orientation > 8) {
            return {
                source: rawCanvas,
                width: rawW,
                height: rawH,
                cleanup: () => { rawCanvas.width = 1; rawCanvas.height = 1; }
            };
        }

        const swapAxes = orientation >= 5 && orientation <= 8;
        const outCanvas = document.createElement('canvas');
        outCanvas.width = swapAxes ? rawH : rawW;
        outCanvas.height = swapAxes ? rawW : rawH;
        const outCtx = outCanvas.getContext('2d');
        switch (orientation) {
            case 2: outCtx.transform(-1, 0, 0, 1, rawW, 0); break;
            case 3: outCtx.transform(-1, 0, 0, -1, rawW, rawH); break;
            case 4: outCtx.transform(1, 0, 0, -1, 0, rawH); break;
            case 5: outCtx.transform(0, 1, 1, 0, 0, 0); break;
            case 6: outCtx.transform(0, 1, -1, 0, rawH, 0); break;
            case 7: outCtx.transform(0, -1, -1, 0, rawH, rawW); break;
            case 8: outCtx.transform(0, -1, 1, 0, 0, rawW); break;
        }
        outCtx.drawImage(rawCanvas, 0, 0);
        rawCanvas.width = 1;
        rawCanvas.height = 1;

        return {
            source: outCanvas,
            width: outCanvas.width,
            height: outCanvas.height,
            cleanup: () => { outCanvas.width = 1; outCanvas.height = 1; }
        };
    }

    async function decodeImageInput(srcOrFile, maxW, maxH, onStatus) {
        if (typeof srcOrFile === 'string') {
            return loadImageElement(srcOrFile, { maxW, maxH });
        }

        if (!(srcOrFile instanceof Blob)) {
            throw new Error('Invalid image input');
        }

        const info = await inspectImageBlob(srcOrFile);
        if (/^(video|audio)\//i.test(info.mime) || info.mime === 'application/pdf') {
            throw new Error('Please choose a photo/image file (videos and PDFs are not supported)');
        }

        if (info.isTiff) {
            return decodeTiffBlob(srcOrFile, onStatus);
        }

        try {
            return await decodeBlobNatively(srcOrFile, maxW, maxH, info.isSvg);
        } catch (nativeErr) {
            if (info.isHeic || info.isFtyp) {
                try {
                    return await decodeHeicBlob(srcOrFile, maxW, maxH, onStatus);
                } catch (heicErr) {
                    throw new Error(`Could not decode HEIC/HEIF photo (${heicErr?.message || heicErr || 'check internet connection'})`);
                }
            }

            // Final fallback for mislabeled HEIC/HEIF files
            if (info.mime === '' || info.mime === 'application/octet-stream') {
                try {
                    const heicTo = await ensureHeicDecoder();
                    if (typeof heicTo.isHeic === 'function' && await heicTo.isHeic(srcOrFile)) {
                        return await decodeHeicBlob(srcOrFile, maxW, maxH, onStatus);
                    }
                } catch (e) {}
            }

            throw nativeErr;
        }
    }

    function drawResizedToCanvas(source, srcW, srcH, maxW, maxH, preserveAlpha) {
        const ratio = Math.min(maxW / srcW, maxH / srcH, 1);
        const targetW = Math.max(1, Math.round(srcW * ratio));
        const targetH = Math.max(1, Math.round(srcH * ratio));

        let currentSource = source;
        let curW = srcW;
        let curH = srcH;
        const tempCanvases = [];

        // Progressive downscaling avoids jagged text on high-MP phone photos without giant intermediate canvases
        if (curW > targetW * 2.5 || curH > targetH * 2.5) {
            const firstCap = Math.max(targetW * 2, 1440);
            const firstScale = Math.min(0.5, firstCap / Math.max(curW, curH));
            let nextW = Math.max(targetW, Math.round(curW * firstScale));
            let nextH = Math.max(targetH, Math.round(curH * firstScale));

            while (nextW > targetW * 1.4 || nextH > targetH * 1.4) {
                const stepCanvas = document.createElement('canvas');
                stepCanvas.width = nextW;
                stepCanvas.height = nextH;
                const stepCtx = stepCanvas.getContext('2d');
                stepCtx.imageSmoothingEnabled = true;
                stepCtx.imageSmoothingQuality = 'high';
                stepCtx.drawImage(currentSource, 0, 0, nextW, nextH);
                tempCanvases.push(stepCanvas);
                currentSource = stepCanvas;
                curW = nextW;
                curH = nextH;
                if (curW <= targetW * 2 && curH <= targetH * 2) break;
                nextW = Math.max(targetW, Math.round(curW * 0.5));
                nextH = Math.max(targetH, Math.round(curH * 0.5));
            }
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        if (!preserveAlpha) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, targetW, targetH);
        } else {
            ctx.clearRect(0, 0, targetW, targetH);
        }
        ctx.drawImage(currentSource, 0, 0, targetW, targetH);

        for (const tc of tempCanvases) {
            tc.width = 1;
            tc.height = 1;
        }

        return { canvas, width: targetW, height: targetH };
    }

    function canvasHasTransparency(canvas) {
        try {
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
            for (let i = 3; i < data.length; i += 16) {
                if (data[i] < 250) return true;
            }
        } catch (e) {}
        return false;
    }

    function canvasToTypedBlob(canvas, mime, quality) {
        return new Promise((resolve) => {
            try {
                canvas.toBlob((blob) => {
                    if (blob && blob.type === mime) {
                        resolve(blob);
                    } else {
                        resolve(null);
                    }
                }, mime, quality);
            } catch (e) {
                resolve(null);
            }
        });
    }

    function flattenCanvasToWhite(sourceCanvas) {
        const flat = document.createElement('canvas');
        flat.width = sourceCanvas.width;
        flat.height = sourceCanvas.height;
        const ctx = flat.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, flat.width, flat.height);
        ctx.drawImage(sourceCanvas, 0, 0);
        return flat;
    }

    function scaleCanvas(sourceCanvas, scale, opaqueWhite = false) {
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(sourceCanvas.width * scale));
        c.height = Math.max(1, Math.round(sourceCanvas.height * scale));
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        if (opaqueWhite) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, c.width, c.height);
        }
        ctx.drawImage(sourceCanvas, 0, 0, c.width, c.height);
        return c;
    }

    async function encodeCanvasWithinLimit(canvas, initialQuality, preserveAlpha, maxBytes = MAX_UPLOAD_IMAGE_BYTES) {
        const hasAlpha = preserveAlpha && canvasHasTransparency(canvas);
        const qualitySteps = [initialQuality, 0.72, 0.60, 0.48, 0.36].filter((q, idx, arr) => q > 0 && arr.indexOf(q) === idx);

        // 1. Try WebP across quality steps
        for (const q of qualitySteps) {
            const webpBlob = await canvasToTypedBlob(canvas, 'image/webp', q);
            if (!webpBlob) break; // Browser cannot encode WebP natively
            if (webpBlob.size <= maxBytes) {
                return { blob: webpBlob, ext: 'webp', width: canvas.width, height: canvas.height };
            }
        }

        // 2. If transparent & WebP unavailable or still too large, try PNG (or scaled WebP/PNG)
        if (hasAlpha) {
            const pngBlob = await canvasToTypedBlob(canvas, 'image/png');
            if (pngBlob && pngBlob.size <= maxBytes) {
                return { blob: pngBlob, ext: 'png', width: canvas.width, height: canvas.height };
            }
        }

        // 3. Fallback to JPEG across quality steps (for browsers without WebP encode, e.g. older Safari)
        let jpegSource = hasAlpha ? flattenCanvasToWhite(canvas) : canvas;
        try {
            for (const q of qualitySteps) {
                const jpgBlob = await canvasToTypedBlob(jpegSource, 'image/jpeg', q);
                if (jpgBlob && jpgBlob.size <= maxBytes) {
                    return { blob: jpgBlob, ext: 'jpg', width: jpegSource.width, height: jpegSource.height };
                }
            }
        } finally {
            if (jpegSource !== canvas) {
                jpegSource.width = 1;
                jpegSource.height = 1;
            }
        }

        // 4. Dimension step-down safety loop to guarantee output fits under Supabase's 1 MB limit
        for (const scale of [0.75, 0.55, 0.40]) {
            const scaled = scaleCanvas(canvas, scale, !hasAlpha);
            try {
                const webpScaled = await canvasToTypedBlob(scaled, 'image/webp', 0.68);
                if (webpScaled && webpScaled.size <= maxBytes) {
                    return { blob: webpScaled, ext: 'webp', width: scaled.width, height: scaled.height };
                }
                const jpgScaled = await canvasToTypedBlob(hasAlpha ? flattenCanvasToWhite(scaled) : scaled, 'image/jpeg', 0.68);
                if (jpgScaled && jpgScaled.size <= maxBytes) {
                    return { blob: jpgScaled, ext: 'jpg', width: scaled.width, height: scaled.height };
                }
            } finally {
                scaled.width = 1;
                scaled.height = 1;
            }
        }

        throw new Error('Image could not be compressed below 1 MB');
    }

    async function processSelectedImage(fileOrBlob, mode = 'add') {
        if (!fileOrBlob) return;

        const isEdit = mode === 'edit';
        const jobKey = isEdit ? 'editImageJobId' : 'addImageJobId';
        const promiseKey = isEdit ? 'editImagePromise' : 'addImagePromise';
        const jobId = ++state[jobKey];

        const cfg = getConfig();
        const metaEl = document.getElementById(isEdit ? 'e-image-meta' : 'f-image-meta');
        const previewEl = document.getElementById(isEdit ? 'e-image-preview' : 'f-image-preview');
        const setStatus = (msg) => {
            if (state[jobKey] === jobId && metaEl) metaEl.textContent = msg;
        };

        setStatus('Reading photo...');

        const task = (async () => {
            try {
                const compressed = await compressImageSource(
                    fileOrBlob,
                    cfg.IMAGE_MAX_WIDTH,
                    cfg.IMAGE_MAX_HEIGHT,
                    cfg.IMAGE_QUALITY,
                    true,
                    { onStatus: setStatus, maxBytes: MAX_UPLOAD_IMAGE_BYTES }
                );
                if (state[jobKey] !== jobId) return;

                const objUrl = URL.createObjectURL(compressed.blob);
                if (isEdit) {
                    if (state.editOrigImageUrl && state.editOrigImageUrl.startsWith('blob:')) {
                        try { URL.revokeObjectURL(state.editOrigImageUrl); } catch (e) {}
                    }
                    state.editCompressedImageBlob = compressed.blob;
                    state.editCompressedImageExt = compressed.ext;
                    state.editOrigBlob = compressed.blob;
                    state.editOrigExt = compressed.ext;
                    state.editOrigImageUrl = objUrl;
                } else {
                    if (state.addOrigPreviewUrl && state.addOrigPreviewUrl.startsWith('blob:')) {
                        try { URL.revokeObjectURL(state.addOrigPreviewUrl); } catch (e) {}
                    }
                    state.compressedImageBlob = compressed.blob;
                    state.compressedImageExt = compressed.ext;
                    state.addOrigBlob = compressed.blob;
                    state.addOrigExt = compressed.ext;
                    state.addOrigPreviewUrl = objUrl;
                }
                const kb = (compressed.blob.size / 1024).toFixed(1);
                if (metaEl) metaEl.textContent = `Ready: ${compressed.width}×${compressed.height}px (${kb} KB ${compressed.ext.toUpperCase()})`;
                if (previewEl) {
                    previewEl.classList.remove('transparent-bg');
                    previewEl.innerHTML = `<img src="${objUrl}" alt="Preview" />`;
                }
                updatePhotoButtons(mode, { hasImage: true, canUndo: false });
            } catch (err) {
                if (state[jobKey] !== jobId) return;
                const msg = err?.message || 'Unsupported image format';
                if (metaEl) metaEl.textContent = `Image error: ${msg}`;
                if (isEdit) state.editCompressedImageBlob = null;
                else state.compressedImageBlob = null;
                updatePhotoButtons(mode, { hasImage: false, canUndo: false });
                showToast(`Photo error: ${msg}`, 'error');
            } finally {
                if (state[promiseKey] === task) {
                    state[promiseKey] = null;
                }
            }
        })();

        state[promiseKey] = task;
        return task;
    }

    window.prepareNativeCamera = function prepareNativeCamera(mode = 'add') {
        const inputEl = document.getElementById(mode === 'edit' ? 'e-camera-capture' : 'f-camera-capture');
        if (inputEl) inputEl.value = '';
    };

    window.handleImageSelected = async function handleImageSelected(inputEl, mode = 'add') {
        const file = inputEl && inputEl.files && inputEl.files[0];
        if (!file) return;
        try {
            await processSelectedImage(file, mode);
        } finally {
            if (inputEl) inputEl.value = '';
        }
    };

    function bindImageDropzone(dropzoneId, mode) {
        const dz = document.getElementById(dropzoneId);
        if (!dz || dz.dataset.dropBound === '1') return;
        dz.dataset.dropBound = '1';

        const prevent = (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
        };
        dz.addEventListener('dragenter', (ev) => {
            prevent(ev);
            dz.classList.add('drag-over');
        });
        dz.addEventListener('dragover', (ev) => {
            prevent(ev);
            dz.classList.add('drag-over');
        });
        dz.addEventListener('dragleave', (ev) => {
            prevent(ev);
            if (!dz.contains(ev.relatedTarget)) dz.classList.remove('drag-over');
        });
        dz.addEventListener('drop', (ev) => {
            prevent(ev);
            dz.classList.remove('drag-over');
            const file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
            if (file) processSelectedImage(file, mode);
        });
    }

    async function compressImageSource(srcOrFile, maxW, maxH, quality, preserveAlpha = true, options = {}) {
        const onStatus = options.onStatus;
        const maxBytes = options.maxBytes || MAX_UPLOAD_IMAGE_BYTES;
        if (onStatus) onStatus('Decoding photo...');

        const decoded = await decodeImageInput(srcOrFile, maxW, maxH, onStatus);
        let canvas = null;
        try {
            if (onStatus) onStatus('Compressing image...');
            const resized = drawResizedToCanvas(decoded.source, decoded.width, decoded.height, maxW, maxH, preserveAlpha);
            canvas = resized.canvas;
            return await encodeCanvasWithinLimit(canvas, quality, preserveAlpha, maxBytes);
        } finally {
            try { decoded.cleanup(); } catch (e) {}
            if (canvas) {
                canvas.width = 1;
                canvas.height = 1;
            }
        }
    }

    function compressImageFile(file, maxW, maxH, quality) {
        return compressImageSource(file, maxW, maxH, quality, true);
    }

    // ================= AI BACKGROUND REMOVAL (BRIA RMBG-1.4 + SMART OFFLINE CUTOUT) =================
    async function removeImageBackgroundAI(imageInput) {
        if (!imageInput) throw new Error('No image data provided.');

        const prepareImageForAI = (srcUrl, maxDim = 1080) => new Promise((resolve, reject) => {
            const img = new Image();
            if (typeof srcUrl === 'string' && /^https?:\/\//i.test(srcUrl)) {
                img.crossOrigin = 'anonymous';
            }
            img.onload = () => {
                try {
                    const origW = img.naturalWidth || img.width;
                    const origH = img.naturalHeight || img.height;
                    const scale = (origW > maxDim || origH > maxDim) ? Math.min(maxDim / origW, maxDim / origH) : 1;
                    const w = Math.max(1, Math.round(origW * scale));
                    const h = Math.max(1, Math.round(origH * scale));
                    const c = document.createElement('canvas');
                    c.width = w;
                    c.height = h;
                    c.getContext('2d').drawImage(img, 0, 0, w, h);
                    resolve(c.toDataURL('image/png'));
                } catch (err) {
                    reject(err);
                }
            };
            img.onerror = () => reject(new Error('Unable to read image for background removal.'));
            img.src = srcUrl;
        });

        const trimTransparentCutout = (cutoutDataUrl, maxDim = 1080) => new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                try {
                    const origW = img.naturalWidth || img.width;
                    const origH = img.naturalHeight || img.height;
                    const c = document.createElement('canvas');
                    c.width = origW;
                    c.height = origH;
                    const ctx = c.getContext('2d', { willReadFrequently: true });
                    ctx.drawImage(img, 0, 0, origW, origH);
                    const px = ctx.getImageData(0, 0, origW, origH).data;

                    let minX = origW, minY = origH, maxX = -1, maxY = -1;
                    for (let y = 0; y < origH; y++) {
                        const rowOff = y * origW;
                        for (let x = 0; x < origW; x++) {
                            if (px[(rowOff + x) * 4 + 3] > 14) {
                                if (x < minX) minX = x;
                                if (x > maxX) maxX = x;
                                if (y < minY) minY = y;
                                if (y > maxY) maxY = y;
                            }
                        }
                    }
                    if (maxX <= minX || maxY <= minY) {
                        resolve(cutoutDataUrl);
                        return;
                    }
                    const cropW = maxX - minX + 1;
                    const cropH = maxY - minY + 1;
                    const pad = Math.round(Math.max(cropW, cropH) * 0.04);
                    const outW0 = cropW + pad * 2;
                    const outH0 = cropH + pad * 2;
                    const scale = (outW0 > maxDim || outH0 > maxDim) ? Math.min(maxDim / outW0, maxDim / outH0) : 1;
                    const outC = document.createElement('canvas');
                    outC.width = Math.max(1, Math.round(outW0 * scale));
                    outC.height = Math.max(1, Math.round(outH0 * scale));
                    outC.getContext('2d').drawImage(
                        c, minX, minY, cropW, cropH,
                        Math.round(pad * scale), Math.round(pad * scale),
                        Math.round(cropW * scale), Math.round(cropH * scale)
                    );
                    resolve(outC.toDataURL('image/png'));
                } catch (e) {
                    resolve(cutoutDataUrl);
                }
            };
            img.onerror = () => resolve(cutoutDataUrl);
            img.src = cutoutDataUrl;
        });

        let dataUrl = '';
        if (typeof imageInput === 'string' && imageInput.startsWith('data:image/')) {
            dataUrl = imageInput;
        } else if (imageInput instanceof Blob || imageInput instanceof File) {
            dataUrl = await new Promise((resolve, reject) => {
                const r = new FileReader();
                r.onload = (e) => resolve(e.target.result);
                r.onerror = () => reject(new Error('Failed to read image file.'));
                r.readAsDataURL(imageInput);
            });
        } else if (typeof imageInput === 'string') {
            try {
                const resp = await fetch(imageInput, { mode: 'cors' });
                if (resp.ok) {
                    const b = await resp.blob();
                    dataUrl = await new Promise((resolve, reject) => {
                        const r = new FileReader();
                        r.onload = (e) => resolve(e.target.result);
                        r.onerror = () => reject(new Error('Failed to convert image.'));
                        r.readAsDataURL(b);
                    });
                } else {
                    dataUrl = imageInput;
                }
            } catch (e) {
                dataUrl = imageInput;
            }
        }

        const preparedDataUrl = await prepareImageForAI(dataUrl, 1080).catch(() => dataUrl);
        const timeoutMs = 25000;

        // 1. Try local background-removal proxy if served alongside a backend (/api/remove-bg-ai)
        if (window.location && /^https?:$/i.test(window.location.protocol)) {
            try {
                const ac = new AbortController();
                const t = setTimeout(() => ac.abort(), timeoutMs);
                try {
                    const proxyRes = await fetch('/api/remove-bg-ai', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ image: preparedDataUrl, timeoutMs }),
                        signal: ac.signal
                    });
                    if (proxyRes.ok) {
                        const j = await proxyRes.json().catch(() => null);
                        if (j && j.success && j.image && j.image.startsWith('data:image/')) {
                            return { dataUrl: await trimTransparentCutout(j.image, 1080), engine: 'BRIA RMBG-1.4 AI' };
                        }
                    }
                } finally {
                    clearTimeout(t);
                }
            } catch (e) {}
        }

        // 2. Direct browser BRIA RMBG-1.4 Hugging Face Space (Gradio 5 API)
        if (preparedDataUrl.startsWith('data:image/')) {
            try {
                const HF_BASE = 'https://briaai-bria-rmbg-1-4.hf.space';
                const ac = new AbortController();
                const t = setTimeout(() => ac.abort(), timeoutMs);
                try {
                    const parts = preparedDataUrl.split(',');
                    const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/png';
                    const bin = atob(parts[1]);
                    const bytes = new Uint8Array(bin.length);
                    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                    const fd = new FormData();
                    fd.append('files', new Blob([bytes], { type: mime }), 'product.png');
                    const upRes = await fetch(`${HF_BASE}/gradio_api/upload`, { method: 'POST', body: fd, signal: ac.signal });
                    if (upRes.ok) {
                        const upJson = await upRes.json();
                        const filePath = Array.isArray(upJson) ? upJson[0] : null;
                        if (filePath) {
                            const callRes = await fetch(`${HF_BASE}/gradio_api/call/run`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ data: [{ path: filePath, meta: { _type: 'gradio.FileData' } }] }),
                                signal: ac.signal
                            });
                            if (callRes.ok) {
                                const callJson = await callRes.json();
                                if (callJson && callJson.event_id) {
                                    const sseRes = await fetch(`${HF_BASE}/gradio_api/call/run/${encodeURIComponent(callJson.event_id)}`, { signal: ac.signal });
                                    if (sseRes.ok) {
                                        const sseText = await sseRes.text();
                                        let resultUrl = null;
                                        let lastEv = '';
                                        for (const line of sseText.split(/\r?\n/)) {
                                            if (line.startsWith('event:')) lastEv = line.slice(6).trim();
                                            else if (line.startsWith('data:') && lastEv === 'complete') {
                                                const parsed = JSON.parse(line.slice(5).trim());
                                                const first = Array.isArray(parsed) ? parsed[0] : null;
                                                const cand = Array.isArray(first) ? first[0] : first;
                                                resultUrl = cand?.url || (cand?.path ? `${HF_BASE}/gradio_api/file=${cand.path}` : null);
                                                break;
                                            }
                                        }
                                        if (resultUrl) {
                                            const imgRes = await fetch(resultUrl, { signal: ac.signal });
                                            if (imgRes.ok) {
                                                const resBlob = await imgRes.blob();
                                                const cutoutDataUrl = await new Promise((resolve) => {
                                                    const r = new FileReader();
                                                    r.onloadend = () => resolve(r.result);
                                                    r.readAsDataURL(resBlob);
                                                });
                                                return { dataUrl: await trimTransparentCutout(cutoutDataUrl, 1080), engine: 'BRIA RMBG-1.4 AI' };
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                } finally {
                    clearTimeout(t);
                }
            } catch (e) {}
        }

        // 3. Offline Smart Cutout Fallback (Canvas Border BFS Flood-Fill + Edge Feathering)
        const localCutout = await new Promise((resolve, reject) => {
            const img = new Image();
            if (/^https?:\/\//i.test(preparedDataUrl)) img.crossOrigin = 'anonymous';
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d', { willReadFrequently: true });
                    const origW = img.naturalWidth || img.width;
                    const origH = img.naturalHeight || img.height;
                    const scale = (origW > 900 || origH > 900) ? Math.min(900 / origW, 900 / origH) : 1;
                    const w = Math.max(1, Math.round(origW * scale));
                    const h = Math.max(1, Math.round(origH * scale));
                    canvas.width = w;
                    canvas.height = h;
                    ctx.drawImage(img, 0, 0, w, h);

                    const imgData = ctx.getImageData(0, 0, w, h);
                    const pixels = imgData.data;
                    const total = w * h;
                    const colorDist = (r1, g1, b1, r2, g2, b2) => {
                        const dr = r1 - r2, dg = g1 - g2, db = b1 - b2;
                        return Math.sqrt((dr * dr * 0.299) + (dg * dg * 0.587) + (db * db * 0.114));
                    };

                    const samples = [];
                    const step = Math.max(1, Math.floor(Math.min(w, h) / 60));
                    const addSample = (pxIdx) => {
                        if (pixels[pxIdx + 3] < 20) return;
                        const r = pixels[pxIdx], g = pixels[pxIdx + 1], b = pixels[pxIdx + 2];
                        for (let i = 0; i < samples.length; i++) {
                            if (colorDist(r, g, b, samples[i].r, samples[i].g, samples[i].b) < 16) {
                                samples[i].r = (samples[i].r * samples[i].n + r) / (samples[i].n + 1);
                                samples[i].g = (samples[i].g * samples[i].n + g) / (samples[i].n + 1);
                                samples[i].b = (samples[i].b * samples[i].n + b) / (samples[i].n + 1);
                                samples[i].n++;
                                return;
                            }
                        }
                        samples.push({ r, g, b, n: 1 });
                    };
                    for (let x = 0; x < w; x += step) {
                        addSample(x * 4);
                        addSample(((h - 1) * w + x) * 4);
                    }
                    for (let y = 0; y < h; y += step) {
                        addSample((y * w) * 4);
                        addSample((y * w + (w - 1)) * 4);
                    }
                    samples.sort((a, b) => b.n - a.n);
                    const bgPalette = samples.slice(0, 3);
                    if (!bgPalette.length) {
                        resolve(canvas.toDataURL('image/png'));
                        return;
                    }

                    const tolerance = 28;
                    const minBgDist = (r, g, b) => {
                        let best = 999;
                        for (let i = 0; i < bgPalette.length; i++) {
                            const d = colorDist(r, g, b, bgPalette[i].r, bgPalette[i].g, bgPalette[i].b);
                            if (d < best) best = d;
                        }
                        return best;
                    };

                    const mask = new Uint8Array(total).fill(255);
                    const visited = new Uint8Array(total);
                    const queue = new Int32Array(total);
                    let head = 0, tail = 0;
                    const trySeed = (idx) => {
                        if (visited[idx]) return;
                        const p = idx * 4;
                        if (pixels[p + 3] < 20 || minBgDist(pixels[p], pixels[p + 1], pixels[p + 2]) <= tolerance) {
                            visited[idx] = 1;
                            queue[tail++] = idx;
                        }
                    };
                    for (let x = 0; x < w; x++) { trySeed(x); trySeed((h - 1) * w + x); }
                    for (let y = 0; y < h; y++) { trySeed(y * w); trySeed(y * w + (w - 1)); }
                    while (head < tail) {
                        const curr = queue[head++];
                        mask[curr] = 0;
                        const cx = curr % w, cy = Math.floor(curr / w);
                        if (cx > 0) trySeed(curr - 1);
                        if (cx < w - 1) trySeed(curr + 1);
                        if (cy > 0) trySeed(curr - w);
                        if (cy < h - 1) trySeed(curr + w);
                    }

                    const featherRadius = 2;
                    const softMask = new Uint8Array(mask);
                    for (let y = featherRadius; y < h - featherRadius; y++) {
                        for (let x = featherRadius; x < w - featherRadius; x++) {
                            const idx = y * w + x;
                            if (mask[idx] === 255) {
                                let bgHits = 0, totalChecks = 0;
                                for (let dy = -featherRadius; dy <= featherRadius; dy++) {
                                    for (let dx = -featherRadius; dx <= featherRadius; dx++) {
                                        if (dx === 0 && dy === 0) continue;
                                        totalChecks++;
                                        if (mask[(y + dy) * w + (x + dx)] === 0) bgHits++;
                                    }
                                }
                                if (bgHits > 0) {
                                    const p = idx * 4;
                                    const dist = minBgDist(pixels[p], pixels[p + 1], pixels[p + 2]);
                                    const colorWeight = Math.min(1, Math.max(0, (dist - tolerance * 0.6) / (tolerance * 0.9)));
                                    const edgeWeight = 1 - (bgHits / totalChecks) * 0.55;
                                    softMask[idx] = Math.round(Math.min(1, Math.max(0.15, colorWeight * 0.65 + edgeWeight * 0.35)) * 255);
                                }
                            }
                        }
                    }
                    for (let i = 0; i < total; i++) {
                        pixels[i * 4 + 3] = Math.min(pixels[i * 4 + 3], softMask[i]);
                    }
                    ctx.putImageData(imgData, 0, 0);
                    resolve(canvas.toDataURL('image/png'));
                } catch (err) {
                    reject(err);
                }
            };
            img.onerror = () => reject(new Error('Unable to read image.'));
            img.src = preparedDataUrl;
        });

        return { dataUrl: await trimTransparentCutout(localCutout, 1080), engine: 'Offline Smart Cutout' };
    }

    window.removePhotoBackground = async function removePhotoBackground(mode = 'add') {
        const isEdit = mode === 'edit';
        const prefix = isEdit ? 'e' : 'f';
        const btn = document.getElementById(`${prefix}-ai-bg-btn`);
        const btnTxt = document.getElementById(`${prefix}-ai-bg-text`);
        const metaEl = document.getElementById(`${prefix}-image-meta`);
        const previewEl = document.getElementById(`${prefix}-image-preview`);

        const sourceInput = isEdit
            ? (state.editCompressedImageBlob || state.editOrigImageUrl || safeImageUrl(state.selectedProduct?.image_url))
            : (state.compressedImageBlob || state.addOrigPreviewUrl);

        if (!sourceInput) {
            showToast('Please choose a product photo first.', 'warn');
            return;
        }

        if (btn) btn.disabled = true;
        if (btnTxt) btnTxt.innerHTML = '<span style="display:inline-block; animation:aiSpin 0.8s linear infinite;">&#10022;</span> Removing...';

        try {
            const result = await removeImageBackgroundAI(sourceInput);
            const cfg = getConfig();
            const compressed = await compressImageSource(result.dataUrl, cfg.IMAGE_MAX_WIDTH, cfg.IMAGE_MAX_HEIGHT, cfg.IMAGE_QUALITY, true);
            const objUrl = URL.createObjectURL(compressed.blob);

            if (isEdit) {
                state.editCompressedImageBlob = compressed.blob;
                state.editCompressedImageExt = compressed.ext;
            } else {
                state.compressedImageBlob = compressed.blob;
                state.compressedImageExt = compressed.ext;
            }

            if (previewEl) {
                previewEl.classList.add('transparent-bg');
                previewEl.innerHTML = `<img src="${objUrl}" alt="Cutout Preview" />`;
            }
            const kb = (compressed.blob.size / 1024).toFixed(1);
            if (metaEl) metaEl.textContent = `BG Removed (${result.engine}): ${compressed.width}×${compressed.height}px (${kb} KB ${compressed.ext.toUpperCase()})`;
            updatePhotoButtons(mode, { hasImage: true, canUndo: true });
            showToast(`Background removed cleanly using ${result.engine}!`);
        } catch (err) {
            showToast(`BG removal failed: ${err.message}`, 'error');
        } finally {
            if (btn) btn.disabled = false;
            if (btnTxt) btnTxt.innerHTML = '&#10022; Remove BG';
        }
    };

    window.restoreOriginalPhoto = function restoreOriginalPhoto(mode = 'add') {
        const isEdit = mode === 'edit';
        const prefix = isEdit ? 'e' : 'f';
        const metaEl = document.getElementById(`${prefix}-image-meta`);
        const previewEl = document.getElementById(`${prefix}-image-preview`);

        if (isEdit) {
            state.editCompressedImageBlob = state.editOrigBlob;
            state.editCompressedImageExt = state.editOrigExt || 'webp';
            const src = state.editOrigImageUrl;
            if (previewEl) {
                previewEl.classList.remove('transparent-bg');
                if (src) previewEl.innerHTML = `<img src="${escapeHtml(src)}" alt="Original Preview" />`;
            }
            if (metaEl) {
                metaEl.textContent = state.editOrigBlob
                    ? `Restored original upload (${(state.editOrigBlob.size / 1024).toFixed(1)} KB)`
                    : 'Restored original product photo';
            }
            updatePhotoButtons('edit', { hasImage: Boolean(src), canUndo: false });
        } else {
            state.compressedImageBlob = state.addOrigBlob;
            state.compressedImageExt = state.addOrigExt || 'webp';
            const src = state.addOrigPreviewUrl;
            if (previewEl) {
                previewEl.classList.remove('transparent-bg');
                if (src) previewEl.innerHTML = `<img src="${src}" alt="Original Preview" />`;
            }
            if (metaEl && state.addOrigBlob) {
                metaEl.textContent = `Restored original (${(state.addOrigBlob.size / 1024).toFixed(1)} KB)`;
            }
            updatePhotoButtons('add', { hasImage: Boolean(src), canUndo: false });
        }
        showToast('Restored original photo.');
    };

    async function uploadProductImage(barcode, blob, ext) {
        const cfg = getConfig();
        const objectPath = `${barcode}_${Date.now()}.${ext}`;
        const uploadUrl = `${cfg.SUPABASE_URL}/storage/v1/object/${cfg.STORAGE_BUCKET}/${objectPath}`;
        const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : ext === 'svg' ? 'image/svg+xml' : 'image/jpeg';

        const resp = await fetch(uploadUrl, {
            method: 'POST',
            headers: {
                apikey: cfg.SUPABASE_ANON_KEY,
                Authorization: `Bearer ${cfg.SUPABASE_ANON_KEY}`,
                'Content-Type': mime,
                'x-upsert': 'false'
            },
            body: blob
        });

        if (!resp.ok) {
            const txt = await resp.text();
            throw new Error(`Image upload failed (${resp.status}): ${txt}`);
        }

        return `${cfg.SUPABASE_URL}/storage/v1/object/public/${cfg.STORAGE_BUCKET}/${objectPath}`;
    }

    window.submitNewProduct = async function submitNewProduct(e) {
        e.preventDefault();
        if (state.barcodeExists) {
            showToast('This barcode already exists in the database.', 'warn');
            return;
        }

        const barcodeRaw = document.getElementById('f-barcode').value;
        const check = validateBarcode(barcodeRaw);
        if (!check.valid) {
            showToast(check.message, 'error');
            return;
        }

        const btn = document.getElementById('f-submit-btn');
        btn.disabled = true;
        btn.textContent = 'Saving...';

        try {
            // Re-verify barcode does not exist before uploading any image
            const { data: preCheck } = await supaFetch(`/rest/v1/sl_products?barcode=eq.${encodeURIComponent(check.barcode)}&select=barcode,name&limit=1`);
            if (Array.isArray(preCheck) && preCheck.length > 0) {
                state.barcodeExists = true;
                setAddFormDuplicateLocked(true);
                showToast(`Duplicate blocked: "${preCheck[0].name}" already exists.`, 'warn');
                await window.checkBarcodeAvailability(check.barcode);
                return;
            }

            if (state.addImagePromise) {
                btn.textContent = 'Processing photo...';
                await state.addImagePromise.catch(() => null);
            }

            let imageUrl = '';
            if (state.compressedImageBlob) {
                btn.textContent = 'Uploading photo...';
                imageUrl = await uploadProductImage(check.barcode, state.compressedImageBlob, state.compressedImageExt);
            }

            btn.textContent = 'Registering...';
            const chosenCategory = resolveTaxonomyValue('category', 'f', 'General');
            const chosenBrand = resolveTaxonomyValue('brand', 'f', '');

            const mrpVal = parseFloat(document.getElementById('f-mrp').value);
            const payload = {
                p_barcode: check.barcode,
                p_name: document.getElementById('f-name').value.trim(),
                p_brand: chosenBrand,
                p_category: chosenCategory,
                p_size: document.getElementById('f-size').value.trim(),
                p_unit: document.getElementById('f-unit').value || 'Pcs',
                p_description: document.getElementById('f-desc').value.trim(),
                p_image_url: imageUrl,
                p_mrp: Number.isFinite(mrpVal) && mrpVal > 0 ? mrpVal : null,
                p_country: document.getElementById('f-country').value.trim() || 'Sri Lanka',
                p_source: 'web',
                p_user_token: state.userSession?.user_token || null
            };

            let res = null;
            if (hasAdminService('product_add') && state.adminSession?.token && !canUserAddProductPublicOnly()) {
                const { data: admRes } = await supaFetch('/rest/v1/rpc/admin_contribute_product', {
                    method: 'POST',
                    useAnon: true,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        p_token: state.adminSession.token,
                        p_barcode: payload.p_barcode,
                        p_name: payload.p_name,
                        p_brand: payload.p_brand,
                        p_category: payload.p_category,
                        p_size: payload.p_size,
                        p_unit: payload.p_unit,
                        p_description: payload.p_description,
                        p_image_url: payload.p_image_url,
                        p_mrp: payload.p_mrp,
                        p_country: payload.p_country,
                        p_verified: true
                    })
                });
                res = admRes;
            } else {
                const { data: pubRes } = await supaFetch('/rest/v1/rpc/contribute_sl_product', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                res = pubRes;
            }

            if (res && res.duplicate) {
                state.barcodeExists = true;
                setAddFormDuplicateLocked(true);
                showToast(`Duplicate skipped: "${res.product?.name || check.barcode}" already registered.`, 'warn');
                await window.checkBarcodeAvailability(check.barcode);
            } else if (res && res.ok) {
                showToast(`Added "${payload.p_name}" to SL Product Facts!`);
                window.closeModal('add-modal');
                window.refreshAll();
            } else {
                throw new Error((res && res.message) || 'Insert failed');
            }
        } catch (err) {
            showToast(`Save failed: ${err.message}`, 'error');
        } finally {
            btn.disabled = Boolean(state.barcodeExists);
            btn.textContent = 'Save Product';
        }
    };

    // ================= CAMERA BARCODE SCANNER =================
    function getActiveScannerTrack() {
        const video = document.querySelector('#camera-reader video');
        const stream = video && video.srcObject;
        if (!stream || typeof stream.getVideoTracks !== 'function') return null;
        return stream.getVideoTracks()[0] || null;
    }

    function updateScannerTorchButton(supported, isOn) {
        const btn = document.getElementById('scanner-torch-btn');
        if (!btn) return;
        btn.style.display = supported ? 'inline-flex' : 'none';
        btn.innerHTML = isOn ? '&#9889; Flash: On' : '&#9889; Flash: Off';
        btn.style.color = isOn ? '#facc15' : '';
        btn.style.borderColor = isOn ? 'rgba(250, 204, 21, 0.5)' : '';
    }

    function updateScannerZoomUI(z) {
        const pct = ((z - 1) / 3) * 100;
        const slider = document.getElementById('scanner-zoom-slider');
        if (slider) {
            slider.value = String(z);
            slider.style.setProperty('--zoom-pct', `${pct.toFixed(1)}%`);
        }
        const readout = document.getElementById('scanner-zoom-readout');
        if (readout) readout.textContent = `${z.toFixed(1)}x`;

        document.querySelectorAll('.scanner-zoom-pill').forEach((pill) => {
            const pz = Number(pill.dataset.zoom);
            pill.classList.toggle('active', Math.abs(z - pz) < 0.25);
        });
    }

    window.setScannerZoom = async function setScannerZoom(rawVal) {
        const parsed = parseFloat(rawVal);
        const z = Math.round(Math.min(4, Math.max(1, Number.isFinite(parsed) ? parsed : 1)) * 10) / 10;
        state.scannerZoom = z;
        updateScannerZoomUI(z);

        const track = getActiveScannerTrack();
        const caps = state.scannerHwZoomCaps;
        let residualDigitalScale = z;

        if (track && caps && typeof track.applyConstraints === 'function') {
            const hwMin = Number(caps.min) || 1;
            const hwMax = Number(caps.max) || 1;
            const hwTarget = Math.min(hwMax, Math.max(hwMin, z));
            try {
                await track.applyConstraints({ advanced: [{ zoom: hwTarget }] });
                residualDigitalScale = z > hwTarget ? (z / hwTarget) : 1;
            } catch (e) {
                residualDigitalScale = z;
            }
        }

        const video = document.querySelector('#camera-reader video');
        if (video) {
            video.style.transform = residualDigitalScale > 1.02
                ? `scale(${residualDigitalScale.toFixed(2)})`
                : 'none';
        }
    };

    window.stepScannerZoom = function stepScannerZoom(delta) {
        const cur = Number(state.scannerZoom) || 1;
        window.setScannerZoom(cur + delta);
    };

    window.toggleScannerTorch = async function toggleScannerTorch() {
        const next = !state.scannerTorchOn;
        try {
            const track = getActiveScannerTrack();
            if (track && typeof track.applyConstraints === 'function') {
                await track.applyConstraints({ advanced: [{ torch: next }] });
                state.scannerTorchOn = next;
                updateScannerTorchButton(true, next);
                return;
            }
            if (state.scannerInstance && typeof state.scannerInstance.applyVideoConstraints === 'function') {
                await state.scannerInstance.applyVideoConstraints({ advanced: [{ torch: next }] });
                state.scannerTorchOn = next;
                updateScannerTorchButton(true, next);
                return;
            }
            showToast('Flashlight control is not supported by this camera.', 'warn');
        } catch (err) {
            showToast('Unable to toggle flashlight on this device.', 'warn');
        }
    };

    window.openScannerModal = async function openScannerModal(target = 'search') {
        state.scannerTarget = target;
        state.scannerTorchOn = false;
        state.scannerZoom = 1;
        state.scannerHwZoomCaps = null;
        updateScannerTorchButton(false, false);
        updateScannerZoomUI(1);
        window.openModal('scanner-modal');

        const hint = document.getElementById('scanner-hint');
        if (typeof window.Html5Qrcode === 'undefined') {
            hint.textContent = 'Camera scanner library could not load (check internet) — type the barcode manually instead.';
            return;
        }
        if (!window.isSecureContext && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
            hint.textContent = 'Camera requires HTTPS or localhost. Open via https:// or http://localhost:5500.';
            return;
        }

        hint.textContent = 'Starting camera... Point at any barcode. Slide zoom bar (1x–4x) for small barcodes.';
        try {
            if (state.scannerInstance) {
                try {
                    if (state.scannerInstance.isScanning) {
                        await state.scannerInstance.stop();
                    }
                    state.scannerInstance.clear();
                } catch (e) {}
            }
            state.scannerInstance = new window.Html5Qrcode('camera-reader');

            const scanConfig = {
                fps: 15,
                aspectRatio: 1.333334,
                qrbox: (viewfinderWidth, viewfinderHeight) => ({
                    width: Math.min(320, Math.max(180, Math.floor(viewfinderWidth * 0.84))),
                    height: Math.min(130, Math.max(84, Math.floor(viewfinderHeight * 0.56)))
                })
            };
            const onScanSuccess = (decodedText) => {
                const clean = String(decodedText || '').trim();
                if (!clean) return;
                window.closeScannerModal();
                if (state.scannerTarget === 'form') {
                    const input = document.getElementById('f-barcode');
                    if (input) {
                        input.value = clean;
                        window.checkBarcodeAvailability(clean);
                    }
                    showToast(`Scanned barcode: ${clean}`);
                } else {
                    const sInput = document.getElementById('search-input');
                    if (sInput) {
                        clearTimeout(searchAutoLookupTimer);
                        clearTimeout(searchAutoNotFoundTimer);
                        lastAutoOpenedBarcode = '';
                        lastNotFoundPromptedBarcode = '';
                        sInput.value = clean;
                        state.search = clean;
                        const clearBtn = document.getElementById('clear-search-btn');
                        if (clearBtn) clearBtn.style.display = 'inline-flex';
                        window.reloadProducts(true);
                        lookupAndOpenByBarcode(clean, { promptIfNotFound: true, syncCatalog: false });
                    }
                    showToast(`Scanned barcode: ${clean}`);
                }
            };

            try {
                await state.scannerInstance.start(
                    { facingMode: 'environment' },
                    scanConfig,
                    onScanSuccess,
                    () => {}
                );
            } catch (envErr) {
                const cams = await window.Html5Qrcode.getCameras();
                if (!Array.isArray(cams) || !cams.length) throw envErr;
                const preferred = cams.find((c) => /back|rear|environment/i.test(c.label || '')) || cams[0];
                await state.scannerInstance.start(
                    preferred.id,
                    scanConfig,
                    onScanSuccess,
                    () => {}
                );
            }

            setTimeout(async () => {
                const track = getActiveScannerTrack();
                const caps = track && typeof track.getCapabilities === 'function' ? track.getCapabilities() : null;
                const hasTorch = Boolean(caps && caps.torch);
                updateScannerTorchButton(hasTorch, false);
                state.scannerHwZoomCaps = (caps && caps.zoom && Number(caps.zoom.max) > Number(caps.zoom.min || 1))
                    ? caps.zoom
                    : null;
                if (track && typeof track.applyConstraints === 'function') {
                    if (caps && Array.isArray(caps.focusMode) && caps.focusMode.includes('continuous')) {
                        try { await track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch (e) {}
                    }
                }
                window.setScannerZoom(1);
            }, 350);
        } catch (err) {
            hint.textContent = `Camera unavailable (${err.message || 'permission denied'}). Enter barcode manually.`;
        }
    };

    window.closeScannerModal = async function closeScannerModal() {
        if (state.scannerTorchOn) {
            try {
                const track = getActiveScannerTrack();
                if (track && typeof track.applyConstraints === 'function') {
                    await track.applyConstraints({ advanced: [{ torch: false }] });
                }
            } catch (e) {}
        }
        state.scannerTorchOn = false;
        state.scannerZoom = 1;
        state.scannerHwZoomCaps = null;
        updateScannerTorchButton(false, false);
        updateScannerZoomUI(1);
        const video = document.querySelector('#camera-reader video');
        if (video) video.style.transform = 'none';
        window.closeModal('scanner-modal');
        if (state.scannerInstance) {
            try {
                await state.scannerInstance.stop();
            } catch (e) {}
        }
    };

    // ================= 1-WAY POS SYNC API DOCS =================
    const ONEWAY_SELECT_COLS = 'barcode,name,brand,category,size,unit,description,image_url,mrp,country,verified,updated_at';

    window.copyApiSnippet = async function copyApiSnippet(elementId, label) {
        const el = document.getElementById(elementId);
        if (!el) return;
        const text = el.textContent || '';
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
            } else {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
            }
            showToast(`${label || 'Snippet'} copied to clipboard!`, 'success');
        } catch (err) {
            showToast('Unable to copy automatically. Please select and copy manually.', 'error');
        }
    };

    window.openApiModal = function openApiModal() {
        const cfg = getConfig();
        const url = cfg.isConfigured ? cfg.SUPABASE_URL : 'https://YOUR_PROJECT_ID.supabase.co';
        const key = cfg.isConfigured ? cfg.SUPABASE_ANON_KEY : '<YOUR_PUBLIC_READONLY_API_KEY>';

        const authEl = document.getElementById('api-doc-auth');
        if (authEl) {
            authEl.textContent =
`Base URL: ${url}/rest/v1/sl_products
Method:   GET (1-Way Read-Only)
Headers:
  apikey: ${key}
  Authorization: Bearer ${key}`;
        }

        const getEl = document.getElementById('api-doc-get');
        if (getEl) {
            getEl.textContent =
`GET ${url}/rest/v1/sl_products?barcode=eq.4791034042215&select=${ONEWAY_SELECT_COLS}

Headers:
  apikey: ${key}
  Authorization: Bearer ${key}`;
        }

        const syncEl = document.getElementById('api-doc-sync');
        if (syncEl) {
            syncEl.textContent =
`# Fetch 200 products per page (increase offset by 200 each request; check Content-Range for total)
GET ${url}/rest/v1/sl_products?select=${ONEWAY_SELECT_COLS}&order=updated_at.asc&limit=200&offset=0

Headers:
  apikey: ${key}
  Authorization: Bearer ${key}
  Prefer: count=exact`;
        }

        const deltaEl = document.getElementById('api-doc-delta');
        if (deltaEl) {
            deltaEl.textContent =
`# Fetch ONLY products added/updated after your POS system's last sync time (ISO-8601 UTC)
GET ${url}/rest/v1/sl_products?select=${ONEWAY_SELECT_COLS}&updated_at=gt.2026-12-01T00:00:00Z&order=updated_at.asc&limit=500

# Optional: Filter by category (URL-encoded)
GET ${url}/rest/v1/sl_products?select=${ONEWAY_SELECT_COLS}&category=eq.Biscuits%20%26%20Bakery&limit=200`;
        }

        const exEl = document.getElementById('api-doc-example');
        if (exEl) {
            exEl.textContent =
`// JavaScript / Node.js POS Sync Example (1-Way Read-Only)
const API_URL = '${url}/rest/v1/sl_products';
const API_KEY = '${key}';

async function syncProductsFromSLFacts(lastSyncedIso = '1970-01-01T00:00:00Z') {
  const qs = new URLSearchParams({
    select: '${ONEWAY_SELECT_COLS}',
    updated_at: \`gt.\${lastSyncedIso}\`,
    order: 'updated_at.asc',
    limit: '500'
  });
  const res = await fetch(\`\${API_URL}?\${qs}\`, {
    headers: { apikey: API_KEY, Authorization: \`Bearer \${API_KEY}\` }
  });
  return res.json(); // Array of { barcode, name, brand, category, size, unit, description, image_url, mrp, country, verified, updated_at }
}`;
        }

        window.openModal('api-modal');
    };

    // ================= PREMIUM CUSTOM DROPDOWNS =================
    let activePortalInfo = null;

    function closeActivePremiumSelect() {
        if (!activePortalInfo) return;
        const { wrap, portal } = activePortalInfo;
        wrap.classList.remove('open');
        portal.classList.remove('open');
        activePortalInfo = null;
    }

    function refreshPremiumSelect(sel) {
        if (!sel || !sel._slCustom) return;
        const { labelEl, renderList } = sel._slCustom;
        const selectedOpt = sel.options[sel.selectedIndex] || sel.options[0];
        if (labelEl) {
            labelEl.textContent = selectedOpt ? selectedOpt.textContent : 'Select...';
        }
        if (activePortalInfo && activePortalInfo.select === sel && typeof renderList === 'function') {
            renderList();
        }
    }

    function initPremiumSelect(sel) {
        if (!sel || sel._slCustom) {
            refreshPremiumSelect(sel);
            return;
        }

        const wrap = document.createElement('div');
        wrap.className = 'sl-select-wrap' + (sel.classList.contains('select-control') ? ' compact' : '');
        sel.parentNode.insertBefore(wrap, sel);
        wrap.appendChild(sel);
        sel.classList.add('sl-select-native-hidden');
        sel.style.display = 'none';
        sel.removeAttribute('required');
        sel.tabIndex = -1;

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'sl-select-trigger';
        trigger.setAttribute('aria-haspopup', 'listbox');

        if (sel.id) {
            const lbl = document.querySelector(`label[for="${CSS.escape(sel.id)}"]`);
            if (lbl) {
                lbl.addEventListener('click', (ev) => {
                    ev.preventDefault();
                    trigger.focus();
                    trigger.click();
                });
            }
        }

        const labelEl = document.createElement('span');
        labelEl.className = 'sl-select-label';
        trigger.appendChild(labelEl);

        trigger.insertAdjacentHTML(
            'beforeend',
            '<svg class="sl-select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>'
        );
        wrap.appendChild(trigger);

        const portal = document.createElement('div');
        portal.className = 'sl-select-portal';
        portal.setAttribute('role', 'listbox');

        const searchWrap = document.createElement('div');
        searchWrap.className = 'sl-select-search-wrap';
        searchWrap.innerHTML = '<svg class="sl-select-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';
        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.className = 'sl-select-search';
        searchInput.placeholder = 'Search option...';
        searchWrap.appendChild(searchInput);

        const listEl = document.createElement('div');
        listEl.className = 'sl-select-list';
        portal.appendChild(searchWrap);
        portal.appendChild(listEl);
        document.body.appendChild(portal);

        let focusIdx = -1;

        const renderList = () => {
            const q = searchInput.value.trim().toLowerCase();
            const opts = Array.from(sel.options);
            const alwaysSearchable = sel.dataset && sel.dataset.searchable === '1';
            searchWrap.style.display = (alwaysSearchable || opts.length >= 7) ? 'block' : 'none';

            const filtered = opts.filter(o => !q || o.textContent.toLowerCase().includes(q));
            if (filtered.length === 0) {
                listEl.innerHTML = '<div class="sl-select-empty">No matching option</div>';
                return;
            }

            listEl.innerHTML = '';
            filtered.forEach((opt) => {
                const isSelected = opt.value === sel.value;
                const isAction = opt.value === '__ADD_NEW__';
                const itemBtn = document.createElement('button');
                itemBtn.type = 'button';
                itemBtn.className = 'sl-select-option' + (isSelected ? ' selected' : '') + (isAction ? ' is-action' : '');
                itemBtn.innerHTML = `<span>${escapeHtml(opt.textContent)}</span>` +
                    (isSelected ? '<svg class="sl-select-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>' : '');

                itemBtn.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    sel.value = opt.value;
                    refreshPremiumSelect(sel);
                    closeActivePremiumSelect();
                    sel.dispatchEvent(new Event('change', { bubbles: true }));
                });
                listEl.appendChild(itemBtn);
            });
        };

        const positionPortal = () => {
            const rect = trigger.getBoundingClientRect();
            const maxW = Math.max(160, window.innerWidth - 20);
            const menuWidth = Math.min(Math.max(rect.width, 200), maxW);
            const left = Math.min(rect.left, window.innerWidth - menuWidth - 10);
            portal.style.width = `${menuWidth}px`;
            portal.style.left = `${Math.max(10, left)}px`;

            const spaceBelow = window.innerHeight - rect.bottom - 12;
            const spaceAbove = rect.top - 12;
            const estHeight = Math.min(310, (sel.options.length * 36) + 56);
            if (spaceBelow < estHeight && spaceAbove > spaceBelow) {
                portal.style.top = 'auto';
                portal.style.bottom = `${window.innerHeight - rect.top + 6}px`;
            } else {
                portal.style.bottom = 'auto';
                portal.style.top = `${rect.bottom + 6}px`;
            }
        };

        const openMenu = () => {
            if (activePortalInfo && activePortalInfo.select === sel) {
                closeActivePremiumSelect();
                return;
            }
            closeActivePremiumSelect();
            searchInput.value = '';
            focusIdx = -1;
            renderList();
            wrap.classList.add('open');
            portal.classList.add('open');
            positionPortal();
            activePortalInfo = { select: sel, wrap, portal, positionPortal };
            const selEl = listEl.querySelector('.sl-select-option.selected');
            if (selEl) selEl.scrollIntoView({ block: 'nearest' });
            if (sel.dataset?.searchable === '1' || sel.options.length >= 7) {
                setTimeout(() => searchInput.focus(), 20);
            }
        };

        trigger.addEventListener('click', (ev) => {
            ev.stopPropagation();
            openMenu();
        });

        searchInput.addEventListener('input', renderList);
        searchInput.addEventListener('keydown', (ev) => {
            const items = Array.from(listEl.querySelectorAll('.sl-select-option'));
            if (ev.key === 'Escape') {
                ev.stopPropagation();
                closeActivePremiumSelect();
                trigger.focus();
            } else if (ev.key === 'ArrowDown' && items.length) {
                ev.preventDefault();
                focusIdx = (focusIdx + 1) % items.length;
                items.forEach((el, i) => el.classList.toggle('focused', i === focusIdx));
                items[focusIdx].scrollIntoView({ block: 'nearest' });
            } else if (ev.key === 'ArrowUp' && items.length) {
                ev.preventDefault();
                focusIdx = (focusIdx - 1 + items.length) % items.length;
                items.forEach((el, i) => el.classList.toggle('focused', i === focusIdx));
                items[focusIdx].scrollIntoView({ block: 'nearest' });
            } else if (ev.key === 'Enter' && items.length) {
                ev.preventDefault();
                (items[focusIdx >= 0 ? focusIdx : 0] || items[0]).click();
            }
        });

        sel.addEventListener('change', () => refreshPremiumSelect(sel));

        const obs = new MutationObserver(() => refreshPremiumSelect(sel));
        obs.observe(sel, { childList: true });

        sel._slCustom = { wrap, trigger, labelEl, portal, renderList };
        refreshPremiumSelect(sel);
    }

    document.addEventListener('click', (e) => {
        if (!activePortalInfo) return;
        if (!activePortalInfo.wrap.contains(e.target) && !activePortalInfo.portal.contains(e.target)) {
            closeActivePremiumSelect();
        }
    });
    let lastViewportWidth = window.innerWidth;
    window.addEventListener('resize', () => {
        const w = window.innerWidth;
        if (w !== lastViewportWidth) {
            lastViewportWidth = w;
            closeActivePremiumSelect();
        } else if (activePortalInfo && typeof activePortalInfo.positionPortal === 'function') {
            activePortalInfo.positionPortal();
        }
    });
    window.addEventListener('scroll', (e) => {
        if (activePortalInfo && !activePortalInfo.portal.contains(e.target)) {
            closeActivePremiumSelect();
        }
    }, true);

    // ================= PERMISSIONS, AUTH (GOOGLE + ADMIN) & CUSTOMIZER =================
    function adminUserHasServiceKey(adminObj, serviceKey) {
        if (!adminObj) return false;
        if (adminObj.is_super_admin) return true;
        const sv = adminObj.services || {};
        if (Object.prototype.hasOwnProperty.call(sv, serviceKey)) {
            return Boolean(sv[serviceKey] === true);
        }
        const legacyKey = LEGACY_SERVICE_ALIASES[serviceKey];
        if (legacyKey && Object.prototype.hasOwnProperty.call(sv, legacyKey)) {
            return Boolean(sv[legacyKey] === true);
        }
        return false;
    }

    function hasAdminService(serviceKey) {
        const adm = state.adminSession && state.adminSession.admin;
        return adminUserHasServiceKey(adm, serviceKey);
    }

    function hasAnyWorkspaceService() {
        const adm = state.adminSession && state.adminSession.admin;
        if (!adm) return false;
        if (adm.is_super_admin) return true;
        const workspaceKeys = [
            'category_add', 'category_edit', 'category_delete',
            'brand_add', 'brand_edit', 'brand_delete',
            'reports_manage', 'access_controls', 'site_customize', 'manage_admins', 'admin_panel_access'
        ];
        return workspaceKeys.some((k) => hasAdminService(k));
    }

    function evaluateAccessRule({ adminPermKey, enabled, audience, actionLabel, actionVerb }) {
        if (hasAdminService(adminPermKey)) return { allowed: true, mode: 'admin' };
        if (enabled === false) {
            return { allowed: false, reason: 'disabled', message: `${actionLabel} is currently disabled by administrator.` };
        }
        const aud = audience || 'all';
        if (aud === 'admin_only') {
            return { allowed: false, reason: 'admin_only', message: `${actionLabel} is currently restricted to Admin users only.` };
        }
        if (aud === 'logged_in' && !state.userSession) {
            return { allowed: false, reason: 'login_required', message: `Please sign in to ${actionVerb}.` };
        }
        if (aud === 'guest_only' && state.userSession) {
            return { allowed: false, reason: 'guest_only', message: `${actionLabel} is currently enabled for unlogged guest users only.` };
        }
        return { allowed: true, mode: 'public' };
    }

    function canUserAddProductPublicOnly() {
        const cfg = state.siteConfig || DEFAULT_SITE_CONFIG;
        if (cfg.allow_product_add === false) return false;
        const aud = cfg.product_add_audience || 'all';
        if (aud === 'admin_only') return false;
        if (aud === 'logged_in' && !state.userSession) return false;
        if (aud === 'guest_only' && state.userSession) return false;
        return true;
    }

    function canUserAddProduct() {
        const cfg = state.siteConfig || DEFAULT_SITE_CONFIG;
        return evaluateAccessRule({
            adminPermKey: 'product_add',
            enabled: cfg.allow_product_add !== false,
            audience: cfg.product_add_audience || 'all',
            actionLabel: 'Adding new products',
            actionVerb: 'add products'
        });
    }

    function canUserEditProduct() {
        const cfg = state.siteConfig || DEFAULT_SITE_CONFIG;
        return evaluateAccessRule({
            adminPermKey: 'product_edit',
            enabled: cfg.allow_product_edit !== false,
            audience: cfg.product_edit_audience || 'all',
            actionLabel: 'Product editing',
            actionVerb: 'edit products'
        });
    }

    function canUserAddCategory() {
        const cfg = state.siteConfig || DEFAULT_SITE_CONFIG;
        return evaluateAccessRule({
            adminPermKey: 'category_add',
            enabled: cfg.allow_inline_category_add !== false,
            audience: cfg.category_add_audience || 'all',
            actionLabel: 'Adding new categories',
            actionVerb: 'add categories'
        });
    }

    function canUserEditCategory() {
        const cfg = state.siteConfig || DEFAULT_SITE_CONFIG;
        return evaluateAccessRule({
            adminPermKey: 'category_edit',
            enabled: cfg.allow_category_edit !== false,
            audience: cfg.category_edit_audience || 'admin_only',
            actionLabel: 'Category editing',
            actionVerb: 'edit categories'
        });
    }

    function canUserAddBrand() {
        const cfg = state.siteConfig || DEFAULT_SITE_CONFIG;
        return evaluateAccessRule({
            adminPermKey: 'brand_add',
            enabled: cfg.allow_inline_brand_add !== false,
            audience: cfg.brand_add_audience || 'all',
            actionLabel: 'Adding new brands',
            actionVerb: 'add brands'
        });
    }

    function canUserEditBrand() {
        const cfg = state.siteConfig || DEFAULT_SITE_CONFIG;
        return evaluateAccessRule({
            adminPermKey: 'brand_edit',
            enabled: cfg.allow_brand_edit !== false,
            audience: cfg.brand_edit_audience || 'admin_only',
            actionLabel: 'Brand editing',
            actionVerb: 'edit brands & logos'
        });
    }

    let pendingConfirmResolver = null;
    function showCustomConfirm({ title = 'Confirm Action', message = 'Are you sure?', confirmText = 'Confirm', danger = true } = {}) {
        if (pendingConfirmResolver) {
            const prevFn = pendingConfirmResolver;
            pendingConfirmResolver = null;
            prevFn(false);
        }
        const modal = document.getElementById('sl-confirm-modal');
        const tEl = document.getElementById('sl-confirm-title');
        const mEl = document.getElementById('sl-confirm-msg');
        const okBtn = document.getElementById('sl-confirm-ok-btn');
        if (!modal) return Promise.resolve(false);
        if (tEl) tEl.textContent = title;
        if (mEl) mEl.textContent = message;
        if (okBtn) {
            okBtn.textContent = confirmText;
            okBtn.className = danger ? 'btn btn-danger' : 'btn btn-primary';
        }
        window.openModal('sl-confirm-modal');
        return new Promise((resolve) => { pendingConfirmResolver = resolve; });
    }

    window.resolveCustomConfirm = function resolveCustomConfirm(val) {
        window.closeModal('sl-confirm-modal');
        if (pendingConfirmResolver) {
            const fn = pendingConfirmResolver;
            pendingConfirmResolver = null;
            fn(Boolean(val));
        }
    };

    window.togglePasswordVisibility = function togglePasswordVisibility(inputId, btnEl) {
        const inp = document.getElementById(inputId);
        if (!inp) return;
        const isPass = inp.type === 'password';
        inp.type = isPass ? 'text' : 'password';
        if (btnEl) {
            btnEl.style.color = isPass ? 'var(--accent-emerald)' : '';
        }
    };

    window.debouncedEditBarcodeCheck = function debouncedEditBarcodeCheck(val) {
        clearTimeout(state.editBarcodeCheckTimer);
        state.editBarcodeCheckTimer = setTimeout(async () => {
            if (!hasAdminService('product_edit_barcode')) return;
            const box = document.getElementById('e-barcode-status');
            if (!box) return;
            const origBc = String(state.selectedProduct?.barcode || '').trim();
            const check = validateBarcode(val);
            if (!check.valid) {
                state.editBarcodeConflict = true;
                box.className = 'barcode-status-box err';
                box.textContent = check.message;
                return;
            }
            if (check.barcode === origBc) {
                state.editBarcodeConflict = false;
                box.className = 'barcode-status-box';
                box.textContent = '';
                return;
            }
            try {
                const { data } = await supaFetch(`/rest/v1/sl_products?barcode=eq.${encodeURIComponent(check.barcode)}&select=barcode,name&limit=1`, { useAnon: true });
                if (Array.isArray(data) && data.length > 0) {
                    state.editBarcodeConflict = true;
                    box.className = 'barcode-status-box warn';
                    box.textContent = `Conflict: Barcode already assigned to "${data[0].name}".`;
                } else {
                    state.editBarcodeConflict = false;
                    box.className = 'barcode-status-box ok';
                    box.textContent = `New barcode ${check.barcode} is available.`;
                }
            } catch (e) {
                state.editBarcodeConflict = false;
            }
        }, 320);
    };

    window.toggleSelectedProductVerify = async function toggleSelectedProductVerify() {
        const p = state.selectedProduct;
        if (!p || !hasAdminService('product_verify')) return;
        const nextState = !Boolean(p.verified);
        try {
            const { data: res } = await supaFetch('/rest/v1/rpc/admin_toggle_product_verified', {
                method: 'POST',
                useAnon: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    p_token: state.adminSession.token,
                    p_barcode: p.barcode,
                    p_verified: nextState
                })
            });
            if (res && res.ok && res.product) {
                const idx = state.products.findIndex((x) => String(x.barcode) === String(p.barcode));
                if (idx !== -1) state.products[idx] = res.product;
                const admIdx = (state.adminProductsCache || []).findIndex((x) => String(x.barcode) === String(p.barcode));
                if (admIdx !== -1) {
                    state.adminProductsCache[admIdx] = res.product;
                    if (isAdminPanelPageOpen() && state.adminPanelTab === 'products') renderAdminProductsRows();
                }
                if (document.getElementById('taxonomy-detail-modal')?.classList.contains('open') && state.taxDetailState) {
                    const tIdx = state.taxDetailState.products.findIndex((x) => String(x.barcode) === String(p.barcode));
                    if (tIdx !== -1) {
                        state.taxDetailState.products[tIdx] = res.product;
                        renderTaxonomyDetailModalContent();
                    }
                }
                renderProductDetailModal(res.product);
                renderProducts();
                showToast(nextState ? `Marked "${p.name}" as Verified` : `Removed Verified badge from "${p.name}"`);
            } else {
                throw new Error((res && res.message) || 'Failed to update status');
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    window.deleteProductFromDetail = async function deleteProductFromDetail() {
        const p = state.selectedProduct;
        if (!p || !hasAdminService('product_delete')) return;
        const confirmed = await showCustomConfirm({
            title: 'Delete Product Permanently?',
            message: `Delete "${p.name}" (Barcode: ${p.barcode}) from SL Product Facts? This cannot be undone.`,
            confirmText: 'Delete Product',
            danger: true
        });
        if (!confirmed) return;

        try {
            const { data: res } = await supaFetch('/rest/v1/rpc/admin_delete_product', {
                method: 'POST',
                useAnon: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    p_token: state.adminSession.token,
                    p_barcode: p.barcode
                })
            });
            if (res && res.ok) {
                state.products = state.products.filter((x) => String(x.barcode) !== String(p.barcode));
                state.adminProductsCache = (state.adminProductsCache || []).filter((x) => String(x.barcode) !== String(p.barcode));
                if (isAdminPanelPageOpen() && state.adminPanelTab === 'products') renderAdminProductsRows();
                if (document.getElementById('taxonomy-detail-modal')?.classList.contains('open') && state.taxDetailState) {
                    state.taxDetailState.products = state.taxDetailState.products.filter((x) => String(x.barcode) !== String(p.barcode));
                    renderTaxonomyDetailModalContent();
                }
                window.closeModal('detail-modal');
                renderProducts();
                loadStats();
                loadCategoriesFromDB();
                showToast(`Deleted "${p.name}" (${p.barcode})`);
            } else {
                throw new Error((res && res.message) || 'Delete failed');
            }
        } catch (err) {
            showToast(`Delete failed: ${err.message}`, 'error');
        }
    };

    // ================= GOOGLE OAUTH & UNIFIED ACCOUNT AUTH =================
    async function syncGoogleUserAndAdminAccess(userObj) {
        const cfg = getConfig();
        if (!cfg.isConfigured || !state.userSession?.access_token) return null;
        try {
            const meta = userObj?.user_metadata || {};
            const { data: res } = await supaFetch('/rest/v1/rpc/sync_google_user_session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    p_full_name: meta.full_name || meta.name || null,
                    p_avatar_url: meta.avatar_url || meta.picture || null
                })
            });
            if (res && res.ok) {
                if (res.admin_token && res.admin) {
                    saveAdminSession({
                        token: res.admin_token,
                        session_type: res.session_type || 'account',
                        admin: res.admin
                    });
                } else if (state.adminSession?.session_type !== 'panel') {
                    saveAdminSession(null);
                }
            }
            return res;
        } catch (e) {
            return null;
        }
    }

    async function handleOAuthRedirectCallback() {
        const cfg = getConfig();
        const hashStr = window.location.hash ? window.location.hash.replace(/^#/, '') : '';
        const queryStr = window.location.search ? window.location.search.replace(/^\?/, '') : '';
        const hashParams = new URLSearchParams(hashStr);
        const queryParams = new URLSearchParams(queryStr);

        const oauthError = hashParams.get('error_description') || queryParams.get('error_description') || hashParams.get('error') || queryParams.get('error');
        if (oauthError) {
            showToast(`Google Sign-In failed: ${decodeURIComponent(oauthError)}`, 'error');
            try { window.history.replaceState({}, document.title, window.location.pathname); } catch (e) {}
            return;
        }

        const accessToken = hashParams.get('access_token');
        if (accessToken && cfg.isConfigured) {
            const refreshToken = hashParams.get('refresh_token') || '';
            const expiresIn = Number(hashParams.get('expires_in')) || 3600;
            try { window.history.replaceState({}, document.title, window.location.pathname + window.location.search); } catch (e) {}
            try {
                const uResp = await fetch(`${cfg.SUPABASE_URL}/auth/v1/user`, {
                    headers: {
                        apikey: cfg.SUPABASE_ANON_KEY,
                        Authorization: `Bearer ${accessToken}`
                    }
                });
                if (uResp.ok) {
                    const userObj = await uResp.json();
                    saveUserSession({
                        access_token: accessToken,
                        refresh_token: refreshToken,
                        expires_at: Math.floor(Date.now() / 1000) + expiresIn,
                        provider: 'google',
                        user: userObj
                    });
                    await syncGoogleUserAndAdminAccess(userObj);
                    const name = userObj?.user_metadata?.full_name || userObj?.email || 'User';
                    showToast(`Signed in as ${name}`);
                }
            } catch (e) {
                showToast('Could not verify Google account session.', 'error');
            }
        }
    }

    window.signInWithGoogleAccount = function signInWithGoogleAccount() {
        const cfg = getConfig();
        if (!cfg.isConfigured) {
            showToast('Supabase is not configured.', 'error');
            return;
        }
        if (window.location.protocol === 'file:') {
            showToast('Google Sign-In requires HTTP/HTTPS hosting (GitHub Pages, Cloudflare, or localhost).', 'warn');
            return;
        }
        const redirectTo = `${window.location.origin}${window.location.pathname}`;
        const url = `${cfg.SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}&prompt=select_account`;
        window.location.href = url;
    };

    window.signOutAllAccounts = async function signOutAllAccounts(closePanel = false) {
        const cfg = getConfig();
        const oauthToken = state.userSession?.access_token;
        const webToken = state.userSession?.user_token;
        const admToken = state.adminSession?.token;

        saveUserSession(null);
        saveAdminSession(null);

        if (oauthToken && cfg.isConfigured) {
            try {
                await fetch(`${cfg.SUPABASE_URL}/auth/v1/logout`, {
                    method: 'POST',
                    headers: { apikey: cfg.SUPABASE_ANON_KEY, Authorization: `Bearer ${oauthToken}` }
                });
            } catch (e) {}
        }
        if (webToken && cfg.isConfigured) {
            try {
                await supaFetch('/rest/v1/rpc/website_user_logout', {
                    method: 'POST',
                    useAnon: true,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ p_user_token: webToken })
                });
            } catch (e) {}
        }
        if (admToken && cfg.isConfigured) {
            try {
                await supaFetch('/rest/v1/rpc/admin_logout', {
                    method: 'POST',
                    useAnon: true,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ p_token: admToken })
                });
            } catch (e) {}
        }

        if (closePanel || isAdminPanelPageOpen()) window.closeAdminPanelPage();
        renderAuthNavbarButton();
        renderAuthModalView();
        updateAccessControlledUI();
        if (state.selectedProduct && document.getElementById('detail-modal')?.classList.contains('open')) {
            renderProductDetailModal(state.selectedProduct);
        }
        showToast('Signed out successfully.');
    };

    window.signOutGoogleUser = window.signOutAllAccounts;
    window.adminSignOut = window.signOutAllAccounts;

    window.openAuthModal = function openAuthModal(defaultMode = 'login') {
        renderAuthModalView();
        window.switchAuthMode(defaultMode === 'signup' ? 'signup' : 'login');
        ['auth-login-error', 'auth-signup-error'].forEach((id) => {
            const box = document.getElementById(id);
            if (box) { box.style.display = 'none'; box.textContent = ''; }
        });
        window.openModal('auth-modal');
        if (!state.userSession && !state.adminSession) {
            setTimeout(() => document.getElementById('auth-login-identifier')?.focus(), 120);
        }
    };

    window.switchAuthMode = function switchAuthMode(mode = 'login') {
        const isSignup = mode === 'signup';
        const sw = document.querySelector('.auth-mode-switch');
        if (sw) sw.classList.toggle('is-signup', isSignup);
        document.querySelectorAll('.auth-mode-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.authMode === (isSignup ? 'signup' : 'login'));
        });
        document.getElementById('auth-pane-login')?.classList.toggle('active', !isSignup);
        document.getElementById('auth-pane-signup')?.classList.toggle('active', isSignup);
        const heading = document.getElementById('auth-modal-heading');
        if (heading) {
            heading.textContent = (state.userSession || state.adminSession)
                ? 'My Account'
                : (isSignup ? 'Create Account' : 'Sign In');
        }
    };

    function applyUnifiedAuthPayload(res) {
        if (res.user_token && res.user) {
            saveUserSession({
                user_token: res.user_token,
                provider: res.user.provider || 'email',
                user: {
                    id: res.user.id,
                    email: res.user.email,
                    username: res.user.username,
                    user_metadata: {
                        full_name: res.user.full_name,
                        avatar_url: res.user.avatar_url || ''
                    }
                }
            });
        }
        if (res.admin_token && res.admin) {
            saveAdminSession({
                token: res.admin_token,
                session_type: res.session_type || 'account',
                admin: res.admin
            });
        } else if (res.token && res.admin) {
            saveAdminSession({
                token: res.token,
                session_type: res.session_type || 'account',
                admin: res.admin
            });
        } else {
            saveAdminSession(null);
        }
    }

    window.submitUnifiedLogin = async function submitUnifiedLogin(e) {
        e.preventDefault();
        const identEl = document.getElementById('auth-login-identifier');
        const passEl = document.getElementById('auth-login-password');
        const errEl = document.getElementById('auth-login-error');
        const btn = document.getElementById('auth-login-btn');
        if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }
        btn.disabled = true;
        btn.innerHTML = '<span>Signing in...</span>';

        const ident = (identEl?.value || '').trim();
        const pass = passEl?.value || '';

        try {
            let res = null;
            try {
                const { data } = await supaFetch('/rest/v1/rpc/unified_account_login', {
                    method: 'POST',
                    useAnon: true,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ p_identifier: ident, p_password: pass })
                });
                res = data;
            } catch (primaryErr) {
                if (primaryErr.status === 404 || String(primaryErr.message || '').includes('unified_account_login')) {
                    const { data: legacy } = await supaFetch('/rest/v1/rpc/admin_account_login', {
                        method: 'POST',
                        useAnon: true,
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ p_username: ident, p_password: pass })
                    });
                    res = legacy;
                } else {
                    throw primaryErr;
                }
            }

            if (res && res.ok) {
                applyUnifiedAuthPayload(res);
                if (passEl) passEl.value = '';
                renderAuthNavbarButton();
                renderAuthModalView();
                updateAccessControlledUI();
                if (state.selectedProduct && document.getElementById('detail-modal')?.classList.contains('open')) {
                    renderProductDetailModal(state.selectedProduct);
                }
                window.closeModal('auth-modal');
                const who = res.user?.full_name || res.admin?.display_name || res.admin?.username || res.user?.email || 'User';
                showToast(`Welcome back, ${who}!`);
            } else {
                throw new Error((res && res.message) || 'Invalid username/email or password.');
            }
        } catch (err) {
            const msg = String(err.message || '');
            const hint = (err.status === 404 || msg.includes('admin_account_login'))
                ? 'Database auth schema not updated yet. Run sl-product-facts/supabase-admin-auth.sql in Supabase SQL Editor.'
                : msg;
            if (errEl) {
                errEl.style.display = 'block';
                errEl.textContent = hint;
            }
        } finally {
            btn.disabled = false;
            btn.innerHTML = '<span>Sign In</span>';
        }
    };

    window.submitUnifiedSignup = async function submitUnifiedSignup(e) {
        e.preventDefault();
        const nameEl = document.getElementById('auth-reg-name');
        const userEl = document.getElementById('auth-reg-username');
        const emailEl = document.getElementById('auth-reg-email');
        const passEl = document.getElementById('auth-reg-password');
        const errEl = document.getElementById('auth-signup-error');
        const btn = document.getElementById('auth-signup-btn');
        if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }
        btn.disabled = true;
        btn.innerHTML = '<span>Creating Account...</span>';

        try {
            const { data: res } = await supaFetch('/rest/v1/rpc/website_user_signup', {
                method: 'POST',
                useAnon: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    p_full_name: (nameEl?.value || '').trim(),
                    p_username: (userEl?.value || '').trim(),
                    p_email: (emailEl?.value || '').trim(),
                    p_password: passEl?.value || ''
                })
            });
            if (res && res.ok) {
                applyUnifiedAuthPayload(res);
                if (passEl) passEl.value = '';
                renderAuthNavbarButton();
                renderAuthModalView();
                updateAccessControlledUI();
                if (state.selectedProduct && document.getElementById('detail-modal')?.classList.contains('open')) {
                    renderProductDetailModal(state.selectedProduct);
                }
                window.closeModal('auth-modal');
                showToast(`Account created! Welcome, ${res.user?.full_name || 'User'}`);
            } else {
                throw new Error((res && res.message) || 'Could not create account.');
            }
        } catch (err) {
            const msg = String(err.message || '');
            const hint = (err.status === 404 || msg.includes('website_user_signup'))
                ? 'Please run the updated sl-product-facts/supabase-admin-auth.sql in Supabase SQL Editor first.'
                : msg;
            if (errEl) {
                errEl.style.display = 'block';
                errEl.textContent = hint;
            }
        } finally {
            btn.disabled = false;
            btn.innerHTML = '<span>Create Account</span>';
        }
    };

    async function verifyAdminSessionOnBoot() {
        const cfg = getConfig();
        if (!cfg.isConfigured) return;

        // 1. Sync Google OAuth user & check if Super Admin granted/changed admin services
        if (state.userSession?.access_token) {
            const valid = await refreshUserTokenIfNeeded();
            if (valid && state.userSession?.user) {
                await syncGoogleUserAndAdminAccess(state.userSession.user);
            }
        } else if (state.userSession?.user_token) {
            // 2. Verify website email/username session & refresh granted admin services
            try {
                const { data: res } = await supaFetch('/rest/v1/rpc/verify_website_user_session', {
                    method: 'POST',
                    useAnon: true,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ p_user_token: state.userSession.user_token })
                });
                if (res && res.ok && res.user) {
                    applyUnifiedAuthPayload({ ...res, user_token: state.userSession.user_token });
                } else if (res && res.ok === false) {
                    saveUserSession(null);
                    if (state.adminSession?.session_type !== 'panel') saveAdminSession(null);
                }
            } catch (e) {}
        }

        // 3. Verify active admin session (including panel gate session)
        const token = state.adminSession?.token;
        if (token) {
            try {
                const { data: res } = await supaFetch('/rest/v1/rpc/admin_verify_session', {
                    method: 'POST',
                    useAnon: true,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ p_token: token })
                });
                if (res && res.ok && res.admin) {
                    saveAdminSession({
                        token,
                        session_type: res.session_type || state.adminSession.session_type || 'account',
                        panel_username: res.panel_username || state.adminSession.panel_username || 'adminpanel',
                        admin: res.admin
                    });
                } else {
                    saveAdminSession(null);
                }
            } catch (e) {}
        }

        renderAuthNavbarButton();
        updateAccessControlledUI();
    }

    function renderAuthNavbarButton() {
        const btn = document.getElementById('nav-auth-btn');
        const avatar = document.getElementById('nav-auth-avatar');
        const label = document.getElementById('nav-auth-label');
        if (!btn || !avatar || !label) return;

        btn.classList.remove('signed-in-user', 'signed-in-admin');

        if (state.userSession?.user) {
            const u = state.userSession.user;
            const meta = u.user_metadata || {};
            const pic = safeImageUrl(meta.avatar_url || meta.picture || '');
            const displayName = meta.full_name || meta.name || u.username || (u.email ? u.email.split('@')[0] : 'User');
            btn.classList.add(state.adminSession?.admin ? 'signed-in-admin' : 'signed-in-user');
            avatar.innerHTML = pic
                ? `<img src="${escapeHtml(pic)}" alt="" />`
                : escapeHtml(displayName.charAt(0).toUpperCase());
            label.textContent = displayName.split(' ')[0];
            btn.title = state.adminSession?.admin
                ? `${displayName} (${state.adminSession.admin.role_label || 'Admin'})`
                : `Signed in: ${u.email || displayName}`;
        } else if (state.adminSession?.admin) {
            const adm = state.adminSession.admin;
            const initials = (adm.display_name || adm.username || 'A').trim().charAt(0).toUpperCase();
            btn.classList.add('signed-in-admin');
            avatar.innerHTML = escapeHtml(initials);
            label.textContent = adm.display_name || adm.username;
            btn.title = `${adm.username} (${adm.role_label || 'Admin'})`;
        } else {
            avatar.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
            label.textContent = 'Sign In';
            btn.title = 'Sign In';
        }
        updateDirectoryActionButtons();
    }

    function renderAuthModalView() {
        const outEl = document.getElementById('auth-signed-out-view');
        const inEl = document.getElementById('auth-signed-in-view');
        const heading = document.getElementById('auth-modal-heading');
        if (!outEl || !inEl) return;

        const hasAdmin = Boolean(state.adminSession?.admin);
        const hasUser = Boolean(state.userSession?.user);

        if (!hasAdmin && !hasUser) {
            outEl.style.display = 'block';
            inEl.style.display = 'none';
            if (heading) heading.textContent = 'Sign In';
            return;
        }

        outEl.style.display = 'none';
        inEl.style.display = 'block';
        if (heading) heading.textContent = 'My Account';

        const u = state.userSession?.user || {};
        const meta = u.user_metadata || {};
        const adm = state.adminSession?.admin || null;
        const pic = safeImageUrl(meta.avatar_url || meta.picture || '');
        const displayName = meta.full_name || meta.name || adm?.display_name || adm?.username || u.username || 'User';
        const subLine = [
            u.email || adm?.email || '',
            (u.username || adm?.username) ? `@${u.username || adm.username}` : ''
        ].filter(Boolean).join(' • ');

        const isGoogle = Boolean(state.userSession?.access_token);
        const enabledTabs = adm ? getVisibleAdminTabs() : [];
        const enabledPills = adm
            ? ADMIN_SERVICES_META.filter((s) => adm.is_super_admin || (adm.services && adm.services[s.key]))
            : [];

        inEl.innerHTML = `
            <div class="auth-profile-card">
                <div class="auth-profile-head">
                    <div class="auth-profile-avatar-lg">
                        ${pic ? `<img src="${escapeHtml(pic)}" alt="" />` : escapeHtml(displayName.charAt(0).toUpperCase())}
                    </div>
                    <div style="min-width:0; flex:1;">
                        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                            <span style="font-weight:800; font-size:1.02rem;">${escapeHtml(displayName)}</span>
                            ${adm ? `<span class="badge ${adm.is_super_admin ? 'badge-sl' : 'badge-verified'}">${escapeHtml(adm.role_label || 'Admin')}</span>` : ''}
                        </div>
                        <div style="font-size:0.8rem; color:var(--text-secondary); overflow:hidden; text-overflow:ellipsis; margin-top:2px;">${escapeHtml(subLine)}</div>
                    </div>
                </div>

                ${adm && enabledPills.length ? `
                    <div>
                        <div style="font-size:0.74rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:8px;">Enabled Services</div>
                        <div class="auth-perm-pills">
                            ${enabledPills.map((s) => `<span class="auth-perm-pill">${escapeHtml(s.label)}</span>`).join('')}
                        </div>
                    </div>
                ` : ''}

                ${enabledTabs.length ? `
                    <div>
                        <div style="font-size:0.74rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:8px;">Quick Tools</div>
                        <div class="auth-quick-tools-grid">
                            ${enabledTabs.map((t) => `<button type="button" class="btn btn-ghost btn-compact" onclick="closeModal('auth-modal'); openAdminPanelModal('${t.key}');">${escapeHtml(t.label)}</button>`).join('')}
                        </div>
                    </div>
                ` : ''}

                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    ${isGoogle ? `<button type="button" class="btn btn-ghost" style="flex:1;" onclick="signInWithGoogleAccount()">Switch Google Account</button>` : ''}
                    <button type="button" class="btn btn-danger-soft" style="flex:1;" onclick="signOutAllAccounts(false)">Sign Out</button>
                </div>
            </div>
        `;
    }

    // ================= SECRET HIDDEN TRIGGER FOR ADMIN PANEL =================
    let brandTapCount = 0;
    let brandTapTimer = null;
    let brandHoldTimer = null;
    let secretJustTriggered = false;

    window.handleBrandClick = function handleBrandClick(e) {
        e.preventDefault();
        if (secretJustTriggered) {
            secretJustTriggered = false;
            return;
        }
        brandTapCount += 1;
        clearTimeout(brandTapTimer);
        if (brandTapCount >= 5) {
            brandTapCount = 0;
            openSecretAdminGate();
            return;
        }
        brandTapTimer = setTimeout(() => { brandTapCount = 0; }, 2200);
        if (document.body.classList.contains('brands-page-active')) {
            window.closeBrandsPage();
            return;
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ================= PUBLIC BRANDS DIRECTORY PAGE =================
    window.openBrandsPage = async function openBrandsPage() {
        if (isAdminPanelPageOpen()) window.closeAdminPanelPage();
        const page = document.getElementById('brands-page-view');
        if (page) page.style.display = 'block';
        document.body.classList.add('brands-page-active');
        document.getElementById('nav-brands-btn')?.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'instant' });
        renderBrandsPageGrid();
        await loadCategoriesFromDB();
        renderBrandsPageGrid();
    };

    window.closeBrandsPage = function closeBrandsPage() {
        document.body.classList.remove('brands-page-active');
        const page = document.getElementById('brands-page-view');
        if (page) page.style.display = 'none';
        document.getElementById('nav-brands-btn')?.classList.remove('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.toggleBrandsPage = function toggleBrandsPage() {
        if (document.body.classList.contains('brands-page-active')) {
            window.closeBrandsPage();
        } else {
            window.openBrandsPage();
        }
    };

    window.switchDirectoryTab = function switchDirectoryTab(tab) {
        state.directoryTab = tab === 'categories' ? 'categories' : 'brands';
        state.brandsPageFilter = 'all';
        const sEl = document.getElementById('brands-page-search');
        if (sEl) sEl.value = '';
        renderBrandsPageGrid();
    };

    window.setBrandsPageFilter = function setBrandsPageFilter(filter, btnEl) {
        state.brandsPageFilter = filter || 'all';
        document.querySelectorAll('#brands-filter-pills .pill').forEach((el) => el.classList.remove('active'));
        if (btnEl) btnEl.classList.add('active');
        renderBrandsPageGrid();
    };

    window.onBrandsPageFilterChange = function onBrandsPageFilterChange() {
        renderBrandsPageGrid();
    };

    function updateDirectoryActionButtons() {
        const addBrandBtn = document.getElementById('dir-add-brand-btn');
        const addCatBtn = document.getElementById('dir-add-category-btn');
        const brandPerm = canUserAddBrand();
        const catPerm = canUserAddCategory();
        if (addBrandBtn) {
            addBrandBtn.style.display = brandPerm.allowed ? 'inline-flex' : 'none';
            addBrandBtn.title = brandPerm.allowed ? 'Add Brand' : (brandPerm.message || '');
        }
        if (addCatBtn) {
            addCatBtn.style.display = catPerm.allowed ? 'inline-flex' : 'none';
            addCatBtn.title = catPerm.allowed ? 'Add Category' : (catPerm.message || '');
        }
    }

    function renderBrandsPageGrid() {
        const grid = document.getElementById('brands-page-grid');
        const pill = document.getElementById('brands-page-count-pill');
        if (!grid) return;

        updateDirectoryActionButtons();

        const isCats = state.directoryTab === 'categories';
        const brandsTabBtn = document.getElementById('dir-tab-brands');
        const catsTabBtn = document.getElementById('dir-tab-categories');
        const allBrands = state.brands || [];
        const allCats = state.categories || [];
        if (brandsTabBtn) {
            brandsTabBtn.classList.toggle('active', !isCats);
            brandsTabBtn.textContent = `Brands (${allBrands.length})`;
        }
        if (catsTabBtn) {
            catsTabBtn.classList.toggle('active', isCats);
            catsTabBtn.textContent = `Categories (${allCats.length})`;
        }

        const titleEl = document.getElementById('brands-page-title');
        const subEl = document.getElementById('brands-page-sub');
        const searchEl = document.getElementById('brands-page-search');
        const pillsWrap = document.getElementById('brands-filter-pills');

        if (titleEl) titleEl.textContent = isCats ? 'Explore Product Categories' : 'Explore Product Brands';
        if (subEl) {
            subEl.textContent = isCats
                ? 'Tap any category below to view category details and browse every assigned product in SL Product Facts.'
                : 'Tap any brand below to view official brand details and browse every assigned product in SL Product Facts.';
        }
        if (searchEl) {
            searchEl.placeholder = isCats ? 'Search categories by name or pill...' : 'Search brands by name...';
        }

        const filterMode = state.brandsPageFilter || 'all';
        if (pillsWrap) {
            if (isCats) {
                pillsWrap.innerHTML = `
                    <button type="button" class="pill ${filterMode === 'all' ? 'active' : ''}" data-bfilter="all" onclick="setBrandsPageFilter('all', this)">All Categories</button>
                    <button type="button" class="pill ${filterMode === 'in_use' ? 'active' : ''}" data-bfilter="in_use" onclick="setBrandsPageFilter('in_use', this)">With Products</button>
                `;
            } else {
                pillsWrap.innerHTML = `
                    <button type="button" class="pill ${filterMode === 'all' ? 'active' : ''}" data-bfilter="all" onclick="setBrandsPageFilter('all', this)">All Brands</button>
                    <button type="button" class="pill ${filterMode === 'in_use' ? 'active' : ''}" data-bfilter="in_use" onclick="setBrandsPageFilter('in_use', this)">With Products</button>
                    <button type="button" class="pill ${filterMode === 'has_logo' ? 'active' : ''}" data-bfilter="has_logo" onclick="setBrandsPageFilter('has_logo', this)">With Logo</button>
                `;
            }
        }

        const q = String(searchEl?.value || '').trim().toLowerCase();

        if (isCats) {
            const counts = state.taxonomyCounts?.categories || {};
            const filteredCats = allCats.filter((name) => {
                const shortLbl = state.categoryShortLabels[name] || '';
                if (q && !name.toLowerCase().includes(q) && !shortLbl.toLowerCase().includes(q)) return false;
                const cnt = counts[name.toLowerCase()] || 0;
                if (filterMode === 'in_use' && cnt === 0) return false;
                return true;
            });

            if (pill) pill.textContent = `${allCats.length} Categories Registered`;

            if (!filteredCats.length) {
                grid.innerHTML = `
                    <div class="empty-state" style="grid-column: 1 / -1;">
                        <h3>No Categories Found</h3>
                        <p>${q ? `No categories matched "${escapeHtml(q)}".` : 'No categories match this filter.'}</p>
                    </div>
                `;
                return;
            }

            grid.innerHTML = filteredCats.map((name, animIdx) => {
                const origIdx = allCats.indexOf(name);
                const cnt = counts[name.toLowerCase()] || 0;
                const shortLbl = state.categoryShortLabels[name] || '';
                const initial = escapeHtml(name.charAt(0).toUpperCase());
                return `
                    <article class="brand-showcase-card" style="animation-delay:${Math.min(animIdx, 12) * 20}ms" onclick="openTaxonomyDetailModal('category', ${origIdx})" role="button" tabindex="0" onkeydown="if(event.key==='Enter')openTaxonomyDetailModal('category', ${origIdx})" title="Click to view ${escapeHtml(name)} products">
                        <div class="brand-showcase-logo brand-showcase-logo-empty tax-cat-showcase-icon">${initial}</div>
                        <div class="brand-showcase-name">${escapeHtml(name)}</div>
                        <div class="admin-tax-card-meta">
                            <span class="count-pill ${cnt === 0 ? 'zero' : ''}">${cnt} product${cnt === 1 ? '' : 's'}</span>
                            ${shortLbl && shortLbl !== name ? `<span class="badge badge-source">${escapeHtml(shortLbl)}</span>` : ''}
                        </div>
                    </article>
                `;
            }).join('');
            return;
        }

        const counts = state.taxonomyCounts?.brands || {};
        const filtered = allBrands.filter((name) => {
            if (q && !name.toLowerCase().includes(q)) return false;
            const cnt = counts[name.toLowerCase()] || 0;
            const logoUrl = getBrandLogoUrl(name);
            if (filterMode === 'in_use' && cnt === 0) return false;
            if (filterMode === 'has_logo' && !logoUrl) return false;
            return true;
        });

        if (pill) pill.textContent = `${allBrands.length} Brands Registered`;

        if (!filtered.length) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <h3>No Brands Found</h3>
                    <p>${q ? `No brands matched "${escapeHtml(q)}".` : 'No brands match this filter.'}</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = filtered.map((name, animIdx) => {
            const origIdx = allBrands.indexOf(name);
            const cnt = counts[name.toLowerCase()] || 0;
            const logoUrl = getBrandLogoUrl(name);
            return `
                <article class="brand-showcase-card" style="animation-delay:${Math.min(animIdx, 12) * 20}ms" onclick="openTaxonomyDetailModal('brand', ${origIdx})" role="button" tabindex="0" onkeydown="if(event.key==='Enter')openTaxonomyDetailModal('brand', ${origIdx})" title="Click to view ${escapeHtml(name)} products">
                    ${logoUrl
                        ? `<div class="brand-showcase-logo"><img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(name)}" loading="lazy" onerror="this.parentElement.innerHTML='${escapeHtml(name.charAt(0).toUpperCase())}'" /></div>`
                        : `<div class="brand-showcase-logo brand-showcase-logo-empty">${escapeHtml(name.charAt(0).toUpperCase())}</div>`
                    }
                    <div class="brand-showcase-name">${escapeHtml(name)}</div>
                    <span class="count-pill ${cnt === 0 ? 'zero' : ''}">${cnt} product${cnt === 1 ? '' : 's'}</span>
                </article>
            `;
        }).join('');
    }

    function bindSecretAdminTrigger() {
        const mark = document.getElementById('secret-admin-trigger');
        if (mark && !mark.dataset.secretBound) {
            mark.dataset.secretBound = '1';
            const startHold = () => {
                clearTimeout(brandHoldTimer);
                mark.classList.add('secret-holding');
                brandHoldTimer = setTimeout(() => {
                    mark.classList.remove('secret-holding');
                    secretJustTriggered = true;
                    brandTapCount = 0;
                    openSecretAdminGate();
                }, 1150);
            };
            const cancelHold = () => {
                clearTimeout(brandHoldTimer);
                mark.classList.remove('secret-holding');
            };
            mark.addEventListener('pointerdown', startHold);
            mark.addEventListener('pointerup', cancelHold);
            mark.addEventListener('pointerleave', cancelHold);
            mark.addEventListener('pointercancel', cancelHold);
        }

        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.altKey) && e.shiftKey && String(e.key || '').toLowerCase() === 'a') {
                e.preventDefault();
                openSecretAdminGate();
            }
        });

        // Also support secret #admin hash or ?admin=1
        const h = String(window.location.hash || '').toLowerCase();
        const q = new URLSearchParams(window.location.search);
        if (h === '#admin' || q.get('admin') === '1') {
            try { window.history.replaceState({}, document.title, window.location.pathname); } catch (e) {}
            setTimeout(() => openSecretAdminGate(), 250);
        }
    }

    function openSecretAdminGate() {
        if (state.adminSession?.session_type === 'panel' || hasAdminService('admin_panel_access')) {
            if (state.adminSession?.session_type === 'panel') {
                openAdminPanelModal();
                return;
            }
        }
        const errEl = document.getElementById('panel-gate-error');
        if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }
        const passEl = document.getElementById('panel-gate-pass');
        if (passEl) passEl.value = '';
        window.openModal('panel-gate-modal');
        setTimeout(() => document.getElementById('panel-gate-user')?.focus(), 100);
    }

    window.submitPanelGateLogin = async function submitPanelGateLogin(e) {
        e.preventDefault();
        const userEl = document.getElementById('panel-gate-user');
        const passEl = document.getElementById('panel-gate-pass');
        const errEl = document.getElementById('panel-gate-error');
        const btn = document.getElementById('panel-gate-submit-btn');
        if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }
        btn.disabled = true;
        btn.textContent = 'Verifying...';

        try {
            const { data: res } = await supaFetch('/rest/v1/rpc/admin_panel_login', {
                method: 'POST',
                useAnon: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    p_username: (userEl?.value || '').trim(),
                    p_password: passEl?.value || ''
                })
            });
            if (res && res.ok && res.token) {
                saveAdminSession({
                    token: res.token,
                    session_type: 'panel',
                    panel_username: res.panel_username || 'adminpanel',
                    admin: res.admin
                });
                if (passEl) passEl.value = '';
                window.closeModal('panel-gate-modal');
                renderAuthNavbarButton();
                updateAccessControlledUI();
                openAdminPanelModal();
                showToast('Admin Control Panel unlocked!');
            } else {
                throw new Error((res && res.message) || 'Access denied');
            }
        } catch (err) {
            const msg = String(err.message || '');
            const hint = (err.status === 404 || msg.includes('admin_panel_login'))
                ? 'Database Admin schema not installed yet. Run sl-product-facts/supabase-admin-auth.sql in Supabase SQL Editor first.'
                : msg;
            if (errEl) {
                errEl.style.display = 'block';
                errEl.textContent = hint;
            }
        } finally {
            btn.disabled = false;
            btn.textContent = 'Unlock Admin Panel';
        }
    };

    // ================= SITE CONFIG & CUSTOMIZER ENGINE =================
    async function loadSiteConfigFromDB() {
        const cfg = getConfig();
        applySiteConfigToDOM(true);
        if (!cfg.isConfigured) return;
        try {
            const { data } = await supaFetch('/rest/v1/sl_site_config?id=eq.main&select=config&limit=1', {
                method: 'GET',
                useAnon: true
            });
            if (Array.isArray(data) && data[0] && data[0].config) {
                state.siteConfig = mergeSiteConfig(data[0].config);
                try { localStorage.setItem(LS_SITE_CONFIG_KEY, JSON.stringify(state.siteConfig)); } catch (e) {}
                applySiteConfigToDOM(false);
            }
        } catch (e) {}
    }

    function applyAccentColorTheme(presetKey, customHex) {
        const root = document.documentElement;
        let p = ACCENT_PRESETS[presetKey] || ACCENT_PRESETS.emerald;
        if (presetKey === 'custom' && /^#[0-9a-f]{6}$/i.test(String(customHex || ''))) {
            p = { primary: customHex, bright: customHex, secondary: customHex, tertiary: '#6366f1' };
        }
        root.style.setProperty('--accent-emerald', p.primary);
        root.style.setProperty('--accent-emerald-bright', p.bright);
        root.style.setProperty('--grad-brand', `linear-gradient(135deg, ${p.primary} 0%, ${p.secondary} 55%, ${p.tertiary} 100%)`);
    }

    function applySiteConfigToDOM(isBoot = false) {
        const c = state.siteConfig || DEFAULT_SITE_CONFIG;
        if (isBoot && !localStorage.getItem(LS_THEME_KEY)) {
            applyTheme(c.default_theme === 'light' ? 'light' : 'dark');
        }
        applyAccentColorTheme(c.accent_preset || 'emerald', c.custom_accent_hex);

        const setTxt = (id, val) => { const el = document.getElementById(id); if (el && val !== undefined) el.textContent = val; };
        setTxt('site-brand-desktop', c.site_name || 'SL Product Facts');
        setTxt('site-brand-mobile', (c.site_name || 'SL Facts').slice(0, 14));
        setTxt('site-brand-badge', c.brand_badge || '1-Way API');
        setTxt('site-brand-sub', c.brand_sub || 'SL Retail Barcode Registry');
        setTxt('site-hero-pill', c.hero_pill || DEFAULT_SITE_CONFIG.hero_pill);
        setTxt('site-hero-subtitle', c.hero_subtitle || DEFAULT_SITE_CONFIG.hero_subtitle);

        const titleEl = document.getElementById('site-hero-title');
        if (titleEl) {
            const rawTitle = String(c.hero_title || DEFAULT_SITE_CONFIG.hero_title).trim();
            const words = rawTitle.split(/\s+/);
            if (words.length >= 4) {
                const lead = words.slice(0, -3).join(' ');
                const tail = words.slice(-3).join(' ');
                titleEl.innerHTML = `${escapeHtml(lead)} <span class="gradient-text">${escapeHtml(tail)}</span>`;
            } else {
                titleEl.innerHTML = `<span class="gradient-text">${escapeHtml(rawTitle)}</span>`;
            }
        }

        const searchInp = document.getElementById('search-input');
        if (searchInp) searchInp.placeholder = c.search_placeholder || DEFAULT_SITE_CONFIG.search_placeholder;

        const footerLeft = document.getElementById('site-footer-left');
        if (footerLeft) {
            footerLeft.innerHTML = `<strong style="color: var(--text-primary);">${escapeHtml(c.site_name || 'SL Product Facts')}</strong> &mdash; ${escapeHtml(c.footer_text || '')}`;
        }

        const toggleDisp = (id, show, disp = '') => {
            const el = document.getElementById(id);
            if (el) el.style.display = show ? disp : 'none';
        };
        toggleDisp('stats-grid', c.show_stats !== false);
        toggleDisp('nav-api-btn', c.show_api_btn !== false);
        toggleDisp('theme-toggle-btn', c.show_theme_toggle !== false);
        toggleDisp('search-scan-btn', c.show_scanner !== false);

        // Announcement Banner
        const annBar = document.getElementById('site-announcement-bar');
        if (annBar) {
            const ann = c.announcement || {};
            if (ann.enabled && String(ann.text || '').trim()) {
                annBar.className = `announcement-bar ${ann.style || 'info'}`;
                const ctaHtml = (ann.cta_label && ann.cta_url && /^https?:\/\//i.test(ann.cta_url))
                    ? `<a class="announcement-cta" href="${escapeHtml(ann.cta_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ann.cta_label)}</a>`
                    : '';
                annBar.innerHTML = `<span>${escapeHtml(ann.text)}</span>${ctaHtml}`;
                annBar.style.display = 'flex';
            } else {
                annBar.style.display = 'none';
            }
        }

        // Custom Nav Links
        const navLinksEl = document.getElementById('custom-nav-links');
        if (navLinksEl) {
            const links = (c.custom_nav_links || []).filter((l) => l && l.label && /^https?:\/\//i.test(String(l.url || '')));
            navLinksEl.innerHTML = links.map((l) =>
                `<a class="custom-nav-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}</a>`
            ).join('');
        }

        // Custom Sections
        renderPublicCustomSections();

        // Populate POS Unit dropdowns
        populateUnitsSelects();
        updateAccessControlledUI();
    }

    function populateUnitsSelects() {
        const units = (state.siteConfig && Array.isArray(state.siteConfig.custom_units) && state.siteConfig.custom_units.length)
            ? state.siteConfig.custom_units
            : DEFAULT_SITE_CONFIG.custom_units;
        ['f-unit', 'e-unit'].forEach((id) => {
            const sel = document.getElementById(id);
            if (!sel) return;
            const prev = sel.value || units[0];
            sel.innerHTML = units.map((u) => `<option value="${escapeHtml(u)}">${escapeHtml(u)}</option>`).join('');
            sel.value = units.includes(prev) ? prev : units[0];
            refreshPremiumSelect(sel);
        });
    }

    function renderPublicCustomSections() {
        const topEl = document.getElementById('custom-sections-top');
        const botEl = document.getElementById('custom-sections-bottom');
        const list = (state.siteConfig.custom_sections || []).filter((s) => s && s.visible !== false && s.title);

        const buildCards = (items) => items.map((s) => {
            const hasBtn = s.btn_label && s.btn_url && /^https?:\/\//i.test(s.btn_url);
            return `
                <article class="custom-section-card">
                    ${s.badge ? `<span class="custom-section-badge">${escapeHtml(s.badge)}</span>` : ''}
                    <h3>${escapeHtml(s.title)}</h3>
                    <p>${escapeHtml(s.body || '')}</p>
                    ${hasBtn ? `<div style="margin-top:auto; padding-top:6px;"><a class="btn btn-ghost btn-compact" href="${escapeHtml(s.btn_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.btn_label)} &rarr;</a></div>` : ''}
                </article>
            `;
        }).join('');

        const topItems = list.filter((s) => s.placement === 'top');
        const botItems = list.filter((s) => s.placement !== 'top');

        if (topEl) {
            topEl.innerHTML = buildCards(topItems);
            topEl.style.display = topItems.length ? 'grid' : 'none';
        }
        if (botEl) {
            botEl.innerHTML = buildCards(botItems);
            botEl.style.display = botItems.length ? 'grid' : 'none';
        }
    }

    function updateAccessControlledUI() {
        const wsBtn = document.getElementById('nav-workspace-btn');
        if (wsBtn) {
            wsBtn.style.display = hasAnyWorkspaceService() ? 'inline-flex' : 'none';
        }
        const addBtn = document.getElementById('nav-add-btn');
        if (addBtn) {
            const perm = canUserAddProduct();
            addBtn.style.display = (perm.allowed || perm.reason === 'login_required') ? 'inline-flex' : 'none';
            addBtn.title = perm.reason === 'login_required' ? 'Sign in to add products' : 'Add Product';
        }
        populateCategorySelect(document.getElementById('f-category')?.value || state.categories[0] || 'General', 'f-category');
        populateCategorySelect(document.getElementById('e-category')?.value || state.categories[0] || 'General', 'e-category');
        populateBrandSelect(document.getElementById('f-brand')?.value || '', 'f-brand');
        populateBrandSelect(document.getElementById('e-brand')?.value || '', 'e-brand');

        const canAddCat = canUserAddCategory().allowed;
        const canAddBrand = canUserAddBrand().allowed;
        document.querySelectorAll('button[onclick*="toggleNewCategoryInput(true"]').forEach((b) => {
            b.style.display = canAddCat ? 'inline-flex' : 'none';
        });
        document.querySelectorAll('button[onclick*="toggleNewBrandInput(true"]').forEach((b) => {
            b.style.display = canAddBrand ? 'inline-flex' : 'none';
        });
        updateDirectoryActionButtons();
    }

    // ================= FULL MULTI-TAB ADMIN WEB PAGE CONTROLLER =================
    function isAdminPanelPageOpen() {
        return document.body.classList.contains('admin-page-active');
    }

    window.closeAdminPanelPage = function closeAdminPanelPage() {
        document.body.classList.remove('admin-page-active');
        const page = document.getElementById('admin-panel-page');
        if (page) page.style.display = 'none';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.openAdminPanelModal = async function openAdminPanelModal(initialTab = null) {
        if (!state.adminSession?.token) {
            openSecretAdminGate();
            return;
        }
        if (document.body.classList.contains('brands-page-active')) {
            window.closeBrandsPage();
        }
        const adm = state.adminSession.admin || {};
        const ident = document.getElementById('admin-shell-identity');
        if (ident) {
            ident.textContent = `${adm.display_name || adm.username} (@${adm.username}) • ${adm.role_label || 'Admin'}`;
        }

        const tabs = getVisibleAdminTabs();
        if (!tabs.length) {
            showToast('No management services are enabled for this account.', 'warn');
            return;
        }
        if (initialTab && tabs.some((t) => t.key === initialTab)) {
            state.adminPanelTab = initialTab;
        } else if (!tabs.some((t) => t.key === state.adminPanelTab)) {
            state.adminPanelTab = tabs[0].key;
        }

        renderAdminSidebar();
        const page = document.getElementById('admin-panel-page');
        if (page) page.style.display = 'flex';
        document.body.classList.add('admin-page-active');
        window.scrollTo({ top: 0, behavior: 'instant' });
        await renderActiveAdminPane();
    };

    function getVisibleAdminTabs() {
        const adm = state.adminSession?.admin || {};
        const isSuper = Boolean(adm.is_super_admin);
        const allTabs = [
            { key: 'overview', label: 'Overview', show: isSuper || hasAdminService('admin_panel_access') },
            { key: 'access', label: 'Access Rules', show: isSuper || hasAdminService('access_controls') },
            { key: 'taxonomy', label: 'Categories & Brands', show: isSuper || hasAdminService('category_add') || hasAdminService('category_edit') || hasAdminService('category_delete') || hasAdminService('brand_add') || hasAdminService('brand_edit') || hasAdminService('brand_delete') },
            { key: 'products', label: 'Products & Reports', show: isSuper || hasAdminService('product_edit') || hasAdminService('product_delete') || hasAdminService('product_verify') || hasAdminService('reports_manage') },
            { key: 'customizer', label: 'Site Customizer', show: isSuper || hasAdminService('site_customize') },
            { key: 'admins', label: 'Admin Users', show: isSuper || hasAdminService('manage_admins') },
            { key: 'security', label: 'Security & Logins', show: isSuper || (adm.has_password !== false && hasAdminService('admin_panel_access')) }
        ];
        return allTabs.filter((t) => t.show);
    }

    function renderAdminSidebar() {
        const sidebar = document.getElementById('admin-sidebar-tabs');
        if (!sidebar) return;
        const tabs = getVisibleAdminTabs();
        const pendingReports = (state.adminReportsCache || []).filter((r) => r.status === 'pending').length;
        sidebar.innerHTML = tabs.map((t) => {
            const active = state.adminPanelTab === t.key ? 'active' : '';
            const badge = (t.key === 'products' && pendingReports > 0)
                ? `<span class="admin-nav-badge">${pendingReports}</span>`
                : '';
            return `<button type="button" class="admin-nav-btn ${active}" onclick="switchAdminPanelTab('${t.key}')"><span>${escapeHtml(t.label)}</span>${badge}</button>`;
        }).join('');
    }

    window.switchAdminPanelTab = async function switchAdminPanelTab(tabKey) {
        state.adminPanelTab = tabKey;
        renderAdminSidebar();
        await renderActiveAdminPane();
    };

    async function renderActiveAdminPane() {
        const pane = document.getElementById('admin-main-pane');
        if (!pane) return;
        pane.innerHTML = '<div class="admin-pane-enter"><div class="skeleton" style="height:180px;"></div></div>';

        const tab = state.adminPanelTab;
        if (tab === 'overview') return renderAdminOverviewPane(pane);
        if (tab === 'access') return renderAdminAccessPane(pane);
        if (tab === 'taxonomy') return renderAdminTaxonomyPane(pane);
        if (tab === 'products') return renderAdminProductsPane(pane);
        if (tab === 'customizer') return renderAdminCustomizerPane(pane);
        if (tab === 'admins') return renderAdminUsersPane(pane);
        if (tab === 'security') return renderAdminSecurityPane(pane);
    }

    async function renderAdminOverviewPane(pane) {
        await loadCategoriesFromDB();
        const c = state.siteConfig;
        const audLabel = (aud) => (
            aud === 'admin_only' ? 'Admin Users Only' :
            aud === 'logged_in' ? 'Logged-in Users Only' :
            aud === 'guest_only' ? 'Unlogged Guest Users Only' :
            'All Users (Login + Guests)'
        );
        pane.innerHTML = `
            <div class="admin-pane-enter">
                <div class="admin-section-head">
                    <div>
                        <h3>Control Center Overview</h3>
                        <p>Live status of SL Product Facts, access rules, and taxonomy counts.</p>
                    </div>
                    <button type="button" class="btn btn-ghost btn-compact" onclick="refreshAll(); renderActiveAdminPane();">Refresh Data</button>
                </div>

                <div class="admin-kpi-grid">
                    <div class="admin-kpi-card"><small>Products Loaded</small><strong>${document.getElementById('stat-total')?.textContent || '—'}</strong></div>
                    <div class="admin-kpi-card"><small>Categories</small><strong>${state.categories.length}</strong></div>
                    <div class="admin-kpi-card"><small>Brands</small><strong>${state.brands.length}</strong></div>
                    <div class="admin-kpi-card"><small>Custom Blocks</small><strong>${(c.custom_sections || []).length}</strong></div>
                </div>

                <div class="admin-card-box">
                    <h4>Current Public Permissions</h4>
                    <div class="admin-list-stack">
                        <div class="admin-row-card">
                            <div class="admin-row-main">
                                <div class="admin-row-title">Product Add <span class="badge ${c.allow_product_add !== false ? 'badge-verified' : 'badge-source'}">${c.allow_product_add !== false ? 'ON' : 'OFF'}</span></div>
                                <div class="admin-row-sub">Enabled for: <strong>${escapeHtml(audLabel(c.product_add_audience))}</strong></div>
                            </div>
                            <button type="button" class="btn btn-ghost btn-compact" onclick="switchAdminPanelTab('access')">Configure</button>
                        </div>
                        <div class="admin-row-card">
                            <div class="admin-row-main">
                                <div class="admin-row-title">Product Edit <span class="badge ${c.allow_product_edit !== false ? 'badge-verified' : 'badge-source'}">${c.allow_product_edit !== false ? 'ON' : 'OFF'}</span></div>
                                <div class="admin-row-sub">Enabled for: <strong>${escapeHtml(audLabel(c.product_edit_audience))}</strong></div>
                            </div>
                            <button type="button" class="btn btn-ghost btn-compact" onclick="switchAdminPanelTab('access')">Configure</button>
                        </div>
                        <div class="admin-row-card">
                            <div class="admin-row-main">
                                <div class="admin-row-title">Category Add (+ New &amp; Directory) <span class="badge ${c.allow_inline_category_add !== false ? 'badge-verified' : 'badge-source'}">${c.allow_inline_category_add !== false ? 'ON' : 'OFF'}</span></div>
                                <div class="admin-row-sub">Enabled for: <strong>${escapeHtml(audLabel(c.category_add_audience || 'all'))}</strong></div>
                            </div>
                            <button type="button" class="btn btn-ghost btn-compact" onclick="switchAdminPanelTab('access')">Configure</button>
                        </div>
                        <div class="admin-row-card">
                            <div class="admin-row-main">
                                <div class="admin-row-title">Category Edit <span class="badge ${c.allow_category_edit !== false ? 'badge-verified' : 'badge-source'}">${c.allow_category_edit !== false ? 'ON' : 'OFF'}</span></div>
                                <div class="admin-row-sub">Enabled for: <strong>${escapeHtml(audLabel(c.category_edit_audience || 'admin_only'))}</strong></div>
                            </div>
                            <button type="button" class="btn btn-ghost btn-compact" onclick="switchAdminPanelTab('access')">Configure</button>
                        </div>
                        <div class="admin-row-card">
                            <div class="admin-row-main">
                                <div class="admin-row-title">Brand Add (+ New &amp; Directory) <span class="badge ${c.allow_inline_brand_add !== false ? 'badge-verified' : 'badge-source'}">${c.allow_inline_brand_add !== false ? 'ON' : 'OFF'}</span></div>
                                <div class="admin-row-sub">Enabled for: <strong>${escapeHtml(audLabel(c.brand_add_audience || 'all'))}</strong></div>
                            </div>
                            <button type="button" class="btn btn-ghost btn-compact" onclick="switchAdminPanelTab('access')">Configure</button>
                        </div>
                        <div class="admin-row-card">
                            <div class="admin-row-main">
                                <div class="admin-row-title">Brand Edit &amp; Logos <span class="badge ${c.allow_brand_edit !== false ? 'badge-verified' : 'badge-source'}">${c.allow_brand_edit !== false ? 'ON' : 'OFF'}</span></div>
                                <div class="admin-row-sub">Enabled for: <strong>${escapeHtml(audLabel(c.brand_edit_audience || 'admin_only'))}</strong></div>
                            </div>
                            <button type="button" class="btn btn-ghost btn-compact" onclick="switchAdminPanelTab('access')">Configure</button>
                        </div>
                    </div>
                </div>

                <div class="admin-card-box">
                    <h4>Supabase Google Sign-In Setup Checklist</h4>
                    <p style="margin:0; font-size:0.82rem; color:var(--text-secondary); line-height:1.6;">
                        1. Run <code>sl-product-facts/supabase-admin-auth.sql</code> once in Supabase SQL Editor.<br>
                        2. In Supabase Dashboard &rarr; <strong>Authentication &rarr; Providers &rarr; Google</strong>, enable Google and add your OAuth Client ID/Secret.<br>
                        3. Under <strong>Authentication &rarr; URL Configuration</strong>, add your hosted website URL to <strong>Redirect URLs</strong>.
                    </p>
                </div>
            </div>
        `;
    }

    function renderAdminAccessPane(pane) {
        const c = state.siteConfig;
        pane.innerHTML = `
            <div class="admin-pane-enter">
                <div class="admin-section-head">
                    <div>
                        <h3>Product Add &amp; Edit Access Rules</h3>
                        <p>Control whether visitors can add or edit products, and choose who gets access.</p>
                    </div>
                </div>

                <form onsubmit="saveAdminAccessRules(event)" class="admin-list-stack">
                    <div class="admin-card-box">
                        <h4>1. Product Add Controls</h4>
                        <label class="admin-switch-row" for="cfg-allow-add" style="margin-bottom:12px;">
                            <span>
                                <strong>Enable Product Add</strong>
                                <small>Turn OFF to disable public product additions completely (Admins can still add)</small>
                            </span>
                            <span class="sl-switch">
                                <input type="checkbox" id="cfg-allow-add" ${c.allow_product_add !== false ? 'checked' : ''} />
                                <span class="sl-switch-slider"></span>
                            </span>
                        </label>
                        <div class="form-group">
                            <label for="cfg-add-audience">Who can Add Products?</label>
                            <select id="cfg-add-audience" class="form-control">
                                <option value="all" ${c.product_add_audience === 'all' ? 'selected' : ''}>Both (Login Users + New / Unlogged Users)</option>
                                <option value="logged_in" ${c.product_add_audience === 'logged_in' ? 'selected' : ''}>Logged-in Users Only</option>
                                <option value="guest_only" ${c.product_add_audience === 'guest_only' ? 'selected' : ''}>New / Unlogged Users Only (Guests)</option>
                                <option value="admin_only" ${c.product_add_audience === 'admin_only' ? 'selected' : ''}>Admin Users Only</option>
                            </select>
                        </div>
                    </div>

                    <div class="admin-card-box">
                        <h4>2. Product Edit Controls</h4>
                        <label class="admin-switch-row" for="cfg-allow-edit" style="margin-bottom:12px;">
                            <span>
                                <strong>Enable Product Edit</strong>
                                <small>Turn OFF to block all user edits across the catalog (Admins can still edit)</small>
                            </span>
                            <span class="sl-switch">
                                <input type="checkbox" id="cfg-allow-edit" ${c.allow_product_edit !== false ? 'checked' : ''} />
                                <span class="sl-switch-slider"></span>
                            </span>
                        </label>
                        <div class="form-group">
                            <label for="cfg-edit-audience">Who can Edit Products?</label>
                            <select id="cfg-edit-audience" class="form-control">
                                <option value="all" ${c.product_edit_audience === 'all' ? 'selected' : ''}>Both (Login Users + New / Unlogged Users)</option>
                                <option value="logged_in" ${c.product_edit_audience === 'logged_in' ? 'selected' : ''}>Logged-in Users Only</option>
                                <option value="guest_only" ${c.product_edit_audience === 'guest_only' ? 'selected' : ''}>New / Unlogged Users Only (Guests)</option>
                                <option value="admin_only" ${c.product_edit_audience === 'admin_only' ? 'selected' : ''}>Admin Users Only</option>
                            </select>
                        </div>
                    </div>

                    <div class="admin-card-box">
                        <h4>3. Category Add &amp; Edit Controls</h4>
                        <label class="admin-switch-row" for="cfg-inline-cat" style="margin-bottom:12px;">
                            <span>
                                <strong>Enable Category Add</strong>
                                <small>Shows "+ New" in Add/Edit Product and "+ Add Category" in Directory</small>
                            </span>
                            <span class="sl-switch">
                                <input type="checkbox" id="cfg-inline-cat" ${c.allow_inline_category_add !== false ? 'checked' : ''} />
                                <span class="sl-switch-slider"></span>
                            </span>
                        </label>
                        <div class="form-group" style="margin-bottom:14px;">
                            <label for="cfg-cat-add-audience">Who can Add Categories?</label>
                            <select id="cfg-cat-add-audience" class="form-control">
                                <option value="all" ${(c.category_add_audience || 'all') === 'all' ? 'selected' : ''}>Both (Login Users + New / Unlogged Users)</option>
                                <option value="logged_in" ${c.category_add_audience === 'logged_in' ? 'selected' : ''}>Logged-in Users Only</option>
                                <option value="guest_only" ${c.category_add_audience === 'guest_only' ? 'selected' : ''}>New / Unlogged Users Only (Guests)</option>
                                <option value="admin_only" ${c.category_add_audience === 'admin_only' ? 'selected' : ''}>Admin Users Only</option>
                            </select>
                        </div>

                        <label class="admin-switch-row" for="cfg-allow-cat-edit" style="margin-bottom:12px;">
                            <span>
                                <strong>Enable Category Edit</strong>
                                <small>Allow renaming categories and customizing short filter labels</small>
                            </span>
                            <span class="sl-switch">
                                <input type="checkbox" id="cfg-allow-cat-edit" ${c.allow_category_edit !== false ? 'checked' : ''} />
                                <span class="sl-switch-slider"></span>
                            </span>
                        </label>
                        <div class="form-group">
                            <label for="cfg-cat-edit-audience">Who can Edit Categories?</label>
                            <select id="cfg-cat-edit-audience" class="form-control">
                                <option value="all" ${c.category_edit_audience === 'all' ? 'selected' : ''}>Both (Login Users + New / Unlogged Users)</option>
                                <option value="logged_in" ${c.category_edit_audience === 'logged_in' ? 'selected' : ''}>Logged-in Users Only</option>
                                <option value="guest_only" ${c.category_edit_audience === 'guest_only' ? 'selected' : ''}>New / Unlogged Users Only (Guests)</option>
                                <option value="admin_only" ${(c.category_edit_audience || 'admin_only') === 'admin_only' ? 'selected' : ''}>Admin Users Only</option>
                            </select>
                        </div>
                    </div>

                    <div class="admin-card-box">
                        <h4>4. Brand Add, Edit &amp; Logo Controls</h4>
                        <label class="admin-switch-row" for="cfg-inline-brand" style="margin-bottom:12px;">
                            <span>
                                <strong>Enable Brand Add</strong>
                                <small>Shows "+ New" in Add/Edit Product and "+ Add Brand" in Directory</small>
                            </span>
                            <span class="sl-switch">
                                <input type="checkbox" id="cfg-inline-brand" ${c.allow_inline_brand_add !== false ? 'checked' : ''} />
                                <span class="sl-switch-slider"></span>
                            </span>
                        </label>
                        <div class="form-group" style="margin-bottom:14px;">
                            <label for="cfg-brand-add-audience">Who can Add Brands?</label>
                            <select id="cfg-brand-add-audience" class="form-control">
                                <option value="all" ${(c.brand_add_audience || 'all') === 'all' ? 'selected' : ''}>Both (Login Users + New / Unlogged Users)</option>
                                <option value="logged_in" ${c.brand_add_audience === 'logged_in' ? 'selected' : ''}>Logged-in Users Only</option>
                                <option value="guest_only" ${c.brand_add_audience === 'guest_only' ? 'selected' : ''}>New / Unlogged Users Only (Guests)</option>
                                <option value="admin_only" ${c.brand_add_audience === 'admin_only' ? 'selected' : ''}>Admin Users Only</option>
                            </select>
                        </div>

                        <label class="admin-switch-row" for="cfg-allow-brand-edit" style="margin-bottom:12px;">
                            <span>
                                <strong>Enable Brand Edit / Logo</strong>
                                <small>Allow renaming brands and uploading/removing brand logos (Admins with Edit Brands access can always edit)</small>
                            </span>
                            <span class="sl-switch">
                                <input type="checkbox" id="cfg-allow-brand-edit" ${c.allow_brand_edit !== false ? 'checked' : ''} />
                                <span class="sl-switch-slider"></span>
                            </span>
                        </label>
                        <div class="form-group">
                            <label for="cfg-brand-edit-audience">Who can Edit Brands &amp; Logos?</label>
                            <select id="cfg-brand-edit-audience" class="form-control">
                                <option value="all" ${c.brand_edit_audience === 'all' ? 'selected' : ''}>Both (Login Users + New / Unlogged Users)</option>
                                <option value="logged_in" ${c.brand_edit_audience === 'logged_in' ? 'selected' : ''}>Logged-in Users Only</option>
                                <option value="guest_only" ${c.brand_edit_audience === 'guest_only' ? 'selected' : ''}>New / Unlogged Users Only (Guests)</option>
                                <option value="admin_only" ${(c.brand_edit_audience || 'admin_only') === 'admin_only' ? 'selected' : ''}>Admin Users Only</option>
                            </select>
                        </div>
                    </div>

                    <div class="admin-card-box">
                        <h4>5. Issue Reports</h4>
                        <div class="admin-list-stack">
                            <label class="admin-switch-row" for="cfg-login-report">
                                <span>
                                    <strong>Require Google Login for Issue Reports</strong>
                                    <small>Only signed-in users can submit correction reports</small>
                                </span>
                                <span class="sl-switch">
                                    <input type="checkbox" id="cfg-login-report" ${c.require_login_for_report === true ? 'checked' : ''} />
                                    <span class="sl-switch-slider"></span>
                                </span>
                            </label>
                        </div>
                    </div>

                    <div style="display:flex; justify-content:flex-end;">
                        <button type="submit" class="btn btn-primary" id="save-access-btn">Save Access Rules</button>
                    </div>
                </form>
            </div>
        `;
        pane.querySelectorAll('select.form-control').forEach(initPremiumSelect);
    }

    window.saveAdminAccessRules = async function saveAdminAccessRules(e) {
        e.preventDefault();
        const btn = document.getElementById('save-access-btn');
        if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }
        try {
            const patch = {
                allow_product_add: Boolean(document.getElementById('cfg-allow-add')?.checked),
                product_add_audience: document.getElementById('cfg-add-audience')?.value || 'all',
                allow_product_edit: Boolean(document.getElementById('cfg-allow-edit')?.checked),
                product_edit_audience: document.getElementById('cfg-edit-audience')?.value || 'all',
                allow_inline_category_add: Boolean(document.getElementById('cfg-inline-cat')?.checked),
                category_add_audience: document.getElementById('cfg-cat-add-audience')?.value || 'all',
                allow_category_edit: Boolean(document.getElementById('cfg-allow-cat-edit')?.checked),
                category_edit_audience: document.getElementById('cfg-cat-edit-audience')?.value || 'admin_only',
                allow_inline_brand_add: Boolean(document.getElementById('cfg-inline-brand')?.checked),
                brand_add_audience: document.getElementById('cfg-brand-add-audience')?.value || 'all',
                allow_brand_edit: Boolean(document.getElementById('cfg-allow-brand-edit')?.checked),
                brand_edit_audience: document.getElementById('cfg-brand-edit-audience')?.value || 'admin_only',
                require_login_for_report: Boolean(document.getElementById('cfg-login-report')?.checked)
            };
            await saveSiteConfigPatch(patch);
            showToast('Access rules saved globally!');
        } catch (err) {
            showToast(`Save failed: ${err.message}`, 'error');
        } finally {
            if (btn) { btn.disabled = false; btn.textContent = 'Save Access Rules'; }
        }
    };

    async function saveSiteConfigPatch(patch) {
        const { data: res } = await supaFetch('/rest/v1/rpc/admin_save_site_config', {
            method: 'POST',
            useAnon: true,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                p_token: state.adminSession.token,
                p_config: patch
            })
        });
        if (!res || !res.ok) {
            throw new Error((res && res.message) || 'Failed to save configuration');
        }
        state.siteConfig = mergeSiteConfig(res.config || { ...state.siteConfig, ...patch });
        try { localStorage.setItem(LS_SITE_CONFIG_KEY, JSON.stringify(state.siteConfig)); } catch (e) {}
        applySiteConfigToDOM(false);
    }

    // ================= CATEGORIES & BRANDS MANAGER (WITH PROTECTED DELETE & SEARCH) =================
    function renderAdminTaxonomyRows() {
        const box = document.getElementById('admin-taxonomy-list');
        if (!box) return;
        const isCats = state.adminTaxSubTab === 'categories';
        const items = isCats ? state.categories : state.brands;
        const countsMap = isCats ? state.taxonomyCounts.categories : state.taxonomyCounts.brands;
        const q = String(state.adminTaxSearch || '').trim().toLowerCase();

        const filtered = items
            .map((name, idx) => ({ name, idx }))
            .filter(({ name }) => {
                if (!q) return true;
                const shortLbl = isCats ? (state.categoryShortLabels[name] || '') : '';
                return name.toLowerCase().includes(q) || shortLbl.toLowerCase().includes(q);
            });

        const clearBtn = document.getElementById('admin-tax-search-clear');
        if (clearBtn) clearBtn.style.display = q ? 'inline-flex' : 'none';

        if (!filtered.length) {
            box.innerHTML = `<div class="admin-card-box" style="grid-column: 1 / -1; text-align:center; color:var(--text-muted); padding:24px;">No ${isCats ? 'categories' : 'brands'} matched "<strong>${escapeHtml(state.adminTaxSearch)}</strong>".</div>`;
            return;
        }

        box.className = 'brands-page-grid admin-tax-catalog-grid';
        box.innerHTML = filtered.map(({ name, idx }, animIdx) => {
            const cnt = countsMap[name.toLowerCase()] || 0;
            const shortLbl = isCats ? (state.categoryShortLabels[name] || '') : '';
            const logoUrl = !isCats ? getBrandLogoUrl(name) : '';
            const kind = isCats ? 'category' : 'brand';
            const initial = escapeHtml(name.charAt(0).toUpperCase());
            const visual = !isCats
                ? (logoUrl
                    ? `<div class="brand-showcase-logo"><img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(name)}" loading="lazy" onerror="this.parentElement.innerHTML='${initial}'" /></div>`
                    : `<div class="brand-showcase-logo brand-showcase-logo-empty">${initial}</div>`)
                : `<div class="brand-showcase-logo brand-showcase-logo-empty tax-cat-showcase-icon">${initial}</div>`;

            return `
                <article class="brand-showcase-card admin-tax-catalog-card" style="animation-delay:${Math.min(animIdx, 12) * 20}ms" onclick="openTaxonomyDetailModal('${kind}', ${idx})" role="button" tabindex="0" onkeydown="if(event.key==='Enter')openTaxonomyDetailModal('${kind}', ${idx})" title="Click to view ${kind} details &amp; assigned products">
                    ${visual}
                    <div class="brand-showcase-name">${escapeHtml(name)}</div>
                    <div class="admin-tax-card-meta">
                        <span class="count-pill ${cnt === 0 ? 'zero' : ''}">${cnt} product${cnt === 1 ? '' : 's'}</span>
                        ${shortLbl && shortLbl !== name ? `<span class="badge badge-source">Pill: ${escapeHtml(shortLbl)}</span>` : ''}
                    </div>
                    <div class="admin-tax-card-actions">
                        ${(isCats ? hasAdminService('category_edit') : hasAdminService('brand_edit'))
                            ? `<button type="button" class="btn btn-ghost btn-compact" onclick="event.stopPropagation(); openTaxonomyModal('${kind}', 'edit', ${idx})">${!isCats ? 'Edit / Logo' : 'Edit'}</button>`
                            : ''}
                        ${(isCats ? hasAdminService('category_delete') : hasAdminService('brand_delete'))
                            ? `<button type="button" class="btn ${cnt > 0 ? 'btn-ghost' : 'btn-danger-soft'} btn-compact"
                                ${cnt > 0 ? 'title="Cannot delete: assigned to products"' : ''}
                                onclick="event.stopPropagation(); deleteTaxonomyItem('${kind}', ${idx}, ${cnt})">
                                ${cnt > 0 ? '🔒 In Use' : 'Delete'}
                            </button>`
                            : ''}
                    </div>
                </article>
            `;
        }).join('');
    }

    window.onAdminTaxonomySearch = function onAdminTaxonomySearch(val) {
        state.adminTaxSearch = val || '';
        renderAdminTaxonomyRows();
    };

    window.clearAdminTaxonomySearch = function clearAdminTaxonomySearch() {
        state.adminTaxSearch = '';
        const inp = document.getElementById('admin-tax-search');
        if (inp) {
            inp.value = '';
            inp.focus();
        }
        renderAdminTaxonomyRows();
    };

    async function renderAdminTaxonomyPane(pane) {
        await loadCategoriesFromDB();
        const canCat = hasAdminService('category_add') || hasAdminService('category_edit') || hasAdminService('category_delete');
        const canBrand = hasAdminService('brand_add') || hasAdminService('brand_edit') || hasAdminService('brand_delete');
        if (!canCat && canBrand) state.adminTaxSubTab = 'brands';
        if (canCat && !canBrand) state.adminTaxSubTab = 'categories';

        const isCats = state.adminTaxSubTab === 'categories';
        const canAddCur = isCats ? hasAdminService('category_add') : hasAdminService('brand_add');
        const curSearch = state.adminTaxSearch || '';

        pane.innerHTML = `
            <div class="admin-pane-enter">
                <div class="admin-section-head">
                    <div>
                        <h3>Categories &amp; Brands Manager</h3>
                        <p>Edit/rename or delete. Items with 1 or more assigned products are protected from deletion.</p>
                    </div>
                    ${canAddCur ? `<button type="button" class="btn btn-primary btn-compact" onclick="openTaxonomyModal('${isCats ? 'category' : 'brand'}', 'add', '')">
                        + Add ${isCats ? 'Category' : 'Brand'}
                    </button>` : ''}
                </div>

                <div class="admin-subtabs">
                    ${canCat ? `<button type="button" class="admin-subtab-btn ${isCats ? 'active' : ''}" onclick="switchAdminTaxSubTab('categories')">Categories (${state.categories.length})</button>` : ''}
                    ${canBrand ? `<button type="button" class="admin-subtab-btn ${!isCats ? 'active' : ''}" onclick="switchAdminTaxSubTab('brands')">Brands (${state.brands.length})</button>` : ''}
                </div>

                <div style="display:flex; gap:8px; align-items:center; margin-bottom:14px;">
                    <div class="auth-input-icon-wrap" style="flex:1;">
                        <span class="auth-field-icon" aria-hidden="true">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                        </span>
                        <input type="text" id="admin-tax-search" class="form-control auth-control" value="${escapeHtml(curSearch)}" placeholder="${isCats ? 'Search categories by name or short pill...' : 'Search brands by name...'}" oninput="onAdminTaxonomySearch(this.value)" />
                    </div>
                    <button type="button" id="admin-tax-search-clear" class="btn btn-ghost btn-compact" style="display:${curSearch ? 'inline-flex' : 'none'};" onclick="clearAdminTaxonomySearch()">Clear</button>
                </div>

                <div id="admin-taxonomy-list" class="brands-page-grid admin-tax-catalog-grid"></div>
            </div>
        `;
        renderAdminTaxonomyRows();
    }

    window.switchAdminTaxSubTab = function switchAdminTaxSubTab(sub) {
        state.adminTaxSubTab = sub;
        state.adminTaxSearch = '';
        renderAdminTaxonomyPane(document.getElementById('admin-main-pane'));
    };

    function resolveTaxonomyNameArg(kind, nameOrIdx) {
        if (typeof nameOrIdx === 'number' && Number.isInteger(nameOrIdx)) {
            const list = kind === 'category' ? state.categories : state.brands;
            return list[nameOrIdx] || '';
        }
        return String(nameOrIdx || '');
    }

    window.openTaxDetailLogoZoom = function openTaxDetailLogoZoom() {
        const td = state.taxDetailState;
        if (!td || td.kind !== 'brand' || !td.name) return;
        const logoUrl = getBrandLogoUrl(td.name);
        if (!logoUrl) return;
        const count = Array.isArray(td.products) ? td.products.length : 0;
        openImageZoom({
            src: logoUrl,
            title: td.name,
            subtitle: `Official Brand Logo • ${count} Assigned Product${count === 1 ? '' : 's'}`,
            isTransparent: true,
            badge: 'Brand Logo',
            isBrandLogo: true
        });
    };

    function renderTaxonomyDetailModalContent() {
        const td = state.taxDetailState;
        if (!td) return;
        const { kind, name, products, loading, query } = td;
        const isBrand = kind === 'brand';
        const logoUrl = isBrand ? getBrandLogoUrl(name) : '';
        const taxPerm = isBrand ? canUserEditBrand() : canUserEditCategory();
        const canEdit = Boolean(taxPerm.allowed || taxPerm.reason === 'login_required');
        const verifiedCount = products.filter((p) => Boolean(p.verified)).length;
        const crossSet = new Set(
            products.map((p) => String(isBrand ? (p.category || '') : (p.brand || '')).trim()).filter(Boolean)
        );

        const titleEl = document.getElementById('tax-detail-title');
        if (titleEl) titleEl.textContent = `${isBrand ? 'Brand' : 'Category'} — ${name}`;

        const heroEl = document.getElementById('tax-detail-hero');
        if (heroEl) {
            const visual = isBrand
                ? (logoUrl
                    ? `<div class="tax-detail-logo-lg" onclick="openTaxDetailLogoZoom()" title="Tap logo to zoom"><img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(name)}" /></div>`
                    : `<div class="tax-detail-logo-lg tax-detail-logo-empty">${escapeHtml(name.charAt(0).toUpperCase())}</div>`)
                : `<div class="tax-detail-logo-lg tax-detail-logo-empty" style="color:var(--accent-emerald-bright);">${escapeHtml(name.charAt(0).toUpperCase())}</div>`;

            heroEl.innerHTML = `
                <div class="tax-detail-hero-main">
                    ${visual}
                    <div style="min-width:0; flex:1;">
                        <div style="font-size:1.12rem; font-weight:800; color:var(--text-primary);">${escapeHtml(name)}</div>
                        <div class="tax-detail-kpis">
                            <span class="count-pill ${products.length === 0 ? 'zero' : ''}">${products.length} Assigned Product${products.length === 1 ? '' : 's'}</span>
                            <span class="badge badge-verified">${verifiedCount} Verified</span>
                            <span class="badge badge-source">${crossSet.size} ${isBrand ? 'Categor' + (crossSet.size === 1 ? 'y' : 'ies') : 'Brand' + (crossSet.size === 1 ? '' : 's')}</span>
                        </div>
                    </div>
                </div>
                ${canEdit ? `<button type="button" class="btn btn-ghost btn-compact" onclick="openTaxonomyModal('${kind}', 'edit', '${escapeHtml(name).replace(/'/g, "\\'")}')" title="${taxPerm?.reason === 'login_required' ? `Sign in to edit ${isBrand ? 'brands & logos' : 'categories'}` : ''}">${isBrand ? 'Edit / Logo' : 'Edit'}</button>` : ''}
            `;
        }

        const listEl = document.getElementById('tax-detail-products-list');
        const footEl = document.getElementById('tax-detail-footer-meta');
        if (!listEl) return;

        if (loading) {
            listEl.innerHTML = '<div class="admin-card-box" style="text-align:center; color:var(--text-secondary);">Loading assigned products...</div>';
            if (footEl) footEl.textContent = 'Loading...';
            return;
        }

        const q = String(query || '').trim().toLowerCase();
        const filtered = products.filter((p) => {
            if (!q) return true;
            return (
                String(p.name || '').toLowerCase().includes(q) ||
                String(p.barcode || '').toLowerCase().includes(q) ||
                String(p.category || '').toLowerCase().includes(q) ||
                String(p.brand || '').toLowerCase().includes(q)
            );
        });

        if (footEl) {
            footEl.textContent = q
                ? `Showing ${filtered.length} of ${products.length} products`
                : `${products.length} product${products.length === 1 ? '' : 's'} assigned`;
        }

        if (!filtered.length) {
            listEl.innerHTML = `
                <div class="admin-card-box" style="text-align:center; color:var(--text-muted); padding:28px 16px;">
                    ${products.length === 0
                        ? `No products are currently assigned to <strong>${escapeHtml(name)}</strong>.`
                        : `No assigned products matched "<strong>${escapeHtml(query)}</strong>".`
                    }
                </div>
            `;
            return;
        }

        listEl.innerHTML = filtered.map((p) => {
            const origIdx = products.indexOf(p);
            const thumb = safeImageUrl(p.image_url);
            const mrpStr = p.mrp ? ` • Rs. ${Number(p.mrp).toFixed(2)}` : '';
            const sizeStr = p.size ? ` • ${p.size}` : '';
            return `
                <div class="admin-row-card admin-prod-row-clickable" onclick="openTaxonomyDetailProduct(${origIdx})" role="button" tabindex="0" title="Click to view product details">
                    <div class="admin-prod-row-info">
                        <div class="admin-prod-thumb">
                            ${thumb
                                ? `<img src="${escapeHtml(thumb)}" alt="" loading="lazy" />`
                                : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>'
                            }
                        </div>
                        <div class="admin-row-main">
                            <div class="admin-row-title">
                                <span>${escapeHtml(p.name)}</span>
                                ${p.verified ? '<span class="badge badge-verified">✓ Verified</span>' : ''}
                            </div>
                            <div class="admin-row-sub">
                                <code>${escapeHtml(p.barcode)}</code> &bull; ${escapeHtml(isBrand ? (p.category || 'General') : (p.brand || 'No Brand'))}${escapeHtml(sizeStr)}${escapeHtml(mrpStr)}
                            </div>
                        </div>
                    </div>
                    <div class="admin-row-actions">
                        <span class="badge badge-source">View &rarr;</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    window.openTaxonomyDetailModal = async function openTaxonomyDetailModal(kind, nameOrIdx) {
        const name = resolveTaxonomyNameArg(kind, nameOrIdx);
        if (!name) return;

        state.taxDetailState = {
            kind,
            name,
            products: [],
            loading: true,
            query: ''
        };
        const searchEl = document.getElementById('tax-detail-search');
        if (searchEl) {
            searchEl.value = '';
            searchEl.placeholder = `Search products in ${name}...`;
        }
        renderTaxonomyDetailModalContent();
        window.openModal('taxonomy-detail-modal');

        try {
            const col = kind === 'brand' ? 'brand' : 'category';
            const cleanFilter = name.replace(/[(),*]/g, '');
            const params = new URLSearchParams();
            params.set('select', 'barcode,name,brand,category,size,unit,description,image_url,mrp,country,source,verified,created_at');
            params.set(col, `ilike.*${cleanFilter}*`);
            params.set('order', 'name.asc');
            params.set('limit', '500');
            const { data } = await supaFetch(`/rest/v1/sl_products?${params.toString()}`, { method: 'GET', useAnon: true });
            const targetLower = name.trim().toLowerCase();
            const exact = (Array.isArray(data) ? data : []).filter((row) =>
                String(row && row[col] || '').trim().toLowerCase() === targetLower
            );
            if (state.taxDetailState && state.taxDetailState.name === name && state.taxDetailState.kind === kind) {
                state.taxDetailState.products = exact;
                state.taxDetailState.loading = false;
                renderTaxonomyDetailModalContent();
            }
        } catch (err) {
            if (state.taxDetailState && state.taxDetailState.name === name) {
                state.taxDetailState.loading = false;
                renderTaxonomyDetailModalContent();
                showToast(`Could not load products: ${err.message}`, 'error');
            }
        }
    };

    window.filterTaxonomyDetailProducts = function filterTaxonomyDetailProducts(val) {
        if (!state.taxDetailState) return;
        state.taxDetailState.query = val || '';
        renderTaxonomyDetailModalContent();
    };

    window.openTaxonomyDetailProduct = function openTaxonomyDetailProduct(idx) {
        const p = state.taxDetailState?.products?.[idx];
        if (!p) return;
        renderProductDetailModal(p);
        window.openModal('detail-modal');
    };

    function updateBrandLogoButtons({ hasImage, canUndo }) {
        const aiBtn = document.getElementById('tax-ai-bg-btn');
        const undoBtn = document.getElementById('tax-undo-bg-btn');
        const clrBtn = document.getElementById('tax-brand-logo-clear');
        const showAi = state.siteConfig.show_ai_bg !== false;
        if (aiBtn) aiBtn.style.display = (hasImage && showAi) ? 'inline-flex' : 'none';
        if (undoBtn) undoBtn.style.display = canUndo ? 'inline-flex' : 'none';
        if (clrBtn) clrBtn.style.display = hasImage ? 'inline-flex' : 'none';
    }

    function setBrandLogoPreviewUI(src, metaText = '', canUndo = false) {
        const prevEl = document.getElementById('tax-brand-logo-preview');
        const metaEl = document.getElementById('tax-brand-logo-meta');
        const cleanSrc = safeBrandLogoUrl(src) || (String(src || '').startsWith('blob:') ? src : '');
        if (prevEl) {
            if (cleanSrc) {
                prevEl.innerHTML = `<img src="${escapeHtml(cleanSrc)}" alt="Brand Logo" />`;
                prevEl.classList.add('has-photo');
            } else {
                prevEl.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="color:var(--text-muted)"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>';
                prevEl.classList.remove('has-photo');
            }
        }
        if (metaEl && metaText) metaEl.textContent = metaText;
        updateBrandLogoButtons({ hasImage: Boolean(cleanSrc), canUndo });
    }

    window.handleBrandLogoSelected = async function handleBrandLogoSelected(input) {
        const file = input && input.files && input.files[0];
        if (!file) return;
        const metaEl = document.getElementById('tax-brand-logo-meta');
        if (metaEl) metaEl.textContent = 'Processing logo...';
        try {
            const isSvg = /\.svg$/i.test(file.name || '') || file.type === 'image/svg+xml';
            let blob, ext, kbLabel;
            if (isSvg) {
                if (file.size > 400 * 1024) throw new Error('SVG logo must be under 400 KB.');
                const text = await file.text();
                if (!/<svg[\s>]/i.test(text)) throw new Error('Invalid SVG file.');
                const svgBlob = new Blob([text], { type: 'image/svg+xml' });
                const tempUrl = URL.createObjectURL(svgBlob);
                try {
                    const comp = await compressImageSource(tempUrl, 360, 360, 0.92, true);
                    blob = comp.blob;
                    ext = comp.ext;
                } finally {
                    URL.revokeObjectURL(tempUrl);
                }
            } else {
                const comp = await compressImageSource(file, 360, 360, 0.9, true);
                blob = comp.blob;
                ext = comp.ext;
            }
            if (state.brandLogoPreviewUrl && state.brandLogoPreviewUrl.startsWith('blob:')) {
                try { URL.revokeObjectURL(state.brandLogoPreviewUrl); } catch (e) {}
            }
            const objUrl = URL.createObjectURL(blob);
            state.brandLogoBlob = blob;
            state.brandLogoExt = ext;
            state.brandLogoPreviewUrl = objUrl;
            state.brandLogoOrigBlob = blob;
            state.brandLogoOrigExt = ext;
            state.brandLogoOrigUrl = objUrl;
            const urlInp = document.getElementById('tax-brand-logo-url');
            if (urlInp) urlInp.value = '';
            kbLabel = `Ready: ${(blob.size / 1024).toFixed(1)} KB ${ext.toUpperCase()}`;
            setBrandLogoPreviewUI(objUrl, kbLabel, false);
        } catch (err) {
            setBrandLogoPreviewUI('', 'PNG, SVG, WebP, JPG • Auto-optimized', false);
            showToast(`Logo error: ${err.message}`, 'error');
        } finally {
            if (input) input.value = '';
        }
    };

    window.removeBrandLogoBackground = async function removeBrandLogoBackground() {
        const btn = document.getElementById('tax-ai-bg-btn');
        const btnTxt = document.getElementById('tax-ai-bg-text');
        const urlVal = safeBrandLogoUrl(document.getElementById('tax-brand-logo-url')?.value || '');
        const sourceInput = state.brandLogoBlob || state.brandLogoOrigUrl || urlVal;

        if (!sourceInput) {
            showToast('Please upload or choose a brand logo first.', 'warn');
            return;
        }
        if (btn) btn.disabled = true;
        if (btnTxt) btnTxt.innerHTML = '<span style="display:inline-block; animation:aiSpin 0.8s linear infinite;">&#10022;</span> Removing...';

        try {
            const result = await removeImageBackgroundAI(sourceInput);
            const comp = await compressImageSource(result.dataUrl, 360, 360, 0.9, true);
            const objUrl = URL.createObjectURL(comp.blob);
            state.brandLogoBlob = comp.blob;
            state.brandLogoExt = comp.ext;
            state.brandLogoPreviewUrl = objUrl;
            const urlInp = document.getElementById('tax-brand-logo-url');
            if (urlInp) urlInp.value = '';
            const kb = (comp.blob.size / 1024).toFixed(1);
            setBrandLogoPreviewUI(objUrl, `BG Removed (${result.engine}): ${kb} KB ${comp.ext.toUpperCase()}`, true);
            showToast(`Logo background removed using ${result.engine}!`);
        } catch (err) {
            showToast(`BG removal failed: ${err.message}`, 'error');
        } finally {
            if (btn) btn.disabled = false;
            if (btnTxt) btnTxt.innerHTML = '&#10022; Remove BG';
        }
    };

    window.restoreOriginalBrandLogo = function restoreOriginalBrandLogo() {
        state.brandLogoBlob = state.brandLogoOrigBlob || null;
        state.brandLogoExt = state.brandLogoOrigExt || 'webp';
        const src = state.brandLogoOrigUrl || '';
        state.brandLogoPreviewUrl = src;
        const urlInp = document.getElementById('tax-brand-logo-url');
        if (urlInp) urlInp.value = (!state.brandLogoOrigBlob && safeBrandLogoUrl(src)) ? safeBrandLogoUrl(src) : '';
        setBrandLogoPreviewUI(src, src ? 'Restored original brand logo' : 'PNG, SVG, WebP, JPG • Auto-optimized', false);
        showToast('Restored original brand logo.');
    };

    window.syncBrandLogoUrlPreview = function syncBrandLogoUrlPreview(val) {
        state.brandLogoBlob = null;
        state.brandLogoOrigBlob = null;
        const clean = safeBrandLogoUrl(val);
        state.brandLogoOrigUrl = clean;
        setBrandLogoPreviewUI(clean, clean ? 'Using provided logo URL' : 'PNG, SVG, WebP, JPG • Auto-optimized', false);
    };

    window.clearBrandLogoInput = function clearBrandLogoInput() {
        state.brandLogoBlob = null;
        state.brandLogoOrigBlob = null;
        state.brandLogoOrigUrl = '';
        if (state.brandLogoPreviewUrl && state.brandLogoPreviewUrl.startsWith('blob:')) {
            try { URL.revokeObjectURL(state.brandLogoPreviewUrl); } catch (e) {}
        }
        state.brandLogoPreviewUrl = '';
        const urlInp = document.getElementById('tax-brand-logo-url');
        if (urlInp) urlInp.value = '';
        const fileInp = document.getElementById('tax-brand-logo-file');
        if (fileInp) fileInp.value = '';
        setBrandLogoPreviewUI('', 'Logo removed — Save to apply', false);
    };

    window.handleBrandLogoPreviewClick = function handleBrandLogoPreviewClick(event) {
        const imgEl = document.querySelector('#tax-brand-logo-preview img');
        if (!imgEl || !imgEl.getAttribute('src')) {
            document.getElementById('tax-brand-logo-file')?.click();
            return;
        }
        if (event) { event.preventDefault(); event.stopPropagation(); }
        openImageZoom({
            src: imgEl.getAttribute('src'),
            title: document.getElementById('tax-name')?.value.trim() || 'Brand Logo Preview',
            subtitle: document.getElementById('tax-brand-logo-meta')?.textContent || '',
            isTransparent: true,
            badge: 'Brand Logo',
            isBrandLogo: true
        });
    };

    window.openTaxonomyModal = function openTaxonomyModal(kind, mode, oldNameOrIdx) {
        const perm = mode === 'add'
            ? (kind === 'category' ? canUserAddCategory() : canUserAddBrand())
            : (kind === 'category' ? canUserEditCategory() : canUserEditBrand());
        if (!perm.allowed) {
            if (perm.reason === 'login_required') {
                showToast(perm.message, 'warn');
                window.openAuthModal('login');
            } else {
                showToast(perm.message, 'warn');
            }
            return;
        }
        const oldName = resolveTaxonomyNameArg(kind, oldNameOrIdx);
        document.getElementById('tax-kind').value = kind;
        document.getElementById('tax-mode').value = mode;
        document.getElementById('tax-old-name').value = oldName || '';
        document.getElementById('tax-name').value = oldName || '';
        document.getElementById('tax-short').value = (kind === 'category' && oldName) ? (state.categoryShortLabels[oldName] || '') : '';
        document.getElementById('tax-short-group').style.display = kind === 'category' ? 'flex' : 'none';

        const logoGroup = document.getElementById('tax-brand-logo-group');
        const isBrand = kind === 'brand';
        if (logoGroup) logoGroup.style.display = isBrand ? 'flex' : 'none';
        state.brandLogoBlob = null;
        state.brandLogoOrigBlob = null;
        if (state.brandLogoPreviewUrl && state.brandLogoPreviewUrl.startsWith('blob:')) {
            try { URL.revokeObjectURL(state.brandLogoPreviewUrl); } catch (e) {}
        }
        state.brandLogoPreviewUrl = '';
        state.brandLogoOrigUrl = '';
        const fileInp = document.getElementById('tax-brand-logo-file');
        if (fileInp) fileInp.value = '';
        if (isBrand) {
            const existingLogo = oldName ? getBrandLogoUrl(oldName) : '';
            state.brandLogoOrigUrl = existingLogo;
            const urlInp = document.getElementById('tax-brand-logo-url');
            if (urlInp) urlInp.value = existingLogo;
            setBrandLogoPreviewUI(existingLogo, existingLogo ? 'Current official brand logo' : 'PNG, SVG, WebP, JPG • Auto-optimized', false);
        }

        document.getElementById('tax-modal-title').textContent = `${mode === 'edit' ? 'Edit' : 'Add'} ${kind === 'category' ? 'Category' : 'Brand'}`;
        document.getElementById('tax-name-label').textContent = `${kind === 'category' ? 'Category' : 'Brand'} Name *`;
        window.openModal('taxonomy-edit-modal');
        setTimeout(() => document.getElementById('tax-name')?.focus(), 80);
    };

    window.submitTaxonomyEditForm = async function submitTaxonomyEditForm(e) {
        e.preventDefault();
        const kind = document.getElementById('tax-kind').value;
        const mode = document.getElementById('tax-mode').value;
        const oldName = document.getElementById('tax-old-name').value;
        const newName = document.getElementById('tax-name').value.trim();
        const shortLbl = document.getElementById('tax-short').value.trim();
        const btn = document.getElementById('tax-submit-btn');
        btn.disabled = true;
        btn.textContent = 'Saving...';

        try {
            let brandLogoUrl = '';
            if (kind === 'brand') {
                if (state.brandLogoBlob) {
                    const slug = newName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'logo';
                    brandLogoUrl = await uploadProductImage(`brand_${slug}`, state.brandLogoBlob, state.brandLogoExt);
                } else {
                    brandLogoUrl = safeBrandLogoUrl(document.getElementById('tax-brand-logo-url')?.value || '');
                }
            }

            let rpcName = '';
            let body = {};
            const requiredAdminKey = kind === 'category'
                ? (mode === 'add' ? 'category_add' : 'category_edit')
                : (mode === 'add' ? 'brand_add' : 'brand_edit');
            const useAdminTaxRpc = Boolean(
                state.adminSession?.token &&
                hasAdminService(requiredAdminKey)
            );

            if (useAdminTaxRpc) {
                body.p_token = state.adminSession.token;
                if (kind === 'category' && mode === 'add') {
                    rpcName = 'admin_create_category';
                    body.p_name = newName;
                    body.p_short_label = shortLbl;
                } else if (kind === 'category' && mode === 'edit') {
                    rpcName = 'admin_rename_category';
                    body.p_old_name = oldName;
                    body.p_new_name = newName;
                    body.p_short_label = shortLbl;
                } else if (kind === 'brand' && mode === 'add') {
                    rpcName = 'admin_create_brand';
                    body.p_name = newName;
                    body.p_logo_url = brandLogoUrl;
                } else {
                    rpcName = 'admin_rename_brand';
                    body.p_old_name = oldName;
                    body.p_new_name = newName;
                    body.p_logo_url = brandLogoUrl;
                }
            } else {
                const pubPerm = mode === 'add'
                    ? (kind === 'category' ? canUserAddCategory() : canUserAddBrand())
                    : (kind === 'category' ? canUserEditCategory() : canUserEditBrand());
                if (!pubPerm.allowed) {
                    throw new Error(pubPerm.message || 'Permission required for this action.');
                }
                body.p_user_token = state.userSession?.user_token || null;
                if (kind === 'category' && mode === 'add') {
                    rpcName = 'public_create_category';
                    body.p_name = newName;
                    body.p_short_label = shortLbl;
                } else if (kind === 'category' && mode === 'edit') {
                    rpcName = 'public_update_category';
                    body.p_old_name = oldName;
                    body.p_new_name = newName;
                    body.p_short_label = shortLbl;
                } else if (kind === 'brand' && mode === 'add') {
                    rpcName = 'public_create_brand';
                    body.p_name = newName;
                    body.p_logo_url = brandLogoUrl;
                } else {
                    rpcName = 'public_update_brand';
                    body.p_old_name = oldName;
                    body.p_new_name = newName;
                    body.p_logo_url = brandLogoUrl;
                }
            }

            const { data: res } = await supaFetch(`/rest/v1/rpc/${rpcName}`, {
                method: 'POST',
                useAnon: useAdminTaxRpc,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (res && res.ok) {
                const lsKey = kind === 'category' ? LS_CATS_KEY : LS_BRANDS_KEY;
                const savedLocal = getSavedCustomList(lsKey);
                if (savedLocal.length > 0) {
                    const filteredLocal = mode === 'edit' && oldName
                        ? savedLocal.filter((x) => String(x || '').trim().toLowerCase() !== oldName.trim().toLowerCase())
                        : savedLocal;
                    if (newName && !filteredLocal.some((x) => String(x || '').trim().toLowerCase() === newName.trim().toLowerCase())) {
                        filteredLocal.push(newName);
                    }
                    localStorage.setItem(lsKey, JSON.stringify(filteredLocal));
                }
                if (kind === 'brand') {
                    if (mode === 'edit' && oldName && oldName.toLowerCase() !== newName.toLowerCase()) {
                        delete state.brandLogos[oldName.toLowerCase()];
                    }
                    state.brandLogos[newName.toLowerCase()] = brandLogoUrl || '';
                }
                window.closeModal('taxonomy-edit-modal');
                await loadCategoriesFromDB();
                if (mode === 'add') {
                    if (kind === 'brand') {
                        populateBrandSelect(newName, 'f-brand');
                    } else {
                        populateCategorySelect(newName, 'f-category');
                    }
                }
                try { localStorage.setItem('SL_FACTS_TAXONOMY_SYNC_PING', String(Date.now())); } catch (e) {}
                window.reloadProducts(true);
                if (isAdminPanelPageOpen() && state.adminPanelTab === 'taxonomy') {
                    renderAdminTaxonomyPane(document.getElementById('admin-main-pane'));
                }
                if (document.body.classList.contains('brands-page-active')) {
                    renderBrandsPageGrid();
                }
                if (document.getElementById('taxonomy-detail-modal')?.classList.contains('open') && state.taxDetailState?.kind === kind) {
                    window.openTaxonomyDetailModal(kind, newName);
                }
                showToast(`${kind === 'category' ? 'Category' : 'Brand'} saved successfully!`);
            } else {
                throw new Error((res && res.message) || 'Save failed');
            }
        } catch (err) {
            const msg = String(err.message || '');
            if (
                msg.includes('admin_create_brand') ||
                msg.includes('admin_rename_brand') ||
                msg.includes('public_update_brand') ||
                msg.includes('public_create_brand') ||
                msg.includes('public_create_category') ||
                msg.includes('public_update_category')
            ) {
                showToast('Please run the updated sl-product-facts/supabase-admin-auth.sql in Supabase SQL Editor to enable full Category & Brand access rules.', 'warn');
            } else {
                showToast(msg, 'error');
            }
        } finally {
            btn.disabled = false;
            btn.textContent = 'Save';
        }
    };

    window.deleteTaxonomyItem = async function deleteTaxonomyItem(kind, nameOrIdx, knownCount = 0) {
        const delKey = kind === 'category' ? 'category_delete' : 'brand_delete';
        if (!hasAdminService(delKey)) {
            showToast(`Only admins granted "Delete ${kind === 'category' ? 'Categories' : 'Brands'}" access can delete.`, 'warn');
            return;
        }
        const name = resolveTaxonomyNameArg(kind, nameOrIdx);
        if (knownCount > 0) {
            showToast(`Cannot delete "${name}": ${knownCount} product(s) are assigned to this ${kind}.`, 'warn');
            return;
        }
        const ok = await showCustomConfirm({
            title: `Delete ${kind === 'category' ? 'Category' : 'Brand'}?`,
            message: `Delete "${name}" permanently? (Only allowed when 0 products are assigned.)`,
            confirmText: 'Delete',
            danger: true
        });
        if (!ok) return;

        try {
            const rpcName = kind === 'category' ? 'admin_delete_category' : 'admin_delete_brand';
            const { data: res } = await supaFetch(`/rest/v1/rpc/${rpcName}`, {
                method: 'POST',
                useAnon: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ p_token: state.adminSession.token, p_name: name })
            });
            if (res && res.ok) {
                // Also remove from localStorage custom list if present
                const lsKey = kind === 'category' ? LS_CATS_KEY : LS_BRANDS_KEY;
                const saved = getSavedCustomList(lsKey).filter((x) => x.toLowerCase() !== name.toLowerCase());
                localStorage.setItem(lsKey, JSON.stringify(saved));
                await loadCategoriesFromDB();
                renderAdminTaxonomyPane(document.getElementById('admin-main-pane'));
                showToast(res.message || `Deleted "${name}"`);
            } else {
                showToast((res && res.message) || `Cannot delete "${name}"`, 'warn');
                await loadCategoriesFromDB();
                renderAdminTaxonomyPane(document.getElementById('admin-main-pane'));
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // ================= ADMIN PRODUCTS & REPORTS MANAGER =================
    async function renderAdminProductsPane(pane) {
        const canRep = hasAdminService('reports_manage');
        const canProd = hasAdminService('product_edit') || hasAdminService('product_delete') || hasAdminService('product_verify');
        if (!canProd && canRep) state.adminProdSubTab = 'reports';
        if (canProd && !canRep) state.adminProdSubTab = 'products';

        const isProdTab = state.adminProdSubTab === 'products';
        if (isProdTab) {
            await loadAdminProductsList('');
        } else {
            await loadAdminReportsList();
        }

        pane.innerHTML = `
            <div class="admin-pane-enter">
                <div class="admin-section-head">
                    <div>
                        <h3>Products &amp; Community Reports</h3>
                        <p>Search, verify, edit barcodes/details, delete products, or resolve reports.</p>
                    </div>
                </div>

                <div class="admin-subtabs">
                    ${canProd ? `<button type="button" class="admin-subtab-btn ${isProdTab ? 'active' : ''}" onclick="switchAdminProdSubTab('products')">Products Catalog</button>` : ''}
                    ${canRep ? `<button type="button" class="admin-subtab-btn ${!isProdTab ? 'active' : ''}" onclick="switchAdminProdSubTab('reports')">Issue Reports (${(state.adminReportsCache || []).filter(r => r.status === 'pending').length})</button>` : ''}
                </div>

                ${isProdTab ? `
                    <div style="display:flex; gap:8px; margin-bottom:14px;">
                        <input type="text" id="admin-prod-search" class="form-control" placeholder="Search product name, barcode, or brand..." oninput="onAdminProdSearch(this.value)" />
                    </div>
                    <div id="admin-prod-list" class="admin-list-stack"></div>
                ` : `
                    <div id="admin-reports-list" class="admin-list-stack"></div>
                `}
            </div>
        `;

        if (isProdTab) renderAdminProductsRows();
        else renderAdminReportsRows();
    }

    window.switchAdminProdSubTab = function switchAdminProdSubTab(sub) {
        state.adminProdSubTab = sub;
        renderAdminProductsPane(document.getElementById('admin-main-pane'));
    };

    let adminProdSearchTimer = null;
    window.onAdminProdSearch = function onAdminProdSearch(val) {
        clearTimeout(adminProdSearchTimer);
        adminProdSearchTimer = setTimeout(async () => {
            await loadAdminProductsList(val);
            renderAdminProductsRows();
        }, 280);
    };

    async function loadAdminProductsList(q = '') {
        try {
            const params = new URLSearchParams();
            params.set('select', 'barcode,name,brand,category,size,unit,description,image_url,mrp,country,source,verified,created_at');
            params.set('order', 'created_at.desc');
            params.set('limit', '50');
            const clean = String(q || '').trim().replace(/[(),]/g, ' ');
            if (clean) {
                params.set('or', `(name.ilike.*${clean}*,brand.ilike.*${clean}*,barcode.ilike.*${clean}*)`);
            }
            const { data } = await supaFetch(`/rest/v1/sl_products?${params.toString()}`, { method: 'GET', useAnon: true });
            state.adminProductsCache = Array.isArray(data) ? data : [];
        } catch (e) {
            state.adminProductsCache = [];
        }
    }

    function renderAdminProductsRows() {
        const box = document.getElementById('admin-prod-list');
        if (!box) return;
        const rows = state.adminProductsCache || [];
        if (!rows.length) {
            box.innerHTML = '<div class="admin-card-box" style="text-align:center; color:var(--text-muted);">No matching products found.</div>';
            return;
        }
        box.innerHTML = rows.map((p, i) => {
            const thumb = safeImageUrl(p.image_url);
            const mrpStr = p.mrp ? ` • Rs. ${Number(p.mrp).toFixed(2)}` : '';
            return `
                <div class="admin-row-card admin-prod-row-clickable" onclick="openAdminProductDetail(${i})" role="button" tabindex="0" title="Click to view full product details">
                    <div class="admin-prod-row-info">
                        <div class="admin-prod-thumb">
                            ${thumb
                                ? `<img src="${escapeHtml(thumb)}" alt="" loading="lazy" />`
                                : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>'
                            }
                        </div>
                        <div class="admin-row-main">
                            <div class="admin-row-title">
                                <span>${escapeHtml(p.name)}</span>
                                ${p.verified ? '<span class="badge badge-verified">✓ Verified</span>' : ''}
                            </div>
                            <div class="admin-row-sub">
                                <code>${escapeHtml(p.barcode)}</code> &bull; ${escapeHtml(p.brand || 'No Brand')} &bull; ${escapeHtml(p.category || 'General')}${escapeHtml(mrpStr)}
                            </div>
                        </div>
                    </div>
                    <div class="admin-row-actions">
                        ${hasAdminService('product_verify') ? `<button type="button" class="btn btn-ghost btn-compact" onclick="event.stopPropagation(); adminQuickVerify(${i})">${p.verified ? 'Unverify' : 'Verify'}</button>` : ''}
                        ${hasAdminService('product_edit') ? `<button type="button" class="btn btn-ghost btn-compact" onclick="event.stopPropagation(); adminQuickEdit(${i})">Edit</button>` : ''}
                        ${hasAdminService('product_delete') ? `<button type="button" class="btn btn-danger-soft btn-compact" onclick="event.stopPropagation(); adminQuickDelete(${i})">Delete</button>` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    window.openAdminProductDetail = function openAdminProductDetail(idx) {
        const p = (state.adminProductsCache || [])[idx];
        if (!p) return;
        renderProductDetailModal(p);
        window.openModal('detail-modal');
    };

    window.adminQuickEdit = function adminQuickEdit(idx) {
        const p = state.adminProductsCache[idx];
        if (!p) return;
        state.selectedProduct = p;
        window.openEditFromDetail();
    };

    window.adminQuickVerify = async function adminQuickVerify(idx) {
        const p = state.adminProductsCache[idx];
        if (!p) return;
        state.selectedProduct = p;
        await window.toggleSelectedProductVerify();
        await loadAdminProductsList(document.getElementById('admin-prod-search')?.value || '');
        renderAdminProductsRows();
    };

    window.adminQuickDelete = async function adminQuickDelete(idx) {
        const p = state.adminProductsCache[idx];
        if (!p) return;
        state.selectedProduct = p;
        await window.deleteProductFromDetail();
        await loadAdminProductsList(document.getElementById('admin-prod-search')?.value || '');
        renderAdminProductsRows();
    };

    async function loadAdminReportsList() {
        if (!hasAdminService('reports_manage')) return;
        try {
            const { data: res } = await supaFetch('/rest/v1/rpc/admin_list_reports', {
                method: 'POST',
                useAnon: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ p_token: state.adminSession.token })
            });
            state.adminReportsCache = (res && res.ok && Array.isArray(res.reports)) ? res.reports : [];
            renderAdminSidebar();
        } catch (e) {
            state.adminReportsCache = [];
        }
    }

    function renderAdminReportsRows() {
        const box = document.getElementById('admin-reports-list');
        if (!box) return;
        const rows = state.adminReportsCache || [];
        if (!rows.length) {
            box.innerHTML = '<div class="admin-card-box" style="text-align:center; color:var(--text-muted);">No product reports submitted yet.</div>';
            return;
        }
        box.innerHTML = rows.map((r) => `
            <div class="admin-row-card">
                <div class="admin-row-main">
                    <div class="admin-row-title">
                        <span>${escapeHtml(r.product_name || r.barcode)}</span>
                        <span class="badge ${r.status === 'pending' ? 'badge-sl' : 'badge-verified'}">${escapeHtml(r.status)}</span>
                    </div>
                    <div class="admin-row-sub">
                        <code>${escapeHtml(r.barcode)}</code> &bull; Reason: <strong>${escapeHtml(r.reason)}</strong>
                        ${r.suggested_name ? ` &bull; Suggested: ${escapeHtml(r.suggested_name)}` : ''}
                        ${r.notes ? `<br>${escapeHtml(r.notes)}` : ''}
                    </div>
                </div>
                <div class="admin-row-actions">
                    ${r.status === 'pending' ? `<button type="button" class="btn btn-primary btn-compact" onclick="resolveAdminReport('${r.id}', 'resolved')">Resolve</button>` : ''}
                    ${r.status === 'pending' ? `<button type="button" class="btn btn-ghost btn-compact" onclick="resolveAdminReport('${r.id}', 'dismissed')">Dismiss</button>` : ''}
                </div>
            </div>
        `).join('');
    }

    window.resolveAdminReport = async function resolveAdminReport(id, status) {
        try {
            await supaFetch('/rest/v1/rpc/admin_update_report_status', {
                method: 'POST',
                useAnon: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ p_token: state.adminSession.token, p_report_id: id, p_status: status })
            });
            await loadAdminReportsList();
            renderAdminReportsRows();
            showToast(`Report marked ${status}.`);
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // ================= WEBSITE CUSTOMIZER & DYNAMIC CONTENT STUDIO =================
    function renderAdminCustomizerPane(pane) {
        const c = state.siteConfig;
        const ann = c.announcement || {};
        const sections = c.custom_sections || [];
        const navLinks = c.custom_nav_links || [];
        const units = c.custom_units || DEFAULT_SITE_CONFIG.custom_units;

        pane.innerHTML = `
            <div class="admin-pane-enter">
                <div class="admin-section-head">
                    <div>
                        <h3>Website Customizer &amp; Content Studio</h3>
                        <p>Customize branding, colors, layout visibility, POS units, announcement bars, and add new blocks.</p>
                    </div>
                </div>

                <form onsubmit="saveSiteCustomizerForm(event)" class="admin-list-stack">
                    <div class="admin-card-box">
                        <h4>Branding, Hero &amp; Footer Copy</h4>
                        <div class="form-grid">
                            <div class="form-group">
                                <label for="cust-site-name">Site Name</label>
                                <input type="text" id="cust-site-name" class="form-control" value="${escapeHtml(c.site_name)}" />
                            </div>
                            <div class="form-group">
                                <label for="cust-badge">Navbar Badge</label>
                                <input type="text" id="cust-badge" class="form-control" value="${escapeHtml(c.brand_badge)}" />
                            </div>
                            <div class="form-group">
                                <label for="cust-brand-sub">Brand Subtitle</label>
                                <input type="text" id="cust-brand-sub" class="form-control" value="${escapeHtml(c.brand_sub)}" />
                            </div>
                            <div class="form-group">
                                <label for="cust-hero-pill">Hero Top Pill</label>
                                <input type="text" id="cust-hero-pill" class="form-control" value="${escapeHtml(c.hero_pill)}" />
                            </div>
                            <div class="form-group full">
                                <label for="cust-hero-title">Hero Headline</label>
                                <input type="text" id="cust-hero-title" class="form-control" value="${escapeHtml(c.hero_title)}" />
                            </div>
                            <div class="form-group full">
                                <label for="cust-hero-sub">Hero Description</label>
                                <textarea id="cust-hero-sub" class="form-control" rows="2">${escapeHtml(c.hero_subtitle)}</textarea>
                            </div>
                            <div class="form-group">
                                <label for="cust-search-ph">Search Input Placeholder</label>
                                <input type="text" id="cust-search-ph" class="form-control" value="${escapeHtml(c.search_placeholder)}" />
                            </div>
                            <div class="form-group">
                                <label for="cust-footer">Footer Text</label>
                                <input type="text" id="cust-footer" class="form-control" value="${escapeHtml(c.footer_text)}" />
                            </div>
                        </div>
                    </div>

                    <div class="admin-card-box">
                        <h4>Theme &amp; Accent Colors</h4>
                        <div class="form-grid" style="margin-bottom:12px;">
                            <div class="form-group">
                                <label for="cust-default-theme">Default Theme (New Visitors)</label>
                                <select id="cust-default-theme" class="form-control">
                                    <option value="dark" ${c.default_theme !== 'light' ? 'selected' : ''}>Dark Mode</option>
                                    <option value="light" ${c.default_theme === 'light' ? 'selected' : ''}>Light Mode</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="cust-accent-preset">Accent Color Theme</label>
                                <select id="cust-accent-preset" class="form-control" onchange="document.getElementById('cust-custom-hex-wrap').style.display=this.value==='custom'?'flex':'none'">
                                    <option value="emerald" ${c.accent_preset === 'emerald' ? 'selected' : ''}>Emerald &amp; Cyan</option>
                                    <option value="ocean" ${c.accent_preset === 'ocean' ? 'selected' : ''}>Ocean Blue</option>
                                    <option value="indigo" ${c.accent_preset === 'indigo' ? 'selected' : ''}>Royal Indigo</option>
                                    <option value="amber" ${c.accent_preset === 'amber' ? 'selected' : ''}>Amber Gold</option>
                                    <option value="rose" ${c.accent_preset === 'rose' ? 'selected' : ''}>Rose Crimson</option>
                                    <option value="custom" ${c.accent_preset === 'custom' ? 'selected' : ''}>Custom Color</option>
                                </select>
                            </div>
                            <div class="form-group" id="cust-custom-hex-wrap" style="display:${c.accent_preset === 'custom' ? 'flex' : 'none'};">
                                <label for="cust-accent-hex">Custom Accent Hex</label>
                                <input type="color" id="cust-accent-hex" class="form-control" style="height:42px; padding:4px;" value="${escapeHtml(c.custom_accent_hex || '#10b981')}" />
                            </div>
                        </div>

                        <div class="admin-list-stack">
                            <label class="admin-switch-row" for="cust-show-stats"><span><strong>Show Live Stats Strip</strong><small>Total products, SL 479, photos &amp; categories cards</small></span><span class="sl-switch"><input type="checkbox" id="cust-show-stats" ${c.show_stats !== false ? 'checked' : ''} /><span class="sl-switch-slider"></span></span></label>
                            <label class="admin-switch-row" for="cust-show-api"><span><strong>Show 1-Way API Button</strong><small>Displays API docs button in top navbar</small></span><span class="sl-switch"><input type="checkbox" id="cust-show-api" ${c.show_api_btn !== false ? 'checked' : ''} /><span class="sl-switch-slider"></span></span></label>
                            <label class="admin-switch-row" for="cust-show-theme"><span><strong>Show Theme Switch Button</strong><small>Allows visitors to toggle Light / Dark theme</small></span><span class="sl-switch"><input type="checkbox" id="cust-show-theme" ${c.show_theme_toggle !== false ? 'checked' : ''} /><span class="sl-switch-slider"></span></span></label>
                            <label class="admin-switch-row" for="cust-show-scan"><span><strong>Show Camera Barcode Scanner</strong><small>Displays Scan button in search bar</small></span><span class="sl-switch"><input type="checkbox" id="cust-show-scan" ${c.show_scanner !== false ? 'checked' : ''} /><span class="sl-switch-slider"></span></span></label>
                            <label class="admin-switch-row" for="cust-show-aibg"><span><strong>Show AI Background Remover</strong><small>Displays Remove BG button in photo uploaders</small></span><span class="sl-switch"><input type="checkbox" id="cust-show-aibg" ${c.show_ai_bg !== false ? 'checked' : ''} /><span class="sl-switch-slider"></span></span></label>
                            <label class="admin-switch-row" for="cust-show-rep"><span><strong>Show Report Issue Button</strong><small>Displays Report button inside product detail modal</small></span><span class="sl-switch"><input type="checkbox" id="cust-show-rep" ${c.show_report_btn !== false ? 'checked' : ''} /><span class="sl-switch-slider"></span></span></label>
                        </div>
                    </div>

                    <div class="admin-card-box">
                        <h4>Top Announcement Banner</h4>
                        <label class="admin-switch-row" for="cust-ann-enabled" style="margin-bottom:12px;">
                            <span><strong>Show Top Announcement Bar</strong><small>Pinned promotional or status notice at the top of the website</small></span>
                            <span class="sl-switch"><input type="checkbox" id="cust-ann-enabled" ${ann.enabled ? 'checked' : ''} /><span class="sl-switch-slider"></span></span>
                        </label>
                        <div class="form-grid">
                            <div class="form-group full">
                                <label for="cust-ann-text">Announcement Message</label>
                                <input type="text" id="cust-ann-text" class="form-control" placeholder="e.g. New Rupix POS V4.1.5 sync update available!" value="${escapeHtml(ann.text || '')}" />
                            </div>
                            <div class="form-group">
                                <label for="cust-ann-style">Banner Style</label>
                                <select id="cust-ann-style" class="form-control">
                                    <option value="info" ${ann.style === 'info' ? 'selected' : ''}>Info (Cyan / Blue)</option>
                                    <option value="success" ${ann.style === 'success' ? 'selected' : ''}>Success (Emerald)</option>
                                    <option value="warning" ${ann.style === 'warning' ? 'selected' : ''}>Warning (Amber)</option>
                                    <option value="promo" ${ann.style === 'promo' ? 'selected' : ''}>Promo (Indigo / Purple)</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="cust-ann-cta">Button Label (Optional)</label>
                                <input type="text" id="cust-ann-cta" class="form-control" placeholder="e.g. Learn More" value="${escapeHtml(ann.cta_label || '')}" />
                            </div>
                            <div class="form-group full">
                                <label for="cust-ann-url">Button URL (Optional)</label>
                                <input type="url" id="cust-ann-url" class="form-control" placeholder="https://..." value="${escapeHtml(ann.cta_url || '')}" />
                            </div>
                        </div>
                    </div>

                    <div style="display:flex; justify-content:flex-end;">
                        <button type="submit" class="btn btn-primary" id="save-customizer-btn">Save Website Customizations</button>
                    </div>
                </form>

                <!-- Dynamic Content Builders (Add New Things) -->
                <div class="admin-card-box" style="margin-top:16px;">
                    <div class="admin-section-head" style="margin-bottom:10px;">
                        <div>
                            <h4 style="margin:0;">Custom Website Blocks / Cards (${sections.length})</h4>
                            <p>Add custom notice cards, guides, or promo sections anywhere on the page.</p>
                        </div>
                        <button type="button" class="btn btn-primary btn-compact" onclick="openCustomSectionModal(-1)">+ Add New Block</button>
                    </div>
                    <div class="admin-list-stack">
                        ${sections.length ? sections.map((s, idx) => `
                            <div class="admin-row-card">
                                <div class="admin-row-main">
                                    <div class="admin-row-title">
                                        <span>${escapeHtml(s.title)}</span>
                                        <span class="badge badge-source">${escapeHtml(s.placement === 'top' ? 'Above Catalog' : 'Below Catalog')}</span>
                                    </div>
                                    <div class="admin-row-sub">${escapeHtml((s.body || '').slice(0, 90))}</div>
                                </div>
                                <div class="admin-row-actions">
                                    <button type="button" class="btn btn-ghost btn-compact" onclick="openCustomSectionModal(${idx})">Edit</button>
                                    <button type="button" class="btn btn-danger-soft btn-compact" onclick="deleteCustomSection(${idx})">Delete</button>
                                </div>
                            </div>
                        `).join('') : '<div style="font-size:0.82rem; color:var(--text-muted);">No custom blocks added yet.</div>'}
                    </div>
                </div>

                <div class="admin-card-box">
                    <div class="admin-section-head" style="margin-bottom:10px;">
                        <div>
                            <h4 style="margin:0;">Custom Navbar Links (${navLinks.length})</h4>
                            <p>Add quick external links to the top navigation bar.</p>
                        </div>
                    </div>
                    <div class="admin-list-stack" style="margin-bottom:10px;">
                        ${navLinks.map((l, idx) => `
                            <div class="admin-row-card">
                                <div class="admin-row-main">
                                    <div class="admin-row-title">${escapeHtml(l.label)}</div>
                                    <div class="admin-row-sub">${escapeHtml(l.url)}</div>
                                </div>
                                <button type="button" class="btn btn-danger-soft btn-compact" onclick="deleteCustomNavLink(${idx})">Remove</button>
                            </div>
                        `).join('')}
                    </div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                        <input type="text" id="new-nav-label" class="form-control" style="flex:1; min-width:130px;" placeholder="Link label (e.g. Download POS)" />
                        <input type="url" id="new-nav-url" class="form-control" style="flex:2; min-width:180px;" placeholder="https://..." />
                        <button type="button" class="btn btn-primary btn-compact" onclick="addCustomNavLink()">Add Link</button>
                    </div>
                </div>

                <div class="admin-card-box">
                    <h4 style="margin-bottom:8px;">Custom POS Units (${units.length})</h4>
                    <p style="font-size:0.8rem; color:var(--text-secondary); margin:0 0 10px;">Units shown in Add &amp; Edit Product dropdowns.</p>
                    <div class="unit-chips-wrap">
                        ${units.map((u, idx) => `
                            <span class="unit-chip-item">${escapeHtml(u)} ${units.length > 1 ? `<button type="button" onclick="removeCustomUnit(${idx})" title="Remove">&times;</button>` : ''}</span>
                        `).join('')}
                    </div>
                    <div style="display:flex; gap:8px; max-width:340px;">
                        <input type="text" id="new-unit-input" class="form-control" placeholder="New unit (e.g. Dozen, Tin)" maxlength="24" />
                        <button type="button" class="btn btn-primary btn-compact" onclick="addCustomUnit()">Add Unit</button>
                    </div>
                </div>
            </div>
        `;
        pane.querySelectorAll('select.form-control').forEach(initPremiumSelect);
    }

    window.saveSiteCustomizerForm = async function saveSiteCustomizerForm(e) {
        e.preventDefault();
        const btn = document.getElementById('save-customizer-btn');
        if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }
        try {
            const patch = {
                site_name: document.getElementById('cust-site-name')?.value.trim() || 'SL Product Facts',
                brand_badge: document.getElementById('cust-badge')?.value.trim() || '1-Way API',
                brand_sub: document.getElementById('cust-brand-sub')?.value.trim() || '',
                hero_pill: document.getElementById('cust-hero-pill')?.value.trim() || '',
                hero_title: document.getElementById('cust-hero-title')?.value.trim() || DEFAULT_SITE_CONFIG.hero_title,
                hero_subtitle: document.getElementById('cust-hero-sub')?.value.trim() || '',
                search_placeholder: document.getElementById('cust-search-ph')?.value.trim() || DEFAULT_SITE_CONFIG.search_placeholder,
                footer_text: document.getElementById('cust-footer')?.value.trim() || '',
                default_theme: document.getElementById('cust-default-theme')?.value || 'dark',
                accent_preset: document.getElementById('cust-accent-preset')?.value || 'emerald',
                custom_accent_hex: document.getElementById('cust-accent-hex')?.value || '#10b981',
                show_stats: Boolean(document.getElementById('cust-show-stats')?.checked),
                show_api_btn: Boolean(document.getElementById('cust-show-api')?.checked),
                show_theme_toggle: Boolean(document.getElementById('cust-show-theme')?.checked),
                show_scanner: Boolean(document.getElementById('cust-show-scan')?.checked),
                show_ai_bg: Boolean(document.getElementById('cust-show-aibg')?.checked),
                show_report_btn: Boolean(document.getElementById('cust-show-rep')?.checked),
                announcement: {
                    enabled: Boolean(document.getElementById('cust-ann-enabled')?.checked),
                    text: document.getElementById('cust-ann-text')?.value.trim() || '',
                    style: document.getElementById('cust-ann-style')?.value || 'info',
                    cta_label: document.getElementById('cust-ann-cta')?.value.trim() || '',
                    cta_url: document.getElementById('cust-ann-url')?.value.trim() || ''
                }
            };
            await saveSiteConfigPatch(patch);
            showToast('Website customizations saved & published!');
        } catch (err) {
            showToast(`Save failed: ${err.message}`, 'error');
        } finally {
            if (btn) { btn.disabled = false; btn.textContent = 'Save Website Customizations'; }
        }
    };

    window.openCustomSectionModal = function openCustomSectionModal(idx = -1) {
        const list = state.siteConfig.custom_sections || [];
        const item = idx >= 0 ? list[idx] : null;
        document.getElementById('cs-index').value = String(idx);
        document.getElementById('cs-modal-title').textContent = item ? 'Edit Custom Website Block' : 'Add Custom Website Block';
        document.getElementById('cs-title').value = item?.title || '';
        document.getElementById('cs-badge').value = item?.badge || '';
        const plSel = document.getElementById('cs-placement');
        if (plSel) {
            plSel.value = item?.placement === 'top' ? 'top' : 'bottom';
            refreshPremiumSelect(plSel);
        }
        document.getElementById('cs-body').value = item?.body || '';
        document.getElementById('cs-btn-label').value = item?.btn_label || '';
        document.getElementById('cs-btn-url').value = item?.btn_url || '';
        window.openModal('custom-section-modal');
    };

    window.submitCustomSectionForm = async function submitCustomSectionForm(e) {
        e.preventDefault();
        const idx = parseInt(document.getElementById('cs-index').value, 10);
        const list = [...(state.siteConfig.custom_sections || [])];
        const entry = {
            title: document.getElementById('cs-title').value.trim(),
            badge: document.getElementById('cs-badge').value.trim(),
            placement: document.getElementById('cs-placement').value || 'bottom',
            body: document.getElementById('cs-body').value.trim(),
            btn_label: document.getElementById('cs-btn-label').value.trim(),
            btn_url: document.getElementById('cs-btn-url').value.trim(),
            visible: true
        };
        if (idx >= 0 && idx < list.length) list[idx] = entry;
        else list.push(entry);

        try {
            await saveSiteConfigPatch({ custom_sections: list });
            window.closeModal('custom-section-modal');
            renderAdminCustomizerPane(document.getElementById('admin-main-pane'));
            showToast('Custom block saved!');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    window.deleteCustomSection = async function deleteCustomSection(idx) {
        const list = [...(state.siteConfig.custom_sections || [])];
        list.splice(idx, 1);
        try {
            await saveSiteConfigPatch({ custom_sections: list });
            renderAdminCustomizerPane(document.getElementById('admin-main-pane'));
            showToast('Custom block deleted.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    window.addCustomNavLink = async function addCustomNavLink() {
        const lbl = document.getElementById('new-nav-label')?.value.trim();
        const url = document.getElementById('new-nav-url')?.value.trim();
        if (!lbl || !/^https?:\/\//i.test(url || '')) {
            showToast('Enter a valid label and https:// URL.', 'warn');
            return;
        }
        const list = [...(state.siteConfig.custom_nav_links || []), { label: lbl, url }];
        try {
            await saveSiteConfigPatch({ custom_nav_links: list });
            renderAdminCustomizerPane(document.getElementById('admin-main-pane'));
            showToast('Navbar link added!');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    window.deleteCustomNavLink = async function deleteCustomNavLink(idx) {
        const list = [...(state.siteConfig.custom_nav_links || [])];
        list.splice(idx, 1);
        try {
            await saveSiteConfigPatch({ custom_nav_links: list });
            renderAdminCustomizerPane(document.getElementById('admin-main-pane'));
            showToast('Navbar link removed.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    window.addCustomUnit = async function addCustomUnit() {
        const val = document.getElementById('new-unit-input')?.value.trim();
        if (!val) return;
        const list = [...(state.siteConfig.custom_units || DEFAULT_SITE_CONFIG.custom_units)];
        if (list.some((u) => u.toLowerCase() === val.toLowerCase())) {
            showToast('Unit already exists.', 'warn');
            return;
        }
        list.push(val);
        try {
            await saveSiteConfigPatch({ custom_units: list });
            renderAdminCustomizerPane(document.getElementById('admin-main-pane'));
            showToast(`Added unit "${val}"`);
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    window.removeCustomUnit = async function removeCustomUnit(idx) {
        const list = [...(state.siteConfig.custom_units || [])];
        if (list.length <= 1) return;
        list.splice(idx, 1);
        try {
            await saveSiteConfigPatch({ custom_units: list });
            renderAdminCustomizerPane(document.getElementById('admin-main-pane'));
            showToast('Unit removed.');
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // ================= SUB-ADMIN USERS & WEBSITE USERS MANAGER =================
    function renderRegisteredWebsiteUsersRows() {
        const q = String(state.websiteUserSearch || '').trim().toLowerCase();
        const webUsers = (state.websiteUsersCache || []).filter((w) => {
            if (!q) return true;
            return (
                String(w.full_name || '').toLowerCase().includes(q) ||
                String(w.email || '').toLowerCase().includes(q) ||
                String(w.username || '').toLowerCase().includes(q)
            );
        });
        if (!webUsers.length) {
            return '<div class="admin-row-card"><div class="admin-row-sub">No matching website or Google accounts found yet. Users appear here automatically when they Sign In or Create an Account.</div></div>';
        }
        return webUsers.map((w) => {
            const isAlreadyAdmin = Boolean(w.admin_id);
            const safePic = safeImageUrl(w.avatar_url || '');
            return `
                <div class="admin-row-card">
                    <div class="admin-row-main">
                        <div class="admin-row-title" style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                            ${safePic ? `<img src="${escapeHtml(safePic)}" alt="" style="width:22px; height:22px; border-radius:50%; object-fit:cover;" />` : ''}
                            <span>${escapeHtml(w.full_name || w.username || w.email)}</span>
                            <span class="badge ${w.provider === 'google' ? 'badge-sl' : 'badge-source'}">${w.provider === 'google' ? 'Google' : 'Email Account'}</span>
                            ${isAlreadyAdmin ? '<span class="badge badge-verified">Admin Enabled</span>' : ''}
                        </div>
                        <div class="admin-row-sub">
                            ${escapeHtml(w.email)}${w.username ? ` &bull; <code>@${escapeHtml(w.username)}</code>` : ''}
                        </div>
                    </div>
                    <div class="admin-row-actions">
                        ${isAlreadyAdmin
                            ? `<button type="button" class="btn btn-ghost btn-compact" onclick="openAdminUserModal('${w.admin_id}')">Edit Services</button>`
                            : `<button type="button" class="btn btn-primary btn-compact" onclick="grantAdminToWebsiteUser('${w.id}')">+ Grant Admin</button>`
                        }
                    </div>
                </div>
            `;
        }).join('');
    }

    window.filterWebsiteUsersList = function filterWebsiteUsersList(val) {
        state.websiteUserSearch = val || '';
        const listEl = document.getElementById('admin-web-users-list');
        if (listEl) listEl.innerHTML = renderRegisteredWebsiteUsersRows();
    };

    async function renderAdminUsersPane(pane) {
        try {
            const { data: res } = await supaFetch('/rest/v1/rpc/admin_list_users', {
                method: 'POST',
                useAnon: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ p_token: state.adminSession.token })
            });
            state.adminUsersCache = (res && res.ok && Array.isArray(res.users)) ? res.users : [];
            state.websiteUsersCache = (res && res.ok && Array.isArray(res.website_users)) ? res.website_users : [];
        } catch (e) {
            state.adminUsersCache = [];
            state.websiteUsersCache = [];
        }

        const users = state.adminUsersCache || [];
        pane.innerHTML = `
            <div class="admin-pane-enter">
                <div class="admin-section-head">
                    <div>
                        <h3>Admin Users &amp; Enabled Services</h3>
                        <p>Grant admin services to any registered/Google user or create custom admins. Users log in normally with their email/username &amp; services unlock automatically.</p>
                    </div>
                    <button type="button" class="btn btn-primary btn-compact" onclick="openAdminUserModal(null)">+ Add New Admin</button>
                </div>

                <div class="admin-list-stack">
                    ${users.map((u) => {
                        const enabledServices = ADMIN_SERVICES_META.filter((s) => adminUserHasServiceKey(u, s.key));
                        const subBits = [
                            `<code>@${escapeHtml(u.username)}</code>`,
                            u.email ? escapeHtml(u.email) : '',
                            `${enabledServices.length}/${ADMIN_SERVICES_META.length} services`
                        ].filter(Boolean).join(' &bull; ');
                        return `
                            <div class="admin-row-card">
                                <div class="admin-row-main">
                                    <div class="admin-row-title">
                                        <span>${escapeHtml(u.display_name || u.username)}</span>
                                        <span class="badge ${u.is_super_admin ? 'badge-sl' : 'badge-source'}">${escapeHtml(u.role_label || 'Admin')}</span>
                                        <span class="badge ${u.is_active ? 'badge-verified' : 'badge-source'}">${u.is_active ? 'Active' : 'Disabled'}</span>
                                        ${u.website_user_id ? '<span class="badge badge-source">Linked Account</span>' : ''}
                                    </div>
                                    <div class="admin-row-sub">${subBits}</div>
                                    <div class="auth-perm-pills" style="margin-top:8px;">
                                        ${enabledServices.slice(0, 6).map((s) => `<span class="auth-perm-pill">${escapeHtml(s.label)}</span>`).join('')}
                                        ${enabledServices.length > 6 ? `<span class="badge badge-source">+${enabledServices.length - 6} more</span>` : ''}
                                    </div>
                                </div>
                                <div class="admin-row-actions">
                                    <button type="button" class="btn btn-ghost btn-compact" onclick="openAdminUserModal('${u.id}')">Edit &amp; Services</button>
                                    ${!u.is_super_admin ? `<button type="button" class="btn btn-danger-soft btn-compact" onclick="deleteAdminUser('${u.id}', '${escapeHtml(u.username).replace(/'/g, "\\'")}')">Delete</button>` : ''}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>

                <div class="admin-card-box" style="margin-top:18px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
                        <div>
                            <h4 style="margin:0;">Website &amp; Google Users (${(state.websiteUsersCache || []).length})</h4>
                            <small style="color:var(--text-secondary);">Promote any signed-up or Google user to an Admin with custom enabled services.</small>
                        </div>
                        <input type="text" class="form-control" style="max-width:250px;" value="${escapeHtml(state.websiteUserSearch || '')}" placeholder="Search email, name, username..." oninput="filterWebsiteUsersList(this.value)" />
                    </div>
                    <div id="admin-web-users-list" class="admin-list-stack">
                        ${renderRegisteredWebsiteUsersRows()}
                    </div>
                </div>
            </div>
        `;
    }

    window.grantAdminToWebsiteUser = function grantAdminToWebsiteUser(websiteUserId) {
        const w = (state.websiteUsersCache || []).find((x) => x.id === websiteUserId);
        if (!w) return;
        window.openAdminUserModal(null, w);
    };

    window.onSelectWebsiteUserForAdmin = function onSelectWebsiteUserForAdmin(websiteUserId) {
        const hiddenId = document.getElementById('au-website-user-id');
        if (hiddenId) hiddenId.value = websiteUserId || '';
        const w = websiteUserId ? (state.websiteUsersCache || []).find((x) => x.id === websiteUserId) : null;
        const passEl = document.getElementById('au-password');
        const passLbl = document.getElementById('au-password-label');
        if (w) {
            document.getElementById('au-display-name').value = w.full_name || w.username || '';
            document.getElementById('au-username').value = w.username || (w.email ? w.email.split('@')[0] : '');
            document.getElementById('au-email').value = w.email || '';
            if (passEl) passEl.required = false;
            if (passLbl) passLbl.textContent = 'Password (Optional — uses Google / Website login)';
        } else {
            if (passEl) passEl.required = !document.getElementById('au-id').value.trim();
            if (passLbl) passLbl.textContent = 'Password (Required unless Email is linked)';
        }
    };

    window.openAdminUserModal = function openAdminUserModal(userId, prefillWebsiteUser = null) {
        const u = userId ? (state.adminUsersCache || []).find((x) => x.id === userId) : null;
        const w = prefillWebsiteUser || null;
        document.getElementById('admin-user-modal-title').textContent = u
            ? `Edit Admin — ${u.display_name || u.username}`
            : (w ? `Grant Admin Access — ${w.full_name || w.email}` : 'Add New Admin User');
        document.getElementById('au-id').value = u ? u.id : '';
        document.getElementById('au-website-user-id').value = u ? (u.website_user_id || '') : (w ? w.id : '');
        document.getElementById('au-display-name').value = u ? (u.display_name || '') : (w ? (w.full_name || w.username || '') : '');
        document.getElementById('au-username').value = u ? (u.username || '') : (w ? (w.username || (w.email ? w.email.split('@')[0] : '')) : '');
        document.getElementById('au-email').value = u ? (u.email || '') : (w ? (w.email || '') : '');
        document.getElementById('au-role').value = u ? (u.role_label || 'Moderator') : 'Moderator';
        document.getElementById('au-password').value = '';
        const isLinkedUser = Boolean((u && (u.website_user_id || u.email)) || w);
        document.getElementById('au-password').required = !u && !isLinkedUser;
        document.getElementById('au-password-label').textContent = u
            ? 'New Password (Leave blank to keep)'
            : (isLinkedUser ? 'Password (Optional — uses Google / Website login)' : 'Password (Required unless Email is linked)');
        document.getElementById('au-active').checked = u ? Boolean(u.is_active) : true;
        document.getElementById('au-active').disabled = Boolean(u && u.is_super_admin);

        const pickGroup = document.getElementById('au-pick-user-group');
        const pickSel = document.getElementById('au-pick-website-user');
        const availableWebUsers = (state.websiteUsersCache || []).filter((x) => !x.admin_id);
        if (pickGroup && pickSel) {
            if (!u && availableWebUsers.length > 0) {
                pickGroup.style.display = 'block';
                pickSel.innerHTML = '<option value="">-- Create standalone admin or pick registered user --</option>' +
                    availableWebUsers.map((x) => `<option value="${escapeHtml(x.id)}">${escapeHtml(x.full_name || x.username)} (${escapeHtml(x.email)} • ${x.provider === 'google' ? 'Google' : 'Email'})</option>`).join('');
                pickSel.value = w ? w.id : '';
                refreshPremiumSelect(pickSel);
            } else {
                pickGroup.style.display = 'none';
            }
        }

        const grid = document.getElementById('au-services-grid');
        if (grid) {
            const sv = (u && u.services) || {};
            const lockedSuper = Boolean(u && u.is_super_admin);
            grid.innerHTML = ADMIN_SERVICES_META.map((s) => {
                const legacyKey = LEGACY_SERVICE_ALIASES[s.key];
                const hasExplicit = Object.prototype.hasOwnProperty.call(sv, s.key);
                const checked = lockedSuper || Boolean(hasExplicit ? sv[s.key] : (legacyKey ? sv[legacyKey] : false));
                return `
                    <label class="admin-service-tile" for="ausvc-${s.key}">
                        <span>
                            ${escapeHtml(s.label)}
                            <small>${escapeHtml(s.desc)}</small>
                        </span>
                        <span class="sl-switch">
                            <input type="checkbox" id="ausvc-${s.key}" data-service-key="${s.key}" ${checked ? 'checked' : ''} ${lockedSuper ? 'disabled' : ''} />
                            <span class="sl-switch-slider"></span>
                        </span>
                    </label>
                `;
            }).join('');
        }
        window.openModal('admin-user-modal');
    };

    window.applyAdminServicePreset = function applyAdminServicePreset(preset) {
        const catalogKeys = new Set([
            'product_add', 'product_edit', 'product_edit_barcode', 'product_verify',
            'category_add', 'category_edit', 'brand_add', 'brand_edit', 'reports_manage'
        ]);
        document.querySelectorAll('#au-services-grid input[data-service-key]').forEach((cb) => {
            if (cb.disabled) return;
            const k = cb.dataset.serviceKey;
            if (preset === 'full') cb.checked = true;
            else if (preset === 'none') cb.checked = false;
            else if (preset === 'catalog') cb.checked = catalogKeys.has(k);
        });
    };

    window.submitAdminUserForm = async function submitAdminUserForm(e) {
        e.preventDefault();
        const idVal = document.getElementById('au-id').value.trim() || null;
        const webUid = document.getElementById('au-website-user-id').value.trim() || null;
        const emailVal = document.getElementById('au-email').value.trim() || null;
        const btn = document.getElementById('au-submit-btn');
        btn.disabled = true;
        btn.textContent = 'Saving...';

        const services = {};
        document.querySelectorAll('#au-services-grid input[data-service-key]').forEach((cb) => {
            services[cb.dataset.serviceKey] = Boolean(cb.checked);
        });

        try {
            const { data: res } = await supaFetch('/rest/v1/rpc/admin_upsert_user', {
                method: 'POST',
                useAnon: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    p_token: state.adminSession.token,
                    p_id: idVal,
                    p_username: document.getElementById('au-username').value.trim(),
                    p_display_name: document.getElementById('au-display-name').value.trim(),
                    p_password: document.getElementById('au-password').value || '',
                    p_role_label: document.getElementById('au-role').value.trim() || 'Moderator',
                    p_is_active: Boolean(document.getElementById('au-active').checked),
                    p_services: services,
                    p_email: emailVal,
                    p_website_user_id: webUid
                })
            });
            if (res && res.ok) {
                window.closeModal('admin-user-modal');
                await renderAdminUsersPane(document.getElementById('admin-main-pane'));
                showToast('Admin permissions saved!');
            } else {
                throw new Error((res && res.message) || 'Failed to save admin user');
            }
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Save Admin User';
        }
    };

    window.deleteAdminUser = async function deleteAdminUser(userId, username) {
        const ok = await showCustomConfirm({
            title: 'Delete Admin User?',
            message: `Remove admin "@${username}" permanently? They will immediately lose all admin permissions.`,
            confirmText: 'Delete Admin',
            danger: true
        });
        if (!ok) return;

        try {
            const { data: res } = await supaFetch('/rest/v1/rpc/admin_delete_user', {
                method: 'POST',
                useAnon: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ p_token: state.adminSession.token, p_id: userId })
            });
            if (res && res.ok) {
                await renderAdminUsersPane(document.getElementById('admin-main-pane'));
                showToast(`Admin "@${username}" deleted.`);
            } else {
                throw new Error((res && res.message) || 'Delete failed');
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    // ================= SECURITY & CREDENTIALS TAB =================
    function renderAdminSecurityPane(pane) {
        const adm = state.adminSession?.admin || {};
        const panelUser = state.adminSession?.panel_username || 'adminpanel';
        const isSuper = Boolean(adm.is_super_admin);

        pane.innerHTML = `
            <div class="admin-pane-enter">
                <div class="admin-section-head">
                    <div>
                        <h3>Security &amp; Login Credentials</h3>
                        <p>Update Admin Panel Gate credentials and Admin Account login username &amp; password.</p>
                    </div>
                </div>

                <div class="admin-list-stack">
                    ${isSuper ? `
                        <form class="admin-card-box" onsubmit="submitPanelCredentialsUpdate(event)">
                            <h4>1. Change Admin Panel Login (Secret Gate)</h4>
                            <div class="form-grid">
                                <div class="form-group">
                                    <label for="sec-panel-user">Admin Panel Username *</label>
                                    <input type="text" id="sec-panel-user" class="form-control" value="${escapeHtml(panelUser)}" required minlength="3" />
                                </div>
                                <div class="form-group">
                                    <label for="sec-panel-cur">Current Panel Password *</label>
                                    <input type="password" id="sec-panel-cur" class="form-control" placeholder="Current password" required />
                                </div>
                                <div class="form-group">
                                    <label for="sec-panel-new">New Panel Password (Optional)</label>
                                    <input type="password" id="sec-panel-new" class="form-control" placeholder="Min 6 chars (leave blank to keep)" />
                                </div>
                                <div class="form-group">
                                    <label for="sec-panel-conf">Confirm New Password</label>
                                    <input type="password" id="sec-panel-conf" class="form-control" placeholder="Repeat new password" />
                                </div>
                            </div>
                            <div style="display:flex; justify-content:flex-end; margin-top:12px;">
                                <button type="submit" class="btn btn-primary" id="sec-panel-btn">Update Panel Credentials</button>
                            </div>
                        </form>
                    ` : ''}

                    <form class="admin-card-box" onsubmit="submitAccountCredentialsUpdate(event)">
                        <h4>${isSuper ? '2. ' : ''}Change Admin Account Login (@${escapeHtml(adm.username || 'admin')})</h4>
                        <div class="form-grid">
                            <div class="form-group">
                                <label for="sec-acc-user">Admin Account Username *</label>
                                <input type="text" id="sec-acc-user" class="form-control" value="${escapeHtml(adm.username || '')}" required minlength="3" />
                            </div>
                            <div class="form-group">
                                <label for="sec-acc-cur">Current Account Password *</label>
                                <input type="password" id="sec-acc-cur" class="form-control" placeholder="Current account password" required />
                            </div>
                            <div class="form-group">
                                <label for="sec-acc-new">New Account Password (Optional)</label>
                                <input type="password" id="sec-acc-new" class="form-control" placeholder="Min 6 chars (leave blank to keep)" />
                            </div>
                            <div class="form-group">
                                <label for="sec-acc-conf">Confirm New Password</label>
                                <input type="password" id="sec-acc-conf" class="form-control" placeholder="Repeat new password" />
                            </div>
                        </div>
                        <div style="display:flex; justify-content:flex-end; margin-top:12px;">
                            <button type="submit" class="btn btn-primary" id="sec-acc-btn">Update Admin Account Credentials</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    }

    window.submitPanelCredentialsUpdate = async function submitPanelCredentialsUpdate(e) {
        e.preventDefault();
        const curPass = document.getElementById('sec-panel-cur').value;
        const newUser = document.getElementById('sec-panel-user').value.trim();
        const newPass = document.getElementById('sec-panel-new').value;
        const confPass = document.getElementById('sec-panel-conf').value;
        if (newPass && newPass !== confPass) {
            showToast('New panel passwords do not match.', 'warn');
            return;
        }
        const btn = document.getElementById('sec-panel-btn');
        btn.disabled = true;
        try {
            const { data: res } = await supaFetch('/rest/v1/rpc/admin_update_panel_credentials', {
                method: 'POST',
                useAnon: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    p_token: state.adminSession.token,
                    p_current_password: curPass,
                    p_new_username: newUser,
                    p_new_password: newPass || null
                })
            });
            if (res && res.ok) {
                state.adminSession.panel_username = res.panel_username || newUser;
                saveAdminSession(state.adminSession);
                document.getElementById('sec-panel-cur').value = '';
                document.getElementById('sec-panel-new').value = '';
                document.getElementById('sec-panel-conf').value = '';
                showToast('Admin Panel login credentials updated!');
            } else {
                throw new Error((res && res.message) || 'Update failed');
            }
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            btn.disabled = false;
        }
    };

    window.submitAccountCredentialsUpdate = async function submitAccountCredentialsUpdate(e) {
        e.preventDefault();
        const curPass = document.getElementById('sec-acc-cur').value;
        const newUser = document.getElementById('sec-acc-user').value.trim();
        const newPass = document.getElementById('sec-acc-new').value;
        const confPass = document.getElementById('sec-acc-conf').value;
        if (newPass && newPass !== confPass) {
            showToast('New account passwords do not match.', 'warn');
            return;
        }
        const btn = document.getElementById('sec-acc-btn');
        btn.disabled = true;
        try {
            const { data: res } = await supaFetch('/rest/v1/rpc/admin_update_account_credentials', {
                method: 'POST',
                useAnon: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    p_token: state.adminSession.token,
                    p_current_password: curPass,
                    p_new_username: newUser,
                    p_new_password: newPass || null
                })
            });
            if (res && res.ok) {
                state.adminSession.admin.username = res.username || newUser;
                saveAdminSession(state.adminSession);
                renderAuthNavbarButton();
                const ident = document.getElementById('admin-shell-identity');
                if (ident) {
                    const adm = state.adminSession.admin;
                    ident.textContent = `${adm.display_name || adm.username} (@${adm.username}) • ${adm.role_label || 'Admin'}`;
                }
                document.getElementById('sec-acc-cur').value = '';
                document.getElementById('sec-acc-new').value = '';
                document.getElementById('sec-acc-conf').value = '';
                showToast('Admin Account login credentials updated!');
            } else {
                throw new Error((res && res.message) || 'Update failed');
            }
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            btn.disabled = false;
        }
    };

    // ================= BOOTSTRAP =================
    document.addEventListener('DOMContentLoaded', async () => {
        try { localStorage.removeItem('SL_FACTS_RUNTIME_CONFIG'); } catch (e) {}
        loadStoredSessions();
        const savedTheme = localStorage.getItem(LS_THEME_KEY) || state.siteConfig.default_theme || 'dark';
        applyTheme(savedTheme);
        document.querySelectorAll('select.form-control, select.select-control').forEach(initPremiumSelect);
        bindImageDropzone('f-image-dropzone', 'add');
        bindImageDropzone('e-image-dropzone', 'edit');
        bindSecretAdminTrigger();

        const pillsBar = document.getElementById('category-pills');
        if (pillsBar) {
            pillsBar.addEventListener('wheel', (ev) => {
                if (pillsBar.scrollWidth > pillsBar.clientWidth && Math.abs(ev.deltaY) > Math.abs(ev.deltaX)) {
                    ev.preventDefault();
                    pillsBar.scrollLeft += ev.deltaY;
                }
            }, { passive: false });
        }

        await handleOAuthRedirectCallback();
        await verifyAdminSessionOnBoot();
        renderAuthNavbarButton();
        applySiteConfigToDOM(false);
        window.addEventListener('storage', (ev) => {
            if (ev && ev.key === 'SL_FACTS_TAXONOMY_SYNC_PING') {
                loadCategoriesFromDB();
            }
        });
        window.refreshAll();
    });
})();
