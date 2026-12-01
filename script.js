document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Navbar Scroll Effect
    const nav = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });

    // Mobile Menu Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = menuToggle.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.setAttribute('data-lucide', 'x');
            } else {
                icon.setAttribute('data-lucide', 'menu');
            }
            lucide.createIcons();
        });

        // Close menu on link click
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                const icon = menuToggle.querySelector('i');
                icon.setAttribute('data-lucide', 'menu');
                lucide.createIcons();
            });
        });
    }

    // Scroll Reveal Animation
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
        revealObserver.observe(el);
    });
});

function toggleGallery(btn, galleryId) {
    const gallery = document.getElementById(galleryId);
    const icon = btn.querySelector('i');
    if(gallery.classList.contains('expanded')) {
        gallery.classList.remove('expanded');
        btn.classList.remove('active');
        icon.setAttribute('data-lucide', 'image');
    } else {
        gallery.classList.add('expanded');
        btn.classList.add('active');
        icon.setAttribute('data-lucide', 'chevron-up');
    }
    lucide.createIcons();
}

// Modal Gallery Logic
let currentModalImages = [];
let currentModalIndex = 0;

function openModalGallery(btn, galleryId, appName) {
    if(event) event.preventDefault(); // Prevent page jump

    const modal = document.getElementById('gallery-modal');
    const title = document.getElementById('modal-title');
    const logo = document.getElementById('modal-app-logo');
    const sourceGallery = document.getElementById(galleryId);
    
    if (modal && sourceGallery) {
        // Extract Logo
        const card = btn.closest('.app-card');
        if(card) {
            const appLogoImg = card.querySelector('img.app-logo');
            if(appLogoImg) {
                logo.src = appLogoImg.src;
                logo.style.display = 'block';
            }
        }
        
        // Extract and deduplicate images
        const imgs = Array.from(sourceGallery.querySelectorAll('img')).map(img => img.src);
        currentModalImages = [...new Set(imgs)];
        currentModalIndex = 0;
        
        // Inject images into sliding track
        const track = document.getElementById('modal-slider-track');
        if(track) {
            track.innerHTML = ''; // clear
            currentModalImages.forEach(src => {
                const slide = document.createElement('div');
                slide.style.flex = '0 0 100%';
                slide.style.display = 'flex';
                slide.style.justifyContent = 'center';
                slide.style.alignItems = 'center';
                slide.style.height = '100%';

                const img = document.createElement('img');
                img.src = src;
                img.style.maxHeight = '100%'; 
                img.style.maxWidth = '100%';
                img.style.height = 'auto';
                img.style.width = 'auto';
                img.style.objectFit = 'contain';
                img.style.borderRadius = '12px';
                
                slide.appendChild(img);
                track.appendChild(slide);
            });
            track.style.transform = 'translateX(0%)';
        }
        
        // Update Title
        if(title && appName) title.innerText = appName + " Screenshots";
        
        // Open Modal
        modal.classList.add('active');
        if (window.NexdvSiteSections?.setPageScrollLock) {
            window.NexdvSiteSections.setPageScrollLock(true);
        } else {
            document.body.classList.add('no-scroll');
            document.documentElement.classList.add('no-scroll');
        }
        
        if(typeof lucide !== 'undefined') lucide.createIcons();
    }
}

function updateModalSlider() {
    const track = document.getElementById('modal-slider-track');
    if(track) {
        // Slide track by 100% per image
        track.style.transform = "translateX(-" + (currentModalIndex * 100) + "%)";
    }
}

// Auto-detect icons for features
function getIconForFeature(feature) {
    if(!feature) return 'check-circle';
    const f = feature.toLowerCase();
    if (f.includes('sync') || f.includes('cloud')) return 'cloud-lightning';
    if (f.includes('dash') || f.includes('track') || f.includes('analy') || f.includes('revenue')) return 'activity';
    if (f.includes('admin') || f.includes('manage') || f.includes('control') || f.includes('override')) return 'sliders';
    if (f.includes('fast') || f.includes('speed') || f.includes('lightning') || f.includes('latency') || f.includes('performance')) return 'zap';
    if (f.includes('secure') || f.includes('protect') || f.includes('shield') || f.includes('reliability')) return 'shield';
    if (f.includes('mobile') || f.includes('android') || f.includes('ios')) return 'smartphone';
    if (f.includes('data') || f.includes('storage') || f.includes('inventory')) return 'database';
    if (f.includes('sos') || f.includes('emergency')) return 'alert-circle';
    if (f.includes('guide') || f.includes('tutorial') || f.includes('learn') || f.includes('rule')) return 'book-open';
    if (f.includes('location') || f.includes('map') || f.includes('gps')) return 'map-pin';
    if (f.includes('interface') || f.includes('design') || f.includes('ui') || f.includes('dark')) return 'layout';
    if (f.includes('vehicle') || f.includes('auto') || f.includes('car')) return 'car';
    if (f.includes('client') || f.includes('user') || f.includes('customer')) return 'users';
    if (f.includes('service') || f.includes('operation')) return 'briefcase';
    return 'check-circle';
}

function nextModalImage() {
    if(currentModalImages.length > 0) {
        currentModalIndex = (currentModalIndex + 1) % currentModalImages.length;
        updateModalSlider();
    }
}

function prevModalImage() {
    if(currentModalImages.length > 0) {
        currentModalIndex = (currentModalIndex - 1 + currentModalImages.length) % currentModalImages.length;
        updateModalSlider();
    }
}

function closeModalGallery() {
    const modal = document.getElementById('gallery-modal');
    if (modal) {
        modal.classList.remove('active');
        if (window.NexdvSiteSections?.setPageScrollLock) {
            window.NexdvSiteSections.setPageScrollLock(false);
        } else {
            document.body.classList.remove('no-scroll');
            document.documentElement.classList.remove('no-scroll');
        }
    }
}

// Close modal when clicking outside of it
document.addEventListener('click', (e) => {
    const modal = document.getElementById('gallery-modal');
    if (modal && modal.classList.contains('active')) {
        if (e.target === modal || e.target.classList.contains('modal-center-area')) {
            closeModalGallery();
        }
    }
});















// Global Toast Logic
let toastTimeout;
function showComingSoon(event) {
    if(event) event.preventDefault();
    const toast = document.getElementById('coming-soon-toast');
    if(!toast) return;
    
    // Reset timeout if clicked rapidly
    if(toastTimeout) clearTimeout(toastTimeout);
    
    toast.classList.add('show');
    if(typeof lucide !== 'undefined') lucide.createIcons();
    
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function parseSoftwareDescription(rawDesc) {
    const defaults = {
        description: typeof rawDesc === 'string' ? rawDesc : '',
        features: [],
        system_requirements: [],
        features_subtitle: '',
        special_note: '',
        included_app: null,
        hero_image_url: '',
        download_link: '',
        category: 'General',
        coming_soon: false,
        order_index: 0,
        is_live: true
    };
    if (!rawDesc) return defaults;
    try {
        const parsed = typeof rawDesc === 'string' ? JSON.parse(rawDesc) : rawDesc;
        if (parsed && typeof parsed === 'object') {
            return {
                ...defaults,
                ...parsed,
                features: Array.isArray(parsed.features) ? parsed.features : [],
                system_requirements: Array.isArray(parsed.system_requirements) ? parsed.system_requirements : [],
                category: parsed.category || 'General',
                order_index: parsed.order_index ?? 0,
                is_live: parsed.is_live !== undefined ? parsed.is_live : true
            };
        }
    } catch (e) {}
    return defaults;
}

function sortScreenshotsList(list) {
    return [...list].sort((a, b) => {
        const orderA = a.order_index ?? 9999;
        const orderB = b.order_index ?? 9999;
        if (orderA !== orderB) return orderA - orderB;
        return new Date(a.created_at || 0) - new Date(b.created_at || 0);
    });
}

function renderPrimaryPcShowcase(app, appScreenshots, allSoftwareList, allScreenshotsList) {
    const parsed = parseSoftwareDescription(app.description);
    const title = app.title || 'PC Software';
    const desc = parsed.description || app.short_description || '';
    const S = window.NexdvSiteSections;
    const resolvedIncluded = S ? S.resolveIncludedApp(parsed.included_app, allSoftwareList, allScreenshotsList) : parsed.included_app;

    document.title = `${title} | NexDV PC Software`;

    const setDisplay = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.style.display = value;
    };

    setDisplay('pc-hero', 'flex');
    setDisplay('features', 'block');
    setDisplay('download', 'block');
    setDisplay('pc-empty-state', 'none');

    const badgeEl = document.getElementById('pc-category-badge');
    if (badgeEl) badgeEl.textContent = (parsed.category || 'PC Software').toUpperCase();

    const titleEl = document.getElementById('pc-title');
    if (titleEl) titleEl.textContent = title;

    const descEl = document.getElementById('pc-desc');
    if (descEl) descEl.textContent = desc;

    const pricingPlans = S ? S.getEffectivePricingPlans(title, parsed) : [];
    const paymentRequired = Boolean(parsed.payment_required);

    const heroBtn = document.getElementById('pc-hero-download-btn');
    if (heroBtn) {
        if (parsed.coming_soon) {
            heroBtn.innerHTML = `<i data-lucide="clock"></i> Coming Soon`;
            heroBtn.setAttribute('href', '#download');
        } else if (paymentRequired) {
            heroBtn.innerHTML = `<i data-lucide="credit-card"></i> View Pricing &amp; Buy`;
            heroBtn.setAttribute('href', pricingPlans.length > 0 ? '#pricing' : '#download');
        } else {
            const verLabel = app.version && app.version !== '1.0' ? `Version ${escapeHtml(app.version)}` : 'Now';
            heroBtn.innerHTML = `<i data-lucide="download"></i> Download ${verLabel}`;
            heroBtn.setAttribute('href', '#download');
        }
    }

    const heroImg = document.getElementById('pc-hero-img');
    if (heroImg) {
        const chosenHeroUrl = parsed.hero_image_url || (appScreenshots.length > 0 ? appScreenshots[0].image_url : (app.image_url || ''));
        if (chosenHeroUrl) {
            heroImg.src = chosenHeroUrl;
            heroImg.alt = `${title} Interface`;
            heroImg.style.display = 'block';
        } else {
            heroImg.style.display = 'none';
        }
    }

    const featuresDescEl = document.getElementById('pc-features-desc');
    if (featuresDescEl) {
        featuresDescEl.textContent = parsed.features_subtitle || 'Designed for absolute reliability and speed.';
    }

    const featuresGrid = document.getElementById('pc-features-grid');
    if (featuresGrid) {
        if (parsed.features.length > 0) {
            featuresGrid.innerHTML = parsed.features.map(f => {
                const fTitle = typeof f === 'object' ? (f.title || '') : f;
                const fDesc = (typeof f === 'object' && f.desc)
                    ? f.desc
                    : `Enjoy the benefits of our optimized ${String(fTitle).toLowerCase()} capabilities.`;
                return `<div class="glass-card reveal active"><div class="icon-wrap"><i data-lucide="${getIconForFeature(fTitle)}"></i></div><h3>${escapeHtml(fTitle)}</h3><p>${escapeHtml(fDesc)}</p></div>`;
            }).join('');
        } else {
            featuresGrid.innerHTML = `
                <div class="glass-card reveal active"><div class="icon-wrap"><i data-lucide="zap"></i></div><h3>Lightning Fast</h3><p>Optimized for rapid execution with zero latency.</p></div>
                <div class="glass-card reveal active"><div class="icon-wrap"><i data-lucide="shield"></i></div><h3>Secure</h3><p>Enterprise-grade security built directly into the core.</p></div>
                <div class="glass-card reveal active"><div class="icon-wrap"><i data-lucide="monitor"></i></div><h3>Native PC</h3><p>Harness the full power of Windows desktop architecture.</p></div>
            `;
        }
    }

    const gallerySection = document.getElementById('gallery');
    const marqueeTrack = document.getElementById('pc-marquee-track');
    if (gallerySection && marqueeTrack) {
        if (appScreenshots.length > 1) {
            gallerySection.style.display = 'block';
            marqueeTrack.style.animation = '';
            marqueeTrack.style.justifyContent = '';
            marqueeTrack.style.display = '';
            const singleSet = appScreenshots.map(s => `<div class="gallery-item pc"><img src="${escapeHtml(s.image_url)}" alt="Screenshot"></div>`).join('');
            marqueeTrack.innerHTML = singleSet + singleSet + singleSet;
        } else if (appScreenshots.length === 1) {
            gallerySection.style.display = 'block';
            marqueeTrack.innerHTML = `<div class="gallery-item pc" style="margin: 0 auto;"><img src="${escapeHtml(appScreenshots[0].image_url)}" alt="Screenshot"></div>`;
            marqueeTrack.style.animation = 'none';
            marqueeTrack.style.justifyContent = 'center';
            marqueeTrack.style.display = 'flex';
        } else {
            gallerySection.style.display = 'none';
        }
    }

    const freeMobileSection = document.getElementById('free-mobile');
    if (freeMobileSection) {
        if (resolvedIncluded && resolvedIncluded.title) {
            freeMobileSection.style.display = 'block';
            const incTitle = document.getElementById('pc-included-title');
            const incDesc = document.getElementById('pc-included-desc');
            const incFeatures = document.getElementById('pc-included-features');
            const incVisual = document.getElementById('pc-included-visual');

            if (incTitle) incTitle.textContent = resolvedIncluded.title;
            if (incDesc) incDesc.textContent = resolvedIncluded.desc || '';
            if (incFeatures) {
                const feats = Array.isArray(resolvedIncluded.features) ? resolvedIncluded.features : [];
                incFeatures.innerHTML = feats.map(f => `<li><i data-lucide="check-circle"></i> ${escapeHtml(f)}</li>`).join('');
                incFeatures.style.display = feats.length > 0 ? 'block' : 'none';
            }
            if (incVisual) {
                if (S && S.renderIncludedVisualHtml) {
                    incVisual.style.height = 'auto';
                    incVisual.style.minHeight = (resolvedIncluded.image_1 && resolvedIncluded.image_2) ? '0' : '240px';
                    incVisual.innerHTML = S.renderIncludedVisualHtml(resolvedIncluded, '');
                } else if (resolvedIncluded.logo_url) {
                    incVisual.innerHTML = `<img src="${escapeHtml(resolvedIncluded.logo_url)}" alt="Bonus App Logo" style="width: 200px; height: 200px; border: 1px solid var(--border); border-radius: 20%; background: #111; object-fit: contain; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">`;
                } else {
                    incVisual.innerHTML = `<div style="width: 200px; height: 200px; background: rgba(59,130,246,0.1); border: 1px solid var(--primary); border-radius: 20%; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 30px rgba(0,0,0,0.5);"><i data-lucide="smartphone" style="width: 80px; height: 80px; color: var(--primary);"></i></div>`;
                }
            }
        } else {
            freeMobileSection.style.display = 'none';
        }
    }

    const bottomLogo = document.getElementById('pc-bottom-logo');
    if (bottomLogo) {
        const logoSrc = app.image_url || 'https://i.ibb.co/qLVD2YWg/d7bf73944e81.png';
        bottomLogo.src = logoSrc;
        bottomLogo.alt = `${title} Logo`;
        bottomLogo.style.display = 'block';
    }

    const bottomDesc = document.getElementById('pc-bottom-desc');
    if (bottomDesc) {
        bottomDesc.textContent = `Download the latest version of ${title}.`;
    }

    const sysReqsEl = document.getElementById('pc-system-reqs');
    if (sysReqsEl) {
        if (parsed.system_requirements.length > 0) {
            sysReqsEl.style.display = 'flex';
            sysReqsEl.innerHTML = parsed.system_requirements
                .map(req => `<div class="badge" style="background: transparent; border-color: #555;">${escapeHtml(String(req).toUpperCase())}</div>`)
                .join('');
        } else {
            sysReqsEl.style.display = 'none';
        }
    }

    const pricingSection = document.getElementById('pricing');
    if (pricingSection && S) {
        S.renderPricingSection(pricingSection, {
            softwareId: app.id,
            title,
            downloadLink: parsed.download_link,
            comingSoon: parsed.coming_soon,
            bonusApp: resolvedIncluded,
            paymentRequired,
            paymentInstructions: parsed.payment_instructions,
            plans: pricingPlans
        });
    }

    const btnContainer = document.getElementById('pc-download-btn-container');
    if (btnContainer && S) {
        S.renderPcDownloadBlock(btnContainer, {
            softwareId: app.id,
            title,
            downloadLink: parsed.download_link,
            comingSoon: parsed.coming_soon,
            bonusApp: resolvedIncluded,
            paymentRequired,
            paymentInstructions: parsed.payment_instructions,
            plans: pricingPlans,
            buttonLabel: `Download ${title}`
        });
    }
}

function getLowestPaidLabel(plans) {
    if (!Array.isArray(plans)) return '';
    for (const plan of plans) {
        for (const fee of [plan.monthly_fee, plan.yearly_fee, plan.lifetime_fee]) {
            const val = String(fee || '').trim();
            if (!val) continue;
            const low = val.toLowerCase();
            if (low.includes('free') || low === 'n/a' || low === 'none' || low === '-') continue;
            return `From ${val}`;
        }
    }
    return '';
}

function buildPcCatalogCard(app, index, allSoftwareList, allScreenshotsList) {
    const S = window.NexdvSiteSections;
    const parsed = parseSoftwareDescription(app.description);
    const appScreenshots = allScreenshotsList.filter(s => s.software_id === app.id);
    const previewImg = parsed.hero_image_url || (appScreenshots.length > 0 ? appScreenshots[0].image_url : '');
    const logoImg = app.image_url || (appScreenshots.length > 0 ? appScreenshots[0].image_url : '');
    const title = app.title || 'PC Software';
    const desc = parsed.description || app.short_description || 'Engineered for enterprise Windows performance and reliability.';
    const category = parsed.category || 'PC Software';
    const resolvedIncluded = S ? S.resolveIncludedApp(parsed.included_app, allSoftwareList, allScreenshotsList) : parsed.included_app;
    const pricingPlans = S ? S.getEffectivePricingPlans(title, parsed) : [];
    const paymentRequired = Boolean(parsed.payment_required);
    const hasValidLink = S ? S.isValidDownloadUrl(parsed.download_link) : Boolean(parsed.download_link && parsed.download_link !== '#');

    let statusClass = 'is-free';
    let statusLabel = resolvedIncluded && resolvedIncluded.title ? 'FREE BUNDLE' : 'FREE ACCESS';
    if (parsed.coming_soon) {
        statusClass = 'is-soon';
        statusLabel = 'COMING SOON';
    } else if (paymentRequired) {
        statusClass = 'is-paid';
        statusLabel = getLowestPaidLabel(pricingPlans) || 'PRO LICENSE';
    } else if (!hasValidLink) {
        statusClass = 'is-free';
        statusLabel = 'WINDOWS PC';
    }

    const chipItems = [];
    if (Array.isArray(parsed.features) && parsed.features.length > 0) {
        parsed.features.slice(0, 3).forEach(f => {
            const label = typeof f === 'object' ? (f.title || '') : f;
            if (label) chipItems.push({ icon: getIconForFeature(label), label });
        });
    } else if (Array.isArray(parsed.system_requirements) && parsed.system_requirements.length > 0) {
        parsed.system_requirements.slice(0, 3).forEach(req => {
            if (req) chipItems.push({ icon: 'cpu', label: String(req) });
        });
    } else {
        chipItems.push({ icon: 'zap', label: 'High Speed' }, { icon: 'shield', label: 'Secure Core' }, { icon: 'monitor', label: 'Windows 10/11' });
    }

    const chipsHtml = chipItems.map(c => `<span class="nexdv-pc-chip"><i data-lucide="${escapeHtml(c.icon)}"></i>${escapeHtml(c.label)}</span>`).join('');
    const versionText = app.version ? `v${String(app.version).replace(/^v/i, '')}` : 'Latest';
    const detailUrl = `pc.html?id=${encodeURIComponent(app.id)}`;
    const bonusUrl = resolvedIncluded && S && S.isValidDownloadUrl(resolvedIncluded.download_link) ? resolvedIncluded.download_link : '';

    let secondaryActionHtml = '';
    if (parsed.coming_soon) {
        secondaryActionHtml = `<button type="button" class="btn-outline" onclick="event.stopPropagation(); showComingSoon(event);"><i data-lucide="clock"></i> Soon</button>`;
    } else if (paymentRequired) {
        secondaryActionHtml = `<button type="button" class="btn-outline" onclick="event.stopPropagation(); openAppPricingCheckout('${escapeHtml(app.id)}');"><i data-lucide="credit-card"></i> Pricing</button>`;
    } else if (hasValidLink) {
        const bonusAttr = bonusUrl
            ? ` data-bonus-url="${escapeHtml(bonusUrl)}" onclick="event.stopPropagation(); window.NexdvSiteSections && window.NexdvSiteSections.triggerBonusAppDownload(this.dataset.bonusUrl);"`
            : ` onclick="event.stopPropagation();"`;
        secondaryActionHtml = `<a href="${escapeHtml(parsed.download_link)}" target="_blank" rel="noopener" class="btn-outline"${bonusAttr}><i data-lucide="download"></i> Download</a>`;
    } else {
        secondaryActionHtml = `<button type="button" class="btn-outline" onclick="event.stopPropagation(); showComingSoon(event);"><i data-lucide="download"></i> Download</button>`;
    }

    const searchHaystack = [
        title,
        category,
        desc,
        ...(parsed.features || []).map(f => (typeof f === 'object' ? `${f.title || ''} ${f.desc || ''}` : f)),
        resolvedIncluded?.title || ''
    ].join(' ').toLowerCase();

    return `
        <article class="nexdv-pc-card dynamic-app-card"
            data-category="${escapeHtml(category.toLowerCase())}"
            data-search="${escapeHtml(searchHaystack)}"
            style="animation-delay: ${Math.min(index, 8) * 65}ms;"
            onclick="window.location.href='${detailUrl}'">
            <div class="nexdv-pc-card-media">
                ${previewImg
                    ? `<img src="${escapeHtml(previewImg)}" alt="${escapeHtml(title)} preview" class="nexdv-pc-card-shot" loading="lazy">`
                    : `<div class="nexdv-pc-card-media-fallback"><i data-lucide="monitor" style="width: 44px; height: 44px; color: rgba(96,165,250,0.45);"></i><span style="font-size: 0.78rem;">Windows Desktop Application</span></div>`}
                <div class="nexdv-pc-card-media-overlay"></div>
                <div class="nexdv-pc-card-badges">
                    <span class="nexdv-pc-pill-cat">${escapeHtml(category)}</span>
                    <span class="nexdv-pc-pill-status ${statusClass}">${escapeHtml(statusLabel)}</span>
                </div>
                ${logoImg ? `<div class="nexdv-pc-card-logo-wrap"><img src="${escapeHtml(logoImg)}" alt="${escapeHtml(title)} icon"></div>` : ''}
            </div>
            <div class="nexdv-pc-card-body">
                <div class="nexdv-pc-card-head">
                    <h3 class="nexdv-pc-card-title">${escapeHtml(title)}</h3>
                    <span class="nexdv-pc-version-tag">${escapeHtml(versionText)}</span>
                </div>
                <p class="nexdv-pc-card-desc">${escapeHtml(desc)}</p>
                ${resolvedIncluded && resolvedIncluded.title ? `
                    <div class="nexdv-pc-bonus-strip">
                        <i data-lucide="smartphone" style="width: 15px; height: 15px; flex-shrink: 0;"></i>
                        <span>Includes Free Bonus App: ${escapeHtml(resolvedIncluded.title)}</span>
                    </div>` : ''}
                <div class="nexdv-pc-card-chips">${chipsHtml}</div>
                <div class="nexdv-pc-card-actions">
                    <a href="${detailUrl}" class="btn-primary" onclick="event.stopPropagation();">
                        <span>Explore Software</span>
                        <i data-lucide="arrow-right" style="width: 16px; height: 16px;"></i>
                    </a>
                    ${secondaryActionHtml}
                </div>
            </div>
        </article>
    `;
}

function setupPcCatalogFilters(softwareList) {
    const filtersEl = document.getElementById('pc-catalog-filters');
    const searchEl = document.getElementById('pc-catalog-search');
    const gridEl = document.getElementById('software-grid');
    const countEl = document.getElementById('pc-catalog-count');
    const noMatchEl = document.getElementById('pc-catalog-no-match');
    if (!gridEl) return;

    const totalCount = softwareList.length;
    if (countEl) countEl.textContent = `${totalCount} Applications`;

    const categories = [];
    const seen = new Set();
    softwareList.forEach(app => {
        const cat = (parseSoftwareDescription(app.description).category || 'PC Software').trim();
        const key = cat.toLowerCase();
        if (!seen.has(key)) {
            seen.add(key);
            categories.push({ key, label: cat });
        }
    });

    let activeCategory = 'all';
    if (filtersEl) {
        const pills = [{ key: 'all', label: `All (${totalCount})` }, ...categories];
        filtersEl.innerHTML = pills.map(p =>
            `<button type="button" class="pc-filter-pill ${p.key === 'all' ? 'active' : ''}" data-cat="${escapeHtml(p.key)}">${escapeHtml(p.label)}</button>`
        ).join('');
    }

    const applyFilter = () => {
        const query = (searchEl ? searchEl.value : '').trim().toLowerCase();
        const cards = gridEl.querySelectorAll('.nexdv-pc-card');
        let visible = 0;
        cards.forEach(card => {
            const matchesCat = activeCategory === 'all' || card.dataset.category === activeCategory;
            const matchesSearch = !query || (card.dataset.search || '').includes(query);
            const show = matchesCat && matchesSearch;
            card.style.display = show ? 'flex' : 'none';
            if (show) visible++;
        });
        if (noMatchEl) noMatchEl.style.display = visible === 0 ? 'block' : 'none';
        if (countEl) {
            countEl.textContent = (activeCategory === 'all' && !query)
                ? `${totalCount} Applications`
                : `${visible} of ${totalCount} Apps`;
        }
    };

    if (filtersEl) {
        filtersEl.addEventListener('click', (e) => {
            const btn = e.target.closest('.pc-filter-pill');
            if (!btn) return;
            activeCategory = btn.dataset.cat || 'all';
            filtersEl.querySelectorAll('.pc-filter-pill').forEach(p => p.classList.toggle('active', p === btn));
            applyFilter();
        });
    }
    if (searchEl) {
        searchEl.addEventListener('input', applyFilter);
    }
}

function setPcNavCta(label, href) {
    const navCta = document.getElementById('pc-nav-cta');
    if (!navCta) return;
    navCta.textContent = label;
    navCta.setAttribute('href', href);
}

// --- Firebase Dynamic Catalog Logic ---
document.addEventListener('DOMContentLoaded', async () => {
    const isPcPage = window.location.pathname.includes('pc');
    const isMobilePage = window.location.pathname.includes('mobile');
    
    if(!isPcPage && !isMobilePage) return;

    const grid = document.getElementById('software-grid');
    const spinner = document.getElementById('loading-spinner');
    const pcLoader = document.getElementById('pc-loader');
    if(!grid) return;

    const typeFilter = isPcPage ? 'pc' : 'mobile';

    let rawSoftware = [];
    let software = [];
    let screenshots = [];
    let fetchSucceeded = false;

    try {
        if (!window.firebaseDb) throw new Error("Firebase Firestore not initialized");

        // Fetch Software from Firestore
        const softSnapshot = await window.firebaseDb.collection('software').get();
        softSnapshot.forEach(doc => {
            rawSoftware.push({ id: doc.id, ...doc.data() });
        });

        // Filter by type ('pc' or 'mobile')
        software = rawSoftware.filter(app => {
            const appType = (app.type || '').toLowerCase();
            return appType.includes(typeFilter);
        });
        
        // Filter out apps that are explicitly hidden (is_live === false)
        software = software.filter(app => parseSoftwareDescription(app.description).is_live !== false);

        // Sort by order_index ascending, then created_at ascending (matches admin order)
        software.sort((a, b) => {
            const orderA = parseSoftwareDescription(a.description).order_index ?? 9999;
            const orderB = parseSoftwareDescription(b.description).order_index ?? 9999;
            if (orderA !== orderB) return orderA - orderB;
            return new Date(a.created_at || 0) - new Date(b.created_at || 0);
        });

        // Fetch Screenshots mapping from Firestore
        const screenSnapshot = await window.firebaseDb.collection('screenshots').get();
        screenSnapshot.forEach(doc => {
            screenshots.push({ id: doc.id, ...doc.data() });
        });
        screenshots = sortScreenshotsList(screenshots);
        fetchSucceeded = true;

    } catch (err) {
        console.error('Error fetching software from Firebase:', err);
    } finally {
        if (pcLoader) pcLoader.style.display = 'none';
    }

    if(spinner) spinner.style.display = 'none';
    grid.style.display = 'grid';

    // Store globally for modal / quick checkout actions
    window.catalogSoftware = software;
    window.catalogAllSoftware = rawSoftware;
    window.catalogScreenshots = screenshots;

    const getScreenshot = (id) => {
        const s = screenshots?.find(sc => sc.software_id === id);
        return s ? s.image_url : 'https://i.ibb.co/qLVD2YWg/d7bf73944e81.png'; // fallback logo
    };

    let listForGrid = software;

    if (isPcPage) {
        const dynamicCatalog = document.getElementById('dynamic-catalog');
        const backWrap = document.getElementById('pc-back-catalog-wrap');
        const backLabel = document.getElementById('pc-back-catalog-label');
        const selectedPcId = new URLSearchParams(window.location.search).get('id');
        const matchedApp = selectedPcId ? software.find(a => a.id === selectedPcId) : null;
        grid.innerHTML = '';

        const hideSingleShowcase = () => {
            ['pc-hero', 'features', 'gallery', 'free-mobile', 'pricing', 'download'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.style.display = 'none';
            });
        };

        if (software.length === 1 || matchedApp) {
            const targetApp = matchedApp || software[0];
            const targetScreenshots = screenshots.filter(s => s.software_id === targetApp.id);
            renderPrimaryPcShowcase(targetApp, targetScreenshots, rawSoftware, screenshots);

            const targetParsed = parseSoftwareDescription(targetApp.description);
            const hasPaidPlans = Boolean(targetParsed.payment_required) && window.NexdvSiteSections
                && window.NexdvSiteSections.getEffectivePricingPlans(targetApp.title, targetParsed).length > 0;
            setPcNavCta(
                targetParsed.payment_required ? 'View Pricing' : 'Download Now',
                hasPaidPlans ? '#pricing' : '#download'
            );

            if (backWrap) {
                if (software.length > 1 && matchedApp) {
                    backWrap.style.display = 'block';
                    if (backLabel) backLabel.textContent = `All PC Software (${software.length})`;
                } else {
                    backWrap.style.display = 'none';
                }
            }

            if (dynamicCatalog) dynamicCatalog.style.display = 'none';
            listForGrid = [];
        } else if (software.length > 1) {
            hideSingleShowcase();
            const emptyState = document.getElementById('pc-empty-state');
            if (emptyState) emptyState.style.display = 'none';
            document.title = 'PC Software Suite | NexDV';
            setPcNavCta('Browse Catalog', '#dynamic-catalog');
            if (dynamicCatalog) dynamicCatalog.style.display = 'block';
            listForGrid = software;
        } else if (fetchSucceeded) {
            hideSingleShowcase();
            if (dynamicCatalog) dynamicCatalog.style.display = 'none';
            const emptyState = document.getElementById('pc-empty-state');
            if (emptyState) emptyState.style.display = 'block';
            listForGrid = [];
        } else {
            if (dynamicCatalog) dynamicCatalog.style.display = 'none';
            listForGrid = [];
        }
    }

    if (isPcPage && listForGrid.length > 0) {
        grid.innerHTML = listForGrid.map((app, index) => buildPcCatalogCard(app, index, rawSoftware, screenshots)).join('');
        setupPcCatalogFilters(listForGrid);
    } else if (!isPcPage) {
        let mobileCardsHtml = '';
        listForGrid.forEach((app) => {
            const imgUrl = app.image_url || getScreenshot(app.id);

            const appScreenshots = screenshots.filter(s => s.software_id === app.id);
            let screenshotsHTML = '';
            if (appScreenshots.length > 0) {
                screenshotsHTML = appScreenshots.map(s => `<div class="gallery-item"><img src="${escapeHtml(s.image_url)}" alt="Screenshot"></div>`).join('');
            } else {
                screenshotsHTML = `<div class="gallery-item"><img src="${escapeHtml(imgUrl)}" alt="Screenshot"></div>`;
            }

            const parsed = parseSoftwareDescription(app.description);

            let featuresHTML = '';
            if (parsed.features && parsed.features.length > 0) {
                parsed.features.forEach(f => {
                    const fText = typeof f === 'object' ? (f.title || '') : f;
                    featuresHTML += `<div class="app-card-feature"><i data-lucide="${getIconForFeature(fText)}" style="width:16px; height:16px; color:#ffffff;"></i> ${escapeHtml(fText)}</div>`;
                });
            } else {
                featuresHTML = `
                    <div class="app-card-feature"><i data-lucide="smartphone" style="width:16px; height:16px; color:#ffffff;"></i> Native Android</div>
                    <div class="app-card-feature"><i data-lucide="zap" style="width:16px; height:16px; color:#ffffff;"></i> Lightning Fast</div>
                    <div class="app-card-feature"><i data-lucide="shield" style="width:16px; height:16px; color:#ffffff;"></i> Secure</div>
                `;
            }

            const btnTitle = app.title.length > 15 ? app.title.substring(0, 15) + '...' : app.title;
            mobileCardsHtml += `
                <div class="app-card reveal dynamic-app-card" style="position: relative;">
                    <div class="badge" style="position: absolute; top: 15px; right: 15px; font-size: 0.65rem; padding: 3px 8px; display: inline-block; z-index: 10;">${escapeHtml(parsed.category.toUpperCase())}</div>
                    <div class="app-card-header" style="margin-bottom: 15px;">
                        <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(app.title)}" class="app-logo" style="object-fit: ${imgUrl.includes('f3e390d55185.png') ? 'contain' : 'cover'}; ${imgUrl.includes('f3e390d55185.png') ? 'background: #0a0a0a; padding: 10px;' : ''}">
                        <div class="app-card-info" style="flex: 1;">
                            <h2 style="margin-top: 15px; margin-bottom: 5px;">${escapeHtml(app.title)}</h2>
                        </div>
                    </div>
                    <p style="color: #cbd5e1; font-size: 0.9rem; line-height: 1.6; margin-bottom: 25px;">${escapeHtml(parsed.description)}</p>
                    ${parsed.special_note ? `<div class="note-card" style="margin-bottom: 25px; padding: 12px; border-radius: 8px; background: rgba(59,130,246,0.1); border: 1px solid rgba(59,130,246,0.2); font-size: 0.85rem; display: flex; gap: 10px; align-items: flex-start;"><i data-lucide="info" style="width: 16px; flex-shrink: 0; color: var(--primary);"></i> <span>${escapeHtml(parsed.special_note)}</span></div>` : ''}
                    
                    <div class="app-card-features">
                        ${featuresHTML}
                    </div>
                    
                    <div class="app-card-actions">
                        ${parsed.coming_soon
                            ? `<button class="btn-primary" onclick="showComingSoon(event)"><i data-lucide="download"></i> Download ${escapeHtml(btnTitle)}</button>`
                            : (parsed.payment_required
                                ? `<button class="btn-primary" onclick="openMobilePricingCheckout('${escapeHtml(app.id)}')"><i data-lucide="credit-card"></i> Purchase ${escapeHtml(btnTitle)}</button>`
                                : ((parsed.download_link && parsed.download_link !== '#' && parsed.download_link !== 'javascript:void(0)')
                                    ? `<a href="${escapeHtml(parsed.download_link)}" target="_blank" class="btn-primary"><i data-lucide="download"></i> Download ${escapeHtml(btnTitle)}</a>`
                                    : `<button class="btn-primary" onclick="showComingSoon(event)"><i data-lucide="download"></i> Download ${escapeHtml(btnTitle)}</button>`))}
                        <button class="toggle-gallery-btn" onclick="openModalGallery(this, '${escapeHtml(app.id)}-gallery', '${escapeHtml(app.title.replace(/\\/g, '\\\\').replace(/'/g, "\\'"))}')"><i data-lucide="image"></i> View Screenshots</button>
                    </div>
                    <div id="${escapeHtml(app.id)}-gallery" class="gallery-accordion">
                        <div class="marquee-container" style="padding-top: 0; padding-bottom: 20px;">
                            <div class="marquee-track">
                                ${screenshotsHTML}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        grid.innerHTML = mobileCardsHtml;
    }

    // --- Add Search Filtering Logic ---
    const searchInput = document.getElementById('app-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            const query = e.target.value.toLowerCase();
            const allCards = grid.querySelectorAll('.app-card, .app-row');
            
            allCards.forEach(card => {
                const text = card.textContent.toLowerCase();
                const isMatch = text.includes(query);
                
                if (isMatch) {
                    if (card.style.display === 'none') {
                        card.style.display = card.classList.contains('app-row') ? 'grid' : 'flex';
                        card.style.animation = 'searchReveal 0.4s ease forwards';
                    } else if (card.style.animationName === 'searchHide') {
                        card.style.animation = 'searchReveal 0.4s ease forwards';
                    }
                } else {
                    if (card.style.display !== 'none' && card.style.animationName !== 'searchHide') {
                        card.style.animation = 'searchHide 0.3s ease forwards';
                        setTimeout(() => {
                            if (searchInput.value && !card.textContent.toLowerCase().includes(searchInput.value.toLowerCase())) {
                                card.style.display = 'none';
                            }
                        }, 280);
                    }
                }
            });
        });
    }

    lucide.createIcons();
    
    // Trigger animations for dynamically added and updated items
    setTimeout(() => {
        const selector = isPcPage
            ? '.reveal:not(.active)'
            : '#dynamic-catalog .reveal, .app-grid-container .reveal:not(.active)';
        document.querySelectorAll(selector).forEach(el => {
            el.classList.add('active');
        });
    }, 50);
    
    // Store globally for modal
    window.catalogSoftware = software;
    window.catalogScreenshots = screenshots;
});

window.openAppPricingCheckout = function (appId) {
    const app = window.catalogSoftware?.find(a => a.id === appId);
    const S = window.NexdvSiteSections;
    if (!app || !S) return;
    const parsed = parseSoftwareDescription(app.description);
    const plans = S.getEffectivePricingPlans(app.title, parsed);
    const resolvedBonus = parsed.included_app
        ? S.resolveIncludedApp(parsed.included_app, window.catalogAllSoftware || [], window.catalogScreenshots || [])
        : null;
    window.__nexdvPricingCtx = {
        softwareId: app.id,
        title: app.title,
        downloadLink: parsed.download_link,
        comingSoon: Boolean(parsed.coming_soon),
        bonusApp: resolvedBonus && resolvedBonus.title ? resolvedBonus : null,
        paymentRequired: Boolean(parsed.payment_required),
        paymentInstructions: parsed.payment_instructions || '',
        plans: plans.length > 0 ? plans : [{
            badge: 'LICENSE',
            name: app.title + ' Access',
            subtitle: 'Standard License',
            monthly_fee: 'Contact',
            yearly_fee: 'N/A',
            lifetime_fee: 'N/A',
            limits: (app.type || '').toLowerCase().includes('pc') ? 'PC Software' : 'Mobile App',
            offline_lease: '',
            highlighted: false,
            payment_link: ''
        }]
    };
    S.openPricingCheckout(0, 0);
};
window.openMobilePricingCheckout = window.openAppPricingCheckout;

window.openSoftwareModal = function(id) {
    const app = window.catalogSoftware?.find(a => a.id === id);
    if(!app) return;
    
    const imgUrl = window.catalogScreenshots?.find(s => s.software_id === id)?.image_url || 'https://i.ibb.co/ZR9wZXvC/f3e390d55185.png';

    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
        <div style="text-align:center; margin-bottom: 30px;">
            <img src="${imgUrl}" style="max-height: 300px; max-width: 100%; border-radius: 12px; border: 1px solid var(--border);">
        </div>
        <div class="badge" style="margin-bottom: 10px;">Version ${app.version}</div>
        <h2 style="margin-bottom: 20px;">${app.title}</h2>
        <p style="color: var(--text-dim); line-height: 1.6; margin-bottom: 30px;">${app.description}</p>
        
        ${app.download_url ? `<a href="${app.download_url}" target="_blank" class="btn-primary" style="padding: 15px 30px;"><i data-lucide="download"></i> Download Now</a>` : ''}
    `;
    
    document.getElementById('software-modal').style.display = 'flex';
    lucide.createIcons();
};

// --- Contact Form Logic ---
document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contact-form');
    if(contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('contact-btn');
            const status = document.getElementById('contact-status');
            
            const name = document.getElementById('contact-name').value;
            const email = document.getElementById('contact-email').value;
            const message = document.getElementById('contact-message').value;

            btn.textContent = 'Sending...';
            btn.disabled = true;

            try {
                if (!window.firebaseDb) throw new Error("Firebase Firestore not initialized");

                await window.firebaseDb.collection('messages').add({
                    name: name,
                    email: email,
                    message: message,
                    created_at: new Date().toISOString()
                });

                status.style.color = '#10b981';
                status.textContent = 'Message sent successfully! We will get back to you soon.';
                contactForm.reset();
            } catch (error) {
                console.error("Error sending message:", error);
                status.style.color = 'var(--danger)';
                status.textContent = 'Failed to send message. Please try again.';
            }
            
            status.style.display = 'block';
            btn.textContent = 'Send Message';
            btn.disabled = false;
            
            setTimeout(() => { status.style.display = 'none'; }, 5000);
        });
    }
});


// --- Dynamic Footer & About Page Logic ---
document.addEventListener('DOMContentLoaded', async () => {
    if (!window.firebaseDb || !window.NexdvSiteSections) return;
    const S = window.NexdvSiteSections;

    const footerEl = document.querySelector('footer');
    if (footerEl) {
        try {
            const footerDoc = await window.firebaseDb.collection('software').doc(S.FOOTER_DOC_ID).get();
            if (footerDoc.exists) {
                const raw = footerDoc.data().description ? JSON.parse(footerDoc.data().description) : footerDoc.data();
                S.renderFooterInto(footerEl, raw, { basePath: '', isPreview: false });
            }
        } catch (err) {
            console.error('Error loading dynamic footer:', err);
        }
    }

    if (window.location.pathname.includes('about')) {
        try {
            const aboutDoc = await window.firebaseDb.collection('software').doc(S.ABOUT_DOC_ID).get();
            if (aboutDoc.exists) {
                const raw = aboutDoc.data().description ? JSON.parse(aboutDoc.data().description) : aboutDoc.data();
                S.renderAboutInto(document, raw, { basePath: '', isPreview: false });
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }
        } catch (err) {
            console.error('Error loading dynamic about page:', err);
        }
    }
});

// Hidden Admin Trigger: 3 rapid clicks on the copyright footer
document.addEventListener('DOMContentLoaded', () => {
    let clickCount = 0;
    let clickTimer;
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.footer-bottom')) return;
        clickCount++;
        clearTimeout(clickTimer);
        if (clickCount >= 3) {
            window.open('admin/index.html', '_blank');
            clickCount = 0;
        }
        clickTimer = setTimeout(() => {
            clickCount = 0;
        }, 1000);
    });
});
