// Shared Footer & About Page configuration defaults and renderers
// Used by both public website pages (via script.js) and Admin Panel live previews (via admin/admin.js)

(function (global) {
    function escapeSiteHtml(value) {
        if (value === null || value === undefined) return '';
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function resolveSiteAssetUrl(url, basePath) {
        if (!url) return '';
        const trimmed = String(url).trim();
        if (
            trimmed.startsWith('http://') ||
            trimmed.startsWith('https://') ||
            trimmed.startsWith('data:') ||
            trimmed.startsWith('blob:') ||
            trimmed.startsWith('/') ||
            trimmed.startsWith('#') ||
            trimmed.startsWith('mailto:') ||
            trimmed.startsWith('tel:')
        ) {
            return trimmed;
        }
        return (basePath || '') + trimmed;
    }

    function getSocialSvg(iconKey) {
        const key = (iconKey || 'globe').toLowerCase();
        if (key === 'facebook') {
            return '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="var(--text-dim)"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>';
        }
        if (key === 'whatsapp') {
            return '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="var(--text-dim)"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
        }
        if (key === 'mail' || key === 'email') {
            return '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>';
        }
        if (key === 'youtube') {
            return '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="var(--text-dim)"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>';
        }
        if (key === 'instagram') {
            return '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>';
        }
        if (key === 'github') {
            return '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="var(--text-dim)"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>';
        }
        if (key === 'linkedin') {
            return '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="var(--text-dim)"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>';
        }
        if (key === 'phone') {
            return '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
        }
        return '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
    }

    const DEFAULT_FOOTER_CONFIG = {
        logo_url: 'https://i.ibb.co/qLVD2YWg/d7bf73944e81.png',
        brand_name: 'NexDv',
        brand_desc: 'Engineering the next generation of enterprise software and elite mobile utilities for the modern digital landscape.',
        copyright_text: '© 2026 NexDv SOFTWARE SOLUTIONS.',
        social_links: [
            { title: 'Facebook', icon: 'facebook', url: 'https://www.facebook.com/nexdv' },
            { title: 'WhatsApp', icon: 'whatsapp', url: 'https://wa.me/94787354843' },
            { title: 'Email', icon: 'mail', url: 'mailto:asankachandima055@gmail.com' }
        ],
        columns: [
            {
                title: 'Ecosystem',
                links: [
                    { label: 'Rupix PRO V2.4', url: 'pc.html', highlight: false, new_tab: false },
                    { label: 'B Corder Mobile', url: 'mobile.html', highlight: false, new_tab: false },
                    { label: 'DYC App', url: 'mobile.html', highlight: false, new_tab: false },
                    { label: 'HelpMate', url: 'mobile.html', highlight: false, new_tab: false },
                    { label: 'Riya Mithuru', url: 'mobile.html', highlight: false, new_tab: false },
                    { label: 'Tiffie', url: 'mobile.html', highlight: false, new_tab: false }
                ]
            },
            {
                title: 'Company',
                links: [
                    { label: 'About Us', url: 'about.html', highlight: false, new_tab: false },
                    { label: 'Contact', url: 'about.html', highlight: false, new_tab: false },
                    { label: 'Privacy Policy', url: 'privacy.html', highlight: false, new_tab: false },
                    { label: 'Terms & Conditions', url: 'terms.html', highlight: false, new_tab: false }
                ]
            },
            {
                title: 'Support',
                links: [
                    { label: 'WhatsApp Support', url: 'https://wa.me/94787354843', highlight: true, new_tab: true },
                    { label: 'Documentation', url: '#', highlight: false, new_tab: false }
                ]
            }
        ]
    };

    const DEFAULT_ABOUT_CONFIG = {
        hero_badge: 'Our Story',
        hero_title: 'Engineering the',
        hero_highlight: 'Digital Future',
        hero_subtitle: 'We are NexDV. A team of elite developers pushing the boundaries of software architecture to deliver unparalleled digital experiences.',
        founder_image: 'assets/My img.jpg',
        founder_badge: 'Co-Founder & Lead Engineer',
        founder_name: 'Asanka Chandima',
        founder_bio: 'The driving architectural visionary behind the NexDV ecosystem. With a profound passion for complex problem-solving and modern software design, Asanka leads our engineering efforts to build high-performance, robust, and infinitely scalable digital infrastructure that powers the modern enterprise.',
        founder_links: [
            { label: 'Connect on Facebook', url: 'https://www.facebook.com/asanka.chandima.39', icon: 'facebook', style: 'outline', new_tab: true },
            { label: 'WhatsApp', url: 'https://wa.me/94787354843', icon: 'whatsapp', style: 'outline', new_tab: true },
            { label: 'Email Support', url: 'mailto:asankachandima055@gmail.com', icon: 'mail', style: 'primary', new_tab: false }
        ],
        philosophy_title: 'The NexDV',
        philosophy_highlight: 'Philosophy',
        philosophy_subtitle: "We don't just write code. We architect solutions. Discover what drives our engineering excellence.",
        values: [
            {
                icon: 'cpu',
                color: 'blue',
                title: 'Elite Performance',
                desc: 'Our software is designed for maximum efficiency. Whether it is our PC bundles or mobile utilities, we prioritize raw execution speed and minimal resource consumption.'
            },
            {
                icon: 'shield-check',
                color: 'green',
                title: 'Bulletproof Security',
                desc: "Security isn't an afterthought; it's the foundation. We implement enterprise-grade encryption and rigorous testing to ensure your data remains completely isolated and safe."
            },
            {
                icon: 'sparkles',
                color: 'purple',
                title: 'Modern Aesthetics',
                desc: "Powerful software shouldn't be complicated to use. We combine deep backend logic with stunning, glassmorphic frontend UI to create an unforgettable user experience."
            }
        ],
        mission_title: 'Transforming Ideas into',
        mission_highlight: 'Digital Reality',
        mission_p1: 'At NexDV, our journey began with a simple vision: to bridge the gap between heavy, enterprise-grade capabilities and consumer-friendly design. Over the years, we have built a powerful ecosystem of PC and Android applications.',
        mission_p2: 'From our flagship Rupix PRO suite to our everyday utilities like Riya Mithuru and HelpMate, every line of code we write is optimized to empower our users, streamline workflows, and redefine what modern software can achieve.',
        mission_points: [
            '100% Native Code Optimization',
            'Seamless Cross-Platform Ecosystem',
            '24/7 Dedicated Developer Support'
        ],
        footprint_title: 'Our Global Footprint',
        footprint_desc: 'Our software is trusted by professionals globally, providing the infrastructure needed for next-generation task management and digital creation.',
        footprint_image: '',
        footprint_stats: [
            { value: '6+', label: 'Products', color: 'blue' },
            { value: '24/7', label: 'Support', color: 'green' },
            { value: '100%', label: 'Commitment', color: 'white' }
        ],
        contact_badge: 'Get in Touch',
        contact_title: 'Contact Our Team',
        contact_subtitle: 'Have a question about our software or need custom solutions? Send us a message.',
        cta_badge: 'Official Community',
        cta_title: 'Stay Updated with',
        cta_highlight: 'NexDV',
        cta_desc: 'Want to see the latest updates, upcoming software releases, and news from our development team? Follow our official Facebook page!',
        cta_btn_text: 'Join Official Facebook',
        cta_btn_link: 'https://www.facebook.com/nexdv'
    };

    function cloneConfig(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function normalizeFooterConfig(raw) {
        const base = cloneConfig(DEFAULT_FOOTER_CONFIG);
        if (!raw || typeof raw !== 'object') return base;
        return {
            logo_url: raw.logo_url !== undefined ? raw.logo_url : base.logo_url,
            brand_name: raw.brand_name !== undefined ? raw.brand_name : base.brand_name,
            brand_desc: raw.brand_desc !== undefined ? raw.brand_desc : base.brand_desc,
            copyright_text: raw.copyright_text !== undefined ? raw.copyright_text : base.copyright_text,
            social_links: Array.isArray(raw.social_links) ? raw.social_links : base.social_links,
            columns: Array.isArray(raw.columns) ? raw.columns : base.columns
        };
    }

    function normalizeAboutConfig(raw) {
        const base = cloneConfig(DEFAULT_ABOUT_CONFIG);
        if (!raw || typeof raw !== 'object') return base;
        return {
            ...base,
            ...raw,
            founder_links: Array.isArray(raw.founder_links) ? raw.founder_links : base.founder_links,
            values: Array.isArray(raw.values) ? raw.values : base.values,
            mission_points: Array.isArray(raw.mission_points) ? raw.mission_points : base.mission_points,
            footprint_stats: Array.isArray(raw.footprint_stats) ? raw.footprint_stats : base.footprint_stats
        };
    }

    function renderFooterInto(footerEl, config, options) {
        if (!footerEl) return;
        const opts = options || {};
        const basePath = opts.basePath || '';
        const isPreview = Boolean(opts.isPreview);
        const cfg = normalizeFooterConfig(config);

        const logoUrl = resolveSiteAssetUrl(cfg.logo_url || DEFAULT_FOOTER_CONFIG.logo_url, basePath);
        const linkClickAttr = isPreview ? ' onclick="event.preventDefault();"' : '';

        const socialHtml = (cfg.social_links || []).map(s => {
            const href = isPreview ? '#' : escapeSiteHtml(s.url || '#');
            const targetAttr = (!isPreview && s.url && !String(s.url).startsWith('mailto:') && !String(s.url).startsWith('#')) ? ' target="_blank"' : '';
            return `<a href="${href}"${targetAttr}${linkClickAttr} style="transition: transform 0.3s; display: inline-block;" onmouseover="this.style.transform='scale(1.2)'" onmouseout="this.style.transform='scale(1)'" title="${escapeSiteHtml(s.title || '')}">${getSocialSvg(s.icon)}</a>`;
        }).join('');

        const columnsHtml = (cfg.columns || []).map(col => {
            const linksHtml = (col.links || []).map(lnk => {
                const href = isPreview ? '#' : escapeSiteHtml(lnk.url || '#');
                const targetAttr = (!isPreview && lnk.new_tab) ? ' target="_blank"' : '';
                if (lnk.highlight) {
                    return `<li><a href="${href}"${targetAttr}${linkClickAttr} style="text-decoration: none; color: var(--primary); font-weight: 500;">${escapeSiteHtml(lnk.label || '')}</a></li>`;
                }
                return `<li><a href="${href}"${targetAttr}${linkClickAttr} style="text-decoration: none; color: var(--text-dim); transition: color 0.3s;" onmouseover="this.style.color='var(--primary)'" onmouseout="this.style.color='var(--text-dim)'">${escapeSiteHtml(lnk.label || '')}</a></li>`;
            }).join('');

            return `
                <div class="footer-col">
                    <h4 style="margin-bottom: 15px; font-size: 0.95rem;">${escapeSiteHtml(col.title || '')}</h4>
                    <ul style="list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; font-size: 0.85rem;">
                        ${linksHtml}
                    </ul>
                </div>
            `;
        }).join('');

        footerEl.innerHTML = `
            <div class="container footer-grid reveal active" style="padding-top: 20px; padding-bottom: 10px; display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 20px;">
                <div class="footer-col" style="grid-column: span 2;">
                    <div class="logo-group" style="margin-bottom: 10px;">
                        ${logoUrl ? `<img src="${escapeSiteHtml(logoUrl)}" alt="${escapeSiteHtml(cfg.brand_name || 'Logo')}" style="height: 45px; filter: grayscale(100%) brightness(3); opacity: 0.7; margin-left: -5px;">` : ''}
                        <span class="logo-text-main" style="font-size: 1.1rem; margin-left: 10px;">${escapeSiteHtml(cfg.brand_name || '')}</span>
                    </div>
                    <p class="footer-desc" style="max-width: 300px; font-size: 0.85rem; margin-bottom: 15px; color: var(--text-dim);">${escapeSiteHtml(cfg.brand_desc || '')}</p>
                    <div style="display: flex; gap: 15px; margin-top: 15px; align-items: center;">
                        ${socialHtml}
                    </div>
                </div>
                ${columnsHtml}
            </div>
            <div class="footer-bottom" style="text-align: center; padding: 15px; border-top: 1px solid var(--border); color: var(--text-dim); font-size: 0.8rem; letter-spacing: 1px;">
                ${escapeSiteHtml(cfg.copyright_text || '')}
            </div>
        `;
    }

    function getAccentColorStyle(colorKey) {
        const key = (colorKey || 'blue').toLowerCase();
        if (key === 'green') return { bg: 'rgba(16, 185, 129, 0.1)', fg: 'var(--accent)' };
        if (key === 'purple') return { bg: 'rgba(139, 92, 246, 0.1)', fg: '#8b5cf6' };
        if (key === 'amber') return { bg: 'rgba(245, 158, 11, 0.1)', fg: '#f59e0b' };
        if (key === 'white') return { bg: 'rgba(255, 255, 255, 0.08)', fg: '#ffffff' };
        return { bg: 'rgba(59, 130, 246, 0.1)', fg: 'var(--primary)' };
    }

    function renderAboutInto(root, config, options) {
        if (!root) return;
        const opts = options || {};
        const basePath = opts.basePath || '';
        const isPreview = Boolean(opts.isPreview);
        const cfg = normalizeAboutConfig(config);
        const q = (sel) => root.querySelector(sel);
        const setText = (sel, text) => {
            const el = q(sel);
            if (el) el.textContent = text || '';
        };
        const clickGuard = isPreview ? ' onclick="event.preventDefault();"' : '';

        setText('#about-hero-badge', cfg.hero_badge);
        setText('#about-hero-title', cfg.hero_title);
        setText('#about-hero-highlight', cfg.hero_highlight);
        setText('#about-hero-subtitle', cfg.hero_subtitle);

        const founderImg = q('#about-founder-img');
        if (founderImg) {
            founderImg.src = resolveSiteAssetUrl(cfg.founder_image || DEFAULT_ABOUT_CONFIG.founder_image, basePath);
            founderImg.alt = cfg.founder_name || 'Founder';
        }
        setText('#about-founder-badge', cfg.founder_badge);
        setText('#about-founder-name', cfg.founder_name);
        setText('#about-founder-bio', cfg.founder_bio);

        const founderActions = q('#about-founder-actions');
        if (founderActions) {
            founderActions.innerHTML = (cfg.founder_links || []).map(btn => {
                const href = isPreview ? '#' : escapeSiteHtml(btn.url || '#');
                const target = (!isPreview && btn.new_tab) ? ' target="_blank"' : '';
                const isPrimary = btn.style === 'primary';
                const cls = isPrimary ? 'btn-primary' : 'btn-outline';
                const borderStyle = isPrimary ? '' : ' border-color: rgba(255,255,255,0.2);';
                const iconName = (btn.icon || 'link').toLowerCase();
                const iconHtml = (iconName === 'facebook' || iconName === 'whatsapp')
                    ? getSocialSvg(iconName).replace('width="22" height="22"', 'width="20" height="20"')
                    : `<i data-lucide="${escapeSiteHtml(iconName)}" style="width: 18px; height: 18px;"></i>`;
                return `<a href="${href}"${target}${clickGuard} class="${cls}" style="padding: 12px 25px; border-radius: 30px; display: flex; align-items: center; gap: 10px;${borderStyle}">${iconHtml} ${escapeSiteHtml(btn.label || '')}</a>`;
            }).join('');
        }

        setText('#about-philosophy-title', cfg.philosophy_title);
        setText('#about-philosophy-highlight', cfg.philosophy_highlight);
        setText('#about-philosophy-subtitle', cfg.philosophy_subtitle);

        const valuesGrid = q('#about-values-grid');
        if (valuesGrid) {
            valuesGrid.innerHTML = (cfg.values || []).map(v => {
                const palette = getAccentColorStyle(v.color);
                return `
                    <div class="value-card">
                        <div class="value-icon" style="background: ${palette.bg}; color: ${palette.fg};"><i data-lucide="${escapeSiteHtml(v.icon || 'cpu')}" style="width: 30px; height: 30px;"></i></div>
                        <h3 style="margin-bottom: 15px;">${escapeSiteHtml(v.title || '')}</h3>
                        <p style="color: var(--text-dim); font-size: 0.95rem; line-height: 1.6;">${escapeSiteHtml(v.desc || '')}</p>
                    </div>
                `;
            }).join('');
        }

        setText('#about-mission-title', cfg.mission_title);
        setText('#about-mission-highlight', cfg.mission_highlight);
        setText('#about-mission-p1', cfg.mission_p1);
        setText('#about-mission-p2', cfg.mission_p2);

        const missionPoints = q('#about-mission-points');
        if (missionPoints) {
            missionPoints.innerHTML = (cfg.mission_points || []).map(pt =>
                `<li style="display: flex; align-items: center; gap: 10px; color: #fff;"><i data-lucide="check-circle" style="color: var(--primary); width: 20px; flex-shrink: 0;"></i> <span>${escapeSiteHtml(pt)}</span></li>`
            ).join('');
        }

        setText('#about-footprint-title', cfg.footprint_title);
        setText('#about-footprint-desc', cfg.footprint_desc);

        const footprintVisual = q('#about-footprint-visual');
        if (footprintVisual) {
            if (cfg.footprint_image) {
                footprintVisual.innerHTML = `<img src="${escapeSiteHtml(resolveSiteAssetUrl(cfg.footprint_image, basePath))}" alt="${escapeSiteHtml(cfg.footprint_title || 'Global Footprint')}" style="max-width: 140px; max-height: 100px; object-fit: contain; border-radius: 12px;">`;
            } else {
                footprintVisual.innerHTML = `<i data-lucide="globe" style="width: 80px; height: 80px; color: rgba(255,255,255,0.8);"></i>`;
            }
        }

        const footprintStats = q('#about-footprint-stats');
        if (footprintStats) {
            footprintStats.innerHTML = (cfg.footprint_stats || []).map(st => {
                const palette = getAccentColorStyle(st.color || 'blue');
                return `
                    <div style="text-align: center;">
                        <h4 style="font-size: 2rem; color: ${palette.fg};">${escapeSiteHtml(st.value || '')}</h4>
                        <span style="font-size: 0.85rem; color: var(--text-dim);">${escapeSiteHtml(st.label || '')}</span>
                    </div>
                `;
            }).join('');
        }

        setText('#about-contact-badge', cfg.contact_badge);
        setText('#about-contact-title', cfg.contact_title);
        setText('#about-contact-subtitle', cfg.contact_subtitle);

        setText('#about-cta-badge', cfg.cta_badge);
        setText('#about-cta-title', cfg.cta_title);
        setText('#about-cta-highlight', cfg.cta_highlight);
        setText('#about-cta-desc', cfg.cta_desc);

        const ctaBtn = q('#about-cta-btn');
        if (ctaBtn) {
            ctaBtn.href = isPreview ? '#' : (cfg.cta_btn_link || '#');
            if (!isPreview && cfg.cta_btn_link && !String(cfg.cta_btn_link).startsWith('#')) {
                ctaBtn.target = '_blank';
            }
            const ctaTextEl = q('#about-cta-btn-text');
            if (ctaTextEl) ctaTextEl.textContent = cfg.cta_btn_text || 'Join Official Facebook';
        }
    }

    function isValidDownloadUrl(url) {
        if (!url) return false;
        const u = String(url).trim();
        return Boolean(u && u !== '#' && u !== 'javascript:void(0)' && u !== 'pc.html');
    }

    function resolveIncludedApp(includedApp, allSoftwareList, allScreenshotsList) {
        if (!includedApp || !includedApp.title) return null;
        const resolved = { ...includedApp };
        if (includedApp.linked_app_id && Array.isArray(allSoftwareList)) {
            const linked = allSoftwareList.find(s => s.id === includedApp.linked_app_id);
            if (linked) {
                let linkedParsed = {};
                try {
                    linkedParsed = typeof linked.description === 'string' ? JSON.parse(linked.description) : (linked.description || {});
                } catch (e) {}
                if (!resolved.logo_url && linked.image_url) {
                    resolved.logo_url = linked.image_url;
                }
                if (!linkedParsed.coming_soon && isValidDownloadUrl(linkedParsed.download_link)) {
                    resolved.download_link = linkedParsed.download_link;
                }
            }
        }
        if (includedApp.linked_app_id && Array.isArray(allScreenshotsList)) {
            const linkedScreens = allScreenshotsList
                .filter(sc => sc.software_id === includedApp.linked_app_id)
                .sort((a, b) => {
                    const orderA = a.order_index ?? 9999;
                    const orderB = b.order_index ?? 9999;
                    if (orderA !== orderB) return orderA - orderB;
                    return new Date(a.created_at || 0) - new Date(b.created_at || 0);
                });
            if (!resolved.image_1 && linkedScreens[0]) {
                resolved.image_1 = linkedScreens[0].image_url;
            }
            if (!resolved.image_2 && linkedScreens[1]) {
                resolved.image_2 = linkedScreens[1].image_url;
            }
        }
        return resolved;
    }

    function renderIncludedVisualHtml(resolvedIncluded, basePath) {
        if (!resolvedIncluded) return '';
        const bp = basePath || '';
        const img1 = resolvedIncluded.image_1 ? resolveSiteAssetUrl(resolvedIncluded.image_1, bp) : '';
        const img2 = resolvedIncluded.image_2 ? resolveSiteAssetUrl(resolvedIncluded.image_2, bp) : '';
        const title = resolvedIncluded.title || 'Mobile App';

        if (img1 && img2) {
            return `
                <div class="nexdv-bonus-dual">
                    <img src="${escapeSiteHtml(img1)}" alt="${escapeSiteHtml(title)} UI 1" class="nexdv-bonus-dual-1">
                    <img src="${escapeSiteHtml(img2)}" alt="${escapeSiteHtml(title)} UI 2" class="nexdv-bonus-dual-2">
                </div>
            `;
        }
        const singleScreen = img1 || img2;
        if (singleScreen) {
            return `
                <div class="nexdv-bonus-single-wrap">
                    <img src="${escapeSiteHtml(singleScreen)}" alt="${escapeSiteHtml(title)} UI" class="nexdv-bonus-single-img">
                </div>
            `;
        }
        if (resolvedIncluded.logo_url) {
            const logoSrc = resolveSiteAssetUrl(resolvedIncluded.logo_url, bp);
            return `<img src="${escapeSiteHtml(logoSrc)}" alt="Bonus App Logo" style="width: 200px; height: 200px; border: 1px solid var(--border); border-radius: 20%; background: #111; object-fit: contain; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">`;
        }
        return `
            <div style="width: 200px; height: 200px; background: rgba(59,130,246,0.1); border: 1px solid var(--primary); border-radius: 20%; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
                <i data-lucide="smartphone" style="width: 80px; height: 80px; color: var(--primary);"></i>
            </div>
        `;
    }

    function triggerBonusAppDownload(bonusUrl) {
        if (!isValidDownloadUrl(bonusUrl)) return;
        const url = String(bonusUrl).trim();
        const isDirectFile = /\.(apk|exe|msi|zip|rar|7z|dmg|pkg)(\?|$)/i.test(url) || /\/releases\/download\//i.test(url);
        if (isDirectFile) {
            const iframe = document.createElement('iframe');
            iframe.style.display = 'none';
            iframe.src = url;
            document.body.appendChild(iframe);
            setTimeout(() => {
                if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
            }, 60000);
        } else {
            const tempLink = document.createElement('a');
            tempLink.href = url;
            tempLink.target = '_blank';
            tempLink.rel = 'noopener';
            tempLink.style.display = 'none';
            document.body.appendChild(tempLink);
            tempLink.click();
            tempLink.remove();
        }
    }

    const RUPIX_DEFAULT_PRICING_PLANS = [
        {
            badge: 'TRIAL',
            name: 'Trial Package',
            subtitle: 'Evaluation tier',
            monthly_fee: 'Free / N/A',
            yearly_fee: 'Free / N/A',
            lifetime_fee: 'N/A',
            limits: '3 Terminals • 3 Staff',
            offline_lease: '30 Days',
            highlighted: false,
            payment_link: ''
        },
        {
            badge: 'STARTER',
            name: 'Starter Business',
            subtitle: 'Single counter',
            monthly_fee: 'Rs. 2,500',
            yearly_fee: 'Rs. 25,000',
            lifetime_fee: 'Rs. 65,000',
            limits: '1 Terminals • 5 Staff',
            offline_lease: '30 Days',
            highlighted: false,
            payment_link: ''
        },
        {
            badge: 'PRO',
            name: 'Professional Business',
            subtitle: 'Multi counter',
            monthly_fee: 'Rs. 4,500',
            yearly_fee: 'Rs. 45,000',
            lifetime_fee: 'Rs. 95,000',
            limits: '3 Terminals • 10 Staff',
            offline_lease: '30 Days',
            highlighted: false,
            payment_link: ''
        },
        {
            badge: 'ENTERPRISE',
            name: 'Enterprise Branch',
            subtitle: 'High volume',
            monthly_fee: 'Rs. 8,500',
            yearly_fee: 'Rs. 85,000',
            lifetime_fee: 'Rs. 175,000',
            limits: '5 Terminals • 100 Staff',
            offline_lease: '30 Days',
            highlighted: true,
            payment_link: ''
        },
        {
            badge: 'LIFETIME',
            name: 'Lifetime Unlimited',
            subtitle: 'Permanent',
            monthly_fee: 'Free / N/A',
            yearly_fee: 'Free / N/A',
            lifetime_fee: 'Rs. 120,000',
            limits: '10 Terminals • 100 Staff',
            offline_lease: '30 Days',
            highlighted: false,
            payment_link: ''
        }
    ];

    function getEffectivePricingPlans(title, parsed) {
        if (parsed && Array.isArray(parsed.pricing_plans)) {
            return parsed.pricing_plans;
        }
        if (title && String(title).toLowerCase().includes('rupix')) {
            return cloneConfig(RUPIX_DEFAULT_PRICING_PLANS);
        }
        return [];
    }

    function classifyFeeValue(val) {
        const str = String(val || '').trim();
        const lower = str.toLowerCase();
        if (!str || lower === 'n/a' || lower === '-') return 'na';
        if (lower === 'free' || lower === 'free / n/a' || lower === '0' || lower === 'rs. 0') return 'free';
        return 'paid';
    }

    function parseFeeAmount(val) {
        const str = String(val || '').trim();
        if (!str) return null;
        const kind = classifyFeeValue(str);
        if (kind === 'na' || kind === 'free') return kind === 'free' ? 0 : null;
        const cleaned = str.replace(/,/g, '').match(/\d+(?:\.\d+)?/);
        if (!cleaned) return null;
        const num = parseFloat(cleaned[0]);
        return Number.isFinite(num) ? num : null;
    }

    function formatCurrencySum(amount, sampleStr) {
        const s = String(sampleStr || '').trim();
        let prefix = 'Rs. ';
        const m = s.match(/^([^0-9.,-]+)\s*/);
        if (m && m[1]) {
            prefix = m[1].trim() + (m[1].trim() === '$' ? '' : ' ');
        }
        const formatted = Number.isInteger(amount)
            ? amount.toLocaleString('en-US')
            : amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        return prefix + formatted;
    }

    function orderMatchesPlan(order, plan, billingLabel) {
        if (!order || !plan) return false;
        const ordName = String(order.package_name || '').trim().toLowerCase();
        const planName = String(plan.name || '').trim().toLowerCase();
        const ordBadge = String(order.package_badge || '').trim().toLowerCase();
        const planBadge = String(plan.badge || '').trim().toLowerCase();

        const planMatched = (ordName && planName)
            ? ordName === planName
            : Boolean(!ordName && ordBadge && planBadge && ordBadge === planBadge);
        if (!planMatched) return false;

        if (billingLabel && order.billing_label) {
            const ordBilling = String(order.billing_label).trim().toLowerCase();
            const targetBilling = String(billingLabel).trim().toLowerCase();
            if (ordBilling && targetBilling && ordBilling !== targetBilling) {
                return false;
            }
        }
        return true;
    }

    function resolvePackageDownloadUrl(plan, softwareDefaultUrl) {
        if (plan && isValidDownloadUrl(plan.download_url)) {
            return String(plan.download_url).trim();
        }
        return isValidDownloadUrl(softwareDefaultUrl) ? String(softwareDefaultUrl).trim() : '';
    }

    function resolveOrderDownloadUrl(order, plansList, softwareDefaultUrl) {
        if (order && isValidDownloadUrl(order.package_download_url)) {
            return String(order.package_download_url).trim();
        }
        const plans = Array.isArray(plansList) ? plansList : [];
        const matchedPlan = plans.find(p => orderMatchesPlan(order, p));
        if (matchedPlan && isValidDownloadUrl(matchedPlan.download_url)) {
            return String(matchedPlan.download_url).trim();
        }
        return isValidDownloadUrl(softwareDefaultUrl) ? String(softwareDefaultUrl).trim() : '';
    }

    function getPlanBillingOptions(plan) {
        if (!plan) return [];
        const sfStr = String(plan.software_fee || '').trim();
        const sfKind = classifyFeeValue(sfStr);
        const sfNum = sfKind === 'paid' ? parseFeeAmount(sfStr) : 0;
        const hasSoftwareFee = Boolean(sfKind === 'paid' && sfNum && sfNum > 0);
        const hasAnyRecurring = ['monthly_fee', 'yearly_fee', 'lifetime_fee'].some(k => classifyFeeValue(plan[k]) !== 'na');
        const sfOnly = Boolean(plan.software_fee_only) || (hasSoftwareFee && !hasAnyRecurring);

        if (sfOnly && hasSoftwareFee) {
            return [{
                key: 'software_fee_only',
                label: 'One-Time Software Fee',
                price: sfStr,
                planFee: 'N/A',
                softwareFee: sfStr,
                totalPrice: sfStr,
                isFree: false,
                hasSoftwareFee: true,
                softwareFeeOnly: true
            }];
        }

        const options = [];
        [
            { key: 'monthly', label: 'Monthly', val: plan.monthly_fee },
            { key: 'yearly', label: 'Yearly', val: plan.yearly_fee },
            { key: 'lifetime', label: 'Lifetime', val: plan.lifetime_fee }
        ].forEach(item => {
            const kind = classifyFeeValue(item.val);
            if (kind === 'paid') {
                const rawPrice = String(item.val).trim();
                const planNum = parseFeeAmount(rawPrice);
                const applySetup = Boolean(hasSoftwareFee && item.key !== 'lifetime' && planNum !== null);
                const totalPrice = applySetup ? formatCurrencySum(planNum + sfNum, rawPrice || sfStr) : rawPrice;
                options.push({
                    key: item.key,
                    label: item.label,
                    price: rawPrice,
                    planFee: rawPrice,
                    softwareFee: applySetup ? sfStr : '',
                    totalPrice,
                    isFree: false,
                    hasSoftwareFee: applySetup,
                    softwareFeeOnly: false
                });
            } else if (kind === 'free') {
                options.push({
                    key: item.key,
                    label: item.label,
                    price: 'Free',
                    planFee: 'Free',
                    softwareFee: '',
                    totalPrice: 'Free',
                    isFree: true,
                    hasSoftwareFee: false,
                    softwareFeeOnly: false
                });
            }
        });
        return options;
    }

    function isPlanFreeOnly(plan) {
        const opts = getPlanBillingOptions(plan);
        return opts.length > 0 && opts.every(o => o.isFree);
    }

    function formatFeeColor(val, kind, paidColor) {
        const str = String(val || 'N/A').trim() || 'N/A';
        if (kind === 'paid') return `<span style="color: ${paidColor}; font-weight: 700;">${escapeSiteHtml(str)}</span>`;
        return `<span style="color: #e2e8f0; font-weight: 600;">${escapeSiteHtml(str)}</span>`;
    }

    function renderPricingSection(sectionEl, opts) {
        if (!sectionEl) return;
        const o = opts || {};
        const plans = Array.isArray(o.plans) ? o.plans : [];
        if (plans.length === 0) {
            sectionEl.style.display = 'none';
            return;
        }
        sectionEl.style.display = 'block';
        const paymentRequired = Boolean(o.paymentRequired);

        global.__nexdvPricingCtx = {
            softwareId: o.softwareId || '',
            title: o.title || 'Software',
            downloadLink: o.downloadLink || '',
            comingSoon: Boolean(o.comingSoon),
            bonusApp: o.bonusApp || null,
            paymentRequired,
            paymentInstructions: o.paymentInstructions || '',
            plans
        };

        const cardsHtml = plans.map((plan, idx) => {
            const isHighlighted = Boolean(plan.highlighted);
            const mKind = classifyFeeValue(plan.monthly_fee);
            const yKind = classifyFeeValue(plan.yearly_fee);
            const lKind = classifyFeeValue(plan.lifetime_fee);
            const sfKind = classifyFeeValue(plan.software_fee);
            const sfNum = sfKind === 'paid' ? parseFeeAmount(plan.software_fee) : 0;
            const optsList = getPlanBillingOptions(plan);
            const firstOpt = optsList[0] || null;
            const isSfOnly = Boolean(firstOpt && firstOpt.softwareFeeOnly);
            const freeOnly = isPlanFreeOnly(plan);
            const btnLabel = paymentRequired
                ? (freeOnly ? 'Start Free Trial' : (isSfOnly ? 'Pay Software Fee' : 'Select Plan & Pay'))
                : (freeOnly ? 'Download Free Trial' : 'Select Package');

            const firstTotalRow = (!isSfOnly && sfNum > 0 && firstOpt && firstOpt.hasSoftwareFee)
                ? `<div style="display: flex; justify-content: space-between; gap: 10px; padding-top: 6px; border-top: 1px dashed rgba(255,255,255,0.1);"><span style="color: #93c5fd;">1st Payment (${escapeSiteHtml(firstOpt.label)}):</span><span style="color: #34d399; font-weight: 800;">${escapeSiteHtml(firstOpt.totalPrice)}</span></div>`
                : '';

            return `
                <div class="glass-card nexdv-pricing-card reveal active" style="padding: 24px; border-radius: 16px; display: flex; flex-direction: column; justify-content: space-between; background: rgba(15, 20, 32, 0.72); border: 1px solid ${isHighlighted ? 'rgba(99, 102, 241, 0.75)' : 'rgba(255, 255, 255, 0.08)'}; box-shadow: ${isHighlighted ? '0 0 30px rgba(99, 102, 241, 0.18)' : '0 10px 30px rgba(0,0,0,0.25)'};">
                    <div>
                        <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 14px;">
                            <span class="badge" style="margin: 0; font-size: 0.72rem; padding: 4px 12px; background: rgba(99, 102, 241, 0.14); border-color: rgba(99, 102, 241, 0.35); color: #a5b4fc;">${escapeSiteHtml((plan.badge || 'PLAN').toUpperCase())}</span>
                            ${isHighlighted ? '<span style="font-size: 0.72rem; font-weight: 600; color: #34d399; background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.3); padding: 3px 10px; border-radius: 999px;">Recommended</span>' : ''}
                        </div>
                        <h3 style="margin: 0 0 4px; font-size: 1.3rem; color: #ffffff;">${escapeSiteHtml(plan.name || 'Package')}</h3>
                        <p style="margin: 0 0 18px; color: var(--text-dim); font-size: 0.88rem;">${escapeSiteHtml(plan.subtitle || '')}</p>

                        <div style="background: rgba(0, 0, 0, 0.28); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; padding: 14px 16px; display: flex; flex-direction: column; gap: 9px; font-size: 0.86rem; margin-bottom: 20px;">
                            ${sfKind === 'paid' ? `<div style="display: flex; justify-content: space-between; gap: 10px;"><span style="color: #fde68a;">${isSfOnly ? 'Software Fee (One-Time):' : '1st-Time Software Fee:'}</span><span style="color: #fbbf24; font-weight: 700;">${escapeSiteHtml(plan.software_fee)}</span></div>` : ''}
                            ${!isSfOnly ? `
                                <div style="display: flex; justify-content: space-between; gap: 10px;"><span style="color: var(--text-dim);">Monthly Fee:</span>${formatFeeColor(plan.monthly_fee, mKind, '#34d399')}</div>
                                <div style="display: flex; justify-content: space-between; gap: 10px;"><span style="color: var(--text-dim);">Yearly Fee:</span>${formatFeeColor(plan.yearly_fee, yKind, '#38bdf8')}</div>
                                <div style="display: flex; justify-content: space-between; gap: 10px;"><span style="color: var(--text-dim);">Lifetime Fee:</span>${formatFeeColor(plan.lifetime_fee, lKind, '#c084fc')}</div>
                            ` : `<div style="display: flex; justify-content: space-between; gap: 10px;"><span style="color: var(--text-dim);">Monthly Fee:</span><span style="color: #6ee7b7; font-weight: 600;">No Monthly Fee</span></div>`}
                            ${firstTotalRow}
                            <div style="border-top: 1px dashed rgba(255,255,255,0.08); margin: 4px 0;"></div>
                            <div style="display: flex; justify-content: space-between; gap: 10px;"><span style="color: var(--text-dim);">Limits:</span><span style="color: #fff; font-weight: 600; text-align: right;">${escapeSiteHtml(plan.limits || 'Standard')}</span></div>
                            <div style="display: flex; justify-content: space-between; gap: 10px;"><span style="color: var(--text-dim);">Offline Security Lease:</span><span style="color: #fff; font-weight: 600;">${escapeSiteHtml(plan.offline_lease || '30 Days')}</span></div>
                        </div>
                    </div>

                    <button type="button" onclick="window.NexdvSiteSections.openPricingCheckout(${idx})" class="${isHighlighted ? 'btn-primary' : 'btn-outline'}" style="width: 100%; display: flex; justify-content: center; align-items: center; gap: 8px; padding: 12px 18px; ${isHighlighted ? '' : 'border-color: rgba(59,130,246,0.45); color: #93c5fd;'}">
                        <i data-lucide="${paymentRequired && !freeOnly ? 'credit-card' : 'check-circle'}" style="width: 16px; height: 16px;"></i> ${escapeSiteHtml(btnLabel)}
                    </button>
                </div>
            `;
        }).join('');

        sectionEl.innerHTML = `
            <div class="container">
                <div class="text-center reveal active" style="margin-bottom: 50px;">
                    <div class="badge">${paymentRequired ? 'Licensing &amp; Purchase' : 'Pricing Plans'}</div>
                    <h2>Choose Your Plan</h2>
                    <p style="color: var(--text-dim); max-width: 650px; margin: 16px auto 0;">
                        ${paymentRequired
                            ? `Select your preferred ${escapeSiteHtml(o.title || 'software')} package below to complete payment and activate your license.`
                            : `Explore flexible licensing packages available for ${escapeSiteHtml(o.title || 'this software')}.`}
                    </p>
                </div>
                <div class="nexdv-pricing-grid">
                    ${cardsHtml}
                </div>
            </div>
        `;
    }

    let customSelectListenersBound = false;
    function bindGlobalSelectListeners() {
        if (customSelectListenersBound || typeof document === 'undefined') return;
        customSelectListenersBound = true;
        document.addEventListener('click', (e) => {
            document.querySelectorAll('.nexdv-select.open').forEach(sel => {
                if (!sel.contains(e.target)) sel.classList.remove('open');
            });
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.nexdv-select.open').forEach(sel => sel.classList.remove('open'));
                closePricingCheckout();
            }
        });
    }

    function enhanceCustomSelects(root) {
        if (typeof document === 'undefined') return;
        bindGlobalSelectListeners();
        const scope = root || document;
        scope.querySelectorAll('select:not([data-nexdv-native])').forEach(nativeSel => {
            const existingWrap = nativeSel.nextElementSibling;
            if (existingWrap && existingWrap.classList && existingWrap.classList.contains('nexdv-select')) {
                existingWrap.remove();
            }

            nativeSel.style.display = 'none';
            const wrap = document.createElement('div');
            wrap.className = 'nexdv-select';
            if (nativeSel.style.width) wrap.style.width = nativeSel.style.width;

            const syncMenu = () => {
                const selectedOpt = nativeSel.options[nativeSel.selectedIndex] || nativeSel.options[0];
                const labelText = selectedOpt ? selectedOpt.textContent : 'Select...';
                const optsHtml = Array.from(nativeSel.options).map((opt, idx) => {
                    const isSel = idx === nativeSel.selectedIndex;
                    return `
                        <button type="button" class="nexdv-select-option ${isSel ? 'selected' : ''}" data-idx="${idx}">
                            <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeSiteHtml(opt.textContent)}</span>
                            ${isSel ? '<i data-lucide="check" style="width: 15px; height: 15px; color: #60a5fa; flex-shrink: 0;"></i>' : ''}
                        </button>
                    `;
                }).join('');

                wrap.innerHTML = `
                    <button type="button" class="nexdv-select-trigger">
                        <span class="nexdv-select-trigger-main">
                            <span class="nexdv-select-trigger-label">${escapeSiteHtml(labelText)}</span>
                        </span>
                        <svg class="nexdv-select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    </button>
                    <div class="nexdv-select-menu no-scrollbar">${optsHtml}</div>
                `;

                const trigger = wrap.querySelector('.nexdv-select-trigger');
                trigger.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const willOpen = !wrap.classList.contains('open');
                    document.querySelectorAll('.nexdv-select.open').forEach(s => s.classList.remove('open'));
                    if (willOpen) wrap.classList.add('open');
                });

                wrap.querySelectorAll('.nexdv-select-option').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const idx = parseInt(btn.getAttribute('data-idx'), 10);
                        nativeSel.selectedIndex = idx;
                        wrap.classList.remove('open');
                        nativeSel.dispatchEvent(new Event('change', { bubbles: true }));
                        syncMenu();
                    });
                });

                if (typeof lucide !== 'undefined') lucide.createIcons();
            };

            nativeSel.insertAdjacentElement('afterend', wrap);
            syncMenu();
        });
    }

    function toggleCheckoutPackageDropdown(e) {
        if (e) e.stopPropagation();
        bindGlobalSelectListeners();
        const wrap = document.getElementById('nexdv-checkout-pkg-select');
        if (!wrap) return;
        const willOpen = !wrap.classList.contains('open');
        document.querySelectorAll('.nexdv-select.open').forEach(s => s.classList.remove('open'));
        if (willOpen) wrap.classList.add('open');
    }

    function ensureCheckoutModal() {
        bindGlobalSelectListeners();
        let modal = document.getElementById('nexdv-pricing-checkout-modal');
        if (modal) return modal;
        modal = document.createElement('div');
        modal.id = 'nexdv-pricing-checkout-modal';
        modal.className = 'nexdv-checkout-overlay';
        modal.style.cssText = 'display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.82); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); z-index: 9500; align-items: center; justify-content: center; padding: 20px; overflow-y: auto; overscroll-behavior: contain;';
        modal.innerHTML = `
            <div class="glass-card nexdv-checkout-dialog no-scrollbar" style="width: 100%; max-width: 640px; max-height: 90vh; overflow-y: auto; padding: 32px; position: relative; border-radius: 22px; background: linear-gradient(135deg, rgba(16, 20, 28, 0.98), rgba(10, 12, 18, 0.98)); border: 1px solid rgba(59, 130, 246, 0.35); box-shadow: 0 30px 70px rgba(0,0,0,0.75), 0 0 40px rgba(59,130,246,0.14);">
                <button type="button" class="nexdv-modal-close" onclick="window.NexdvSiteSections.closePricingCheckout()" style="position: absolute; top: 18px; right: 18px; width: 38px; height: 38px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.15); background: rgba(255,255,255,0.08); color: #fff; cursor: pointer; font-size: 1.25rem; display: flex; align-items: center; justify-content: center;">&times;</button>
                <div id="nexdv-checkout-body"></div>
            </div>
        `;
        // Backdrop outside-click intentionally disabled so form inputs / modals don't close accidentally.
        document.body.appendChild(modal);
        return modal;
    }

    function showSiteToast(message, type) {
        if (typeof document === 'undefined') return;
        let container = document.getElementById('nexdv-site-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'nexdv-site-toast-container';
            container.style.cssText = 'position: fixed; top: 24px; left: 50%; transform: translateX(-50%); z-index: 99999; display: flex; flex-direction: column; gap: 10px; pointer-events: none; width: calc(100% - 32px); max-width: 460px; align-items: center;';
            document.body.appendChild(container);
        }
        const isErr = type === 'error';
        const toast = document.createElement('div');
        toast.style.cssText = `pointer-events: auto; display: flex; align-items: center; gap: 10px; padding: 13px 20px; border-radius: 14px; background: rgba(11, 16, 28, 0.96); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); border: 1px solid ${isErr ? 'rgba(248,113,113,0.55)' : 'rgba(52,211,153,0.55)'}; box-shadow: 0 18px 45px rgba(0,0,0,0.65); color: #fff; font-size: 0.9rem; font-weight: 600; opacity: 0; transform: translateY(-14px) scale(0.96); transition: all 0.32s cubic-bezier(0.16, 1, 0.3, 1);`;
        toast.innerHTML = `<i data-lucide="${isErr ? 'alert-circle' : 'check-circle'}" style="width: 18px; height: 18px; color: ${isErr ? '#f87171' : '#34d399'}; flex-shrink: 0;"></i><span>${escapeSiteHtml(message)}</span>`;
        container.appendChild(toast);
        if (typeof lucide !== 'undefined') lucide.createIcons();
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                toast.style.opacity = '1';
                toast.style.transform = 'translateY(0) scale(1)';
            });
        });
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(-10px) scale(0.96)';
            setTimeout(() => toast.remove(), 340);
        }, 4200);
    }

    let lockedScrollY = null;
    let scrollGuardBound = false;

    function bindModalScrollGuard() {
        if (scrollGuardBound || typeof document === 'undefined') return;
        scrollGuardBound = true;
        const guardScroll = (e) => {
            if (!document.documentElement.classList.contains('no-scroll')) return;
            const scrollable = e.target && e.target.closest
                ? e.target.closest('.nexdv-select-menu, .nexdv-checkout-dialog, .modal-overlay .glass-card, .modal-overlay .no-scrollbar')
                : null;
            if (scrollable && scrollable.scrollHeight > scrollable.clientHeight + 1) {
                if (e.type === 'wheel') {
                    const atTop = scrollable.scrollTop <= 0 && e.deltaY < 0;
                    const atBottom = scrollable.scrollTop + scrollable.clientHeight >= scrollable.scrollHeight - 1 && e.deltaY > 0;
                    if (atTop || atBottom) {
                        e.preventDefault();
                    }
                }
                return;
            }
            e.preventDefault();
        };
        document.addEventListener('wheel', guardScroll, { passive: false });
        document.addEventListener('touchmove', guardScroll, { passive: false });
    }

    function setPageScrollLock(locked) {
        if (typeof document === 'undefined') return;
        bindModalScrollGuard();
        const isAdmin = Boolean(document.querySelector('.admin-wrapper'));
        if (locked) {
            if (lockedScrollY === null) {
                if (isAdmin) {
                    lockedScrollY = 0;
                    const mc = document.querySelector('.main-content');
                    if (mc) mc.style.overflowY = 'hidden';
                } else {
                    lockedScrollY = window.scrollY || document.documentElement.scrollTop || 0;
                    document.body.style.position = 'fixed';
                    document.body.style.top = `-${lockedScrollY}px`;
                    document.body.style.left = '0';
                    document.body.style.right = '0';
                    document.body.style.width = '100%';
                }
            }
            document.documentElement.classList.add('no-scroll');
            document.body.classList.add('no-scroll');
        } else {
            const anyOpen = document.querySelector('.nexdv-checkout-overlay.is-open, .modal-overlay.active, .modal-overlay.is-open');
            if (anyOpen) return;
            document.documentElement.classList.remove('no-scroll');
            document.body.classList.remove('no-scroll');
            if (isAdmin) {
                const mc = document.querySelector('.main-content');
                if (mc) mc.style.overflowY = 'auto';
            } else if (lockedScrollY !== null) {
                const restoreY = lockedScrollY;
                document.body.style.position = '';
                document.body.style.top = '';
                document.body.style.left = '';
                document.body.style.right = '';
                document.body.style.width = '';
                window.scrollTo({ top: restoreY, behavior: 'instant' });
            }
            lockedScrollY = null;
        }
    }

    function closePricingCheckout() {
        const modal = document.getElementById('nexdv-pricing-checkout-modal');
        if (!modal || modal.style.display === 'none') return;
        modal.classList.remove('is-open');
        setPageScrollLock(false);
        setTimeout(() => {
            if (!modal.classList.contains('is-open')) {
                modal.style.display = 'none';
            }
        }, 300);
    }

    const ORDERS_CONFIG_DOC_ID = 'site_orders_config';
    const ORDERS_CONFIG_LOCAL_KEY = 'nexdv_order_email_settings_v1';
    const DEFAULT_ORDER_NOTIFY_EMAIL = 'info.nexdv@gmail.com';
    let cachedEmailSettings = null;

    function readLocalOrderEmailSettings() {
        try {
            const raw = localStorage.getItem(ORDERS_CONFIG_LOCAL_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === 'object' ? parsed : null;
        } catch (e) { return null; }
    }

    function writeLocalOrderEmailSettings(cfg) {
        try {
            if (cfg && typeof cfg === 'object') {
                localStorage.setItem(ORDERS_CONFIG_LOCAL_KEY, JSON.stringify(cfg));
            }
        } catch (e) {}
    }

    async function getOrderEmailSettings(forceRefresh) {
        if (cachedEmailSettings && !forceRefresh) return cachedEmailSettings;
        const localSaved = readLocalOrderEmailSettings();
        const defaults = {
            notify_email: (localSaved && localSaved.notify_email) || DEFAULT_ORDER_NOTIFY_EMAIL,
            apps_script_url: (localSaved && localSaved.apps_script_url) || '',
            emailjs_service_id: (localSaved && localSaved.emailjs_service_id) || '',
            emailjs_template_id: (localSaved && localSaved.emailjs_template_id) || '',
            emailjs_public_key: (localSaved && localSaved.emailjs_public_key) || '',
            admin_emails: Array.isArray(localSaved && localSaved.admin_emails) ? localSaved.admin_emails : []
        };
        if (global.firebaseDb) {
            try {
                const docRef = global.firebaseDb.collection('software').doc(ORDERS_CONFIG_DOC_ID);
                let doc = null;
                if (forceRefresh) {
                    try {
                        doc = await docRef.get({ source: 'server' });
                    } catch (srvErr) {
                        doc = await docRef.get();
                    }
                } else {
                    doc = await docRef.get();
                }
                if (doc && doc.exists) {
                    const data = doc.data();
                    let parsed = {};
                    try {
                        parsed = data.description ? JSON.parse(data.description) : data;
                    } catch (e) {
                        parsed = data;
                    }
                    if (parsed && typeof parsed === 'object') {
                        cachedEmailSettings = {
                            notify_email: String(parsed.notify_email || data.notify_email || DEFAULT_ORDER_NOTIFY_EMAIL).trim(),
                            apps_script_url: String(parsed.apps_script_url || data.apps_script_url || '').trim(),
                            emailjs_service_id: String(parsed.emailjs_service_id || data.emailjs_service_id || '').trim(),
                            emailjs_template_id: String(parsed.emailjs_template_id || data.emailjs_template_id || '').trim(),
                            emailjs_public_key: String(parsed.emailjs_public_key || data.emailjs_public_key || '').trim(),
                            admin_emails: Array.isArray(parsed.admin_emails || data.admin_emails)
                                ? (parsed.admin_emails || data.admin_emails).map(e => String(e || '').trim().toLowerCase()).filter(Boolean)
                                : []
                        };
                        writeLocalOrderEmailSettings(cachedEmailSettings);
                        return cachedEmailSettings;
                    }
                }
            } catch (e) {}
        }
        return defaults;
    }

    function isKnownAdminEmail(email, settings) {
        const em = String(email || '').trim().toLowerCase();
        if (!em || !settings) return false;
        const adminList = Array.isArray(settings.admin_emails) ? settings.admin_emails : [];
        if (adminList.includes(em)) return true;
        const notifyEmail = String(settings.notify_email || DEFAULT_ORDER_NOTIFY_EMAIL).trim().toLowerCase();
        return Boolean(notifyEmail && em === notifyEmail);
    }

    async function checkIsAdminAccount(user) {
        if (!user || !global.firebaseDb) return { isAdmin: false, isCustomerOnly: false };
        try {
            const [custSnap, settings] = await Promise.all([
                global.firebaseDb.collection('customers').doc(user.uid).get(),
                getOrderEmailSettings()
            ]);
            if (!custSnap.exists) return { isAdmin: true, isCustomerOnly: false };
            const role = custSnap.data().role;
            if (role === 'admin') return { isAdmin: true, isCustomerOnly: false };
            if (isKnownAdminEmail(user.email, settings)) {
                try {
                    await global.firebaseDb.collection('customers').doc(user.uid).set({
                        role: 'admin',
                        updated_at: new Date().toISOString()
                    }, { merge: true });
                } catch (e) {}
                return { isAdmin: true, isCustomerOnly: false };
            }
            if (role === 'customer') return { isAdmin: false, isCustomerOnly: true };
            return { isAdmin: true, isCustomerOnly: false };
        } catch (e) {
            return { isAdmin: true, isCustomerOnly: false };
        }
    }

    async function getOrderNotifyEmail() {
        const s = await getOrderEmailSettings();
        return s.notify_email || DEFAULT_ORDER_NOTIFY_EMAIL;
    }

    async function getCurrentCustomerProfile(user) {
        const u = user || (global.firebaseAuth && global.firebaseAuth.currentUser);
        if (!u || !global.firebaseDb) return null;
        try {
            const snap = await global.firebaseDb.collection('customers').doc(u.uid).get();
            return snap.exists ? { id: snap.id, ...snap.data() } : null;
        } catch (e) {
            return null;
        }
    }

    function md5Hex(input) {
        const str = unescape(encodeURIComponent(String(input || '')));
        const x = [];
        for (let i = 0; i < str.length * 8; i += 8) {
            x[i >> 5] |= (str.charCodeAt(i / 8) & 0xff) << (i % 32);
        }
        const len = str.length * 8;
        x[len >> 5] |= 0x80 << (len % 32);
        x[(((len + 64) >>> 9) << 4) + 14] = len;

        const add = (a, b) => {
            const l = (a & 0xffff) + (b & 0xffff);
            return (((a >> 16) + (b >> 16) + (l >> 16)) << 16) | (l & 0xffff);
        };
        const rol = (n, c) => (n << c) | (n >>> (32 - c));
        const cmn = (q, a, b, xk, s, t) => add(rol(add(add(a, q), add(xk, t)), s), b);
        const ff = (a, b, c, d, xk, s, t) => cmn((b & c) | (~b & d), a, b, xk, s, t);
        const gg = (a, b, c, d, xk, s, t) => cmn((b & d) | (c & ~d), a, b, xk, s, t);
        const hh = (a, b, c, d, xk, s, t) => cmn(b ^ c ^ d, a, b, xk, s, t);
        const ii = (a, b, c, d, xk, s, t) => cmn(c ^ (b | ~d), a, b, xk, s, t);

        let a = 1732584193, b = -271733879, c = -1732584194, d = 271733878;
        for (let i = 0; i < x.length; i += 16) {
            const oa = a, ob = b, oc = c, od = d;
            a = ff(a, b, c, d, x[i + 0] || 0, 7, -680876936); d = ff(d, a, b, c, x[i + 1] || 0, 12, -389564586); c = ff(c, d, a, b, x[i + 2] || 0, 17, 606105819); b = ff(b, c, d, a, x[i + 3] || 0, 22, -1044525330);
            a = ff(a, b, c, d, x[i + 4] || 0, 7, -176418897); d = ff(d, a, b, c, x[i + 5] || 0, 12, 1200080426); c = ff(c, d, a, b, x[i + 6] || 0, 17, -1473231341); b = ff(b, c, d, a, x[i + 7] || 0, 22, -45705983);
            a = ff(a, b, c, d, x[i + 8] || 0, 7, 1770035416); d = ff(d, a, b, c, x[i + 9] || 0, 12, -1958414417); c = ff(c, d, a, b, x[i + 10] || 0, 17, -42063); b = ff(b, c, d, a, x[i + 11] || 0, 22, -1990404162);
            a = ff(a, b, c, d, x[i + 12] || 0, 7, 1804603682); d = ff(d, a, b, c, x[i + 13] || 0, 12, -40341101); c = ff(c, d, a, b, x[i + 14] || 0, 17, -1502002290); b = ff(b, c, d, a, x[i + 15] || 0, 22, 1236535329);

            a = gg(a, b, c, d, x[i + 1] || 0, 5, -165796510); d = gg(d, a, b, c, x[i + 6] || 0, 9, -1069501632); c = gg(c, d, a, b, x[i + 11] || 0, 14, 643717713); b = gg(b, c, d, a, x[i + 0] || 0, 20, -373897302);
            a = gg(a, b, c, d, x[i + 5] || 0, 5, -701558691); d = gg(d, a, b, c, x[i + 10] || 0, 9, 38016083); c = gg(c, d, a, b, x[i + 15] || 0, 14, -660478335); b = gg(b, c, d, a, x[i + 4] || 0, 20, -405537848);
            a = gg(a, b, c, d, x[i + 9] || 0, 5, 568446438); d = gg(d, a, b, c, x[i + 14] || 0, 9, -1019803690); c = gg(c, d, a, b, x[i + 3] || 0, 14, -187363961); b = gg(b, c, d, a, x[i + 8] || 0, 20, 1163531501);
            a = gg(a, b, c, d, x[i + 13] || 0, 5, -1444681467); d = gg(d, a, b, c, x[i + 2] || 0, 9, -51403784); c = gg(c, d, a, b, x[i + 7] || 0, 14, 1735328473); b = gg(b, c, d, a, x[i + 12] || 0, 20, -1926607734);

            a = hh(a, b, c, d, x[i + 5] || 0, 4, -378558); d = hh(d, a, b, c, x[i + 8] || 0, 11, -2022574463); c = hh(c, d, a, b, x[i + 11] || 0, 16, 1839030562); b = hh(b, c, d, a, x[i + 14] || 0, 23, -35309556);
            a = hh(a, b, c, d, x[i + 1] || 0, 4, -1530992060); d = hh(d, a, b, c, x[i + 4] || 0, 11, 1272893353); c = hh(c, d, a, b, x[i + 7] || 0, 16, -155497632); b = hh(b, c, d, a, x[i + 10] || 0, 23, -1094730640);
            a = hh(a, b, c, d, x[i + 13] || 0, 4, 681279174); d = hh(d, a, b, c, x[i + 0] || 0, 11, -358537222); c = hh(c, d, a, b, x[i + 3] || 0, 16, -722521979); b = hh(b, c, d, a, x[i + 6] || 0, 23, 76029189);
            a = hh(a, b, c, d, x[i + 9] || 0, 4, -640364487); d = hh(d, a, b, c, x[i + 12] || 0, 11, -421815835); c = hh(c, d, a, b, x[i + 15] || 0, 16, 530742520); b = hh(b, c, d, a, x[i + 2] || 0, 23, -995338651);

            a = ii(a, b, c, d, x[i + 0] || 0, 6, -198630844); d = ii(d, a, b, c, x[i + 7] || 0, 10, 1126891415); c = ii(c, d, a, b, x[i + 14] || 0, 15, -1416354905); b = ii(b, c, d, a, x[i + 5] || 0, 21, -57434055);
            a = ii(a, b, c, d, x[i + 12] || 0, 6, 1700485571); d = ii(d, a, b, c, x[i + 3] || 0, 10, -1894986606); c = ii(c, d, a, b, x[i + 10] || 0, 15, -1051523); b = ii(b, c, d, a, x[i + 1] || 0, 21, -2054922799);
            a = ii(a, b, c, d, x[i + 8] || 0, 6, 1873313359); d = ii(d, a, b, c, x[i + 15] || 0, 10, -30611744); c = ii(c, d, a, b, x[i + 6] || 0, 15, -1560198380); b = ii(b, c, d, a, x[i + 13] || 0, 21, 1309151649);
            a = ii(a, b, c, d, x[i + 4] || 0, 6, -145523070); d = ii(d, a, b, c, x[i + 11] || 0, 10, -1120210379); c = ii(c, d, a, b, x[i + 2] || 0, 15, 718787259); b = ii(b, c, d, a, x[i + 9] || 0, 21, -343485551);

            a = add(a, oa); b = add(b, ob); c = add(c, oc); d = add(d, od);
        }
        const hexChars = '0123456789abcdef';
        return [a, b, c, d].map(val => {
            let s = '';
            for (let j = 0; j < 4; j++) {
                s += hexChars.charAt((val >> (j * 8 + 4)) & 0xf) + hexChars.charAt((val >> (j * 8)) & 0xf);
            }
            return s;
        }).join('');
    }

    function getEmailAvatarUrl(email) {
        const clean = String(email || '').trim().toLowerCase();
        if (!clean || !clean.includes('@')) return '';
        return `https://www.gravatar.com/avatar/${md5Hex(clean)}?d=404&s=160`;
    }

    function resolveUserAvatar(user, profile) {
        const displayName = (profile && profile.display_name)
            || (user && user.displayName)
            || (user && user.email ? user.email.split('@')[0] : 'Account');
        const email = (user && user.email) || (profile && profile.email) || '';
        const initial = (String(displayName).trim().charAt(0) || 'U').toUpperCase();
        const photoUrl = (profile && profile.photo_url)
            || (user && user.photoURL)
            || getEmailAvatarUrl(email)
            || '';
        return { photoUrl, initial, displayName, email };
    }

    async function signInWithGoogleCustomer() {
        if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
            throw new Error('Google Sign-In requires https:// or http://localhost (browser security blocks Google login on local file:// URLs). Open your live GitHub Pages site or run a local server.');
        }
        if (!global.firebaseAuth || typeof firebase === 'undefined' || !firebase.auth || !firebase.auth.GoogleAuthProvider) {
            throw new Error('Google Sign-In is not available.');
        }
        const provider = new firebase.auth.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        let cred;
        try {
            if (global.firebaseAuthPersistencePromise) {
                await global.firebaseAuthPersistencePromise;
            }
            cred = await global.firebaseAuth.signInWithPopup(provider);
        } catch (err) {
            const code = (err && err.code) || '';
            if (code === 'auth/operation-not-supported-in-this-environment') {
                throw new Error('Google Sign-In requires running over https:// or http://localhost with cookies/storage enabled.');
            }
            if (code === 'auth/operation-not-allowed') {
                throw new Error('Enable "Google" in Firebase Console -> Authentication -> Sign-in method first.');
            }
            if (code === 'auth/unauthorized-domain') {
                throw new Error('Add this website domain in Firebase Console -> Authentication -> Settings -> Authorized domains.');
            }
            throw err;
        }
        if (cred && cred.user) {
            await upsertCustomerProfile(cred.user, {
                display_name: cred.user.displayName || '',
                photo_url: cred.user.photoURL || '',
                recordLogin: true
            });
        }
        return cred;
    }

    async function upsertCustomerProfile(user, extra) {
        if (!user || !global.firebaseDb) return null;
        const ref = global.firebaseDb.collection('customers').doc(user.uid);
        const now = new Date().toISOString();
        const opts = extra || {};
        try {
            const [existingSnap, emailSettings] = await Promise.all([
                ref.get(),
                getOrderEmailSettings()
            ]);
            const existing = existingSnap.exists ? existingSnap.data() : {};
            const userEmail = (user.email || existing.email || '').trim().toLowerCase();
            const keepAdmin = existing.role === 'admin' || isKnownAdminEmail(userEmail, emailSettings);
            const nextRole = keepAdmin ? 'admin' : 'customer';
            const payload = {
                uid: user.uid,
                email: userEmail,
                display_name: opts.display_name !== undefined ? opts.display_name : (existing.display_name || user.displayName || ''),
                phone: opts.phone !== undefined ? opts.phone : (existing.phone || ''),
                business_name: opts.business_name !== undefined ? opts.business_name : (existing.business_name || ''),
                photo_url: opts.photo_url !== undefined ? opts.photo_url : (existing.photo_url || user.photoURL || ''),
                role: nextRole,
                last_login_at: now,
                updated_at: now
            };
            if (!existingSnap.exists) {
                payload.created_at = now;
                payload.login_count = 1;
                payload.granted_software_ids = [];
            } else if (opts.recordLogin) {
                payload.login_count = (Number(existing.login_count) || 0) + 1;
            }
            await ref.set(payload, { merge: true });
            return { id: user.uid, ...existing, ...payload };
        } catch (e) {
            console.warn('Customer profile sync skipped:', e.message);
            return null;
        }
    }

    async function fetchUserOrders(user) {
        if (!user || !global.firebaseDb) return [];
        const resultsMap = new Map();
        try {
            const byUid = await global.firebaseDb.collection('orders').where('user_uid', '==', user.uid).get();
            byUid.forEach(doc => resultsMap.set(doc.id, { id: doc.id, ...doc.data() }));
        } catch (e) {}
        if (user.email) {
            try {
                const byEmail = await global.firebaseDb.collection('orders').where('user_email', '==', user.email.toLowerCase()).get();
                byEmail.forEach(doc => {
                    if (!resultsMap.has(doc.id)) resultsMap.set(doc.id, { id: doc.id, ...doc.data() });
                });
            } catch (e) {}
        }
        return Array.from(resultsMap.values()).sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    }

    async function checkUserSoftwareAccess(softwareId, softwareTitle) {
        const user = global.firebaseAuth ? global.firebaseAuth.currentUser : null;
        if (!user) {
            return { loggedIn: false, user: null, profile: null, hasAccess: false, approvedOrder: null, approvedOrders: [], pendingOrder: null, pendingOrders: [], rejectedOrder: null, rejectedOrders: [], licenseKey: '' };
        }
        const [profile, orders] = await Promise.all([
            getCurrentCustomerProfile(user),
            fetchUserOrders(user)
        ]);
        const normalizedTitle = String(softwareTitle || '').trim().toLowerCase();
        const matchesApp = (o) => {
            if (softwareId && o.software_id && o.software_id === softwareId) return true;
            if (normalizedTitle && o.software_title && String(o.software_title).trim().toLowerCase() === normalizedTitle) return true;
            return false;
        };

        const matchingOrders = orders.filter(matchesApp);
        const approvedOrders = matchingOrders.filter(o => o.status === 'approved' && o.download_unlocked !== false);
        const pendingOrders = matchingOrders.filter(o => o.status === 'pending');
        const rejectedOrders = matchingOrders.filter(o => o.status === 'rejected');
        const approvedOrder = approvedOrders[0] || null;
        const pendingOrder = pendingOrders[0] || null;
        const rejectedOrder = rejectedOrders[0] || null;
        const grantedIds = Array.isArray(profile && profile.granted_software_ids) ? profile.granted_software_ids : [];
        const hasDirectGrant = Boolean(softwareId && grantedIds.includes(softwareId));

        return {
            loggedIn: true,
            user,
            profile,
            hasAccess: Boolean(approvedOrder || hasDirectGrant),
            hasDirectGrant,
            approvedOrder,
            approvedOrders,
            pendingOrder,
            pendingOrders,
            rejectedOrder,
            rejectedOrders,
            licenseKey: (approvedOrder && approvedOrder.license_key) || ''
        };
    }

    async function sendOrderEmailNotification(orderData, overrideSettings) {
        const fetched = await getOrderEmailSettings(true);
        const ov = overrideSettings || {};
        const settings = {
            ...fetched,
            notify_email: ov.notify_email !== undefined ? String(ov.notify_email || '').trim() : fetched.notify_email,
            apps_script_url: ov.apps_script_url !== undefined ? String(ov.apps_script_url || '').trim() : fetched.apps_script_url,
            emailjs_service_id: ov.emailjs_service_id !== undefined ? String(ov.emailjs_service_id || '').trim() : fetched.emailjs_service_id,
            emailjs_template_id: ov.emailjs_template_id !== undefined ? String(ov.emailjs_template_id || '').trim() : fetched.emailjs_template_id,
            emailjs_public_key: ov.emailjs_public_key !== undefined ? String(ov.emailjs_public_key || '').trim() : fetched.emailjs_public_key
        };
        const targetEmail = settings.notify_email || DEFAULT_ORDER_NOTIFY_EMAIL;
        const isTest = !orderData || !orderData.id || String(orderData.id).startsWith('TEST-');

        const saveEmailDiag = async (status, msg) => {
            if (!isTest && orderData && orderData.id && global.firebaseDb) {
                try {
                    await global.firebaseDb.collection('orders').doc(orderData.id).update({
                        email_status: status,
                        email_status_msg: msg
                    });
                } catch (e) {}
            }
        };

        const fetchWithTimeout = (url, options, timeoutMs) => {
            const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 6500) : null;
            return fetch(url, ctrl ? { ...options, signal: ctrl.signal } : options)
                .finally(() => { if (timer) clearTimeout(timer); });
        };

        try {
            if (settings.apps_script_url) {
                const siteBaseUrl = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.protocol !== 'file:')
                    ? window.location.origin
                    : 'https://nexdv.gleeze.com';
                const orderIdEnc = encodeURIComponent(orderData.id || '');
                const adminOrdersUrl = `${siteBaseUrl}/admin/dashboard.html?tab=orders${orderIdEnc ? `&orderId=${orderIdEnc}` : ''}`;

                await fetchWithTimeout(settings.apps_script_url, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    body: JSON.stringify({
                        type: 'new_order',
                        to: targetEmail,
                        to_email: targetEmail,
                        from_name: 'NexDV Solutions',
                        reply_to: orderData.user_email || targetEmail,
                        admin_orders_url: adminOrdersUrl,
                        subject: `New NexDV Order: ${orderData.software_title || 'Software'} (${orderData.package_name || 'Plan'}) - ${orderData.amount_paid || ''}`.trim(),
                        message: `New Software Order Received\nOrder ID: ${orderData.id || ''}\nSoftware: ${orderData.software_title || ''} (${orderData.package_name || ''})\nBilling: ${orderData.billing_label || ''}\nAmount: ${orderData.amount_paid || ''}\nCustomer: ${orderData.customer_name || ''}\nEmail: ${orderData.user_email || ''}\nPhone: ${orderData.phone || ''}\nPayment: ${orderData.payment_method || ''} | Bank: ${orderData.bank_name || ''} | Sender: ${orderData.sender_name || ''}\nPayment Date: ${orderData.payment_date || ''}\nReference: ${orderData.payment_reference || ''}\nReceipt: ${orderData.receipt_url || ''}\n\nOpen & Approve: ${adminOrdersUrl}`,
                        order: orderData
                    })
                }, 6500);
                await saveEmailDiag('sent', `Sent via Google Apps Script to ${targetEmail}`);
                return { ok: true, provider: 'apps_script', message: `Email sent directly to ${targetEmail} (Primary Inbox)` };
            }

            if (settings.emailjs_service_id && settings.emailjs_template_id && settings.emailjs_public_key) {
                const ejRes = await fetchWithTimeout('https://api.emailjs.com/api/v1.0/email/send', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        service_id: settings.emailjs_service_id,
                        template_id: settings.emailjs_template_id,
                        user_id: settings.emailjs_public_key,
                        template_params: {
                            to_email: targetEmail,
                            order_id: orderData.id || '',
                            software_title: orderData.software_title || '',
                            package_name: `${orderData.package_name || ''} (${orderData.package_badge || 'PLAN'})`,
                            billing_label: orderData.billing_label || '',
                            amount_paid: orderData.amount_paid || '',
                            customer_name: orderData.customer_name || '',
                            user_email: orderData.user_email || '',
                            phone: orderData.phone || '',
                            payment_method: orderData.payment_method || '',
                            bank_name: orderData.bank_name || '',
                            sender_name: orderData.sender_name || '',
                            payment_date: orderData.payment_date || '',
                            payment_reference: orderData.payment_reference || '',
                            receipt_url: orderData.receipt_url || '',
                            submitted_at: orderData.created_at || ''
                        }
                    })
                }, 6500);
                if (!ejRes.ok) {
                    const txt = await ejRes.text();
                    await saveEmailDiag('failed', `EmailJS HTTP ${ejRes.status}: ${txt}`);
                    return { ok: false, provider: 'emailjs', message: txt || `HTTP ${ejRes.status}` };
                }
                await saveEmailDiag('sent', `Sent via EmailJS to ${targetEmail}`);
                return { ok: true, provider: 'emailjs', message: `Email sent to ${targetEmail}` };
            }

            if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
                const msg = 'Order saved, but FormSubmit blocks emails from file:// URLs. Deploy to https:// (GitHub Pages).';
                await saveEmailDiag('skipped_file_protocol', msg);
                return { ok: false, provider: 'formsubmit', message: msg };
            }

            const endpoint = `https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`;
            const payload = {
                _subject: `New NexDV Order: ${orderData.software_title} (${orderData.package_name})`,
                _template: 'table',
                _captcha: 'false',
                _replyto: orderData.user_email || targetEmail,
                Order_ID: orderData.id || 'Pending',
                Software: orderData.software_title,
                Package: `${orderData.package_name} (${orderData.package_badge || 'PLAN'})`,
                Billing_Option: orderData.billing_label,
                Amount_Paid: orderData.amount_paid,
                Customer_Name: orderData.customer_name,
                Account_Email: orderData.user_email,
                WhatsApp_Or_Phone: orderData.phone,
                Payment_Method: orderData.payment_method,
                Bank_Or_App: orderData.bank_name,
                Account_Holder: orderData.sender_name,
                Payment_Date: orderData.payment_date,
                Reference_Transaction_ID: orderData.payment_reference,
                Payment_Receipt_URL: orderData.receipt_url || 'Uploaded',
                Submitted_At: orderData.created_at
            };
            const res = await fetchWithTimeout(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(payload)
            }, 6500);
            const json = await res.json().catch(() => ({}));
            const ok = res.ok && (json.success === true || json.success === 'true');
            const detail = json.message || (ok ? `Sent via FormSubmit to ${targetEmail} (check Spam or whitelist formsubmit.co)` : `HTTP ${res.status}`);
            await saveEmailDiag(ok ? 'sent' : 'needs_activation_or_domain', detail);
            return { ok, provider: 'formsubmit', message: detail };
        } catch (err) {
            console.warn('Email webhook notice:', err.message);
            await saveEmailDiag('failed', err.message || 'Network error');
            return { ok: false, provider: 'error', message: err.message || 'Network error' };
        }
    }

    async function sendCustomerOrderStatusEmail(orderData, status, extra) {
        const settings = await getOrderEmailSettings(true);
        const fromEmail = settings.notify_email || DEFAULT_ORDER_NOTIFY_EMAIL;
        const customerEmail = String((orderData && orderData.user_email) || '').trim();
        if (!customerEmail) {
            return { ok: false, message: 'Customer email is missing on this order.' };
        }
        const info = extra || {};
        const rejectionReason = info.rejection_reason || (orderData && orderData.rejection_reason) || '';
        const adminNote = info.admin_note !== undefined ? info.admin_note : ((orderData && orderData.admin_note) || '');
        const licenseKey = info.license_key !== undefined ? info.license_key : ((orderData && orderData.license_key) || '');
        const rejectionImages = Array.isArray(info.rejection_images)
            ? info.rejection_images
            : (Array.isArray(orderData && orderData.rejection_images) ? orderData.rejection_images : []);
        const siteBaseUrl = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.protocol !== 'file:')
            ? window.location.origin
            : 'https://nexdv.gleeze.com';

        const fetchWithTimeout = (url, options, timeoutMs) => {
            const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 7000) : null;
            return fetch(url, ctrl ? { ...options, signal: ctrl.signal } : options)
                .finally(() => { if (timer) clearTimeout(timer); });
        };

        try {
            if (settings.apps_script_url) {
                const isApproved = String(status || '').toLowerCase() === 'approved';
                const swName = (orderData && orderData.software_title) || 'Software';
                const customerName = (orderData && orderData.customer_name) || 'Customer';
                const plainMsg = isApproved
                    ? `Hi ${customerName},\n\nYour order (${(orderData && orderData.id) || ''}) for ${swName} has been approved and your software download is now ready.\n` +
                      (licenseKey ? `License Key: ${licenseKey}\n` : '') +
                      (adminNote ? `Note: ${adminNote}\n` : '') +
                      `\nPlease open the NexDV Solutions website and go to Account -> My Orders to download your software.`
                    : `Hi ${customerName},\n\nThere is an update regarding your order (${(orderData && orderData.id) || ''}) for ${swName}. Status: Rejected.\n` +
                      (rejectionReason || adminNote ? `Reason: ${rejectionReason || adminNote}\n` : '') +
                      (rejectionImages.length > 0 ? `Reference proof image(s) are attached to this email.\n` : '') +
                      `\nPlease open the NexDV Solutions website and go to Account -> My Orders to view details or submit again.`;

                await fetchWithTimeout(settings.apps_script_url, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    body: JSON.stringify({
                        type: 'order_status_update',
                        to: customerEmail,
                        to_email: customerEmail,
                        from_name: 'NexDV Solutions',
                        reply_to: fromEmail,
                        subject: isApproved
                            ? `Your ${swName} order is ready - NexDV Solutions`
                            : `Update on your ${swName} order - NexDV Solutions`,
                        message: plainMsg,
                        status: status,
                        account_url: '',
                        order: {
                            ...orderData,
                            status,
                            license_key: licenseKey,
                            admin_note: adminNote,
                            rejection_reason: rejectionReason,
                            rejection_images: rejectionImages
                        }
                    })
                }, 7000);
                return { ok: true, provider: 'apps_script', message: `Status email sent from NexDV Solutions (${fromEmail}) to ${customerEmail}` };
            }

            if (settings.emailjs_service_id && settings.emailjs_template_id && settings.emailjs_public_key) {
                const ejRes = await fetchWithTimeout('https://api.emailjs.com/api/v1.0/email/send', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        service_id: settings.emailjs_service_id,
                        template_id: settings.emailjs_template_id,
                        user_id: settings.emailjs_public_key,
                        template_params: {
                            to_email: customerEmail,
                            reply_to: fromEmail,
                            from_name: 'NexDV Solutions',
                            status: String(status || '').toUpperCase(),
                            order_id: (orderData && orderData.id) || '',
                            software_title: (orderData && orderData.software_title) || '',
                            package_name: `${(orderData && orderData.package_name) || ''} (${(orderData && orderData.package_badge) || 'PLAN'})`,
                            billing_label: (orderData && orderData.billing_label) || '',
                            amount_paid: (orderData && orderData.amount_paid) || '',
                            customer_name: (orderData && orderData.customer_name) || '',
                            user_email: customerEmail,
                            phone: (orderData && orderData.phone) || '',
                            payment_method: (orderData && orderData.payment_method) || '',
                            bank_name: (orderData && orderData.bank_name) || '',
                            sender_name: (orderData && orderData.sender_name) || '',
                            payment_date: (orderData && orderData.payment_date) || '',
                            payment_reference: (orderData && orderData.payment_reference) || '',
                            receipt_url: (orderData && orderData.receipt_url) || '',
                            license_key: licenseKey,
                            admin_note: rejectionReason || adminNote || '',
                            rejection_images: rejectionImages.join('\n'),
                            account_url: `${siteBaseUrl}/account.html#orders`
                        }
                    })
                }, 7000);
                if (!ejRes.ok) {
                    const txt = await ejRes.text();
                    return { ok: false, provider: 'emailjs', message: txt || `HTTP ${ejRes.status}` };
                }
                return { ok: true, provider: 'emailjs', message: `Status email sent to ${customerEmail}` };
            }

            return {
                ok: false,
                needsProvider: true,
                message: 'Order status updated in database! To auto-email customers from info.nexdv@gmail.com, paste your Google Apps Script URL (or EmailJS) in Orders -> Primary Inbox Setup.'
            };
        } catch (err) {
            return { ok: false, message: err.message || 'Customer email failed.' };
        }
    }

    function renderCheckoutAuthGateHtml() {
        const isLogin = checkoutAuthMode === 'login';
        return `
            <div class="nexdv-checkout-auth-box">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                    <div style="width: 34px; height: 34px; border-radius: 10px; background: rgba(59,130,246,0.18); border: 1px solid rgba(96,165,250,0.4); display: flex; align-items: center; justify-content: center; color: #60a5fa; flex-shrink: 0;">
                        <i data-lucide="lock" style="width: 17px; height: 17px;"></i>
                    </div>
                    <div>
                        <div style="font-weight: 700; font-size: 0.96rem; color: #fff;">Email Login Required</div>
                        <div style="font-size: 0.78rem; color: var(--text-dim);">Sign in or create an account to submit your payment and unlock your download later.</div>
                    </div>
                </div>

                <div style="display: flex; gap: 8px; margin-bottom: 12px;">
                    <button type="button" id="nexdv-chk-tab-login" class="pc-filter-pill ${isLogin ? 'active' : ''}" style="flex: 1;">Sign In</button>
                    <button type="button" id="nexdv-chk-tab-register" class="pc-filter-pill ${!isLogin ? 'active' : ''}" style="flex: 1;">Create Account</button>
                </div>

                <form id="nexdv-checkout-auth-form" style="display: flex; flex-direction: column; gap: 10px;">
                    ${!isLogin ? `
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr)); gap: 10px;">
                            <input type="text" id="nexdv-auth-name" required placeholder="Full Name *" class="nexdv-chk-input">
                            <input type="text" id="nexdv-auth-phone" required placeholder="WhatsApp / Phone *" class="nexdv-chk-input">
                        </div>
                    ` : ''}
                    <input type="email" id="nexdv-auth-email" required placeholder="Email Address *" class="nexdv-chk-input">
                    <input type="password" id="nexdv-auth-password" required minlength="6" placeholder="Password (min 6 chars) *" class="nexdv-chk-input">
                    <div class="nexdv-checkout-actions">
                        <button type="submit" id="nexdv-auth-submit-btn" class="btn-primary" style="flex: 1; justify-content: center; padding: 11px 16px;">
                            <i data-lucide="${isLogin ? 'log-in' : 'user-plus'}" style="width: 16px;"></i>
                            <span>${isLogin ? 'Sign In & Continue Order' : 'Create Account & Continue'}</span>
                        </button>
                    </div>
                    <div class="nexdv-auth-divider"><span>or</span></div>
                    <button type="button" id="nexdv-chk-google-btn" class="nexdv-google-btn">
                        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24z"/>
                            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"/>
                            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"/>
                        </svg>
                        <span>Continue with Google</span>
                    </button>
                    <p id="nexdv-auth-err" style="display: none; color: #f87171; font-size: 0.82rem; margin: 2px 0 0; text-align: center;"></p>
                </form>
            </div>
        `;
    }

    function bindCheckoutAuthListeners(planIdx, cycleIdx) {
        const tabLogin = document.getElementById('nexdv-chk-tab-login');
        const tabReg = document.getElementById('nexdv-chk-tab-register');
        if (tabLogin) {
            tabLogin.onclick = () => {
                checkoutAuthMode = 'login';
                openPricingCheckout(planIdx, cycleIdx);
            };
        }
        if (tabReg) {
            tabReg.onclick = () => {
                checkoutAuthMode = 'register';
                openPricingCheckout(planIdx, cycleIdx);
            };
        }

        const googleBtn = document.getElementById('nexdv-chk-google-btn');
        if (googleBtn) {
            googleBtn.onclick = async () => {
                const errEl = document.getElementById('nexdv-auth-err');
                if (errEl) errEl.style.display = 'none';
                googleBtn.disabled = true;
                try {
                    await signInWithGoogleCustomer();
                    await openPricingCheckout(planIdx, cycleIdx);
                } catch (err) {
                    if (errEl) {
                        errEl.style.display = 'block';
                        errEl.textContent = err.message || 'Google sign-in failed.';
                    }
                    googleBtn.disabled = false;
                }
            };
        }

        const form = document.getElementById('nexdv-checkout-auth-form');
        if (!form) return;
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const errEl = document.getElementById('nexdv-auth-err');
            const submitBtn = document.getElementById('nexdv-auth-submit-btn');
            const email = (document.getElementById('nexdv-auth-email')?.value || '').trim();
            const password = document.getElementById('nexdv-auth-password')?.value || '';
            const fullName = (document.getElementById('nexdv-auth-name')?.value || '').trim();
            const phone = (document.getElementById('nexdv-auth-phone')?.value || '').trim();

            if (!global.firebaseAuth) {
                if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'Authentication service is unavailable.'; }
                return;
            }
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = checkoutAuthMode === 'login' ? 'Signing in...' : 'Creating account...';
            }
            if (errEl) errEl.style.display = 'none';

            try {
                if (global.firebaseAuthPersistencePromise) {
                    await global.firebaseAuthPersistencePromise;
                }
                let cred;
                if (checkoutAuthMode === 'login') {
                    cred = await global.firebaseAuth.signInWithEmailAndPassword(email, password);
                    await upsertCustomerProfile(cred.user, { recordLogin: true });
                } else {
                    cred = await global.firebaseAuth.createUserWithEmailAndPassword(email, password);
                    if (fullName && cred.user.updateProfile) {
                        await cred.user.updateProfile({ displayName: fullName });
                    }
                    if (cred.user.sendEmailVerification && window.location.protocol !== 'file:') {
                        cred.user.sendEmailVerification().catch(() => {});
                    }
                    await upsertCustomerProfile(cred.user, {
                        display_name: fullName,
                        phone: phone,
                        recordLogin: true
                    });
                }
                await openPricingCheckout(planIdx, cycleIdx);
            } catch (err) {
                if (errEl) {
                    errEl.style.display = 'block';
                    errEl.textContent = err.message || 'Authentication failed.';
                }
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = checkoutAuthMode === 'login' ? 'Sign In & Continue Order' : 'Create Account & Continue';
                }
            }
        });
    }

    async function openPricingCheckout(planIdx, cycleIdx) {
        const ctx = global.__nexdvPricingCtx;
        if (!ctx || !Array.isArray(ctx.plans) || ctx.plans.length === 0) return;

        const safePlanIdx = (typeof planIdx === 'number' && ctx.plans[planIdx]) ? planIdx : 0;
        const plan = ctx.plans[safePlanIdx];
        const options = getPlanBillingOptions(plan);
        const safeCycleIdx = (typeof cycleIdx === 'number' && options[cycleIdx]) ? cycleIdx : 0;
        const chosen = options[safeCycleIdx] || { key: 'custom', label: 'Standard', price: 'Contact for Price', isFree: false };

        const modal = ensureCheckoutModal();
        const body = document.getElementById('nexdv-checkout-body');
        if (!body) return;

        const planOptionsHtml = ctx.plans.map((p, idx) => {
            const isSel = idx === safePlanIdx;
            return `
                <button type="button" class="nexdv-select-option ${isSel ? 'selected' : ''}" onclick="window.NexdvSiteSections.openPricingCheckout(${idx}, 0)">
                    <span style="display: flex; align-items: center; gap: 10px; min-width: 0;">
                        <span class="nexdv-select-badge">${escapeSiteHtml((p.badge || 'PLAN').toUpperCase())}</span>
                        <span style="display: flex; flex-direction: column; min-width: 0;">
                            <span style="color: #fff; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeSiteHtml(p.name || 'Plan')}</span>
                            ${p.subtitle ? `<span style="font-size: 0.74rem; color: var(--text-dim);">${escapeSiteHtml(p.subtitle)}</span>` : ''}
                        </span>
                    </span>
                    ${isSel ? '<i data-lucide="check" style="width: 16px; height: 16px; color: #60a5fa; flex-shrink: 0;"></i>' : ''}
                </button>
            `;
        }).join('');

        const cycleButtonsHtml = options.length > 0
            ? options.map((opt, idx) => `
                <button type="button" class="nexdv-billing-btn" onclick="window.NexdvSiteSections.openPricingCheckout(${safePlanIdx}, ${idx})" style="flex: 1; min-width: 120px; padding: 12px 14px; border-radius: 12px; cursor: pointer; text-align: center; background: ${idx === safeCycleIdx ? 'rgba(59,130,246,0.22)' : 'rgba(255,255,255,0.03)'}; border: 1px solid ${idx === safeCycleIdx ? 'var(--primary)' : 'rgba(255,255,255,0.1)'}; color: #fff; box-shadow: ${idx === safeCycleIdx ? '0 0 18px rgba(59,130,246,0.22)' : 'none'};">
                    <div style="font-size: 0.78rem; color: var(--text-dim); margin-bottom: 4px;">${escapeSiteHtml(opt.label)}</div>
                    <div style="font-size: 1rem; font-weight: 700; color: ${opt.isFree ? '#34d399' : '#93c5fd'};">${escapeSiteHtml(opt.totalPrice || opt.price)}</div>
                    ${opt.hasSoftwareFee && !opt.softwareFeeOnly ? `<div style="font-size: 0.7rem; color: #fde68a; margin-top: 3px;">${escapeSiteHtml(opt.price)} + ${escapeSiteHtml(opt.softwareFee)} setup</div>` : ''}
                </button>
            `).join('')
            : '<div style="color: var(--text-dim); font-size: 0.9rem;">Contact support for custom pricing.</div>';

        const totalDueStr = chosen.totalPrice || chosen.price;
        const pkgDownloadUrl = resolvePackageDownloadUrl(plan, ctx.downloadLink);
        const isTrialFreeDownload = chosen.isFree && isValidDownloadUrl(pkgDownloadUrl);
        const bonusUrl = ctx.bonusApp && isValidDownloadUrl(ctx.bonusApp.download_link) ? ctx.bonusApp.download_link : '';
        const whatsappMsg = `Hello NexDV! I would like to purchase *${ctx.title}*.\nPackage: *${plan.name}* (${plan.badge || ''})\nBilling: *${chosen.label}*${chosen.hasSoftwareFee && !chosen.softwareFeeOnly ? `\nPlan Fee: *${chosen.price}*\n1st-Time Software Fee: *${chosen.softwareFee}*` : ''}\nTotal Due: *${totalDueStr}*`;
        const whatsappHref = `https://wa.me/94787354843?text=${encodeURIComponent(whatsappMsg)}`;

        const instructionsText = ctx.paymentInstructions
            ? escapeSiteHtml(ctx.paymentInstructions).replace(/\n/g, '<br>')
            : 'Complete your payment using the instructions above or pay via WhatsApp, then submit all required payment details below to verify your license.';

        let accessState = { loggedIn: false, user: null, profile: null, hasAccess: false, hasDirectGrant: false, approvedOrders: [], pendingOrders: [], rejectedOrders: [], licenseKey: '' };
        if (!isTrialFreeDownload) {
            accessState = await checkUserSoftwareAccess(ctx.softwareId, ctx.title);
        }

        const planApprovedOrder = (accessState.approvedOrders || []).find(o => orderMatchesPlan(o, plan, chosen.label)) || null;
        const planPendingOrder = (accessState.pendingOrders || []).find(o => orderMatchesPlan(o, plan, chosen.label)) || null;
        const planRejectedOrder = (accessState.rejectedOrders || []).find(o => orderMatchesPlan(o, plan, chosen.label)) || null;
        const unlockedPkgUrl = (planApprovedOrder && isValidDownloadUrl(planApprovedOrder.package_download_url) ? planApprovedOrder.package_download_url : '')
            || pkgDownloadUrl;
        const planHasAccess = Boolean(planApprovedOrder || accessState.hasDirectGrant);
        const planLicenseKey = (planApprovedOrder && planApprovedOrder.license_key) || (planApprovedOrder ? accessState.licenseKey : '') || '';

        const todayIso = new Date().toISOString().split('T')[0];
        const preName = (accessState.profile && (accessState.profile.display_name || accessState.profile.business_name))
            || (accessState.user && accessState.user.displayName) || '';
        const preEmail = (accessState.user && accessState.user.email) || '';
        const prePhone = (accessState.profile && accessState.profile.phone) || '';

        let paymentOrAccessHtml = '';
        if (isTrialFreeDownload) {
            paymentOrAccessHtml = `
                <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 12px; padding: 16px; margin-bottom: 18px; text-align: center;">
                    <p style="margin: 0 0 12px; color: #a7f3d0; font-size: 0.92rem;">Free evaluation trial (<strong>${escapeSiteHtml(plan.name || 'Trial')}</strong>) is available for immediate download.</p>
                    <a href="${escapeSiteHtml(pkgDownloadUrl)}" target="_blank" rel="noopener" ${bonusUrl ? `data-bonus-url="${escapeSiteHtml(bonusUrl)}" onclick="window.NexdvSiteSections.triggerBonusAppDownload(this.dataset.bonusUrl)"` : ''} class="btn-primary" style="display: inline-flex; align-items: center; gap: 8px; padding: 12px 26px;">
                        <i data-lucide="download" style="width: 16px;"></i> Download ${escapeSiteHtml(plan.name || 'Free Trial')}
                    </a>
                </div>
            `;
        } else if (planHasAccess && isValidDownloadUrl(unlockedPkgUrl)) {
            paymentOrAccessHtml = `
                <div style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(52, 211, 153, 0.45); border-radius: 14px; padding: 18px; text-align: center;">
                    <div style="display: inline-flex; align-items: center; gap: 8px; color: #6ee7b7; font-weight: 700; font-size: 0.96rem; margin-bottom: 8px;">
                        <i data-lucide="shield-check" style="width: 18px;"></i> ${escapeSiteHtml(plan.name || 'Package')} Verified — Download Unlocked
                    </div>
                    <p style="margin: 0 0 14px; font-size: 0.85rem; color: #d1fae5;">Your account (${escapeSiteHtml(preEmail)}) has approved download access specifically for <strong>${escapeSiteHtml(plan.name || ctx.title)}</strong>.</p>
                    ${planLicenseKey ? `<div style="margin: 0 auto 14px; padding: 8px 14px; border-radius: 10px; background: rgba(0,0,0,0.35); border: 1px dashed rgba(52,211,153,0.45); color: #fff; font-family: monospace; font-size: 0.88rem;">License Key: <strong>${escapeSiteHtml(planLicenseKey)}</strong></div>` : ''}
                    <div class="nexdv-checkout-actions" style="justify-content: center;">
                        <a href="${escapeSiteHtml(unlockedPkgUrl)}" target="_blank" rel="noopener" ${bonusUrl ? `data-bonus-url="${escapeSiteHtml(bonusUrl)}" onclick="window.NexdvSiteSections.triggerBonusAppDownload(this.dataset.bonusUrl)"` : ''} class="btn-primary" style="flex: 1; justify-content: center; padding: 12px 20px;">
                            <i data-lucide="download" style="width: 16px;"></i> Download ${escapeSiteHtml(plan.name || ctx.title)}
                        </a>
                        <a href="account.html" class="btn-outline" style="justify-content: center; padding: 12px 18px;">My Account &amp; Orders</a>
                    </div>
                </div>
            `;
        } else {
            const feeBreakdownHtml = chosen.hasSoftwareFee ? `
                <div style="background: rgba(0,0,0,0.28); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 10px 12px; margin-bottom: 10px; font-size: 0.83rem; display: flex; flex-direction: column; gap: 5px;">
                    ${chosen.softwareFeeOnly ? `
                        <div style="display: flex; justify-content: space-between;"><span style="color: #cbd5e1;">One-Time Software Fee (No Monthly Fee):</span><strong style="color: #34d399;">${escapeSiteHtml(chosen.softwareFee)}</strong></div>
                    ` : `
                        <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-dim);">${escapeSiteHtml(chosen.label)} Package Fee:</span><span style="color: #fff; font-weight: 600;">${escapeSiteHtml(chosen.price)}</span></div>
                        <div style="display: flex; justify-content: space-between;"><span style="color: #fde68a;">+ First-Time Software Fee:</span><span style="color: #fbbf24; font-weight: 600;">${escapeSiteHtml(chosen.softwareFee)}</span></div>
                        <div style="display: flex; justify-content: space-between; border-top: 1px dashed rgba(255,255,255,0.12); padding-top: 5px; margin-top: 2px;"><span style="color: #93c5fd; font-weight: 700;">Total First Payment Due:</span><strong style="color: #34d399;">${escapeSiteHtml(totalDueStr)}</strong></div>
                    `}
                </div>
            ` : '';

            const otherApprovedNotice = (!planHasAccess && accessState.approvedOrders && accessState.approvedOrders.length > 0) ? `
                <div style="background: rgba(59,130,246,0.1); border: 1px solid rgba(96,165,250,0.35); border-radius: 10px; padding: 10px 12px; margin-bottom: 12px; font-size: 0.8rem; color: #dbeafe;">
                    Your account currently unlocks <strong>${escapeSiteHtml(accessState.approvedOrders.map(o => o.package_name).join(', '))}</strong>. Complete payment below to unlock <strong>${escapeSiteHtml(plan.name || 'this package')}</strong>.
                </div>
            ` : '';

            const amountInstructionBox = `
                <div style="background: rgba(59, 130, 246, 0.08); border: 1px solid rgba(59, 130, 246, 0.25); border-radius: 12px; padding: 16px; margin-bottom: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 10px;">
                        <span style="font-size: 0.85rem; color: var(--text-dim);">Total Due Now (${escapeSiteHtml(chosen.label)})</span>
                        <span style="font-size: 1.35rem; font-weight: 800; color: #34d399;">${escapeSiteHtml(totalDueStr)}</span>
                    </div>
                    ${feeBreakdownHtml}
                    <div style="font-size: 0.84rem; color: #cbd5e1; line-height: 1.5;">${instructionsText}</div>
                    ${plan.payment_link ? `
                        <a href="${escapeSiteHtml(plan.payment_link)}" target="_blank" rel="noopener" class="btn-primary" style="margin-top: 14px; width: 100%; display: flex; justify-content: center; align-items: center; gap: 8px; padding: 12px;">
                            <i data-lucide="credit-card" style="width: 16px;"></i> Pay Online (${escapeSiteHtml(totalDueStr)})
                        </a>
                    ` : ''}
                </div>
            `;

            if (!accessState.loggedIn) {
                paymentOrAccessHtml = amountInstructionBox + renderCheckoutAuthGateHtml();
            } else if (planPendingOrder) {
                const po = planPendingOrder;
                const poDate = po.created_at ? new Date(po.created_at).toLocaleString() : 'Recently';
                paymentOrAccessHtml = `
                    <div style="background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(251, 191, 36, 0.42); border-radius: 16px; padding: 20px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 10px;">
                            <div style="display: inline-flex; align-items: center; gap: 8px; color: #fcd34d; font-weight: 700; font-size: 0.96rem;">
                                <i data-lucide="clock" style="width: 18px; height: 18px;"></i>
                                <span>Order Already Submitted — Pending Verification</span>
                            </div>
                            <span style="font-size: 0.72rem; color: #93c5fd;">${escapeSiteHtml(preEmail)}</span>
                        </div>
                        <p style="margin: 0 0 14px; font-size: 0.85rem; color: #fde68a; line-height: 1.55;">
                            You already have a pending payment order for <strong>${escapeSiteHtml(ctx.title)}</strong>. Once Admin verifies your payment, download access unlocks right here in <strong>Account &rarr; My Orders</strong> and an email is sent from <strong>info.nexdv@gmail.com</strong> (please also check your <strong>Spam / Promotions</strong> folder).
                        </p>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr)); gap: 10px; padding: 12px 14px; border-radius: 12px; background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.08); font-size: 0.82rem; margin-bottom: 16px;">
                            <div><span style="color: var(--text-dim); font-size: 0.72rem; display: block;">Package</span><strong style="color: #fff;">${escapeSiteHtml(po.package_name || '')} (${escapeSiteHtml(po.billing_label || '')})</strong></div>
                            <div><span style="color: var(--text-dim); font-size: 0.72rem; display: block;">Amount Paid</span><strong style="color: #34d399;">${escapeSiteHtml(po.amount_paid || '')}</strong></div>
                            <div><span style="color: var(--text-dim); font-size: 0.72rem; display: block;">Reference ID</span><strong style="color: #93c5fd; font-family: monospace;">${escapeSiteHtml(po.payment_reference || '')}</strong></div>
                            <div><span style="color: var(--text-dim); font-size: 0.72rem; display: block;">Submitted</span><span style="color: #cbd5e1;">${escapeSiteHtml(poDate)}</span></div>
                        </div>
                        <div class="nexdv-checkout-actions">
                            <a href="account.html#orders" class="btn-primary" style="flex: 1; justify-content: center; padding: 12px 18px;">
                                <i data-lucide="package-search" style="width: 16px;"></i> Track Order in My Account
                            </a>
                            <a href="${escapeSiteHtml(whatsappHref)}" target="_blank" rel="noopener" class="btn-outline" style="flex: 1; justify-content: center; padding: 12px 18px; border-color: rgba(16,185,129,0.5); color: #34d399;">
                                <i data-lucide="message-circle" style="width: 16px;"></i> Contact via WhatsApp
                            </a>
                        </div>
                    </div>
                `;
            } else {
                const rej = planRejectedOrder || accessState.rejectedOrder;
                const rejReasonText = (rej && (rej.rejection_reason || rej.admin_note)) || '';
                const rejImgs = (rej && Array.isArray(rej.rejection_images)) ? rej.rejection_images : [];
                const rejImgsHtml = rejImgs.length > 0
                    ? `<div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px;">${rejImgs.map((u, i) => `<a href="${escapeSiteHtml(u)}" target="_blank" rel="noopener" style="display: inline-block; border-radius: 8px; overflow: hidden; border: 1px solid rgba(248,113,113,0.45);"><img src="${escapeSiteHtml(u)}" alt="Reason ${i + 1}" style="width: 58px; height: 58px; object-fit: cover; display: block;"></a>`).join('')}</div>`
                    : '';
                const rejectedNotice = rej ? `
                    <div style="background: rgba(239, 68, 68, 0.12); border: 1px solid rgba(248, 113, 113, 0.4); border-radius: 12px; padding: 12px 14px; margin-bottom: 14px; font-size: 0.82rem; color: #fecaca;">
                        <div><strong>Previous Order Rejected</strong>${rejReasonText ? ': ' + escapeSiteHtml(rejReasonText) : '.'} You can submit a corrected payment order below.</div>
                        ${rejImgsHtml}
                    </div>
                ` : '';
                paymentOrAccessHtml = `
                    ${amountInstructionBox}
                    ${otherApprovedNotice}
                    ${rejectedNotice}
                    <form id="nexdv-order-form" style="display: flex; flex-direction: column; gap: 11px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                            <div style="font-size: 0.88rem; font-weight: 700; color: #fff;">Submit Payment Details (All Required)</div>
                            <span style="font-size: 0.74rem; color: #93c5fd;">Signed in: ${escapeSiteHtml(preEmail)}</span>
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 10px;">
                            <div>
                                <label class="nexdv-chk-label">Full Name / Business *</label>
                                <input type="text" id="nexdv-order-name" required value="${escapeSiteHtml(preName)}" placeholder="Your Name or Business" class="nexdv-chk-input">
                            </div>
                            <div>
                                <label class="nexdv-chk-label">Account Email *</label>
                                <input type="email" id="nexdv-order-email" required readonly value="${escapeSiteHtml(preEmail)}" class="nexdv-chk-input" style="opacity: 0.85;">
                            </div>
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 10px;">
                            <div>
                                <label class="nexdv-chk-label">WhatsApp / Phone Number *</label>
                                <input type="tel" id="nexdv-order-contact" required value="${escapeSiteHtml(prePhone)}" placeholder="+94 7X XXX XXXX" class="nexdv-chk-input">
                            </div>
                            <div>
                                <label class="nexdv-chk-label">Payment Method *</label>
                                <select id="nexdv-order-method" required class="nexdv-chk-input">
                                    <option value="">-- Select Method --</option>
                                    <option value="Bank Transfer / Deposit">Bank Transfer / Deposit</option>
                                    <option value="Online Banking / CEFT">Online Banking / CEFT</option>
                                    <option value="Card / Online Gateway">Card / Online Gateway</option>
                                    <option value="Mobile Wallet (FriMi / eZ Cash / Genie)">Mobile Wallet (FriMi / eZ Cash / Genie)</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 10px;">
                            <div>
                                <label class="nexdv-chk-label">Bank Name / Payment App *</label>
                                <input type="text" id="nexdv-order-bank" required placeholder="e.g. BOC / Commercial / FriMi" class="nexdv-chk-input">
                            </div>
                            <div>
                                <label class="nexdv-chk-label">Account Holder / Sender Name *</label>
                                <input type="text" id="nexdv-order-sender" required placeholder="Name on bank account / slip" class="nexdv-chk-input">
                            </div>
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr)); gap: 10px;">
                            <div>
                                <label class="nexdv-chk-label">Amount Paid *</label>
                                <input type="text" id="nexdv-order-amount" required value="${escapeSiteHtml(totalDueStr)}" placeholder="e.g. Rs. 2,500" class="nexdv-chk-input">
                            </div>
                            <div>
                                <label class="nexdv-chk-label">Payment Date *</label>
                                <input type="date" id="nexdv-order-date" required value="${todayIso}" class="nexdv-chk-input">
                            </div>
                        </div>
                        <div>
                            <label class="nexdv-chk-label">Payment Reference / Transaction ID *</label>
                            <input type="text" id="nexdv-order-ref" required placeholder="Enter Bank Slip No / Transaction Ref ID" class="nexdv-chk-input">
                        </div>
                        <div>
                            <label class="nexdv-chk-label">Payment Slip / Receipt Screenshot * (Image)</label>
                            <label for="nexdv-order-receipt" class="nexdv-receipt-drop">
                                <img id="nexdv-order-receipt-preview" src="" alt="Receipt" style="display: none; width: 46px; height: 46px; border-radius: 8px; object-fit: cover; border: 1px solid rgba(96,165,250,0.4);">
                                <div style="display: flex; flex-direction: column; min-width: 0; flex: 1;">
                                    <span id="nexdv-order-receipt-label" style="font-size: 0.84rem; color: #93c5fd; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Tap to upload payment receipt / screenshot *</span>
                                    <span style="font-size: 0.72rem; color: var(--text-dim);">JPG, PNG or WEBP required for verification</span>
                                </div>
                                <i data-lucide="upload-cloud" style="width: 18px; color: #60a5fa; flex-shrink: 0;"></i>
                            </label>
                            <input type="file" id="nexdv-order-receipt" accept="image/*" required style="position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none;">
                        </div>
                        <div class="nexdv-checkout-actions">
                            <button type="submit" id="nexdv-order-submit" class="btn-primary" style="flex: 1; min-width: 190px; display: flex; justify-content: center; align-items: center; gap: 8px; padding: 12px;">
                                <i data-lucide="send" style="width: 16px;"></i> Submit Payment Order
                            </button>
                            <a href="${escapeSiteHtml(whatsappHref)}" target="_blank" rel="noopener" class="btn-outline" style="flex: 1; min-width: 190px; display: flex; justify-content: center; align-items: center; gap: 8px; padding: 12px; border-color: rgba(16,185,129,0.5); color: #34d399;">
                                <i data-lucide="message-circle" style="width: 16px;"></i> Pay via WhatsApp
                            </a>
                        </div>
                        <p id="nexdv-order-status" style="margin: 4px 0 0; font-size: 0.85rem; text-align: center; display: none;"></p>
                    </form>
                `;
            }
        }

        body.innerHTML = `
            <div class="badge" style="margin-bottom: 10px;">${escapeSiteHtml((plan.badge || 'PLAN').toUpperCase())}</div>
            <h2 class="nexdv-checkout-title">${escapeSiteHtml(ctx.title)} — ${escapeSiteHtml(plan.name || '')}</h2>
            <p style="margin: 0 0 20px; color: var(--text-dim); font-size: 0.9rem;">${escapeSiteHtml(plan.limits || '')}${plan.offline_lease ? ' • Offline Lease: ' + escapeSiteHtml(plan.offline_lease) : ''}</p>

            <div style="margin-bottom: 18px;">
                <label style="display: block; font-size: 0.8rem; color: var(--text-dim); margin-bottom: 6px;">Package</label>
                <div id="nexdv-checkout-pkg-select" class="nexdv-select">
                    <button type="button" class="nexdv-select-trigger" onclick="window.NexdvSiteSections.toggleCheckoutPackageDropdown(event)">
                        <span class="nexdv-select-trigger-main">
                            <span class="nexdv-select-badge">${escapeSiteHtml((plan.badge || 'PLAN').toUpperCase())}</span>
                            <span class="nexdv-select-trigger-label">${escapeSiteHtml(plan.name || 'Select Package')}</span>
                        </span>
                        <svg class="nexdv-select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    </button>
                    <div class="nexdv-select-menu no-scrollbar">
                        ${planOptionsHtml}
                    </div>
                </div>
            </div>

            <div style="margin-bottom: 20px;">
                <label style="display: block; font-size: 0.8rem; color: var(--text-dim); margin-bottom: 8px;">Select Billing Option</label>
                <div class="nexdv-billing-row">${cycleButtonsHtml}</div>
            </div>

            ${paymentOrAccessHtml}
        `;

        if (!isTrialFreeDownload && !accessState.hasAccess && !accessState.loggedIn) {
            bindCheckoutAuthListeners(safePlanIdx, safeCycleIdx);
        }

        const receiptInput = document.getElementById('nexdv-order-receipt');
        if (receiptInput) {
            receiptInput.addEventListener('change', () => {
                const file = receiptInput.files && receiptInput.files[0];
                const lbl = document.getElementById('nexdv-order-receipt-label');
                const prev = document.getElementById('nexdv-order-receipt-preview');
                if (file) {
                    if (lbl) lbl.textContent = file.name;
                    if (prev) {
                        const reader = new FileReader();
                        reader.onload = (ev) => { prev.src = ev.target.result; prev.style.display = 'block'; };
                        reader.readAsDataURL(file);
                    }
                } else {
                    if (lbl) lbl.textContent = 'Tap to upload payment receipt / screenshot *';
                    if (prev) { prev.src = ''; prev.style.display = 'none'; }
                }
            });
        }

        const orderForm = document.getElementById('nexdv-order-form');
        if (orderForm) {
            enhanceCustomSelects(orderForm);
            orderForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const submitBtn = document.getElementById('nexdv-order-submit');
                const statusEl = document.getElementById('nexdv-order-status');

                const name = (document.getElementById('nexdv-order-name')?.value || '').trim();
                const userEmail = (document.getElementById('nexdv-order-email')?.value || '').trim().toLowerCase();
                const phone = (document.getElementById('nexdv-order-contact')?.value || '').trim();
                const method = (document.getElementById('nexdv-order-method')?.value || '').trim();
                const bankName = (document.getElementById('nexdv-order-bank')?.value || '').trim();
                const senderName = (document.getElementById('nexdv-order-sender')?.value || '').trim();
                const amountPaid = (document.getElementById('nexdv-order-amount')?.value || '').trim();
                const paymentDate = (document.getElementById('nexdv-order-date')?.value || '').trim();
                const ref = (document.getElementById('nexdv-order-ref')?.value || '').trim();
                const receiptFile = document.getElementById('nexdv-order-receipt')?.files?.[0] || null;

                const showErr = (msg) => {
                    if (statusEl) {
                        statusEl.style.display = 'block';
                        statusEl.style.color = '#f87171';
                        statusEl.textContent = msg;
                    }
                };

                if (!name || !userEmail || !phone || !method || !bankName || !senderName || !amountPaid || !paymentDate || !ref) {
                    return showErr('Please fill in all required payment fields.');
                }
                if (!receiptFile) {
                    return showErr('Please upload your payment receipt / slip image.');
                }

                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = 'Uploading Receipt & Submitting...';
                }
                try {
                    if (!global.firebaseDb) throw new Error('Database not ready');
                    const currentUser = global.firebaseAuth && global.firebaseAuth.currentUser;
                    if (!currentUser) throw new Error('Please sign in first.');

                    let receiptUrl = '';
                    if (global.uploadToImgBB) {
                        receiptUrl = await global.uploadToImgBB(receiptFile);
                    }

                    const nowIso = new Date().toISOString();
                    const orderPayload = {
                        user_uid: currentUser.uid,
                        user_email: userEmail,
                        customer_name: name,
                        phone: phone,
                        software_id: ctx.softwareId || '',
                        software_title: ctx.title || '',
                        package_badge: plan.badge || 'PLAN',
                        package_name: plan.name || '',
                        billing_label: chosen.label || '',
                        plan_fee: chosen.price || '',
                        software_fee: chosen.softwareFee || '',
                        software_fee_only: Boolean(chosen.softwareFeeOnly),
                        total_amount: totalDueStr || amountPaid,
                        package_download_url: pkgDownloadUrl || '',
                        amount_paid: amountPaid,
                        payment_method: method,
                        bank_name: bankName,
                        sender_name: senderName,
                        payment_date: paymentDate,
                        payment_reference: ref,
                        receipt_url: receiptUrl,
                        status: 'pending',
                        download_unlocked: false,
                        license_key: '',
                        admin_note: '',
                        created_at: nowIso,
                        updated_at: nowIso
                    };

                    const docRef = await global.firebaseDb.collection('orders').add(orderPayload);
                    // Only save missing phone if profile has none; never overwrite user's account display_name or photo
                    if (!accessState.profile || !accessState.profile.phone) {
                        await upsertCustomerProfile(currentUser, {
                            phone: (accessState.profile && accessState.profile.phone) || phone
                        });
                    }

                    const emailPromise = sendOrderEmailNotification({ id: docRef.id, ...orderPayload });
                    await Promise.race([
                        emailPromise,
                        new Promise(resolve => setTimeout(resolve, 2500))
                    ]);

                    closePricingCheckout();
                    showSiteToast('Order submitted! Track live verification in My Account (check Inbox or Spam for email updates).', 'success');
                    setTimeout(() => {
                        window.location.href = 'account.html#orders';
                    }, 1100);
                } catch (err) {
                    showErr('Submission failed: ' + (err.message || 'Please try again.'));
                } finally {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = '<i data-lucide="send" style="width: 16px;"></i> Submit Payment Order';
                        if (typeof lucide !== 'undefined') lucide.createIcons();
                    }
                }
            });
        }

        if (modal.style.display !== 'flex') {
            modal.style.display = 'flex';
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    modal.classList.add('is-open');
                });
            });
        } else {
            modal.classList.add('is-open');
        }
        setPageScrollLock(true);
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function updateHeroButtonsForAccess(accessState, o) {
        const heroIds = ['pc-hero-download-btn'];
        heroIds.forEach(id => {
            const heroBtn = document.getElementById(id);
            if (!heroBtn) return;
            if (accessState && accessState.hasAccess && isValidDownloadUrl(o.downloadLink)) {
                heroBtn.innerHTML = `<i data-lucide="download"></i> Download Now (Unlocked)`;
                heroBtn.setAttribute('href', '#download');
            }
        });
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function renderPcDownloadBlock(btnContainer, opts) {
        if (!btnContainer) return;
        const o = opts || {};
        const title = o.title || 'Software';
        const pcUrl = o.downloadLink || '';
        const isComingSoon = Boolean(o.comingSoon);
        const bonusApp = o.bonusApp || null;
        const paymentRequired = Boolean(o.paymentRequired);
        const plans = Array.isArray(o.plans) ? o.plans : [];
        const buttonLabel = o.buttonLabel || `Download ${title}`;
        const hasValidPc = isValidDownloadUrl(pcUrl);
        const bonusUrl = bonusApp && isValidDownloadUrl(bonusApp.download_link) ? bonusApp.download_link : '';

        if (isComingSoon) {
            btnContainer.innerHTML = `<button class="btn-primary" onclick="if(window.showComingSoon) showComingSoon(event)" style="padding: 16px 40px; font-size: 1.1rem; opacity: 0.85;"><i data-lucide="clock"></i> Coming Soon</button>`;
            return;
        }

        if (paymentRequired) {
            if (!global.__nexdvPricingCtx || global.__nexdvPricingCtx.title !== title) {
                global.__nexdvPricingCtx = {
                    softwareId: o.softwareId || '',
                    title,
                    downloadLink: pcUrl,
                    comingSoon: isComingSoon,
                    bonusApp,
                    paymentRequired: true,
                    paymentInstructions: o.paymentInstructions || '',
                    plans
                };
            }

            const renderPaidLocked = (extraBadgeHtml) => {
                const paidBtnHtml = plans.length > 0
                    ? `<button type="button" onclick="window.NexdvSiteSections.openPricingCheckout(0, 0)" class="btn-primary" style="padding: 16px 40px; font-size: 1.1rem;"><i data-lucide="credit-card"></i> Choose Plan &amp; Purchase</button>`
                    : `<a href="https://wa.me/94787354843?text=${encodeURIComponent('Hello NexDV! I would like to purchase ' + title)}" target="_blank" rel="noopener" class="btn-primary" style="padding: 16px 40px; font-size: 1.1rem;"><i data-lucide="message-circle"></i> Contact to Purchase</a>`;

                const bonusIncludedNote = bonusApp && bonusApp.title
                    ? `<div style="margin-top: 14px; font-size: 0.88rem; color: var(--text-dim); display: flex; align-items: center; justify-content: center; gap: 6px; flex-wrap: wrap;">
                        <i data-lucide="smartphone" style="width: 15px; height: 15px; color: var(--primary);"></i>
                        <span>Includes free <strong>${escapeSiteHtml(bonusApp.title)}</strong> with your license.</span>
                       </div>`
                    : '';

                btnContainer.innerHTML = `${extraBadgeHtml || ''}${paidBtnHtml}${bonusIncludedNote}`;
                if (typeof lucide !== 'undefined') lucide.createIcons();
            };

            const loginNote = `<div style="margin-bottom: 14px; font-size: 0.84rem; color: #93c5fd;">Email login required for paid downloads — <a href="account.html" style="color: #fff; text-decoration: underline; font-weight: 600;">Login / Track Orders</a></div>`;
            renderPaidLocked(loginNote);

            global.__nexdvLastDownloadRenderOpts = { btnContainer, opts: o };
            checkUserSoftwareAccess(o.softwareId || '', title).then((accessState) => {
                const approvedList = Array.isArray(accessState.approvedOrders) ? accessState.approvedOrders : [];
                const unlockedItems = approvedList.map(ord => ({
                    order: ord,
                    label: ord.package_name ? `Download ${ord.package_name}` : buttonLabel,
                    url: resolveOrderDownloadUrl(ord, plans, pcUrl),
                    key: ord.license_key || ''
                })).filter(it => isValidDownloadUrl(it.url));

                if (unlockedItems.length === 0 && accessState.hasDirectGrant && hasValidPc) {
                    unlockedItems.push({ order: null, label: buttonLabel, url: pcUrl, key: accessState.licenseKey || '' });
                }

                if (unlockedItems.length > 0) {
                    updateHeroButtonsForAccess(accessState, o);
                    const bonusClickAttr = bonusUrl
                        ? ` data-bonus-url="${escapeSiteHtml(bonusUrl)}" onclick="window.NexdvSiteSections.triggerBonusAppDownload(this.dataset.bonusUrl)"`
                        : '';
                    const downloadButtonsHtml = unlockedItems.map(item => `
                        <div style="margin-bottom: 10px;">
                            ${item.key ? `<div style="margin: 0 auto 8px; max-width: 420px; padding: 7px 14px; border-radius: 10px; background: rgba(16,185,129,0.12); border: 1px dashed rgba(52,211,153,0.45); color: #a7f3d0; font-family: monospace; font-size: 0.86rem;">${item.order && item.order.package_name ? escapeSiteHtml(item.order.package_name) + ' ' : ''}License Key: <strong>${escapeSiteHtml(item.key)}</strong></div>` : ''}
                            <a href="${escapeSiteHtml(item.url)}" target="_blank" rel="noopener"${bonusClickAttr} class="btn-primary" style="padding: 15px 36px; font-size: 1.05rem;">
                                <i data-lucide="download"></i> ${escapeSiteHtml(item.label)}
                            </a>
                        </div>
                    `).join('');
                    const bonusNoteHtml = bonusUrl
                        ? `<div style="margin-top: 12px; font-size: 0.88rem; color: var(--text-dim); display: flex; align-items: center; justify-content: center; gap: 6px; flex-wrap: wrap;">
                            <i data-lucide="smartphone" style="width: 15px; height: 15px; color: var(--primary);"></i>
                            <span>Includes free <strong>${escapeSiteHtml(bonusApp.title)}</strong> (downloads automatically) —</span>
                            <a href="${escapeSiteHtml(bonusUrl)}" target="_blank" rel="noopener" style="color: #93c5fd; text-decoration: underline;">Download mobile app separately</a>
                           </div>`
                        : '';
                    btnContainer.innerHTML = `
                        <div style="margin-bottom: 14px; display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px; background: rgba(16,185,129,0.16); border: 1px solid rgba(52,211,153,0.45); color: #6ee7b7; font-size: 0.82rem; font-weight: 700;">
                            <i data-lucide="shield-check" style="width: 15px; 15px;"></i> Approved Package Unlocked (${escapeSiteHtml(unlockedItems.map(i => (i.order && i.order.package_name) || 'Full Access').join(', '))})
                        </div>
                        ${downloadButtonsHtml}
                        ${bonusNoteHtml}
                    `;
                    if (typeof lucide !== 'undefined') lucide.createIcons();
                } else if (accessState.pendingOrder) {
                    const pendingNote = `<div style="margin-bottom: 14px; display: inline-flex; align-items: center; gap: 8px; padding: 7px 14px; border-radius: 999px; background: rgba(245,158,11,0.14); border: 1px solid rgba(251,191,36,0.45); color: #fde68a; font-size: 0.82rem; font-weight: 600;">Payment Pending Verification — <a href="account.html" style="color:#fff; text-decoration:underline;">Track Order</a></div><br>`;
                    renderPaidLocked(pendingNote);
                } else if (accessState.loggedIn) {
                    const signedNote = `<div style="margin-bottom: 14px; font-size: 0.84rem; color: #93c5fd;">Signed in as <strong>${escapeSiteHtml(accessState.user.email)}</strong> — Purchase below to unlock download (<a href="account.html" style="color: #fff; text-decoration: underline;">My Account</a>)</div>`;
                    renderPaidLocked(signedNote);
                }
            });
            return;
        }

        if (!hasValidPc) {
            btnContainer.innerHTML = `<button class="btn-primary" onclick="if(window.showComingSoon) showComingSoon(event)" style="padding: 16px 40px; font-size: 1.1rem; opacity: 0.65;"><i data-lucide="download"></i> Download Not Available</button>`;
            return;
        }

        const bonusClickAttr = bonusUrl
            ? ` data-bonus-url="${escapeSiteHtml(bonusUrl)}" onclick="window.NexdvSiteSections.triggerBonusAppDownload(this.dataset.bonusUrl)"`
            : '';

        const bonusNoteHtml = bonusUrl
            ? `<div style="margin-top: 16px; font-size: 0.88rem; color: var(--text-dim); display: flex; align-items: center; justify-content: center; gap: 6px; flex-wrap: wrap;">
                <i data-lucide="smartphone" style="width: 15px; height: 15px; color: var(--primary);"></i>
                <span>Includes free <strong>${escapeSiteHtml(bonusApp.title)}</strong> (downloads automatically) —</span>
                <a href="${escapeSiteHtml(bonusUrl)}" target="_blank" rel="noopener" style="color: #93c5fd; text-decoration: underline;">Download mobile app separately</a>
               </div>`
            : '';

        btnContainer.innerHTML = `
            <a href="${escapeSiteHtml(pcUrl)}" target="_blank" rel="noopener"${bonusClickAttr} class="btn-primary" style="padding: 16px 40px; font-size: 1.1rem;">
                <i data-lucide="download"></i> ${escapeSiteHtml(buttonLabel)}
            </a>
            ${bonusNoteHtml}
        `;
    }

    function renderNavAvatarContent(pill, user, profile) {
        if (!pill) return;
        if (!user) {
            pill.innerHTML = '<i data-lucide="user" style="width: 18px; height: 18px;"></i>';
            pill.classList.remove('is-signed-in');
            pill.title = 'Sign In / My Account';
            pill.setAttribute('aria-label', 'Sign In or Open Account');
            if (typeof lucide !== 'undefined') lucide.createIcons();
            return;
        }
        const info = resolveUserAvatar(user, profile);
        pill.classList.add('is-signed-in');
        pill.title = `${info.displayName} (${info.email}) — My Account`;
        pill.setAttribute('aria-label', `${info.displayName} account`);
        const fallbackHtml = `<span class="nexdv-nav-avatar">${escapeSiteHtml(info.initial)}</span>`;
        if (info.photoUrl) {
            pill.innerHTML = `<img src="${escapeSiteHtml(info.photoUrl)}" alt="${escapeSiteHtml(info.displayName)}" class="nexdv-nav-avatar-img" referrerpolicy="no-referrer">${fallbackHtml}`;
            const img = pill.querySelector('img.nexdv-nav-avatar-img');
            const fb = pill.querySelector('.nexdv-nav-avatar');
            if (fb) fb.style.display = 'none';
            if (img) {
                img.onerror = () => {
                    img.remove();
                    if (fb) fb.style.display = 'inline-flex';
                };
            }
        } else {
            pill.innerHTML = fallbackHtml;
        }
    }

    function initPublicAuthNav() {
        if (typeof document === 'undefined') return;
        const nav = document.getElementById('navbar');
        if (!nav || document.querySelector('.admin-wrapper')) return;

        let rightGroup = nav.querySelector('.nexdv-nav-right');
        if (!rightGroup) {
            rightGroup = document.createElement('div');
            rightGroup.className = 'nexdv-nav-right';
            const navBtn = nav.querySelector('.nav-btn');
            const navSearch = nav.querySelector('.nav-search');
            const rightEl = navBtn || navSearch;
            if (rightEl && rightEl.parentNode === nav) {
                nav.insertBefore(rightGroup, rightEl);
                rightGroup.appendChild(rightEl);
            } else {
                nav.appendChild(rightGroup);
            }
        }

        const AUTH_CACHE_KEY = 'nexdv_cached_auth_v1';
        const readCachedAuth = () => {
            try {
                const raw = localStorage.getItem(AUTH_CACHE_KEY);
                return raw ? JSON.parse(raw) : null;
            } catch (e) { return null; }
        };
        const writeCachedAuth = (user, profile) => {
            try {
                if (!user) {
                    localStorage.removeItem(AUTH_CACHE_KEY);
                    return;
                }
                localStorage.setItem(AUTH_CACHE_KEY, JSON.stringify({
                    user: {
                        uid: user.uid,
                        email: user.email || '',
                        displayName: user.displayName || '',
                        photoURL: user.photoURL || ''
                    },
                    profile: profile ? {
                        display_name: profile.display_name || '',
                        photo_url: profile.photo_url || '',
                        email: profile.email || ''
                    } : null
                }));
            } catch (e) {}
        };

        let pill = document.getElementById('nexdv-nav-account-pill');
        if (!pill) {
            pill = document.createElement('a');
            pill.id = 'nexdv-nav-account-pill';
            pill.href = 'account.html';
            pill.className = 'nexdv-nav-account-btn';
            const cached = readCachedAuth();
            renderNavAvatarContent(pill, cached && cached.user ? cached.user : null, cached ? cached.profile : null);
            rightGroup.appendChild(pill);
        }

        const navLinks = document.getElementById('nav-links');
        if (navLinks && !navLinks.querySelector('a[href="account.html"]')) {
            const li = document.createElement('li');
            const isAcc = window.location.pathname.includes('account');
            li.className = 'nexdv-mobile-only-nav-item';
            li.innerHTML = `<a href="account.html" class="${isAcc ? 'active' : ''}">Account</a>`;
            navLinks.appendChild(li);
        }

        global.__nexdvRefreshNavAvatar = (user, profile) => {
            renderNavAvatarContent(pill, user, profile);
            writeCachedAuth(user, profile);
        };

        if (global.firebaseAuth) {
            global.firebaseAuth.onAuthStateChanged(async (user) => {
                if (!user) {
                    writeCachedAuth(null, null);
                    renderNavAvatarContent(pill, null, null);
                } else {
                    const prev = readCachedAuth();
                    const prevProf = (prev && prev.user && prev.user.uid === user.uid) ? prev.profile : null;
                    renderNavAvatarContent(pill, user, prevProf);
                    const profile = await getCurrentCustomerProfile(user);
                    renderNavAvatarContent(pill, user, profile || prevProf);
                    writeCachedAuth(user, profile || prevProf);
                }

                if (global.__nexdvLastDownloadRenderOpts && global.__nexdvLastDownloadRenderOpts.btnContainer) {
                    renderPcDownloadBlock(global.__nexdvLastDownloadRenderOpts.btnContainer, global.__nexdvLastDownloadRenderOpts.opts);
                }
            });
        }
    }

    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initPublicAuthNav);
        } else {
            initPublicAuthNav();
        }
    }

    global.NexdvSiteSections = {
        FOOTER_DOC_ID: 'site_footer_config',
        ABOUT_DOC_ID: 'site_about_config',
        ORDERS_CONFIG_DOC_ID,
        DEFAULT_ORDER_NOTIFY_EMAIL,
        DEFAULT_FOOTER_CONFIG,
        DEFAULT_ABOUT_CONFIG,
        RUPIX_DEFAULT_PRICING_PLANS,
        escapeSiteHtml,
        resolveSiteAssetUrl,
        getSocialSvg,
        cloneConfig,
        normalizeFooterConfig,
        normalizeAboutConfig,
        renderFooterInto,
        renderAboutInto,
        isValidDownloadUrl,
        resolveIncludedApp,
        renderIncludedVisualHtml,
        triggerBonusAppDownload,
        getEffectivePricingPlans,
        renderPricingSection,
        openPricingCheckout,
        closePricingCheckout,
        toggleCheckoutPackageDropdown,
        enhanceCustomSelects,
        setPageScrollLock,
        renderPcDownloadBlock,
        getOrderEmailSettings,
        getOrderNotifyEmail,
        getCurrentCustomerProfile,
        upsertCustomerProfile,
        checkIsAdminAccount,
        fetchUserOrders,
        checkUserSoftwareAccess,
        orderMatchesPlan,
        resolvePackageDownloadUrl,
        resolveOrderDownloadUrl,
        sendOrderEmailNotification,
        sendCustomerOrderStatusEmail,
        getEmailAvatarUrl,
        resolveUserAvatar,
        signInWithGoogleCustomer,
        showSiteToast
    };
})(window);
