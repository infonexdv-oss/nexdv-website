// State
let currentSoftware = [];
let currentMessages = [];
let currentOrders = [];
let currentCustomers = [];
let currentOrderFilter = 'all';
let formFeatures = [];
let formReqs = [];
let formScreenshots = [];
let formHeroImage = null;
let includedBonusLogoUrl = '';
let formPricingPlans = [];
let formEditingPlanIdx = null;

function animateOpenModal(modal) {
    if (!modal) return;
    modal.style.display = 'flex';
    modal.classList.remove('hidden');
    modal.style.pointerEvents = 'auto';
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            modal.style.opacity = '1';
            modal.classList.add('is-open');
            if (window.NexdvSiteSections?.setPageScrollLock) {
                window.NexdvSiteSections.setPageScrollLock(true);
            } else {
                document.documentElement.classList.add('no-scroll');
                document.body.classList.add('no-scroll');
            }
        });
    });
}

function animateCloseModal(modal) {
    if (!modal || modal.style.display === 'none') return;
    modal.style.opacity = '0';
    modal.style.pointerEvents = 'none';
    modal.classList.remove('is-open');
    if (window.NexdvSiteSections?.setPageScrollLock) {
        window.NexdvSiteSections.setPageScrollLock(false);
    } else if (!document.querySelector('.modal-overlay.is-open')) {
        document.documentElement.classList.remove('no-scroll');
        document.body.classList.remove('no-scroll');
    }
    setTimeout(() => {
        if (!modal.classList.contains('is-open')) {
            modal.style.display = 'none';
            modal.classList.add('hidden');
        }
    }, 340);
}

function populateIncludedMobileDropdown(selectedId = '') {
    const sel = document.getElementById('pc-included-app-linked-id');
    if (!sel) return;
    const mobileApps = currentSoftware.filter(s => (s.type || '').toLowerCase() === 'mobile');
    sel.innerHTML = '<option value="">-- Custom / Direct Download Link --</option>' +
        mobileApps.map(m => `<option value="${escAttr(m.id)}" ${m.id === selectedId ? 'selected' : ''}>${escAttr(m.title)}</option>`).join('');
    if (window.NexdvSiteSections?.enhanceCustomSelects) {
        window.NexdvSiteSections.enhanceCustomSelects(sel.parentElement);
    }
}

function updateIncludedLogoPreviewUI(url) {
    const prev = document.getElementById('pc-included-app-logo-preview');
    if (!prev) return;
    if (url) {
        prev.src = resolveAdminImgUrl(url);
        prev.style.display = 'block';
    } else {
        prev.src = '';
        prev.style.display = 'none';
    }
}

window.onIncludedLogoFileChange = function (input) {
    const nameEl = document.getElementById('pc-included-app-logo-name');
    if (input.files && input.files[0]) {
        if (nameEl) nameEl.textContent = input.files[0].name;
        const reader = new FileReader();
        reader.onload = (e) => updateIncludedLogoPreviewUI(e.target.result);
        reader.readAsDataURL(input.files[0]);
    } else {
        if (nameEl) nameEl.textContent = 'No file chosen';
        updateIncludedLogoPreviewUI(includedBonusLogoUrl);
    }
};

function updateIncludedShowcasePreview(num, url) {
    const prev = document.getElementById(`pc-included-photo-${num}-preview`);
    const icon = document.getElementById(`pc-included-photo-${num}-icon`);
    if (!prev || !icon) return;
    if (url) {
        prev.src = resolveAdminImgUrl(url);
        prev.style.display = 'block';
        icon.style.display = 'none';
    } else {
        prev.src = '';
        prev.style.display = 'none';
        icon.style.display = 'block';
    }
}

window.onIncludedShowcaseFileChange = function (input, num) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => updateIncludedShowcasePreview(num, e.target.result);
        reader.readAsDataURL(input.files[0]);
    } else {
        const urlVal = document.getElementById(`pc-included-photo-${num}-url`)?.value?.trim() || '';
        updateIncludedShowcasePreview(num, urlVal);
    }
};

window.onIncludedShowcaseUrlInput = function (num) {
    const fileInput = document.getElementById(`pc-included-photo-${num}-file`);
    if (fileInput) fileInput.value = '';
    const urlVal = document.getElementById(`pc-included-photo-${num}-url`)?.value?.trim() || '';
    updateIncludedShowcasePreview(num, urlVal);
};

window.clearIncludedShowcasePhoto = function (num) {
    const fileInput = document.getElementById(`pc-included-photo-${num}-file`);
    const urlInput = document.getElementById(`pc-included-photo-${num}-url`);
    if (fileInput) fileInput.value = '';
    if (urlInput) urlInput.value = '';
    updateIncludedShowcasePreview(num, '');
};

window.onIncludedMobileAppSelect = function (mobileId) {
    if (!mobileId) return;
    const mob = currentSoftware.find(s => s.id === mobileId);
    if (!mob) return;
    const mobParsed = parseDescription(mob.description);
    document.getElementById('pc-included-app-title').value = mob.title || '';
    document.getElementById('pc-included-app-desc').value = mobParsed.description || '';
    const featStrings = (mobParsed.features || []).map(f => typeof f === 'object' ? (f.title || '') : f).filter(Boolean);
    document.getElementById('pc-included-app-features').value = featStrings.join(', ');
    const validLink = (mobParsed.download_link && mobParsed.download_link !== 'javascript:void(0)' && mobParsed.download_link !== '#')
        ? mobParsed.download_link
        : '';
    document.getElementById('pc-included-app-download-link').value = validLink;
    includedBonusLogoUrl = mob.image_url || '';
    document.getElementById('pc-included-app-logo').value = '';
    document.getElementById('pc-included-app-logo-name').textContent = includedBonusLogoUrl ? 'Using linked app logo' : 'No file chosen';
    updateIncludedLogoPreviewUI(includedBonusLogoUrl);

    const mobScreens = [...(mob.screenshots || [])].sort((a, b) => {
        const orderA = a.order_index ?? 9999;
        const orderB = b.order_index ?? 9999;
        if (orderA !== orderB) return orderA - orderB;
        return new Date(a.created_at || 0) - new Date(b.created_at || 0);
    });
    [1, 2].forEach((num, idx) => {
        const sUrl = mobScreens[idx] ? mobScreens[idx].image_url : '';
        const fIn = document.getElementById(`pc-included-photo-${num}-file`);
        const uIn = document.getElementById(`pc-included-photo-${num}-url`);
        if (fIn) fIn.value = '';
        if (uIn) uIn.value = sUrl;
        updateIncludedShowcasePreview(num, sUrl);
    });
};

// Parse logic
function parseDescription(descString) {
    try {
        const parsed = JSON.parse(descString);
        if (parsed.features !== undefined) {
            return {
                description: parsed.description || "",
                features: parsed.features || [],
                system_requirements: parsed.system_requirements || [],
                features_subtitle: parsed.features_subtitle || parsed.special_note || "",
                special_note: parsed.special_note || parsed.features_subtitle || "",
                included_app: parsed.included_app || null,
                hero_image_url: parsed.hero_image_url || "",
                payment_required: Boolean(parsed.payment_required),
                payment_instructions: parsed.payment_instructions || "",
                pricing_plans: Array.isArray(parsed.pricing_plans) ? parsed.pricing_plans : null,
                download_link: parsed.download_link || "",
                category: parsed.category || "General",
                coming_soon: parsed.coming_soon || false,
                order_index: parsed.order_index || 0,
                is_live: parsed.is_live !== undefined ? parsed.is_live : true
            };
        }
    } catch (e) {
        return {
            description: descString || "",
            features: [],
            system_requirements: [],
            features_subtitle: "",
            special_note: "",
            included_app: null,
            hero_image_url: "",
            payment_required: false,
            payment_instructions: "",
            pricing_plans: null,
            download_link: "",
            category: "General",
            coming_soon: false,
            order_index: 0,
            is_live: true
        };
    }
    return {
        description: descString || "",
        features: [],
        system_requirements: [],
        features_subtitle: "",
        special_note: "",
        included_app: null,
        hero_image_url: "",
        payment_required: false,
        payment_instructions: "",
        pricing_plans: null,
        download_link: "",
        category: "General",
        coming_soon: false,
        order_index: 0,
        is_live: true
    };
}

// --- Pricing & Payment Access Builder (Shared for PC & Mobile) ---
function initPricingBuilder(type, paymentRequired, paymentInstructions, plans) {
    const root = document.getElementById(type + '-pricing-builder-root');
    if (!root) return;

    formPricingPlans = Array.isArray(plans) ? JSON.parse(JSON.stringify(plans)) : [];
    formEditingPlanIdx = null;

    root.innerHTML = `
        <div style="background: rgba(99, 102, 241, 0.06); padding: 20px; border-radius: 16px; border: 1px solid rgba(99, 102, 241, 0.25);">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 15px; flex-wrap: wrap; margin-bottom: 14px;">
                <div>
                    <div style="color: #a5b4fc; font-size: 1rem; font-weight: 600;">Pricing &amp; Payment Access</div>
                    <div style="font-size: 0.78rem; color: var(--text-dim); margin-top: 3px;">OFF = Free download access | ON = User must select a package &amp; pay before download</div>
                </div>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span id="${type}-payment-status-label" style="font-size: 0.82rem; font-weight: 700; color: ${paymentRequired ? '#fbbf24' : '#34d399'};">${paymentRequired ? 'PAYMENT REQUIRED' : 'FREE ACCESS'}</span>
                    <label class="switch" style="margin: 0;">
                        <input type="checkbox" id="${type}-app-payment-required" ${paymentRequired ? 'checked' : ''} onchange="onPaymentRequiredToggle('${type}', this.checked)">
                        <span class="slider round"></span>
                    </label>
                </div>
            </div>

            <div style="margin-bottom: 16px;">
                <label style="display: block; font-size: 0.8rem; color: var(--text-dim); margin-bottom: 6px;">Payment Instructions / Bank Details (Shown when user checks out)</label>
                <textarea id="${type}-app-payment-instructions" class="form-textarea" rows="2" style="width: 100%; resize: vertical; font-size: 0.85rem !important;" placeholder="e.g. Bank Transfer to Bank / Account No. or Pay via WhatsApp...">${escAttr(paymentInstructions || '')}</textarea>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 14px;">
                <span style="font-size: 0.9rem; font-weight: 600; color: #fff;">Pricing Packages (<span id="${type}-pricing-count">0</span>)</span>
                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                    <button type="button" onclick="loadRupixPricingPreset('${type}')" class="btn-outline" style="padding: 7px 12px; font-size: 0.78rem; border-color: rgba(255,255,255,0.2); color: var(--text-dim);">Load Rupix Preset</button>
                    <button type="button" onclick="openPricingPlanEditor('${type}', null)" class="btn-primary" style="width: auto; padding: 7px 14px; font-size: 0.8rem; display: inline-flex; align-items: center; gap: 6px;"><i data-lucide="plus" style="width: 14px;"></i> Add Package</button>
                </div>
            </div>

            <div id="${type}-plan-editor-box" style="display: none; background: rgba(7, 10, 18, 0.72); border: 1px solid rgba(99, 102, 241, 0.45); border-radius: 16px; padding: 20px; margin-bottom: 18px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 10px;">
                    <span id="${type}-plan-editor-heading" style="font-weight: 700; color: #a5b4fc; font-size: 0.98rem;">Add Pricing Package</span>
                    <button type="button" onclick="closePricingPlanEditor('${type}')" style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; width: 30px; height: 30px; color: var(--text-dim); cursor: pointer; font-size: 1.15rem; display: flex; align-items: center; justify-content: center;">&times;</button>
                </div>

                <!-- 1. Package Identity -->
                <div style="margin-bottom: 14px;">
                    <div style="font-size: 0.74rem; font-weight: 700; letter-spacing: 0.7px; color: #93c5fd; text-transform: uppercase; margin-bottom: 8px;">1. Package Info</div>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 175px), 1fr)); gap: 12px;">
                        <div>
                            <label style="display: block; font-size: 0.76rem; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Badge Label</label>
                            <input type="text" id="${type}-plan-badge" class="premium-input" placeholder="e.g. STARTER" style="width: 100%; padding: 9px 12px !important; font-size: 0.85rem !important;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.76rem; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Plan Name *</label>
                            <input type="text" id="${type}-plan-name" class="premium-input" placeholder="e.g. Starter Business" style="width: 100%; padding: 9px 12px !important; font-size: 0.85rem !important;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.76rem; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Subtitle</label>
                            <input type="text" id="${type}-plan-subtitle" class="premium-input" placeholder="e.g. Single counter" style="width: 100%; padding: 9px 12px !important; font-size: 0.85rem !important;">
                        </div>
                    </div>
                </div>

                <!-- 2. Pricing & Software Fee -->
                <div style="background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 14px; margin-bottom: 14px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 10px;">
                        <span style="font-size: 0.74rem; font-weight: 700; letter-spacing: 0.7px; color: #fde68a; text-transform: uppercase;">2. Pricing &amp; Software Fee</span>
                        <label style="display: inline-flex; align-items: center; gap: 8px; font-size: 0.8rem; color: #34d399; font-weight: 600; cursor: pointer;">
                            <input type="checkbox" id="${type}-plan-software-fee-only" onchange="onSoftwareFeeOnlyToggle('${type}', this.checked)"> Software Fee Only (No Monthly / Yearly Fee)
                        </label>
                    </div>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 165px), 1fr)); gap: 12px;">
                        <div>
                            <label style="display: block; font-size: 0.76rem; color: #fde68a; font-weight: 600; margin-bottom: 5px;">1st-Time Software Fee</label>
                            <input type="text" id="${type}-plan-software-fee" class="premium-input" placeholder="Optional (e.g. Rs. 15,000)" style="width: 100%; padding: 9px 12px !important; font-size: 0.85rem !important;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.76rem; color: #6ee7b7; font-weight: 600; margin-bottom: 5px;">Monthly Fee</label>
                            <input type="text" id="${type}-plan-monthly" class="premium-input" placeholder="e.g. Rs. 2,500 or N/A" style="width: 100%; padding: 9px 12px !important; font-size: 0.85rem !important;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.76rem; color: #7dd3fc; font-weight: 600; margin-bottom: 5px;">Yearly Fee</label>
                            <input type="text" id="${type}-plan-yearly" class="premium-input" placeholder="e.g. Rs. 25,000 or N/A" style="width: 100%; padding: 9px 12px !important; font-size: 0.85rem !important;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.76rem; color: #d8b4fe; font-weight: 600; margin-bottom: 5px;">Lifetime Fee</label>
                            <input type="text" id="${type}-plan-lifetime" class="premium-input" placeholder="e.g. Rs. 65,000 or N/A" style="width: 100%; padding: 9px 12px !important; font-size: 0.85rem !important;">
                        </div>
                    </div>
                </div>

                <!-- 3. Limits, Lease & Download Link -->
                <div style="margin-bottom: 16px;">
                    <div style="font-size: 0.74rem; font-weight: 700; letter-spacing: 0.7px; color: #93c5fd; text-transform: uppercase; margin-bottom: 8px;">3. Limits, Lease &amp; Links</div>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 12px;">
                        <div>
                            <label style="display: block; font-size: 0.76rem; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Plan Limits / Terminals</label>
                            <input type="text" id="${type}-plan-limits" class="premium-input" placeholder="e.g. 3 Terminals • 10 Staff" style="width: 100%; padding: 9px 12px !important; font-size: 0.85rem !important;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.76rem; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Offline Security Lease</label>
                            <input type="text" id="${type}-plan-lease" class="premium-input" placeholder="e.g. 30 Days" style="width: 100%; padding: 9px 12px !important; font-size: 0.85rem !important;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.76rem; color: #cbd5e1; font-weight: 600; margin-bottom: 5px;">Direct Payment URL (Optional)</label>
                            <input type="text" id="${type}-plan-paylink" class="premium-input" placeholder="https://..." style="width: 100%; padding: 9px 12px !important; font-size: 0.85rem !important;">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.76rem; color: #93c5fd; font-weight: 600; margin-bottom: 5px;">Package Download URL (Unlocks Only This Plan)</label>
                            <input type="text" id="${type}-plan-download-url" class="premium-input" placeholder="Optional — falls back to main download link" style="width: 100%; padding: 9px 12px !important; font-size: 0.85rem !important;">
                        </div>
                    </div>
                </div>

                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 12px;">
                    <label style="display: inline-flex; align-items: center; gap: 8px; font-size: 0.82rem; color: #cbd5e1; cursor: pointer;">
                        <input type="checkbox" id="${type}-plan-highlighted"> Highlight as Recommended Plan
                    </label>
                    <div style="display: flex; gap: 8px;">
                        <button type="button" onclick="closePricingPlanEditor('${type}')" class="btn-outline" style="padding: 8px 14px; font-size: 0.82rem; border-color: rgba(255,255,255,0.2); color: var(--text-dim);">Cancel</button>
                        <button type="button" onclick="savePricingPlanItem('${type}')" class="btn-primary" style="width: auto; padding: 8px 18px; font-size: 0.82rem;">Save Package</button>
                    </div>
                </div>
            </div>

            <div id="${type}-pricing-cards-list" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 12px;"></div>
        </div>
    `;
    renderPricingCardsAdmin(type);
}

window.onPaymentRequiredToggle = function (type, checked) {
    const lbl = document.getElementById(type + '-payment-status-label');
    if (lbl) {
        lbl.textContent = checked ? 'PAYMENT REQUIRED' : 'FREE ACCESS';
        lbl.style.color = checked ? '#fbbf24' : '#34d399';
    }
};

window.loadRupixPricingPreset = function (type) {
    if (!window.NexdvSiteSections) return;
    formPricingPlans = window.NexdvSiteSections.cloneConfig(window.NexdvSiteSections.RUPIX_DEFAULT_PRICING_PLANS);
    renderPricingCardsAdmin(type);
    showToast('Loaded Rupix PRO pricing preset!', 'success');
};

window.onSoftwareFeeOnlyToggle = function (type, checked) {
    ['monthly', 'yearly', 'lifetime'].forEach(k => {
        const el = document.getElementById(`${type}-plan-${k}`);
        if (!el) return;
        el.disabled = Boolean(checked);
        el.style.opacity = checked ? '0.45' : '1';
        if (checked) el.value = 'N/A';
    });
};

window.openPricingPlanEditor = function (type, idx) {
    const box = document.getElementById(type + '-plan-editor-box');
    const heading = document.getElementById(type + '-plan-editor-heading');
    if (!box) return;

    formEditingPlanIdx = (idx !== null && idx !== undefined) ? idx : null;
    const plan = formEditingPlanIdx !== null ? formPricingPlans[formEditingPlanIdx] : {};

    if (heading) heading.textContent = formEditingPlanIdx !== null ? 'Edit Pricing Package' : 'Add Pricing Package';
    document.getElementById(type + '-plan-badge').value = plan.badge || '';
    document.getElementById(type + '-plan-name').value = plan.name || '';
    document.getElementById(type + '-plan-subtitle').value = plan.subtitle || '';
    document.getElementById(type + '-plan-monthly').value = plan.monthly_fee || '';
    document.getElementById(type + '-plan-yearly').value = plan.yearly_fee || '';
    document.getElementById(type + '-plan-lifetime').value = plan.lifetime_fee || '';
    document.getElementById(type + '-plan-software-fee').value = plan.software_fee || '';
    document.getElementById(type + '-plan-limits').value = plan.limits || '';
    document.getElementById(type + '-plan-lease').value = plan.offline_lease || '30 Days';
    document.getElementById(type + '-plan-paylink').value = plan.payment_link || '';
    document.getElementById(type + '-plan-download-url').value = plan.download_url || '';
    const sfOnly = Boolean(plan.software_fee_only);
    document.getElementById(type + '-plan-software-fee-only').checked = sfOnly;
    window.onSoftwareFeeOnlyToggle(type, sfOnly);
    document.getElementById(type + '-plan-highlighted').checked = Boolean(plan.highlighted);

    box.style.display = 'block';
};

window.closePricingPlanEditor = function (type) {
    const box = document.getElementById(type + '-plan-editor-box');
    if (box) box.style.display = 'none';
    formEditingPlanIdx = null;
};

window.savePricingPlanItem = function (type) {
    const name = document.getElementById(type + '-plan-name').value.trim();
    if (!name) return showToast('Package Name is required!', 'error');
    const sfOnly = Boolean(document.getElementById(type + '-plan-software-fee-only')?.checked);
    const softwareFee = (document.getElementById(type + '-plan-software-fee')?.value || '').trim();
    if (sfOnly && !softwareFee) {
        return showToast('Enter a Software Fee when "Software Fee Only" is enabled!', 'error');
    }

    const item = {
        badge: (document.getElementById(type + '-plan-badge').value.trim() || 'PLAN').toUpperCase(),
        name,
        subtitle: document.getElementById(type + '-plan-subtitle').value.trim(),
        monthly_fee: sfOnly ? 'N/A' : (document.getElementById(type + '-plan-monthly').value.trim() || 'N/A'),
        yearly_fee: sfOnly ? 'N/A' : (document.getElementById(type + '-plan-yearly').value.trim() || 'N/A'),
        lifetime_fee: sfOnly ? 'N/A' : (document.getElementById(type + '-plan-lifetime').value.trim() || 'N/A'),
        software_fee: softwareFee,
        software_fee_only: sfOnly,
        limits: document.getElementById(type + '-plan-limits').value.trim(),
        offline_lease: document.getElementById(type + '-plan-lease').value.trim() || '30 Days',
        payment_link: document.getElementById(type + '-plan-paylink').value.trim(),
        download_url: (document.getElementById(type + '-plan-download-url')?.value || '').trim(),
        highlighted: document.getElementById(type + '-plan-highlighted').checked
    };

    if (formEditingPlanIdx !== null) {
        formPricingPlans[formEditingPlanIdx] = item;
    } else {
        formPricingPlans.push(item);
    }
    closePricingPlanEditor(type);
    renderPricingCardsAdmin(type);
};

window.deletePricingPlanItem = function (type, idx) {
    formPricingPlans.splice(idx, 1);
    if (formEditingPlanIdx === idx) closePricingPlanEditor(type);
    renderPricingCardsAdmin(type);
};

function renderPricingCardsAdmin(type) {
    const listEl = document.getElementById(type + '-pricing-cards-list');
    const countEl = document.getElementById(type + '-pricing-count');
    if (countEl) countEl.textContent = String(formPricingPlans.length);
    if (!listEl) return;

    if (formPricingPlans.length === 0) {
        listEl.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 18px; color: var(--text-dim); font-size: 0.85rem; border: 1px dashed rgba(255,255,255,0.12); border-radius: 12px;">No pricing packages added yet. Click "+ Add Package" to create plans.</div>';
        return;
    }

    listEl.innerHTML = formPricingPlans.map((p, idx) => `
        <div style="background: rgba(15, 20, 32, 0.85); border: 1px solid ${p.highlighted ? 'rgba(99, 102, 241, 0.7)' : 'rgba(255, 255, 255, 0.08)'}; border-radius: 14px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px;">
            <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                    <span class="badge" style="font-size: 0.65rem; padding: 2px 8px; margin: 0;">${escAttr(p.badge || 'PLAN')}</span>
                    ${p.highlighted ? '<span style="font-size: 0.68rem; color: #34d399; font-weight: 600;">★ Featured</span>' : ''}
                </div>
                <div style="font-weight: 700; color: #fff; font-size: 0.98rem;">${escAttr(p.name)}</div>
                <div style="font-size: 0.76rem; color: var(--text-dim); margin-bottom: 10px;">${escAttr(p.subtitle || '')}</div>
                <div style="background: rgba(0,0,0,0.3); border-radius: 8px; padding: 8px 10px; font-size: 0.75rem; display: flex; flex-direction: column; gap: 4px;">
                    ${p.software_fee ? `<div style="display: flex; justify-content: space-between;"><span style="color: var(--text-dim);">${p.software_fee_only ? 'Software Fee (Only):' : '1st-Time Software Fee:'}</span><span style="color: #fbbf24; font-weight: 700;">${escAttr(p.software_fee)}</span></div>` : ''}
                    ${!p.software_fee_only ? `
                        <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-dim);">Monthly:</span><span style="color: #34d399; font-weight: 600;">${escAttr(p.monthly_fee || 'N/A')}</span></div>
                        <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-dim);">Yearly:</span><span style="color: #38bdf8; font-weight: 600;">${escAttr(p.yearly_fee || 'N/A')}</span></div>
                        <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-dim);">Lifetime:</span><span style="color: #c084fc; font-weight: 600;">${escAttr(p.lifetime_fee || 'N/A')}</span></div>
                    ` : `<div style="font-size: 0.72rem; color: #6ee7b7; font-weight: 600;">One-Time Software Fee Only (No Monthly Fee)</div>`}
                    <div style="display: flex; justify-content: space-between; margin-top: 2px; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 4px;"><span style="color: var(--text-dim);">Limits:</span><span style="color: #fff;">${escAttr(p.limits || '-')}</span></div>
                    <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-dim);">Lease:</span><span style="color: #fff;">${escAttr(p.offline_lease || '30 Days')}</span></div>
                    <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-dim);">Package Download:</span><span style="color: ${p.download_url ? '#60a5fa' : 'var(--text-dim)'}; font-weight: 600;">${p.download_url ? 'Custom Package Link' : 'Main App Link'}</span></div>
                </div>
            </div>
            <div style="display: flex; gap: 8px;">
                <button type="button" onclick="openPricingPlanEditor('${type}', ${idx})" class="btn-outline" style="flex: 1; padding: 6px; font-size: 0.75rem; border-color: rgba(99,102,241,0.45); color: #a5b4fc; display: inline-flex; justify-content: center; align-items: center; gap: 4px;"><i data-lucide="edit" style="width: 12px;"></i> Edit Plan</button>
                <button type="button" onclick="deletePricingPlanItem('${type}', ${idx})" class="btn-outline" style="flex: 1; padding: 6px; font-size: 0.75rem; border-color: rgba(239,68,68,0.45); color: #fca5a5; display: inline-flex; justify-content: center; align-items: center; gap: 4px;"><i data-lucide="trash-2" style="width: 12px;"></i> Delete</button>
            </div>
        </div>
    `).join('');
    if (window.lucide) lucide.createIcons();
}

// Icons mapping
function getIconForFeature(featureText) {
    const text = featureText.toLowerCase();
    if(text.includes('sync') || text.includes('cloud')) return 'cloud';
    if(text.includes('track') || text.includes('stat')) return 'bar-chart-2';
    if(text.includes('user') || text.includes('client')) return 'users';
    if(text.includes('fast') || text.includes('speed') || text.includes('rapid')) return 'zap';
    if(text.includes('secure') || text.includes('protect')) return 'shield';
    if(text.includes('time') || text.includes('live')) return 'clock';
    if(text.includes('update')) return 'refresh-cw';
    return 'check-circle';
}

// Render Software Lists
async function loadSoftware() {
    if (!window.firebaseDb) return;
    
    try {
        const softSnapshot = await window.firebaseDb.collection('software').get();
        const screenSnapshot = await window.firebaseDb.collection('screenshots').get();
        
        let screenshotsMap = {};
        screenSnapshot.forEach(doc => {
            const s = { id: doc.id, ...doc.data() };
            if (!screenshotsMap[s.software_id]) {
                screenshotsMap[s.software_id] = [];
            }
            screenshotsMap[s.software_id].push(s);
        });

        let data = [];
        softSnapshot.forEach(doc => {
            const app = { id: doc.id, ...doc.data() };
            if (app.type === 'site_config' || doc.id === 'site_footer_config' || doc.id === 'site_about_config') return;
            app.screenshots = screenshotsMap[app.id] || [];
            data.push(app);
        });

        currentSoftware = data;
        
        const pcList = document.getElementById('pc-list');
        const mobileList = document.getElementById('mobile-list');
        
        if(!pcList || !mobileList) return;
        
        pcList.innerHTML = '';
        mobileList.innerHTML = '';
        
        data.sort((a, b) => {
            const parsedA = parseDescription(a.description);
            const parsedB = parseDescription(b.description);
            return (parsedA.order_index || 0) - (parsedB.order_index || 0);
        });

        data.forEach(item => {
            const parsed = parseDescription(item.description);
            const actualImg = (item.image_url && item.image_url !== 'null' && item.image_url !== 'undefined') ? item.image_url : null;
            let logoSrc = actualImg || (item.screenshots && item.screenshots.length > 0 ? item.screenshots[0].image_url : 'https://i.ibb.co/ZR9wZXvC/f3e390d55185.png');
            if (logoSrc && !logoSrc.startsWith('http') && !logoSrc.startsWith('/')) {
                logoSrc = '../' + logoSrc;
            }
            let cardHTML = '';
            
            // Build features preview HTML
            let featuresHTML = '';
            if (parsed.features && parsed.features.length > 0) {
                parsed.features.slice(0, 3).forEach(f => {
                    const fTitle = typeof f === 'object' ? f.title : f;
                    const fDesc = typeof f === 'object' && f.desc ? f.desc : '';
                    if (fDesc) {
                        featuresHTML += `<div class="app-card-feature" style="font-size: 0.8rem; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding: 10px 12px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px;">
                            <div style="display: flex; align-items: center; gap: 8px;"><i data-lucide="${getIconForFeature(fTitle)}" style="width:14px; color: var(--primary);"></i> <span style="font-weight: 600; color: white;">${fTitle}</span></div>
                            <div style="font-size: 0.75rem; color: var(--text-dim); margin-left: 22px; line-height: 1.4; white-space: normal;">${fDesc}</div>
                        </div>`;
                    } else {
                        featuresHTML += `<div class="app-card-feature" style="font-size: 0.8rem;"><i data-lucide="${getIconForFeature(fTitle)}" style="width:14px;"></i> ${fTitle}</div>`;
                    }
                });
                if(parsed.features.length > 3) {
                    featuresHTML += `<div class="app-card-feature" style="font-size: 0.8rem; background: transparent; border: none;">+${parsed.features.length - 3} more</div>`;
                }
            } else {
                featuresHTML = '<div style="color: var(--text-dim); font-size: 0.8rem;">No features listed</div>';
            }

            if (item.type && item.type.toLowerCase() === 'pc') {
                // PC Card Format
                let reqsHtml = '';
                if(parsed.system_requirements && parsed.system_requirements.length > 0) {
                    reqsHtml = `<div style="display: flex; gap: 5px; flex-wrap: wrap; margin-bottom: 15px;">` + 
                        parsed.system_requirements.slice(0,3).map(r => `<span style="font-size: 0.7rem; background: rgba(59,130,246,0.1); border: 1px solid rgba(59,130,246,0.2); padding: 2px 8px; border-radius: 20px; color: #93c5fd;">${r}</span>`).join('') + 
                        `</div>`;
                }

                cardHTML = `
                        <div class="app-card reveal" style="background: rgba(255, 255, 255, 0.02); display: flex; flex-direction: column; justify-content: space-between; position: relative;">
                            <div style="position: absolute; top: 15px; right: 15px; font-size: 0.75rem; color: var(--text-dim); background: rgba(255,255,255,0.05); padding: 4px 10px; border-radius: 6px; z-index: 10;">Order: ${parsed.order_index}</div>
                            <div style="display: flex; gap: 20px; align-items: flex-start; margin-bottom: 20px;">
                                <div style="width: 250px; height: 250px; flex-shrink: 0; background: rgba(0,0,0,0.2); border-radius: 16px; overflow: hidden; display: flex; align-items: center; justify-content: center;">
                                    <img src="${logoSrc}" alt="Logo" class="app-logo" style="width: 100%; height: 100%; object-fit: contain;">
                                </div>
                                <div class="app-card-info" style="flex: 1;">
                                    <div class="badge" style="font-size: 0.65rem; padding: 3px 8px; display: inline-block; margin-bottom: 5px;">${(parsed.category || 'Software').toUpperCase()}</div>
                                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; margin-top: 5px; width: 100%;">
                                        <h2 style="margin: 0; font-size: 1.4rem;">${item.title}</h2>
                                        <div style="display: flex; align-items: center; gap: 8px; margin-left: auto;">
                                            <span style="font-size: 0.85rem; color: ${parsed.is_live ? '#4ade80' : 'var(--text-dim)'}; font-weight: 600;">${parsed.is_live ? 'LIVE' : 'HIDDEN'}</span>
                                            <label class="premium-toggle" style="margin: 0;">
                                                <input type="checkbox" onchange="toggleLiveStatus('${item.id}', this.checked)" ${parsed.is_live ? 'checked' : ''}>
                                                <span class="toggle-slider"></span>
                                            </label>
                                        </div>
                                    </div>
                                    <p style="margin-bottom: 15px; font-size: 0.85rem; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${parsed.description}</p>
                                    ${reqsHtml}
                                </div>
                          </div>
                          
                          <div class="app-card-features" style="grid-template-columns: 1fr 1fr; margin-bottom: 20px; background: rgba(0,0,0,0.2); padding: 15px; border-radius: 12px;">
                              ${featuresHTML}
                          </div>
                          
                          <div class="app-card-actions" style="flex-wrap: wrap; justify-content: center; margin-top: auto;">
                              ${parsed.coming_soon ? `<button class="btn-primary" onclick="showToast('App is Coming Soon!', 'success')"><i data-lucide="download"></i> Link</button>` : (parsed.download_link && parsed.download_link !== 'javascript:void(0)' ? `<a href="${parsed.download_link}" target="_blank" class="btn-primary"><i data-lucide="download"></i> Link</a>` : `<button class="btn-primary" style="pointer-events: none;"><i data-lucide="download"></i> Link</button>`)}
                              <button class="toggle-gallery-btn" onclick="openAdminGallery('${item.id}', '${item.title.replace(/'/g, "\\'")}')"><i data-lucide="image"></i> Gallery</button>
                              <button class="btn-outline" style="border-color: var(--primary); color: var(--primary);" onclick="editApp('${item.id}')"><i data-lucide="edit"></i> Edit</button>
                              <button class="btn-outline" style="border-color: var(--danger); color: var(--danger);" onclick="deleteApp('${item.id}')"><i data-lucide="trash-2"></i> Delete</button>
                          </div>
                      </div>
                  `;
            } else {
                // Mobile Card Format
                cardHTML = `
                        <div class="app-card reveal" style="display: flex; flex-direction: column; justify-content: space-between; position: relative;">
                            <div style="position: absolute; top: 15px; right: 15px; font-size: 0.75rem; color: var(--text-dim); background: rgba(255,255,255,0.05); padding: 4px 10px; border-radius: 6px; z-index: 10;">Order: ${parsed.order_index}</div>
                            <div style="display: flex; gap: 20px; align-items: flex-start; margin-bottom: 15px;">
                                <img src="${logoSrc}" alt="Logo" class="app-logo" style="width: 80px; height: 80px; border-radius: 18px; object-fit: ${logoSrc.includes('f3e390d55185.png') ? 'contain' : 'cover'}; ${logoSrc.includes('f3e390d55185.png') ? 'background: #0a0a0a; padding: 10px;' : ''} box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
                                <div class="app-card-info" style="flex: 1;">
                                    <div class="badge" style="font-size: 0.65rem; padding: 3px 8px; display: inline-block; margin-bottom: 5px;">${(parsed.category || 'App').toUpperCase()}</div>
                                    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 5px; width: 100%;">
                                        <h2 style="margin: 0; font-size: 1.3rem;">${item.title}</h2>
                                        <div style="display: flex; align-items: center; gap: 8px; margin-left: auto;">
                                            <span style="font-size: 0.85rem; color: ${parsed.is_live ? '#4ade80' : 'var(--text-dim)'}; font-weight: 600;">${parsed.is_live ? 'LIVE' : 'HIDDEN'}</span>
                                            <label class="premium-toggle" style="margin: 0;">
                                                <input type="checkbox" onchange="toggleLiveStatus('${item.id}', this.checked)" ${parsed.is_live ? 'checked' : ''}>
                                                <span class="toggle-slider"></span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <p style="margin-bottom: 25px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 0.9rem; line-height: 1.5; color: #cbd5e1;">${parsed.description}</p>
                            ${parsed.special_note ? `<div class="note-card" style="margin-bottom: 25px; padding: 12px; border-radius: 8px; background: rgba(59,130,246,0.1); border: 1px solid rgba(59,130,246,0.2); font-size: 0.85rem; display: flex; gap: 10px; align-items: flex-start;"><i data-lucide="info" style="width: 16px; flex-shrink: 0; color: var(--primary);"></i> <span>${parsed.special_note}</span></div>` : ''}
                            
                            <div class="app-card-features">
                              ${featuresHTML}
                          </div>
                          
                          <div class="app-card-actions" style="flex-wrap: wrap; justify-content: center; margin-top: auto;">
                              ${parsed.coming_soon ? `<button class="btn-primary" onclick="showToast('App is Coming Soon!', 'success')"><i data-lucide="download"></i> Download</button>` : (parsed.download_link && parsed.download_link !== 'javascript:void(0)' ? `<a href="${parsed.download_link}" target="_blank" class="btn-primary"><i data-lucide="download"></i> Download</a>` : `<button class="btn-primary" style="pointer-events: none;"><i data-lucide="download"></i> Download</button>`)}
                              <button class="toggle-gallery-btn" onclick="openAdminGallery('${item.id}', '${item.title.replace(/'/g, "\\'")}')"><i data-lucide="image"></i> View Screenshots</button>
                              <button class="btn-outline" style="border-color: var(--primary); color: var(--primary);" onclick="editApp('${item.id}')"><i data-lucide="edit"></i> Edit</button>
                              <button class="btn-outline" style="border-color: var(--danger); color: var(--danger);" onclick="deleteApp('${item.id}')"><i data-lucide="trash-2"></i> Delete</button>
                          </div>
                      </div>
                  `;
            }

            if (item.type && item.type.toLowerCase() === 'pc') {
                pcList.innerHTML += cardHTML;
            } else {
                mobileList.innerHTML += cardHTML;
            }
        });
    } catch(e) {
        showToast("Render error: " + e.message, 'error');
        console.error("Render error in loadSoftware:", e);
    }

    if (window.lucide) lucide.createIcons();
    
    setTimeout(() => {
        document.querySelectorAll('.reveal:not(.active)').forEach(el => {
            el.classList.add('active');
        });
    }, 50);
}

function renderFeatures(type) {
    const list = document.getElementById(type + '-features-list-preview');
    if (!list) return;
    list.innerHTML = '';
    formFeatures.forEach((f, idx) => {
        const title = typeof f === 'object' ? f.title : f;
        const desc = typeof f === 'object' && f.desc ? f.desc : '';
        list.innerHTML += `
        <div class="feature-tag" style="display:flex; flex-direction:column; align-items:flex-start; padding: 10px 15px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px;">
            <div style="display:flex; justify-content:space-between; width: 100%; align-items:center;">
                <b style="color:white; font-size: 0.95rem;">${title}</b>
                <i data-lucide="x" onclick="removeFeature(${idx}, '${type}')" style="cursor:pointer; color:var(--danger); width:16px;"></i>
            </div>
            ${desc ? `<span style="font-size:0.85rem; color:var(--text-dim); margin-top:5px; line-height: 1.4;">${desc}</span>` : ''}
        </div>`;
    });
    if (window.lucide) lucide.createIcons();
    if(type === 'mobile') updateLivePreview();
}

function addFeature(type) {
    if (type === 'pc') {
        const titleInput = document.getElementById('pc-feature-title-input');
        const descInput = document.getElementById('pc-feature-desc-input');
        if(titleInput.value.trim() !== '') {
            formFeatures.push({
                title: titleInput.value.trim(),
                desc: descInput.value.trim()
            });
            titleInput.value = '';
            descInput.value = '';
            renderFeatures(type);
        }
    } else {
        const input = document.getElementById('mobile-feature-input');
        if(input.value.trim() !== '') {
            formFeatures.push(input.value.trim());
            input.value = '';
            renderFeatures(type);
        }
    }
}

function removeFeature(idx, type) {
    formFeatures.splice(idx, 1);
    renderFeatures(type);
}

function renderReqs(type) {
    const list = document.getElementById(type + '-req-list-preview');
    if(!list) return;
    list.innerHTML = '';
    formReqs.forEach((r, idx) => {
        list.innerHTML += `<div class="feature-tag" style="padding: 6px 12px; background: rgba(59,130,246,0.1); border: 1px solid rgba(59,130,246,0.3); border-radius: 50px; font-size: 0.85rem; color: #93c5fd; display:flex; align-items:center; gap: 8px;">${r} <i data-lucide="x" onclick="removeReq(${idx}, '${type}')" style="cursor:pointer; width:14px; height:14px; color:var(--danger);"></i></div>`;
    });
    if (window.lucide) lucide.createIcons();
}

function addReq(type) {
    const input = document.getElementById(type + '-req-input');
    if(!input) return;
    if(input.value.trim() !== '') {
        formReqs.push(input.value.trim());
        input.value = '';
        renderReqs(type);
    }
}

function removeReq(idx, type) {
    formReqs.splice(idx, 1);
    renderReqs(type);
}

function updateLogoPreview(input, type) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById(type + '-logo-preview').src = e.target.result;
            document.getElementById(type + '-logo-preview').style.display = 'block';
            document.getElementById(type + '-logo-icon-container').style.display = 'none';
            if(type === 'mobile') updateLivePreview();
        }
        reader.readAsDataURL(input.files[0]);
    }
}

function resolveAdminImgUrl(url) {
    if (url && !url.startsWith('http') && !url.startsWith('blob:') && !url.startsWith('data:') && !url.startsWith('/')) {
        return '../' + url;
    }
    return url;
}

function renderHeroImagePreview() {
    const preview = document.getElementById('pc-hero-preview');
    const iconContainer = document.getElementById('pc-hero-icon-container');
    const clearBtn = document.getElementById('pc-hero-clear-btn');
    const statusText = document.getElementById('pc-hero-status-text');
    if (!preview || !iconContainer) return;

    let displaySrc = '';
    if (formHeroImage) {
        if (formHeroImage.type === 'screenshot' && formScreenshots[formHeroImage.index]) {
            displaySrc = resolveAdminImgUrl(formScreenshots[formHeroImage.index].url);
        } else if (formHeroImage.url) {
            displaySrc = resolveAdminImgUrl(formHeroImage.url);
        }
    }

    if (displaySrc) {
        preview.src = displaySrc;
        preview.style.display = 'block';
        iconContainer.style.display = 'none';
        if (clearBtn) clearBtn.style.display = 'inline-flex';
        if (statusText) {
            statusText.textContent = formHeroImage.type === 'screenshot'
                ? 'Selected from screenshots (highlighted with ★ below). Will appear as the large hero image on the website.'
                : 'Custom hero image selected. Will appear as the large hero image on the website.';
        }
    } else {
        preview.src = '';
        preview.style.display = 'none';
        iconContainer.style.display = 'flex';
        if (clearBtn) clearBtn.style.display = 'none';
        if (statusText) {
            statusText.textContent = 'Upload a dedicated large image to display at the top of the PC Software page, or click the ★ button on any screenshot below.';
        }
    }
}

function updateHeroImageUpload(input) {
    if (input.files && input.files[0]) {
        const file = input.files[0];
        const reader = new FileReader();
        reader.onload = function(e) {
            formHeroImage = { type: 'file', file: file, url: e.target.result };
            renderHeroImagePreview();
            renderScreenshots('pc');
        };
        reader.readAsDataURL(file);
    }
}

function selectHeroFromScreenshot(idx) {
    const item = formScreenshots[idx];
    if (!item) return;
    const input = document.getElementById('pc-hero-image-input');
    if (input) input.value = '';
    formHeroImage = {
        type: 'screenshot',
        index: idx,
        url: item.existing ? item.url : null
    };
    renderHeroImagePreview();
    renderScreenshots('pc');
}

function clearHeroImage() {
    const input = document.getElementById('pc-hero-image-input');
    if (input) input.value = '';
    formHeroImage = null;
    renderHeroImagePreview();
    renderScreenshots('pc');
}

function addScreenshots(input, type) {
    if (input.files && input.files.length > 0) {
        Array.from(input.files).forEach(file => {
            formScreenshots.push({
                url: URL.createObjectURL(file),
                file: file,
                existing: false
            });
        });
        input.value = ''; 
        renderScreenshots(type);
    }
}

function removeScreenshot(idx, type) {
    formScreenshots.splice(idx, 1);
    if (type === 'pc' && formHeroImage && formHeroImage.type === 'screenshot') {
        if (formHeroImage.index === idx) {
            formHeroImage = null;
            renderHeroImagePreview();
        } else if (formHeroImage.index > idx) {
            formHeroImage.index -= 1;
        }
    }
    renderScreenshots(type);
}

function renderScreenshots(type) {
    const previewContainer = document.getElementById(type + '-screenshot-previews');
    if(!previewContainer) return;
    previewContainer.innerHTML = '';
    
    formScreenshots.forEach((s, idx) => {
        const isHeroSelected = type === 'pc' && formHeroImage && formHeroImage.type === 'screenshot' && formHeroImage.index === idx;
        const wrapper = document.createElement('div');
        wrapper.style.position = 'relative';
        wrapper.style.display = 'inline-block';
        wrapper.style.flexShrink = '0';
        
        const img = document.createElement('img');
        img.src = resolveAdminImgUrl(s.url);
        img.style.width = type === 'pc' ? '76px' : '36px';
        img.style.height = type === 'pc' ? '52px' : '36px';
        img.style.objectFit = 'cover';
        img.style.borderRadius = '8px';
        img.style.border = isHeroSelected ? '2px solid #f59e0b' : '1px solid rgba(255,255,255,0.2)';
        if (isHeroSelected) {
            img.style.boxShadow = '0 0 12px rgba(245, 158, 11, 0.45)';
        }

        if (type === 'pc') {
            const heroBtn = document.createElement('div');
            heroBtn.title = isHeroSelected ? 'Selected as Hero Image' : 'Set as Hero Image';
            heroBtn.innerHTML = '<i data-lucide="star" style="width:11px; height:11px; fill:' + (isHeroSelected ? '#000' : 'none') + ';"></i>';
            heroBtn.style.position = 'absolute';
            heroBtn.style.top = '-5px';
            heroBtn.style.left = '-5px';
            heroBtn.style.background = isHeroSelected ? '#f59e0b' : 'rgba(15, 23, 42, 0.9)';
            heroBtn.style.color = isHeroSelected ? '#000' : '#fbbf24';
            heroBtn.style.border = '1px solid rgba(251, 191, 36, 0.5)';
            heroBtn.style.borderRadius = '50%';
            heroBtn.style.width = '20px';
            heroBtn.style.height = '20px';
            heroBtn.style.display = 'flex';
            heroBtn.style.alignItems = 'center';
            heroBtn.style.justifyContent = 'center';
            heroBtn.style.cursor = 'pointer';
            heroBtn.onclick = () => selectHeroFromScreenshot(idx);
            wrapper.appendChild(heroBtn);
        }
        
        const closeBtn = document.createElement('div');
        closeBtn.innerHTML = '<i data-lucide="x" style="width:10px; height:10px; stroke-width: 3px;"></i>';
        closeBtn.style.position = 'absolute';
        closeBtn.style.top = '-5px';
        closeBtn.style.right = '-5px';
        closeBtn.style.background = 'var(--danger)';
        closeBtn.style.color = 'white';
        closeBtn.style.borderRadius = '50%';
        closeBtn.style.width = '18px';
        closeBtn.style.height = '18px';
        closeBtn.style.display = 'flex';
        closeBtn.style.alignItems = 'center';
        closeBtn.style.justifyContent = 'center';
        closeBtn.style.cursor = 'pointer';
        closeBtn.onclick = () => removeScreenshot(idx, type);

        wrapper.appendChild(img);
        wrapper.appendChild(closeBtn);
        previewContainer.appendChild(wrapper);
    });
    if (window.lucide) lucide.createIcons();
}

function updateLivePreview() {
    const previewContainer = document.getElementById('mobile-live-preview-container');
    if(!previewContainer) return;
    
    const title = document.getElementById('mobile-app-title').value || 'App Name';
    const category = document.getElementById('mobile-app-category').value || 'Category';
    const desc = document.getElementById('mobile-app-desc').value || 'Description text here...';
    const note = document.getElementById('mobile-app-note').value;
    const isComingSoon = document.getElementById('mobile-app-coming-soon').checked;
    const logoSrc = document.getElementById('mobile-logo-preview').src || 'https://i.ibb.co/ZR9wZXvC/f3e390d55185.png';

    let featuresHTML = '';
    if(formFeatures.length === 0) {
        featuresHTML = `<div class="app-card-feature"><i data-lucide="check-circle"></i> Feature 1</div><div class="app-card-feature"><i data-lucide="check-circle"></i> Feature 2</div>`;
    } else {
        formFeatures.forEach(f => {
            const fTitle = typeof f === 'object' ? f.title : f;
            const fDesc = typeof f === 'object' && f.desc ? f.desc : '';
            if (fDesc) {
                featuresHTML += `<div class="app-card-feature" style="font-size: 0.8rem; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding: 10px 12px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px;">
                    <div style="display: flex; align-items: center; gap: 8px;"><i data-lucide="${getIconForFeature(fTitle)}" style="width:14px; color: var(--primary);"></i> <span style="font-weight: 600; color: white;">${fTitle}</span></div>
                    <div style="font-size: 0.75rem; color: var(--text-dim); margin-left: 22px; line-height: 1.4; white-space: normal;">${fDesc}</div>
                </div>`;
            } else {
                featuresHTML += `<div class="app-card-feature"><i data-lucide="${getIconForFeature(fTitle)}"></i> ${fTitle}</div>`;
            }
        });
    }

    const btnTitle = title;
    
    previewContainer.innerHTML = `
        <div class="app-card" style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 16px; padding: 30px; box-shadow: 0 10px 30px rgba(0,0,0,0.2);">
            <div class="app-card-header" style="display: flex; gap: 20px; align-items: flex-start; margin-bottom: 15px;">
                  <img src="${logoSrc}" alt="Logo" class="app-logo" style="width: 80px; height: 80px; border-radius: 16px; object-fit: ${logoSrc.includes('f3e390d55185.png') ? 'contain' : 'cover'}; ${logoSrc.includes('f3e390d55185.png') ? 'background: #0a0a0a; padding: 10px;' : ''} box-shadow: 0 4px 10px rgba(0,0,0,0.3); flex-shrink: 0; ${document.getElementById('mobile-logo-preview').style.display === 'none' ? 'opacity: 0.5;' : ''}">
                  <div class="app-card-info" style="flex: 1; min-width: 0;">
                      <div class="badge" style="background: rgba(255,255,255,0.1); color: #e2e8f0; font-size: 0.65rem; padding: 3px 8px; border-radius: 50px; display: inline-block; margin-bottom: 5px; font-weight: 600;">${category.toUpperCase()}</div>
                      <h2 style="font-size: 1.5rem; margin: 0 0 5px 0; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${title}</h2>
                  </div>
            </div>
            <p style="color: #cbd5e1; font-size: 0.9rem; line-height: 1.6; margin: 0 0 25px 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${desc}</p>
            ${note ? `<div class="note-card" style="margin-bottom: 25px; padding: 12px; border-radius: 8px; background: rgba(59,130,246,0.1); border: 1px solid rgba(59,130,246,0.2); font-size: 0.85rem; display: flex; gap: 10px; align-items: flex-start;"><i data-lucide="info" style="width: 16px; flex-shrink: 0; color: var(--primary);"></i> <span>${note}</span></div>` : ''}
            
            <div style="border-top: 1px dashed rgba(255,255,255,0.15); margin: 25px 0;"></div>
            
            <div class="app-card-features">
                ${featuresHTML}
            </div>
            
            <div class="app-card-actions" style="display: flex; gap: 10px;">
                ${!isComingSoon 
                    ? `<a href="#" class="btn-primary" style="flex: 1; display: flex; justify-content: center; align-items: center; gap: 6px; padding: 12px 10px; border-radius: 8px; font-size: 0.85rem; font-weight: 600; pointer-events: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;"><i data-lucide="download" style="width: 16px; height: 16px; flex-shrink: 0;"></i> Download ${btnTitle}</a>`
                    : `<button class="btn-primary" style="flex: 1; display: flex; justify-content: center; align-items: center; gap: 6px; padding: 12px 10px; border-radius: 8px; font-size: 0.85rem; font-weight: 600; pointer-events: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;"><i data-lucide="download" style="width: 16px; height: 16px; flex-shrink: 0;"></i> Download ${btnTitle}</button>`}
                <button class="toggle-gallery-btn" style="flex: 1; display: flex; justify-content: center; align-items: center; gap: 6px; padding: 12px 10px; border-radius: 8px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: white; font-size: 0.85rem; font-weight: 600; pointer-events: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;"><i data-lucide="image" style="width: 16px; height: 16px; flex-shrink: 0;"></i> View Screenshots</button>
            </div>
        </div>
    `;
    if (window.lucide) lucide.createIcons();
}

function openModal(type) {
    document.getElementById(type + '-app-id').value = '';
    
    formFeatures = [];
    formReqs = [];
    formScreenshots = [];
    formHeroImage = null;
    renderFeatures(type);
    renderReqs(type);
    renderScreenshots(type);
    
    document.getElementById(type + '-logo-preview').src = '';
    document.getElementById(type + '-logo-preview').style.display = 'none';
    document.getElementById(type + '-logo-icon-container').style.display = 'flex';
    document.getElementById(type + '-app-image').value = '';
    document.getElementById(type + '-app-screenshots').value = '';
    
    document.getElementById(type + '-app-title').value = '';
    document.getElementById(type + '-app-category').value = '';
    document.getElementById(type + '-app-desc').value = '';
    document.getElementById(type + '-app-download-link').value = '';
    document.getElementById(type + '-app-coming-soon').checked = false;
    document.getElementById(type + '-app-order').value = '0';
    
    if (type === 'pc') {
        const heroInput = document.getElementById('pc-hero-image-input');
        if (heroInput) heroInput.value = '';
        renderHeroImagePreview();
        populateIncludedMobileDropdown('');
        includedBonusLogoUrl = '';
        updateIncludedLogoPreviewUI('');
        document.getElementById('pc-app-features-subtitle').value = '';
        document.getElementById('pc-app-has-included').checked = false;
        document.getElementById('pc-included-app-fields').style.display = 'none';
        document.getElementById('pc-included-app-title').value = '';
        document.getElementById('pc-included-app-desc').value = '';
        document.getElementById('pc-included-app-features').value = '';
        document.getElementById('pc-included-app-download-link').value = '';
        document.getElementById('pc-included-app-logo').value = '';
        document.getElementById('pc-included-app-logo-name').textContent = 'No file chosen';
        clearIncludedShowcasePhoto(1);
        clearIncludedShowcasePhoto(2);
    } else {
        document.getElementById('mobile-app-note').value = '';
    }

    initPricingBuilder(type, false, '', []);

    const modal = document.getElementById(type + '-app-modal');
    animateOpenModal(modal);
    
    if(type === 'mobile') updateLivePreview();
}

function closeModal() {
    animateCloseModal(document.getElementById('pc-app-modal'));
    animateCloseModal(document.getElementById('mobile-app-modal'));
}

async function editApp(id) {
    if (!window.firebaseDb) return;
    const app = currentSoftware.find(s => s.id === id);
    if (!app) return;
    
    const type = (app.type || 'mobile').toLowerCase();
    const parsed = parseDescription(app.description);
    
    document.getElementById(type + '-app-image').value = '';
    document.getElementById(type + '-app-screenshots').value = '';
    
    document.getElementById(type + '-app-id').value = app.id;
    document.getElementById(type + '-app-title').value = app.title;
    document.getElementById(type + '-app-category').value = parsed.category;
    document.getElementById(type + '-app-desc').value = parsed.description;
    
    if (type === 'pc') {
        document.getElementById('pc-app-features-subtitle').value = parsed.features_subtitle;
        if (parsed.included_app) {
            document.getElementById('pc-app-has-included').checked = true;
            document.getElementById('pc-included-app-fields').style.display = 'block';
            populateIncludedMobileDropdown(parsed.included_app.linked_app_id || '');
            document.getElementById('pc-included-app-title').value = parsed.included_app.title || '';
            document.getElementById('pc-included-app-desc').value = parsed.included_app.desc || '';
            document.getElementById('pc-included-app-features').value = parsed.included_app.features ? parsed.included_app.features.join(', ') : '';
            document.getElementById('pc-included-app-download-link').value = parsed.included_app.download_link || '';
            includedBonusLogoUrl = parsed.included_app.logo_url || '';
            updateIncludedLogoPreviewUI(includedBonusLogoUrl);
            document.getElementById('pc-included-app-logo').value = '';
            document.getElementById('pc-included-app-logo-name').textContent = includedBonusLogoUrl ? 'Existing logo loaded' : 'No file chosen';
            [1, 2].forEach(num => {
                const imgVal = parsed.included_app['image_' + num] || '';
                const fIn = document.getElementById(`pc-included-photo-${num}-file`);
                const uIn = document.getElementById(`pc-included-photo-${num}-url`);
                if (fIn) fIn.value = '';
                if (uIn) uIn.value = imgVal;
                updateIncludedShowcasePreview(num, imgVal);
            });
        } else {
            document.getElementById('pc-app-has-included').checked = false;
            document.getElementById('pc-included-app-fields').style.display = 'none';
            populateIncludedMobileDropdown('');
            document.getElementById('pc-included-app-title').value = '';
            document.getElementById('pc-included-app-desc').value = '';
            document.getElementById('pc-included-app-features').value = '';
            document.getElementById('pc-included-app-download-link').value = '';
            includedBonusLogoUrl = '';
            updateIncludedLogoPreviewUI('');
            document.getElementById('pc-included-app-logo').value = '';
            document.getElementById('pc-included-app-logo-name').textContent = 'No file chosen';
            clearIncludedShowcasePhoto(1);
            clearIncludedShowcasePhoto(2);
        }
    } else {
        document.getElementById('mobile-app-note').value = parsed.special_note;
    }
    
    document.getElementById(type + '-app-download-link').value = parsed.download_link;
    document.getElementById(type + '-app-coming-soon').checked = parsed.coming_soon || false;
    document.getElementById(type + '-app-order').value = parsed.order_index || 0;
    
    formFeatures = parsed.features || [];
    renderFeatures(type);
    
    if(type === 'pc') {
        formReqs = parsed.system_requirements || [];
        renderReqs(type);
    }

    const initialPlans = window.NexdvSiteSections
        ? window.NexdvSiteSections.getEffectivePricingPlans(app.title, parsed)
        : (parsed.pricing_plans || []);
    initPricingBuilder(type, parsed.payment_required, parsed.payment_instructions, initialPlans);
    
    if (app.image_url) {
        document.getElementById(type + '-logo-preview').src = app.image_url;
        document.getElementById(type + '-logo-preview').style.display = 'block';
        document.getElementById(type + '-logo-icon-container').style.display = 'none';
    } else {
        document.getElementById(type + '-logo-preview').style.display = 'none';
        document.getElementById(type + '-logo-icon-container').style.display = 'flex';
    }

    formScreenshots = [];
    const screenSnapshot = await window.firebaseDb.collection('screenshots').where('software_id', '==', id).get();
    const rawScreens = [];
    screenSnapshot.forEach(doc => {
        rawScreens.push({ id: doc.id, ...doc.data() });
    });
    rawScreens.sort((a, b) => {
        const orderA = a.order_index ?? 9999;
        const orderB = b.order_index ?? 9999;
        if (orderA !== orderB) return orderA - orderB;
        return new Date(a.created_at || 0) - new Date(b.created_at || 0);
    });
    rawScreens.forEach(s => {
        formScreenshots.push({ url: s.image_url, existing: true });
    });

    if (type === 'pc') {
        const heroInput = document.getElementById('pc-hero-image-input');
        if (heroInput) heroInput.value = '';
        if (parsed.hero_image_url) {
            const matchedIdx = formScreenshots.findIndex(s => s.url === parsed.hero_image_url);
            if (matchedIdx !== -1) {
                formHeroImage = { type: 'screenshot', index: matchedIdx, url: parsed.hero_image_url };
            } else {
                formHeroImage = { type: 'url', url: parsed.hero_image_url };
            }
        } else {
            formHeroImage = null;
        }
        renderHeroImagePreview();
    }

    renderScreenshots(type);

    const modal = document.getElementById(type + '-app-modal');
    animateOpenModal(modal);
    
    if(type === 'mobile') updateLivePreview();
}

window.appToDelete = null;

window.deleteApp = function(id) {
    window.appToDelete = id;
    const modal = document.getElementById('delete-confirm-modal');
    if(modal) {
        animateOpenModal(modal);
        if(window.lucide) lucide.createIcons();
    } else {
        if(confirm("Are you sure you want to delete this app?")) {
            executeDeleteAction(id);
        }
    }
}

window.closeDeleteConfirm = function() {
    window.appToDelete = null;
    animateCloseModal(document.getElementById('delete-confirm-modal'));
}

window.executeDeleteAction = async function(id = null) {
    const targetId = id || window.appToDelete;
    if(!targetId) return;
    
    closeDeleteConfirm();
    
    try {
        await window.firebaseDb.collection('software').doc(targetId).delete();
        
        // Delete related screenshots
        const screenSnapshot = await window.firebaseDb.collection('screenshots').where('software_id', '==', targetId).get();
        for (let sDoc of screenSnapshot.docs) {
            await sDoc.ref.delete();
        }
        
        showToast("Application deleted successfully", "success");
        loadSoftware();
    } catch (error) {
        showToast("Error deleting: " + error.message, 'error');
    }
}

// Ensure toggleLiveStatus uses correct parsing
async function toggleLiveStatus(id, isLive) {
    const app = currentSoftware.find(s => s.id === id);
    if(!app) return;
    
    const parsed = parseDescription(app.description);
    parsed.is_live = isLive;
    
    const newDesc = JSON.stringify(parsed);
    
    try {
        await window.firebaseDb.collection('software').doc(id).update({ description: newDesc });
        showToast(isLive ? "App is now LIVE" : "App is now HIDDEN", "success");
        loadSoftware();
    } catch(error) {
        showToast("Error updating live status: " + error.message, 'error');
        loadSoftware();
    }
}

async function saveApp(type) {
    if (!window.firebaseDb) return;
    
    const title = document.getElementById(type + '-app-title').value;
    if(!title) return showToast("Title is required!", 'error');

    const btn = document.getElementById(type + '-save-btn');
    btn.innerHTML = '<i data-lucide="loader" class="spin"></i> Saving...';
    if (window.lucide) lucide.createIcons();
    btn.disabled = true;

    const id = document.getElementById(type + '-app-id').value;
    const category = document.getElementById(type + '-app-category').value;
    const descText = document.getElementById(type + '-app-desc').value;
    const link = document.getElementById(type + '-app-download-link').value;
    const isComingSoon = document.getElementById(type + '-app-coming-soon').checked;
    const orderIndex = parseInt(document.getElementById(type + '-app-order').value) || 0;
    
    let featuresSubtitle = "";
    let specialNote = "";
    let includedApp = null;
    
    if (type === 'pc') {
        featuresSubtitle = document.getElementById('pc-app-features-subtitle').value;
        if (document.getElementById('pc-app-has-included').checked) {
            includedApp = {
                linked_app_id: document.getElementById('pc-included-app-linked-id')?.value || '',
                title: document.getElementById('pc-included-app-title').value,
                desc: document.getElementById('pc-included-app-desc').value,
                features: document.getElementById('pc-included-app-features').value.split(',').map(s => s.trim()).filter(s => s),
                download_link: (document.getElementById('pc-included-app-download-link')?.value || '').trim(),
                image_1: (document.getElementById('pc-included-photo-1-url')?.value || '').trim(),
                image_2: (document.getElementById('pc-included-photo-2-url')?.value || '').trim()
            };
            if (includedBonusLogoUrl) {
                includedApp.logo_url = includedBonusLogoUrl;
            } else if (id) {
                const existingApp = currentSoftware.find(s => s.id === id);
                if (existingApp) {
                    const parsedEx = parseDescription(existingApp.description);
                    if (parsedEx.included_app && parsedEx.included_app.logo_url) {
                        includedApp.logo_url = parsedEx.included_app.logo_url;
                    }
                }
            }
        }
    } else {
        specialNote = document.getElementById('mobile-app-note').value;
    }
    
    let isLiveState = true;
    let existingVersion = "1.0";
    let existingShortDesc = "";
    if (id) {
        const existingApp = currentSoftware.find(s => s.id === id);
        if (existingApp) {
            isLiveState = parseDescription(existingApp.description).is_live;
            if (existingApp.version) existingVersion = existingApp.version;
            if (existingApp.short_description) existingShortDesc = existingApp.short_description;
        }
    }

    let heroImageUrl = "";
    if (type === 'pc' && formHeroImage) {
        if (formHeroImage.type === 'url' || (formHeroImage.type === 'screenshot' && formHeroImage.url)) {
            heroImageUrl = formHeroImage.url;
        }
    }

    const paymentRequired = Boolean(document.getElementById(type + '-app-payment-required')?.checked);
    const paymentInstructions = (document.getElementById(type + '-app-payment-instructions')?.value || '').trim();

    const buildDescriptionJson = () => JSON.stringify({
        description: descText,
        features: formFeatures,
        system_requirements: type === 'pc' ? formReqs : [],
        features_subtitle: featuresSubtitle,
        special_note: specialNote,
        included_app: includedApp,
        hero_image_url: type === 'pc' ? heroImageUrl : "",
        payment_required: paymentRequired,
        payment_instructions: paymentInstructions,
        pricing_plans: formPricingPlans,
        download_link: link,
        category: category,
        coming_soon: isComingSoon,
        order_index: orderIndex,
        is_live: isLiveState
    });

    const payload = {
        title: title,
        type: type,
        version: existingVersion,
        short_description: existingShortDesc,
        description: buildDescriptionJson(),
        updated_at: new Date().toISOString()
    };

    let savedSoftwareId = id;
    let descriptionDirty = false;

    try {
        if (id) {
            await window.firebaseDb.collection('software').doc(id).set(payload, { merge: true });
        } else {
            payload.created_at = new Date().toISOString();
            const docRef = await window.firebaseDb.collection('software').add(payload);
            savedSoftwareId = docRef.id;
        }

        // Handle Logo Upload via ImgBB
        const logoFile = document.getElementById(type + '-app-image').files[0];
        if (logoFile && savedSoftwareId) {
            try {
                const uploadedLogoUrl = await window.uploadToImgBB(logoFile);
                await window.firebaseDb.collection('software').doc(savedSoftwareId).update({ image_url: uploadedLogoUrl });
            } catch (uploadError) {
                console.error("Logo upload error:", uploadError);
                showToast("Logo upload failed: " + uploadError.message, 'error');
            }
        }

        // Handle Custom Hero Image Upload if type is PC via ImgBB
        if (type === 'pc' && formHeroImage && formHeroImage.type === 'file' && formHeroImage.file && savedSoftwareId) {
            try {
                heroImageUrl = await window.uploadToImgBB(formHeroImage.file);
                descriptionDirty = true;
            } catch (heroUploadError) {
                console.error("Hero image upload error:", heroUploadError);
                showToast("Hero image upload failed: " + heroUploadError.message, 'error');
            }
        }
        
        // Handle Bonus App Logo & 2 Showcase Photos Upload if type is PC via ImgBB
        if (type === 'pc' && includedApp && savedSoftwareId) {
            const bonusLogoFile = document.getElementById('pc-included-app-logo').files[0];
            if (bonusLogoFile) {
                try {
                    const uploadedBonusUrl = await window.uploadToImgBB(bonusLogoFile);
                    includedApp.logo_url = uploadedBonusUrl;
                    descriptionDirty = true;
                } catch (bUploadError) {
                    console.error("Bonus Logo upload error:", bUploadError);
                }
            }
            for (const num of [1, 2]) {
                const showcaseFile = document.getElementById(`pc-included-photo-${num}-file`)?.files[0];
                if (showcaseFile) {
                    try {
                        const uploadedShowcaseUrl = await window.uploadToImgBB(showcaseFile);
                        includedApp[`image_${num}`] = uploadedShowcaseUrl;
                        descriptionDirty = true;
                    } catch (shUploadError) {
                        console.error(`Bonus showcase photo ${num} upload error:`, shUploadError);
                        showToast(`Showcase photo ${num} upload failed: ` + shUploadError.message, 'error');
                    }
                }
            }
        }

        // Handle Screenshots Upload
        if (savedSoftwareId) {
            // Remove existing screenshots for this software ID
            const oldScreens = await window.firebaseDb.collection('screenshots').where('software_id', '==', savedSoftwareId).get();
            for (let sDoc of oldScreens.docs) {
                await sDoc.ref.delete();
            }
            
            for(let i=0; i<formScreenshots.length; i++) {
                const sItem = formScreenshots[i];
                let resolvedScreenUrl = null;
                
                if (sItem.file) {
                    try {
                        resolvedScreenUrl = await window.uploadToImgBB(sItem.file);
                        await window.firebaseDb.collection('screenshots').add({
                            software_id: savedSoftwareId,
                            image_url: resolvedScreenUrl,
                            order_index: i,
                            created_at: new Date().toISOString()
                        });
                    } catch (sUploadError) {
                        console.error("Screenshot upload error:", sUploadError);
                    }
                } else if (sItem.url && sItem.existing) {
                    resolvedScreenUrl = sItem.url;
                    await window.firebaseDb.collection('screenshots').add({
                        software_id: savedSoftwareId,
                        image_url: sItem.url,
                        order_index: i,
                        created_at: new Date().toISOString()
                    });
                }

                if (type === 'pc' && resolvedScreenUrl && formHeroImage && formHeroImage.type === 'screenshot' && formHeroImage.index === i) {
                    heroImageUrl = resolvedScreenUrl;
                    descriptionDirty = true;
                }
            }
        }

        if (descriptionDirty && savedSoftwareId) {
            await window.firebaseDb.collection('software').doc(savedSoftwareId).update({ description: buildDescriptionJson() });
        }

        closeModal();
        loadSoftware();
        btn.innerHTML = '<i data-lucide="save"></i> Save Application';
        btn.disabled = false;
        showToast("Application saved successfully!", "success");

    } catch (error) {
        btn.innerHTML = '<i data-lucide="save"></i> Save Application';
        btn.disabled = false;
        showToast("Error saving application: " + error.message, 'error');
    }
}

function showToast(message, type = 'error') {
    const container = document.getElementById('toast-container');
    if(!container) return;
    
    const toast = document.createElement('div');
    toast.className = `custom-toast ${type}`;
    
    const icon = type === 'success' ? 'check-circle' : 'alert-circle';
    toast.innerHTML = `<i data-lucide="${icon}"></i> <span>${message}</span>`;
    
    container.appendChild(toast);
    if (window.lucide) lucide.createIcons();
    
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400); 
    }, 4000);
}

// Admin Gallery Modal Logic
function openAdminGallery(id, title) {
    const app = currentSoftware.find(s => s.id === id);
    if (!app) return;
    
    const modal = document.getElementById('admin-gallery-modal');
    document.getElementById('admin-gallery-title').textContent = title + " Gallery";
    
    const grid = document.getElementById('admin-gallery-grid');
    grid.innerHTML = '';
    
    if (app.screenshots && app.screenshots.length > 0) {
        app.screenshots.forEach(s => {
            const url = s.image_url && !s.image_url.startsWith('http') && !s.image_url.startsWith('/') ? '../' + s.image_url : s.image_url;
            grid.innerHTML += `<div style="border-radius: 8px; overflow: hidden; border: 1px solid rgba(255,255,255,0.1);"><img src="${url}" style="width: 100%; display: block; object-fit: cover;"></div>`;
        });
    } else {
        grid.innerHTML = '<div style="color: var(--text-dim); text-align: center; grid-column: 1 / -1; padding: 40px;">No screenshots available.</div>';
    }
    
    animateOpenModal(modal);
}

function closeAdminGallery() {
    animateCloseModal(document.getElementById('admin-gallery-modal'));
}

async function loadMessages() {
    if (!window.firebaseDb) return;
    
    try {
        const msgSnapshot = await window.firebaseDb.collection('messages').get();
        let data = [];
        msgSnapshot.forEach(doc => {
            data.push({ id: doc.id, ...doc.data() });
        });

        // Sort messages by created_at descending
        data.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
        
        const readMessages = JSON.parse(localStorage.getItem('read_messages') || '[]');
        currentMessages = data;
        
        const list = document.getElementById('messages-list');
        if (!list) return;
        list.innerHTML = '';
        
        data.forEach(msg => {
            const isRead = readMessages.includes(msg.id);
            msg.is_read = isRead;
            
            const date = msg.created_at ? new Date(msg.created_at).toLocaleDateString() : 'Recent';
            const unreadDot = isRead ? '' : '<div style="width: 8px; height: 8px; background: #ef4444; border-radius: 50%; display: inline-block; margin-right: 8px; box-shadow: 0 0 8px rgba(239,68,68,0.5);" title="Unread"></div>';
            const rowStyle = isRead ? '' : 'background: rgba(255,255,255,0.03);';
            list.innerHTML += `
                <tr style="${rowStyle}">
                    <td style="padding: 15px; white-space: nowrap;">${date}</td>
                    <td style="padding: 15px; font-weight: ${isRead ? 'normal' : '600'};">${unreadDot}${msg.name || 'Anonymous'}</td>
                    <td style="padding: 15px;">${msg.email || '-'}</td>
                    <td style="padding: 15px; max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: ${isRead ? 'var(--text-dim)' : 'white'};">${msg.message || ''}</td>
                    <td style="padding: 15px;">
                        <div style="display: flex; gap: 8px;">
                            <button class="btn-primary" style="padding: 5px 10px;" onclick="viewMessage('${msg.id}')">View</button>
                            <button class="btn-primary" style="background: transparent; border: 1px solid var(--danger); color: var(--danger); padding: 5px 10px;" onclick="deleteMessage('${msg.id}')">Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error("Error loading messages:", error);
    }
}

window.viewMessage = async function(id) {
    const msg = currentMessages.find(m => m.id === id);
    if (!msg) return;
    
    document.getElementById('view-message-date').textContent = msg.created_at ? new Date(msg.created_at).toLocaleString() : 'Recent';
    document.getElementById('view-message-name').textContent = msg.name;
    document.getElementById('view-message-email').textContent = msg.email;
    document.getElementById('view-message-content').textContent = msg.message;
    document.getElementById('view-message-reply-btn').href = `mailto:${msg.email}?subject=Reply to your inquiry on NexDV`;
    
    const modal = document.getElementById('view-message-modal');
    animateOpenModal(modal);
    
    if (!msg.is_read) {
        msg.is_read = true;
        const readMessages = JSON.parse(localStorage.getItem('read_messages') || '[]');
        if (!readMessages.includes(id)) {
            readMessages.push(id);
            localStorage.setItem('read_messages', JSON.stringify(readMessages));
        }
        loadMessages();
    }
}

window.closeViewMessage = function() {
    animateCloseModal(document.getElementById('view-message-modal'));
}

async function deleteMessage(id) {
    if (!window.firebaseDb) return;
    if(!confirm('Delete this message?')) return;
    
    try {
        await window.firebaseDb.collection('messages').doc(id).delete();
        showToast("Message deleted", "success");
        loadMessages();
    } catch (error) {
        showToast("Error deleting message: " + error.message, "error");
    }
}

function switchTab(tab) {
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    const targetNav = document.getElementById('nav-' + tab);
    if (targetNav) targetNav.classList.add('active');
    
    const tabs = ['pc', 'mobile', 'orders', 'users', 'footer', 'about', 'messages'];
    tabs.forEach(t => {
        const el = document.getElementById('tab-' + t);
        if (el) {
            if (t === tab) {
                el.style.display = 'block';
                el.animate([
                    { opacity: 0, transform: 'translateY(15px)' },
                    { opacity: 1, transform: 'translateY(0)' }
                ], {
                    duration: 400,
                    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                    fill: 'forwards'
                });
            } else {
                el.style.display = 'none';
            }
        }
    });
    if (tab === 'footer') renderFooterPreview();
    if (tab === 'about') renderAboutPreview();
    if (tab === 'orders') {
        loadOrderSettings();
        renderOrdersList();
    }
    if (tab === 'users') renderUsersList();
}

window.logout = function() {
    const modal = document.getElementById('logout-confirm-modal');
    if(modal) {
        animateOpenModal(modal);
        if(window.lucide) lucide.createIcons();
    } else {
        if(confirm("Are you sure you want to log out?")) {
            executeLogoutAction();
        }
    }
}

window.closeLogoutConfirm = function() {
    animateCloseModal(document.getElementById('logout-confirm-modal'));
}

window.executeLogoutAction = async function() {
    closeLogoutConfirm();
    try {
        if (window.firebaseAuth) {
            await window.firebaseAuth.signOut();
        }
        window.location.href = '../index.html';
    } catch(err) {
        console.error(err);
        showToast("Error logging out", "error");
        window.location.href = '../index.html';
    }
}

// Initial lucide icons rendering
document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) lucide.createIcons();
});
if (window.lucide) lucide.createIcons();

// --- Footer & About Page Settings Management ---
let footerConfigState = null;
let aboutConfigState = null;

function escAttr(val) {
    if (window.NexdvSiteSections) return window.NexdvSiteSections.escapeSiteHtml(val);
    return String(val || '').replace(/"/g, '&quot;');
}

async function loadFooterSettings() {
    if (!window.NexdvSiteSections) return;
    const S = window.NexdvSiteSections;
    footerConfigState = S.cloneConfig(S.DEFAULT_FOOTER_CONFIG);

    if (window.firebaseDb) {
        try {
            const docSnap = await window.firebaseDb.collection('software').doc(S.FOOTER_DOC_ID).get();
            if (docSnap.exists) {
                const raw = docSnap.data().description ? JSON.parse(docSnap.data().description) : docSnap.data();
                footerConfigState = S.normalizeFooterConfig(raw);
            }
        } catch (err) {
            console.error('Error loading footer settings:', err);
        }
    }
    populateFooterEditor();
}

function populateFooterEditor() {
    if (!footerConfigState || !window.NexdvSiteSections) return;
    const S = window.NexdvSiteSections;
    const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
    };
    setVal('footer-brand-name', footerConfigState.brand_name);
    setVal('footer-logo-url', footerConfigState.logo_url);
    setVal('footer-brand-desc', footerConfigState.brand_desc);
    setVal('footer-copyright', footerConfigState.copyright_text);

    const logoPreview = document.getElementById('footer-logo-preview');
    if (logoPreview) {
        logoPreview.src = S.resolveSiteAssetUrl(footerConfigState.logo_url || S.DEFAULT_FOOTER_CONFIG.logo_url, '../');
    }

    renderFooterSocialEditor();
    renderFooterColumnsEditor();
    renderFooterPreview();
}

function renderFooterPreview() {
    const previewEl = document.getElementById('footer-live-preview');
    if (!previewEl || !footerConfigState || !window.NexdvSiteSections) return;
    window.NexdvSiteSections.renderFooterInto(previewEl, footerConfigState, { basePath: '../', isPreview: true });
}

window.onFooterFieldInput = function () {
    if (!footerConfigState) return;
    footerConfigState.brand_name = document.getElementById('footer-brand-name')?.value || '';
    footerConfigState.logo_url = document.getElementById('footer-logo-url')?.value || '';
    footerConfigState.brand_desc = document.getElementById('footer-brand-desc')?.value || '';
    footerConfigState.copyright_text = document.getElementById('footer-copyright')?.value || '';

    const logoPreview = document.getElementById('footer-logo-preview');
    if (logoPreview && window.NexdvSiteSections) {
        logoPreview.src = window.NexdvSiteSections.resolveSiteAssetUrl(footerConfigState.logo_url || window.NexdvSiteSections.DEFAULT_FOOTER_CONFIG.logo_url, '../');
    }
    renderFooterPreview();
};

window.uploadFooterLogoFile = async function (input) {
    if (!input.files || !input.files[0]) return;
    try {
        showToast('Uploading footer logo...', 'success');
        const url = await window.uploadToImgBB(input.files[0]);
        footerConfigState.logo_url = url;
        const urlInput = document.getElementById('footer-logo-url');
        if (urlInput) urlInput.value = url;
        const logoPreview = document.getElementById('footer-logo-preview');
        if (logoPreview) logoPreview.src = url;
        renderFooterPreview();
        showToast('Footer logo uploaded!', 'success');
    } catch (err) {
        showToast('Upload failed: ' + err.message, 'error');
    } finally {
        input.value = '';
    }
};

function renderFooterSocialEditor() {
    const container = document.getElementById('footer-social-editor');
    if (!container || !footerConfigState) return;
    const platforms = ['facebook', 'whatsapp', 'mail', 'youtube', 'instagram', 'github', 'linkedin', 'phone', 'globe'];
    container.innerHTML = (footerConfigState.social_links || []).map((s, idx) => `
        <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap; background: rgba(255,255,255,0.03); padding: 12px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08);">
            <select class="premium-input" style="width: 150px; padding: 10px 12px !important;" onchange="updateFooterSocial(${idx}, 'icon', this.value)">
                ${platforms.map(p => `<option value="${p}" ${(s.icon || 'globe') === p ? 'selected' : ''} style="background:#0f172a; color:#fff;">${p.toUpperCase()}</option>`).join('')}
            </select>
            <input type="text" class="premium-input" style="flex: 1; min-width: 140px; padding: 10px 14px !important;" placeholder="Label (e.g. Facebook)" value="${escAttr(s.title)}" oninput="updateFooterSocial(${idx}, 'title', this.value)">
            <input type="text" class="premium-input" style="flex: 2; min-width: 220px; padding: 10px 14px !important;" placeholder="URL (https://... or mailto:...)" value="${escAttr(s.url)}" oninput="updateFooterSocial(${idx}, 'url', this.value)">
            <button class="btn-outline" onclick="removeFooterSocial(${idx})" style="padding: 10px 12px; border-color: rgba(239,68,68,0.4); color: #fca5a5;" title="Delete"><i data-lucide="trash-2" style="width: 15px; height: 15px;"></i></button>
        </div>
    `).join('');
    if (window.lucide) lucide.createIcons();
    if (window.NexdvSiteSections?.enhanceCustomSelects) {
        window.NexdvSiteSections.enhanceCustomSelects(container);
    }
}

window.updateFooterSocial = function (idx, field, val) {
    if (!footerConfigState?.social_links[idx]) return;
    footerConfigState.social_links[idx][field] = val;
    renderFooterPreview();
};

window.addFooterSocial = function () {
    if (!footerConfigState) return;
    footerConfigState.social_links.push({ title: 'Website', icon: 'globe', url: 'https://' });
    renderFooterSocialEditor();
    renderFooterPreview();
};

window.removeFooterSocial = function (idx) {
    if (!footerConfigState) return;
    footerConfigState.social_links.splice(idx, 1);
    renderFooterSocialEditor();
    renderFooterPreview();
};

function renderFooterColumnsEditor() {
    const container = document.getElementById('footer-columns-editor');
    if (!container || !footerConfigState) return;
    container.innerHTML = (footerConfigState.columns || []).map((col, colIdx) => `
        <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 18px; display: flex; flex-direction: column; gap: 12px;">
            <div style="display: flex; gap: 10px; align-items: center;">
                <input type="text" class="premium-input" style="flex: 1; padding: 10px 14px !important; font-weight: 600;" placeholder="Column Title" value="${escAttr(col.title)}" oninput="updateFooterColTitle(${colIdx}, this.value)">
                <button class="btn-outline" onclick="removeFooterColumn(${colIdx})" style="padding: 10px 12px; border-color: rgba(239,68,68,0.4); color: #fca5a5;" title="Delete Column"><i data-lucide="trash-2" style="width: 15px; height: 15px;"></i></button>
            </div>
            <div style="display: flex; flex-direction: column; gap: 10px;">
                ${(col.links || []).map((lnk, lnkIdx) => `
                    <div style="background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; padding: 10px; display: flex; flex-direction: column; gap: 8px;">
                        <div style="display: flex; gap: 8px; align-items: center;">
                            <input type="text" class="premium-input" style="flex: 1; padding: 8px 12px !important; font-size: 0.85rem !important;" placeholder="Link Text" value="${escAttr(lnk.label)}" oninput="updateFooterLink(${colIdx}, ${lnkIdx}, 'label', this.value)">
                            <button class="btn-outline" onclick="moveFooterLink(${colIdx}, ${lnkIdx}, -1)" style="padding: 6px 8px; border-color: rgba(255,255,255,0.15); color: var(--text-dim);" title="Move Up"><i data-lucide="chevron-up" style="width: 14px; height: 14px;"></i></button>
                            <button class="btn-outline" onclick="moveFooterLink(${colIdx}, ${lnkIdx}, 1)" style="padding: 6px 8px; border-color: rgba(255,255,255,0.15); color: var(--text-dim);" title="Move Down"><i data-lucide="chevron-down" style="width: 14px; height: 14px;"></i></button>
                            <button class="btn-outline" onclick="removeFooterLink(${colIdx}, ${lnkIdx})" style="padding: 6px 8px; border-color: rgba(239,68,68,0.4); color: #fca5a5;" title="Delete Link"><i data-lucide="x" style="width: 14px; height: 14px;"></i></button>
                        </div>
                        <input type="text" class="premium-input" style="width: 100%; padding: 8px 12px !important; font-size: 0.82rem !important;" placeholder="URL (e.g. pc.html or https://...)" value="${escAttr(lnk.url)}" oninput="updateFooterLink(${colIdx}, ${lnkIdx}, 'url', this.value)">
                        <div style="display: flex; gap: 16px; font-size: 0.78rem; color: var(--text-dim); align-items: center;">
                            <label style="display: inline-flex; align-items: center; gap: 6px; cursor: pointer;">
                                <input type="checkbox" ${lnk.highlight ? 'checked' : ''} onchange="updateFooterLink(${colIdx}, ${lnkIdx}, 'highlight', this.checked)"> Blue Highlight
                            </label>
                            <label style="display: inline-flex; align-items: center; gap: 6px; cursor: pointer;">
                                <input type="checkbox" ${lnk.new_tab ? 'checked' : ''} onchange="updateFooterLink(${colIdx}, ${lnkIdx}, 'new_tab', this.checked)"> New Tab
                            </label>
                        </div>
                    </div>
                `).join('')}
            </div>
            <button class="btn-outline" onclick="addFooterLink(${colIdx})" style="width: 100%; padding: 8px; font-size: 0.82rem; border-color: rgba(59,130,246,0.35); color: #93c5fd; display: inline-flex; justify-content: center; align-items: center; gap: 6px;"><i data-lucide="plus" style="width: 14px;"></i> Add Link to ${escAttr(col.title || 'Column')}</button>
        </div>
    `).join('');
    if (window.lucide) lucide.createIcons();
}

window.updateFooterColTitle = function (colIdx, val) {
    if (!footerConfigState?.columns[colIdx]) return;
    footerConfigState.columns[colIdx].title = val;
    renderFooterPreview();
};

window.addFooterColumn = function () {
    if (!footerConfigState) return;
    footerConfigState.columns.push({ title: 'New Column', links: [{ label: 'New Link', url: '#', highlight: false, new_tab: false }] });
    renderFooterColumnsEditor();
    renderFooterPreview();
};

window.removeFooterColumn = function (colIdx) {
    if (!footerConfigState) return;
    footerConfigState.columns.splice(colIdx, 1);
    renderFooterColumnsEditor();
    renderFooterPreview();
};

window.addFooterLink = function (colIdx) {
    if (!footerConfigState?.columns[colIdx]) return;
    footerConfigState.columns[colIdx].links.push({ label: 'New Link', url: '#', highlight: false, new_tab: false });
    renderFooterColumnsEditor();
    renderFooterPreview();
};

window.updateFooterLink = function (colIdx, lnkIdx, field, val) {
    const lnk = footerConfigState?.columns[colIdx]?.links[lnkIdx];
    if (!lnk) return;
    lnk[field] = val;
    renderFooterPreview();
};

window.removeFooterLink = function (colIdx, lnkIdx) {
    const col = footerConfigState?.columns[colIdx];
    if (!col) return;
    col.links.splice(lnkIdx, 1);
    renderFooterColumnsEditor();
    renderFooterPreview();
};

window.moveFooterLink = function (colIdx, lnkIdx, dir) {
    const links = footerConfigState?.columns[colIdx]?.links;
    if (!links) return;
    const nextIdx = lnkIdx + dir;
    if (nextIdx < 0 || nextIdx >= links.length) return;
    const temp = links[lnkIdx];
    links[lnkIdx] = links[nextIdx];
    links[nextIdx] = temp;
    renderFooterColumnsEditor();
    renderFooterPreview();
};

window.resetFooterDefaults = function () {
    if (!window.NexdvSiteSections) return;
    footerConfigState = window.NexdvSiteSections.cloneConfig(window.NexdvSiteSections.DEFAULT_FOOTER_CONFIG);
    populateFooterEditor();
    showToast('Footer reset to defaults (click Save to publish)', 'success');
};

window.saveFooterSettings = async function () {
    if (!window.firebaseDb || !window.NexdvSiteSections || !footerConfigState) return;
    const btn = document.getElementById('footer-save-btn');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i data-lucide="loader" class="spin" style="width:16px;"></i> Saving...';
        if (window.lucide) lucide.createIcons();
    }
    try {
        const S = window.NexdvSiteSections;
        await window.firebaseDb.collection('software').doc(S.FOOTER_DOC_ID).set({
            title: 'Site Footer Configuration',
            type: 'site_config',
            version: '1.0',
            short_description: 'Footer Settings',
            description: JSON.stringify(footerConfigState),
            updated_at: new Date().toISOString()
        }, { merge: true });
        showToast('Footer settings saved and published!', 'success');
    } catch (err) {
        showToast('Error saving footer settings: ' + err.message, 'error');
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i data-lucide="save" style="width:16px;"></i> Save Footer Settings';
            if (window.lucide) lucide.createIcons();
        }
    }
};

// --- About Page Settings Management ---
async function loadAboutSettings() {
    if (!window.NexdvSiteSections) return;
    const S = window.NexdvSiteSections;
    aboutConfigState = S.cloneConfig(S.DEFAULT_ABOUT_CONFIG);

    if (window.firebaseDb) {
        try {
            const docSnap = await window.firebaseDb.collection('software').doc(S.ABOUT_DOC_ID).get();
            if (docSnap.exists) {
                const raw = docSnap.data().description ? JSON.parse(docSnap.data().description) : docSnap.data();
                aboutConfigState = S.normalizeAboutConfig(raw);
            }
        } catch (err) {
            console.error('Error loading about settings:', err);
        }
    }
    populateAboutEditor();
}

function populateAboutEditor() {
    if (!aboutConfigState || !window.NexdvSiteSections) return;
    const S = window.NexdvSiteSections;
    const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
    };

    setVal('about-in-hero-badge', aboutConfigState.hero_badge);
    setVal('about-in-hero-title', aboutConfigState.hero_title);
    setVal('about-in-hero-highlight', aboutConfigState.hero_highlight);
    setVal('about-in-hero-subtitle', aboutConfigState.hero_subtitle);

    setVal('about-in-founder-badge', aboutConfigState.founder_badge);
    setVal('about-in-founder-name', aboutConfigState.founder_name);
    setVal('about-in-founder-image', aboutConfigState.founder_image);
    setVal('about-in-founder-bio', aboutConfigState.founder_bio);

    const founderPreview = document.getElementById('about-founder-preview');
    if (founderPreview) {
        founderPreview.src = S.resolveSiteAssetUrl(aboutConfigState.founder_image || S.DEFAULT_ABOUT_CONFIG.founder_image, '../');
    }

    setVal('about-in-phil-title', aboutConfigState.philosophy_title);
    setVal('about-in-phil-highlight', aboutConfigState.philosophy_highlight);
    setVal('about-in-phil-subtitle', aboutConfigState.philosophy_subtitle);

    setVal('about-in-mission-title', aboutConfigState.mission_title);
    setVal('about-in-mission-highlight', aboutConfigState.mission_highlight);
    setVal('about-in-mission-p1', aboutConfigState.mission_p1);
    setVal('about-in-mission-p2', aboutConfigState.mission_p2);

    setVal('about-in-footprint-title', aboutConfigState.footprint_title);
    setVal('about-in-footprint-image', aboutConfigState.footprint_image);
    setVal('about-in-footprint-desc', aboutConfigState.footprint_desc);

    setVal('about-in-contact-badge', aboutConfigState.contact_badge);
    setVal('about-in-contact-title', aboutConfigState.contact_title);
    setVal('about-in-contact-subtitle', aboutConfigState.contact_subtitle);

    setVal('about-in-cta-badge', aboutConfigState.cta_badge);
    setVal('about-in-cta-title', aboutConfigState.cta_title);
    setVal('about-in-cta-highlight', aboutConfigState.cta_highlight);
    setVal('about-in-cta-desc', aboutConfigState.cta_desc);
    setVal('about-in-cta-btn-text', aboutConfigState.cta_btn_text);
    setVal('about-in-cta-btn-link', aboutConfigState.cta_btn_link);

    renderAboutFounderLinksEditor();
    renderAboutValuesEditor();
    renderAboutMissionPointsEditor();
    renderAboutStatsEditor();
    renderAboutPreview();
}

function renderAboutPreview() {
    const previewEl = document.getElementById('about-live-preview');
    if (!previewEl || !aboutConfigState || !window.NexdvSiteSections) return;
    window.NexdvSiteSections.renderAboutInto(previewEl, aboutConfigState, { basePath: '../', isPreview: true });
    if (window.lucide) lucide.createIcons();
}

window.toggleAboutPreview = function (btn) {
    const previewEl = document.getElementById('about-live-preview');
    if (!previewEl) return;
    const isHidden = previewEl.style.display === 'none';
    previewEl.style.display = isHidden ? 'block' : 'none';
    if (btn) btn.textContent = isHidden ? 'Hide Preview' : 'Show Preview';
};

window.onAboutFieldInput = function () {
    if (!aboutConfigState) return;
    const getVal = (id) => document.getElementById(id)?.value || '';

    aboutConfigState.hero_badge = getVal('about-in-hero-badge');
    aboutConfigState.hero_title = getVal('about-in-hero-title');
    aboutConfigState.hero_highlight = getVal('about-in-hero-highlight');
    aboutConfigState.hero_subtitle = getVal('about-in-hero-subtitle');

    aboutConfigState.founder_badge = getVal('about-in-founder-badge');
    aboutConfigState.founder_name = getVal('about-in-founder-name');
    aboutConfigState.founder_image = getVal('about-in-founder-image');
    aboutConfigState.founder_bio = getVal('about-in-founder-bio');

    const founderPreview = document.getElementById('about-founder-preview');
    if (founderPreview && window.NexdvSiteSections) {
        founderPreview.src = window.NexdvSiteSections.resolveSiteAssetUrl(aboutConfigState.founder_image || window.NexdvSiteSections.DEFAULT_ABOUT_CONFIG.founder_image, '../');
    }

    aboutConfigState.philosophy_title = getVal('about-in-phil-title');
    aboutConfigState.philosophy_highlight = getVal('about-in-phil-highlight');
    aboutConfigState.philosophy_subtitle = getVal('about-in-phil-subtitle');

    aboutConfigState.mission_title = getVal('about-in-mission-title');
    aboutConfigState.mission_highlight = getVal('about-in-mission-highlight');
    aboutConfigState.mission_p1 = getVal('about-in-mission-p1');
    aboutConfigState.mission_p2 = getVal('about-in-mission-p2');

    aboutConfigState.footprint_title = getVal('about-in-footprint-title');
    aboutConfigState.footprint_image = getVal('about-in-footprint-image');
    aboutConfigState.footprint_desc = getVal('about-in-footprint-desc');

    aboutConfigState.contact_badge = getVal('about-in-contact-badge');
    aboutConfigState.contact_title = getVal('about-in-contact-title');
    aboutConfigState.contact_subtitle = getVal('about-in-contact-subtitle');

    aboutConfigState.cta_badge = getVal('about-in-cta-badge');
    aboutConfigState.cta_title = getVal('about-in-cta-title');
    aboutConfigState.cta_highlight = getVal('about-in-cta-highlight');
    aboutConfigState.cta_desc = getVal('about-in-cta-desc');
    aboutConfigState.cta_btn_text = getVal('about-in-cta-btn-text');
    aboutConfigState.cta_btn_link = getVal('about-in-cta-btn-link');

    renderAboutPreview();
};

window.uploadAboutImage = async function (input, target) {
    if (!input.files || !input.files[0]) return;
    try {
        showToast('Uploading image...', 'success');
        const url = await window.uploadToImgBB(input.files[0]);
        if (target === 'founder') {
            aboutConfigState.founder_image = url;
            const inEl = document.getElementById('about-in-founder-image');
            if (inEl) inEl.value = url;
            const prev = document.getElementById('about-founder-preview');
            if (prev) prev.src = url;
        } else if (target === 'footprint') {
            aboutConfigState.footprint_image = url;
            const inEl = document.getElementById('about-in-footprint-image');
            if (inEl) inEl.value = url;
        }
        renderAboutPreview();
        showToast('Image uploaded!', 'success');
    } catch (err) {
        showToast('Image upload failed: ' + err.message, 'error');
    } finally {
        input.value = '';
    }
};

function renderAboutFounderLinksEditor() {
    const container = document.getElementById('about-founder-links-editor');
    if (!container || !aboutConfigState) return;
    const icons = ['facebook', 'whatsapp', 'mail', 'globe', 'phone', 'linkedin', 'github', 'external-link'];
    container.innerHTML = (aboutConfigState.founder_links || []).map((b, idx) => `
        <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap; background: rgba(255,255,255,0.03); padding: 12px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08);">
            <select class="premium-input" style="width: 140px; padding: 9px 12px !important;" onchange="updateAboutFounderLink(${idx}, 'icon', this.value)">
                ${icons.map(ic => `<option value="${ic}" ${(b.icon || 'globe') === ic ? 'selected' : ''} style="background:#0f172a; color:#fff;">${ic}</option>`).join('')}
            </select>
            <select class="premium-input" style="width: 120px; padding: 9px 12px !important;" onchange="updateAboutFounderLink(${idx}, 'style', this.value)">
                <option value="outline" ${b.style !== 'primary' ? 'selected' : ''} style="background:#0f172a; color:#fff;">Outline</option>
                <option value="primary" ${b.style === 'primary' ? 'selected' : ''} style="background:#0f172a; color:#fff;">Primary</option>
            </select>
            <input type="text" class="premium-input" style="flex: 1; min-width: 140px; padding: 9px 12px !important;" placeholder="Button Label" value="${escAttr(b.label)}" oninput="updateAboutFounderLink(${idx}, 'label', this.value)">
            <input type="text" class="premium-input" style="flex: 2; min-width: 200px; padding: 9px 12px !important;" placeholder="URL" value="${escAttr(b.url)}" oninput="updateAboutFounderLink(${idx}, 'url', this.value)">
            <label style="display: inline-flex; align-items: center; gap: 5px; font-size: 0.78rem; color: var(--text-dim); cursor: pointer;">
                <input type="checkbox" ${b.new_tab ? 'checked' : ''} onchange="updateAboutFounderLink(${idx}, 'new_tab', this.checked)"> New Tab
            </label>
            <button class="btn-outline" onclick="removeAboutFounderLink(${idx})" style="padding: 9px 11px; border-color: rgba(239,68,68,0.4); color: #fca5a5;"><i data-lucide="trash-2" style="width: 14px; height: 14px;"></i></button>
        </div>
    `).join('');
    if (window.lucide) lucide.createIcons();
    if (window.NexdvSiteSections?.enhanceCustomSelects) {
        window.NexdvSiteSections.enhanceCustomSelects(container);
    }
}

window.updateAboutFounderLink = function (idx, field, val) {
    if (!aboutConfigState?.founder_links[idx]) return;
    aboutConfigState.founder_links[idx][field] = val;
    renderAboutPreview();
};
window.addAboutFounderLink = function () {
    aboutConfigState.founder_links.push({ label: 'Website', url: 'https://', icon: 'globe', style: 'outline', new_tab: true });
    renderAboutFounderLinksEditor();
    renderAboutPreview();
};
window.removeAboutFounderLink = function (idx) {
    aboutConfigState.founder_links.splice(idx, 1);
    renderAboutFounderLinksEditor();
    renderAboutPreview();
};

function renderAboutValuesEditor() {
    const container = document.getElementById('about-values-editor');
    if (!container || !aboutConfigState) return;
    const icons = ['cpu', 'shield-check', 'sparkles', 'zap', 'code', 'award', 'heart', 'layers', 'globe', 'check-circle'];
    const colors = ['blue', 'green', 'purple', 'amber'];
    container.innerHTML = (aboutConfigState.values || []).map((v, idx) => `
        <div style="background: rgba(255,255,255,0.03); padding: 14px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; gap: 10px;">
            <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                <select class="premium-input" style="width: 150px; padding: 9px 12px !important;" onchange="updateAboutValueCard(${idx}, 'icon', this.value)">
                    ${icons.map(ic => `<option value="${ic}" ${(v.icon || 'cpu') === ic ? 'selected' : ''} style="background:#0f172a; color:#fff;">${ic}</option>`).join('')}
                </select>
                <select class="premium-input" style="width: 120px; padding: 9px 12px !important;" onchange="updateAboutValueCard(${idx}, 'color', this.value)">
                    ${colors.map(c => `<option value="${c}" ${(v.color || 'blue') === c ? 'selected' : ''} style="background:#0f172a; color:#fff;">${c}</option>`).join('')}
                </select>
                <input type="text" class="premium-input" style="flex: 1; min-width: 180px; padding: 9px 12px !important;" placeholder="Card Title" value="${escAttr(v.title)}" oninput="updateAboutValueCard(${idx}, 'title', this.value)">
                <button class="btn-outline" onclick="removeAboutValueCard(${idx})" style="padding: 9px 11px; border-color: rgba(239,68,68,0.4); color: #fca5a5;"><i data-lucide="trash-2" style="width: 14px; height: 14px;"></i></button>
            </div>
            <textarea class="form-textarea" rows="2" style="width: 100%; padding: 9px 12px !important; font-size: 0.85rem !important;" placeholder="Description" oninput="updateAboutValueCard(${idx}, 'desc', this.value)">${escAttr(v.desc)}</textarea>
        </div>
    `).join('');
    if (window.lucide) lucide.createIcons();
    if (window.NexdvSiteSections?.enhanceCustomSelects) {
        window.NexdvSiteSections.enhanceCustomSelects(container);
    }
}

window.updateAboutValueCard = function (idx, field, val) {
    if (!aboutConfigState?.values[idx]) return;
    aboutConfigState.values[idx][field] = val;
    renderAboutPreview();
};
window.addAboutValueCard = function () {
    aboutConfigState.values.push({ icon: 'zap', color: 'blue', title: 'New Value', desc: 'Description here...' });
    renderAboutValuesEditor();
    renderAboutPreview();
};
window.removeAboutValueCard = function (idx) {
    aboutConfigState.values.splice(idx, 1);
    renderAboutValuesEditor();
    renderAboutPreview();
};

function renderAboutMissionPointsEditor() {
    const container = document.getElementById('about-mission-points-editor');
    if (!container || !aboutConfigState) return;
    container.innerHTML = (aboutConfigState.mission_points || []).map((pt, idx) => `
        <div style="display: flex; gap: 10px; align-items: center;">
            <input type="text" class="premium-input" style="flex: 1; padding: 9px 14px !important;" value="${escAttr(pt)}" oninput="updateAboutMissionPoint(${idx}, this.value)">
            <button class="btn-outline" onclick="removeAboutMissionPoint(${idx})" style="padding: 9px 11px; border-color: rgba(239,68,68,0.4); color: #fca5a5;"><i data-lucide="x" style="width: 14px; height: 14px;"></i></button>
        </div>
    `).join('');
    if (window.lucide) lucide.createIcons();
}

window.updateAboutMissionPoint = function (idx, val) {
    aboutConfigState.mission_points[idx] = val;
    renderAboutPreview();
};
window.addAboutMissionPoint = function () {
    aboutConfigState.mission_points.push('New Mission Highlight');
    renderAboutMissionPointsEditor();
    renderAboutPreview();
};
window.removeAboutMissionPoint = function (idx) {
    aboutConfigState.mission_points.splice(idx, 1);
    renderAboutMissionPointsEditor();
    renderAboutPreview();
};

function renderAboutStatsEditor() {
    const container = document.getElementById('about-stats-editor');
    if (!container || !aboutConfigState) return;
    const colors = ['blue', 'green', 'purple', 'amber', 'white'];
    container.innerHTML = (aboutConfigState.footprint_stats || []).map((st, idx) => `
        <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
            <input type="text" class="premium-input" style="width: 120px; padding: 9px 12px !important;" placeholder="Value (6+)" value="${escAttr(st.value)}" oninput="updateAboutStat(${idx}, 'value', this.value)">
            <input type="text" class="premium-input" style="flex: 1; min-width: 140px; padding: 9px 12px !important;" placeholder="Label (Products)" value="${escAttr(st.label)}" oninput="updateAboutStat(${idx}, 'label', this.value)">
            <select class="premium-input" style="width: 120px; padding: 9px 12px !important;" onchange="updateAboutStat(${idx}, 'color', this.value)">
                ${colors.map(c => `<option value="${c}" ${(st.color || 'blue') === c ? 'selected' : ''} style="background:#0f172a; color:#fff;">${c}</option>`).join('')}
            </select>
            <button class="btn-outline" onclick="removeAboutStat(${idx})" style="padding: 9px 11px; border-color: rgba(239,68,68,0.4); color: #fca5a5;"><i data-lucide="x" style="width: 14px; height: 14px;"></i></button>
        </div>
    `).join('');
    if (window.lucide) lucide.createIcons();
    if (window.NexdvSiteSections?.enhanceCustomSelects) {
        window.NexdvSiteSections.enhanceCustomSelects(container);
    }
}

window.updateAboutStat = function (idx, field, val) {
    if (!aboutConfigState?.footprint_stats[idx]) return;
    aboutConfigState.footprint_stats[idx][field] = val;
    renderAboutPreview();
};
window.addAboutStat = function () {
    aboutConfigState.footprint_stats.push({ value: '100%', label: 'Quality', color: 'blue' });
    renderAboutStatsEditor();
    renderAboutPreview();
};
window.removeAboutStat = function (idx) {
    aboutConfigState.footprint_stats.splice(idx, 1);
    renderAboutStatsEditor();
    renderAboutPreview();
};

window.resetAboutDefaults = function () {
    if (!window.NexdvSiteSections) return;
    aboutConfigState = window.NexdvSiteSections.cloneConfig(window.NexdvSiteSections.DEFAULT_ABOUT_CONFIG);
    populateAboutEditor();
    showToast('About page reset to defaults (click Save to publish)', 'success');
};

window.saveAboutSettings = async function () {
    if (!window.firebaseDb || !window.NexdvSiteSections || !aboutConfigState) return;
    const btn = document.getElementById('about-save-btn');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i data-lucide="loader" class="spin" style="width:16px;"></i> Saving...';
        if (window.lucide) lucide.createIcons();
    }
    try {
        const S = window.NexdvSiteSections;
        await window.firebaseDb.collection('software').doc(S.ABOUT_DOC_ID).set({
            title: 'Site About Page Configuration',
            type: 'site_config',
            version: '1.0',
            short_description: 'About Page Settings',
            description: JSON.stringify(aboutConfigState),
            updated_at: new Date().toISOString()
        }, { merge: true });
        showToast('About page settings saved and published!', 'success');
    } catch (err) {
        showToast('Error saving about settings: ' + err.message, 'error');
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i data-lucide="save" style="width:16px;"></i> Save About Page';
            if (window.lucide) lucide.createIcons();
        }
    }
};

// --- Orders & Customer Access Management ---
function setOrderSettingsStatus(msg, color) {
    const el = document.getElementById('orders-settings-status');
    if (!el) return;
    el.textContent = msg || '';
    el.style.color = color || 'var(--text-dim)';
}

function applyOrderSettingsToInputs(s) {
    const emailInput = document.getElementById('orders-notify-email');
    const gs = document.getElementById('orders-apps-script-url');
    const srv = document.getElementById('orders-emailjs-service');
    const tpl = document.getElementById('orders-emailjs-template');
    const pub = document.getElementById('orders-emailjs-public');
    if (emailInput && document.activeElement !== emailInput) emailInput.value = (s && s.notify_email) || 'info.nexdv@gmail.com';
    if (gs && document.activeElement !== gs) gs.value = (s && s.apps_script_url) || '';
    if (srv && document.activeElement !== srv) srv.value = (s && s.emailjs_service_id) || '';
    if (tpl && document.activeElement !== tpl) tpl.value = (s && s.emailjs_template_id) || '';
    if (pub && document.activeElement !== pub) pub.value = (s && s.emailjs_public_key) || '';
}

async function loadOrderSettings() {
    const emailInput = document.getElementById('orders-notify-email');
    if (!emailInput || !window.NexdvSiteSections) return;
    try {
        const localRaw = localStorage.getItem('nexdv_order_email_settings_v1');
        if (localRaw) applyOrderSettingsToInputs(JSON.parse(localRaw));
    } catch (e) {}

    const s = await window.NexdvSiteSections.getOrderEmailSettings(true);
    applyOrderSettingsToInputs(s);
    if (s && s.apps_script_url) {
        setOrderSettingsStatus('Google Apps Script Web App URL active & synced.', '#6ee7b7');
    } else if (s && s.emailjs_service_id) {
        setOrderSettingsStatus('EmailJS provider active & synced.', '#6ee7b7');
    } else {
        setOrderSettingsStatus('No Apps Script / EmailJS URL saved yet — using FormSubmit fallback.', '#fbbf24');
    }
}

window.saveOrderNotifyEmail = async function () {
    if (!window.firebaseDb || !window.NexdvSiteSections) return;
    const S = window.NexdvSiteSections;
    const emailInput = document.getElementById('orders-notify-email');
    const btn = document.getElementById('orders-email-save-btn');
    const email = (emailInput?.value || '').trim();
    const apps_script_url = (document.getElementById('orders-apps-script-url')?.value || '').trim();
    const emailjs_service_id = (document.getElementById('orders-emailjs-service')?.value || '').trim();
    const emailjs_template_id = (document.getElementById('orders-emailjs-template')?.value || '').trim();
    const emailjs_public_key = (document.getElementById('orders-emailjs-public')?.value || '').trim();
    if (!email) {
        showToast('Enter a notification email address.', 'error');
        return false;
    }
    if (apps_script_url && !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/i.test(apps_script_url)) {
        showToast('Warning: Google Apps Script URL must be the Web App URL ending in /exec', 'error');
    }

    if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }
    try {
        const currentSettings = await S.getOrderEmailSettings(true);
        const curUserEmail = (window.firebaseAuth?.currentUser?.email || '').trim().toLowerCase();
        const adminEmails = Array.from(new Set([
            ...(Array.isArray(currentSettings.admin_emails) ? currentSettings.admin_emails : []),
            ...(curUserEmail ? [curUserEmail] : [])
        ]));
        const settingsObj = {
            notify_email: email,
            apps_script_url,
            emailjs_service_id,
            emailjs_template_id,
            emailjs_public_key,
            admin_emails: adminEmails
        };
        try {
            localStorage.setItem('nexdv_order_email_settings_v1', JSON.stringify(settingsObj));
        } catch (e) {}

        await window.firebaseDb.collection('software').doc(S.ORDERS_CONFIG_DOC_ID).set({
            title: 'Site Orders Notification Configuration',
            type: 'site_config',
            version: '1.0',
            short_description: 'Order Email Settings',
            notify_email: email,
            apps_script_url,
            emailjs_service_id,
            emailjs_template_id,
            emailjs_public_key,
            admin_emails: adminEmails,
            description: JSON.stringify(settingsObj),
            updated_at: new Date().toISOString()
        }, { merge: true });
        await S.getOrderEmailSettings(true);
        setOrderSettingsStatus(
            apps_script_url ? 'Saved to Firebase & browser cache! Web App URL is active.' : 'Saved to Firebase.',
            '#6ee7b7'
        );
        showToast('Order email settings saved!', 'success');
        return true;
    } catch (err) {
        setOrderSettingsStatus('Cloud save failed (' + err.message + ') — check Firestore Rules permission for your admin email!', '#f87171');
        showToast('Failed to save email settings: ' + err.message, 'error');
        return false;
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Save Settings'; }
    }
};

window.sendTestOrderEmail = async function () {
    if (!window.NexdvSiteSections) return;
    const btn = document.getElementById('orders-email-test-btn');
    if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
    try {
        const liveOverride = {
            notify_email: (document.getElementById('orders-notify-email')?.value || '').trim(),
            apps_script_url: (document.getElementById('orders-apps-script-url')?.value || '').trim(),
            emailjs_service_id: (document.getElementById('orders-emailjs-service')?.value || '').trim(),
            emailjs_template_id: (document.getElementById('orders-emailjs-template')?.value || '').trim(),
            emailjs_public_key: (document.getElementById('orders-emailjs-public')?.value || '').trim()
        };
        await window.saveOrderNotifyEmail();
        const res = await window.NexdvSiteSections.sendOrderEmailNotification({
            id: 'TEST-' + Date.now(),
            software_title: 'Rupix PRO (Admin Test)',
            package_badge: 'STARTER',
            package_name: 'Starter Business',
            billing_label: 'Monthly',
            amount_paid: 'Rs. 2,500',
            customer_name: 'NexDV Verification Test',
            user_email: 'customer-test@nexdv.gleeze.com',
            phone: '+94 78 735 4843',
            payment_method: 'Bank Transfer',
            bank_name: 'BOC',
            sender_name: 'Test Customer',
            payment_date: new Date().toISOString().split('T')[0],
            payment_reference: 'TEST-REF-' + String(Date.now()).slice(-5),
            receipt_url: 'https://nexdv.gleeze.com/',
            created_at: new Date().toISOString()
        }, liveOverride);
        if (res && res.ok) {
            showToast(res.message || 'Test email sent!', res.provider === 'formsubmit' ? 'error' : 'success');
        } else {
            showToast('Email notice: ' + ((res && res.message) || 'Check browser/host domain (FormSubmit blocks file:// and localhost).'), 'error');
        }
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Test Email'; }
    }
};

window.setOrderFilter = function (filterKey, btnEl) {
    currentOrderFilter = filterKey || 'all';
    document.querySelectorAll('#orders-filter-pills .pc-filter-pill').forEach(p => {
        p.classList.toggle('active', p === btnEl);
    });
    renderOrdersList();
};

async function loadOrders() {
    if (!window.firebaseDb) return;
    try {
        const snap = await window.firebaseDb.collection('orders').get();
        const rows = [];
        snap.forEach(doc => rows.push({ id: doc.id, ...doc.data() }));
        rows.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
        currentOrders = rows;
        renderOrdersList();
        if (currentCustomers.length > 0) renderUsersList();

        const params = new URLSearchParams(window.location.search);
        const targetOrderId = params.get('orderId');
        if (targetOrderId) {
            const cardEl = document.getElementById('ord-card-' + targetOrderId);
            if (cardEl) {
                cardEl.style.boxShadow = '0 0 0 2px #34d399, 0 18px 45px rgba(16,185,129,0.28)';
                cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    } catch (err) {
        console.error('Error loading orders:', err);
    }
}

window.renderOrdersList = function () {
    const listEl = document.getElementById('orders-list');
    if (!listEl) return;

    const pendingCount = currentOrders.filter(o => (o.status || 'pending') === 'pending').length;
    const approvedCount = currentOrders.filter(o => o.status === 'approved').length;
    const rejectedCount = currentOrders.filter(o => o.status === 'rejected').length;

    const setStat = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
    setStat('stat-orders-total', currentOrders.length);
    setStat('stat-orders-pending', pendingCount);
    setStat('stat-orders-approved', approvedCount);
    setStat('stat-orders-rejected', rejectedCount);

    const badgeEl = document.getElementById('orders-pending-badge');
    if (badgeEl) {
        badgeEl.style.display = pendingCount > 0 ? 'inline-block' : 'none';
        badgeEl.textContent = String(pendingCount);
    }

    const q = (document.getElementById('orders-search-input')?.value || '').trim().toLowerCase();
    const filtered = currentOrders.filter(o => {
        const st = (o.status || 'pending').toLowerCase();
        if (currentOrderFilter !== 'all' && st !== currentOrderFilter) return false;
        if (!q) return true;
        const hay = [
            o.id, o.customer_name, o.user_email, o.phone, o.software_title,
            o.package_name, o.payment_method, o.bank_name, o.sender_name, o.payment_reference
        ].join(' ').toLowerCase();
        return hay.includes(q);
    });

    if (filtered.length === 0) {
        listEl.innerHTML = '<div class="glass-card" style="padding: 36px; text-align: center; color: var(--text-dim);">No matching orders found.</div>';
        return;
    }

    listEl.innerHTML = filtered.map(order => {
        const st = (order.status || 'pending').toLowerCase();
        const statusColor = st === 'approved' ? '#34d399' : (st === 'rejected' ? '#f87171' : '#fbbf24');
        const statusBg = st === 'approved' ? 'rgba(16,185,129,0.14)' : (st === 'rejected' ? 'rgba(239,68,68,0.14)' : 'rgba(245,158,11,0.14)');
        const statusLabel = st === 'approved' ? 'APPROVED — DOWNLOAD UNLOCKED' : (st === 'rejected' ? 'REJECTED' : 'PENDING VERIFICATION');
        const submittedAt = order.created_at ? new Date(order.created_at).toLocaleString() : 'Recent';
        const rejReason = order.rejection_reason || (st === 'rejected' ? order.admin_note : '');
        const rejImgs = Array.isArray(order.rejection_images) ? order.rejection_images : [];
        let matchedSwPkgDl = order.package_download_url || '';
        if (!matchedSwPkgDl) {
            const matchedSw = currentSoftware.find(s => s.id === order.software_id || (order.software_title && s.title && s.title.toLowerCase() === order.software_title.toLowerCase()));
            if (matchedSw) {
                const parsedSw = parseDescription(matchedSw.description);
                const pkgList = Array.isArray(parsedSw.pricing_plans) ? parsedSw.pricing_plans : [];
                const pkgMatch = pkgList.find(pl => pl.name && order.package_name && pl.name.trim().toLowerCase() === order.package_name.trim().toLowerCase());
                if (pkgMatch && pkgMatch.download_url) matchedSwPkgDl = pkgMatch.download_url;
            }
        }
        const feeBreakdown = order.software_fee
            ? `<div style="color: #fcd34d; font-size: 0.76rem; margin-top: 2px;">${order.software_fee_only ? 'One-Time Software Fee' : `Plan (${escAttr(order.plan_fee || '-')}) + Software Fee (${escAttr(order.software_fee)})`}</div>`
            : '';

        return `
            <div id="ord-card-${escAttr(order.id)}" class="glass-card" style="padding: 22px; border-radius: 18px; border: 1px solid ${st === 'approved' ? 'rgba(52,211,153,0.35)' : (st === 'rejected' ? 'rgba(248,113,113,0.35)' : 'rgba(251,191,36,0.35)')}; display: flex; flex-direction: column; gap: 14px;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap;">
                    <div>
                        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 4px;">
                            <span class="badge" style="margin: 0; font-size: 0.7rem;">${escAttr((order.package_badge || 'ORDER').toUpperCase())}</span>
                            <h3 style="margin: 0; font-size: 1.2rem; color: #fff;">${escAttr(order.software_title)} — ${escAttr(order.package_name)}</h3>
                        </div>
                        <div style="font-size: 0.82rem; color: var(--text-dim);">Order ID: <code>${escAttr(order.id)}</code> • ${escAttr(submittedAt)}${order.email_status_msg ? ` • <span style="color: ${order.email_status === 'sent' ? '#6ee7b7' : '#fbbf24'};">${escAttr(order.email_status_msg)}</span>` : ''}${order.customer_email_status_msg ? ` • <span style="color: ${order.customer_email_status === 'sent' ? '#93c5fd' : '#fca5a5'};">${escAttr(order.customer_email_status_msg)}</span>` : ''}</div>
                    </div>
                    <span style="padding: 5px 12px; border-radius: 999px; font-size: 0.74rem; font-weight: 700; background: ${statusBg}; color: ${statusColor}; border: 1px solid ${statusColor};">${statusLabel}</span>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 12px; padding: 14px; border-radius: 12px; background: rgba(0,0,0,0.28); border: 1px solid rgba(255,255,255,0.06); font-size: 0.84rem;">
                    <div><span style="color: var(--text-dim); font-size: 0.74rem; display: block;">Customer &amp; Account Email</span><strong style="color: #fff;">${escAttr(order.customer_name)}</strong><div style="color: #93c5fd;">${escAttr(order.user_email)}</div><div style="color: #cbd5e1;">${escAttr(order.phone)}</div></div>
                    <div><span style="color: var(--text-dim); font-size: 0.74rem; display: block;">Billing &amp; Amount Paid</span><strong style="color: #34d399; font-size: 1rem;">${escAttr(order.amount_paid)}</strong><div style="color: #cbd5e1;">${escAttr(order.billing_label)} cycle</div>${feeBreakdown}</div>
                    <div><span style="color: var(--text-dim); font-size: 0.74rem; display: block;">Payment Method &amp; Bank</span><strong style="color: #fff;">${escAttr(order.payment_method)}</strong><div style="color: #cbd5e1;">${escAttr(order.bank_name)} • Sender: ${escAttr(order.sender_name)}</div></div>
                    <div><span style="color: var(--text-dim); font-size: 0.74rem; display: block;">Reference ID &amp; Date</span><strong style="color: #93c5fd; font-family: monospace;">${escAttr(order.payment_reference)}</strong><div style="color: #cbd5e1;">Paid on: ${escAttr(order.payment_date)}</div></div>
                </div>

                ${(st === 'rejected' && (rejReason || rejImgs.length > 0)) ? `
                    <div style="padding: 12px 14px; border-radius: 12px; background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.28); font-size: 0.84rem;">
                        <div style="font-weight: 700; color: #fca5a5; margin-bottom: 4px;">Rejection Reason Shown to Customer:</div>
                        ${rejReason ? `<div style="color: #fecaca; line-height: 1.5; white-space: pre-wrap;">${escAttr(rejReason)}</div>` : ''}
                        ${rejImgs.length > 0 ? `
                            <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px;">
                                ${rejImgs.map((imgUrl, i) => `
                                    <a href="${escAttr(imgUrl)}" target="_blank" rel="noopener" style="display: inline-block; border-radius: 8px; overflow: hidden; border: 1px solid rgba(248,113,113,0.45);">
                                        <img src="${escAttr(imgUrl)}" alt="Rejection proof ${i + 1}" style="width: 68px; height: 52px; object-fit: cover; display: block;">
                                    </a>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                ` : ''}

                <div style="display: flex; gap: 14px; align-items: center; flex-wrap: wrap;">
                    ${order.receipt_url ? `
                        <a href="${escAttr(order.receipt_url)}" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: 12px; background: rgba(59,130,246,0.1); border: 1px solid rgba(59,130,246,0.3); text-decoration: none; color: #93c5fd; font-size: 0.82rem; font-weight: 600;">
                            <img src="${escAttr(order.receipt_url)}" alt="Receipt" style="width: 44px; height: 44px; border-radius: 8px; object-fit: cover;">
                            <span>Open Payment Receipt</span>
                        </a>
                    ` : ''}
                    <div style="flex: 1; min-width: 240px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 10px;">
                        <div>
                            <label style="display: block; font-size: 0.72rem; color: var(--text-dim); margin-bottom: 4px;">License Key (Optional)</label>
                            <input type="text" id="ord-key-${escAttr(order.id)}" class="premium-input" style="width: 100%; padding: 9px 12px !important; font-size: 0.82rem !important;" placeholder="Enter license key..." value="${escAttr(order.license_key || '')}">
                        </div>
                        <div>
                            <label style="display: block; font-size: 0.72rem; color: var(--text-dim); margin-bottom: 4px;">Admin Note / Reason for Customer</label>
                            <input type="text" id="ord-note-${escAttr(order.id)}" class="premium-input" style="width: 100%; padding: 9px 12px !important; font-size: 0.82rem !important;" placeholder="Optional note..." value="${escAttr(order.admin_note || '')}">
                        </div>
                        <div style="grid-column: 1 / -1;">
                            <label style="display: block; font-size: 0.72rem; color: #93c5fd; margin-bottom: 4px;">Package Download URL (Unlocks Only This Package)</label>
                            <input type="text" id="ord-dl-${escAttr(order.id)}" class="premium-input" style="width: 100%; padding: 9px 12px !important; font-size: 0.82rem !important;" placeholder="Optional — uses package or main app download link if empty" value="${escAttr(matchedSwPkgDl)}">
                        </div>
                    </div>
                </div>

                <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                    ${st !== 'approved' ? `
                        <button type="button" onclick="updateOrderStatus('${escAttr(order.id)}', 'approved')" class="btn-primary" style="width: auto; padding: 9px 16px; font-size: 0.84rem; background: linear-gradient(135deg, #059669, #10b981); border-color: #34d399;">
                            <i data-lucide="check-circle" style="width: 15px;"></i> Approve &amp; Email Customer
                        </button>
                    ` : `
                        <button type="button" onclick="updateOrderStatus('${escAttr(order.id)}', 'approved')" class="btn-outline" style="padding: 9px 15px; font-size: 0.84rem; border-color: rgba(52,211,153,0.45); color: #6ee7b7;">
                            <i data-lucide="save" style="width: 15px;"></i> Update Key / Note &amp; Re-email
                        </button>
                        <button type="button" onclick="updateOrderStatus('${escAttr(order.id)}', 'pending')" class="btn-outline" style="padding: 9px 15px; font-size: 0.84rem; border-color: rgba(251,191,36,0.45); color: #fcd34d;">
                            <i data-lucide="rotate-ccw" style="width: 15px;"></i> Revoke Access
                        </button>
                    `}
                    <button type="button" onclick="openRejectOrderModal('${escAttr(order.id)}')" class="btn-outline" style="padding: 9px 15px; font-size: 0.84rem; border-color: rgba(239,68,68,0.45); color: #fca5a5;">
                        <i data-lucide="x-circle" style="width: 15px;"></i> ${st === 'rejected' ? 'Edit Rejection &amp; Re-email' : 'Reject Order'}
                    </button>
                    ${order.phone ? `
                        <button type="button" onclick="notifyOrderCustomerWhatsApp('${escAttr(order.id)}')" class="btn-outline" style="padding: 9px 14px; font-size: 0.84rem; border-color: rgba(34,197,94,0.45); color: #86efac;">
                            <i data-lucide="message-circle" style="width: 15px;"></i> WhatsApp Customer
                        </button>
                    ` : ''}
                    <button type="button" onclick="deleteOrder('${escAttr(order.id)}')" class="btn-outline" style="padding: 9px 12px; font-size: 0.82rem; border-color: rgba(239,68,68,0.3); color: var(--text-dim); margin-left: auto;" title="Delete Order">
                        <i data-lucide="trash-2" style="width: 15px;"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
    if (window.lucide) lucide.createIcons();
};

window.notifyOrderCustomerWhatsApp = function (orderId) {
    const order = currentOrders.find(o => o.id === orderId);
    if (!order || !order.phone) return;
    let digits = String(order.phone).replace(/[^0-9]/g, '');
    if (digits.startsWith('0')) digits = '94' + digits.slice(1);
    const st = (order.status || 'pending').toLowerCase();
    const lines = [
        `Hi ${order.customer_name || 'Customer'},`,
        `Regarding your ${order.software_title || 'NexDV Software'} (${order.package_name || 'Plan'}) order (${order.id}):`
    ];
    if (st === 'approved') {
        lines.push(`Status: APPROVED - Your download is now unlocked!`);
        if (order.license_key) lines.push(`License Key: ${order.license_key}`);
        if (order.admin_note) lines.push(`Note: ${order.admin_note}`);
    } else if (st === 'rejected') {
        lines.push(`Status: REJECTED`);
        if (order.rejection_reason || order.admin_note) {
            lines.push(`Reason: ${order.rejection_reason || order.admin_note}`);
        }
    } else {
        lines.push(`Status: Pending verification`);
    }
    lines.push(`Check details & downloads: https://nexdv.gleeze.com/account.html#orders`);
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
};

window.updateOrderStatus = async function (orderId, nextStatus) {
    if (!window.firebaseDb) return;
    const orderObj = currentOrders.find(o => o.id === orderId) || { id: orderId };
    const licenseKey = (document.getElementById('ord-key-' + orderId)?.value || '').trim();
    const adminNote = (document.getElementById('ord-note-' + orderId)?.value || '').trim();
    const pkgDownloadUrl = (document.getElementById('ord-dl-' + orderId)?.value || '').trim();
    const unlock = nextStatus === 'approved';
    const nowIso = new Date().toISOString();

    try {
        const updatePayload = {
            status: nextStatus,
            download_unlocked: unlock,
            license_key: licenseKey,
            admin_note: adminNote,
            package_download_url: pkgDownloadUrl,
            updated_at: nowIso
        };
        if (unlock) {
            updatePayload.approved_at = nowIso;
        }
        await window.firebaseDb.collection('orders').doc(orderId).update(updatePayload);

        if (unlock && orderObj.user_email && window.NexdvSiteSections?.sendCustomerOrderStatusEmail) {
            const emailRes = await window.NexdvSiteSections.sendCustomerOrderStatusEmail(
                { ...orderObj, ...updatePayload },
                'approved',
                { license_key: licenseKey, admin_note: adminNote }
            );
            const customerEmailStatus = emailRes?.ok ? 'sent' : 'failed';
            const customerEmailMsg = emailRes?.ok
                ? `Customer email sent (${emailRes.provider || 'Gmail'})`
                : (emailRes?.needsProvider
                    ? 'Approved! Configure Google Apps Script URL above to auto-email customers.'
                    : `Approved, but email note: ${emailRes?.message || 'Send failed'}`);

            try {
                await window.firebaseDb.collection('orders').doc(orderId).update({
                    customer_email_status: customerEmailStatus,
                    customer_email_status_msg: emailRes?.ok ? `Status email sent to ${orderObj.user_email}` : (emailRes?.message || 'Customer email not sent')
                });
            } catch (e) {}

            showToast(
                emailRes?.ok
                    ? `Order approved, unlocked & email sent to ${orderObj.user_email}!`
                    : customerEmailMsg,
                emailRes?.ok ? 'success' : 'error'
            );
        } else {
            showToast(unlock ? 'Order approved & download unlocked for customer!' : `Order updated to ${nextStatus}`, 'success');
        }
        await loadOrders();
    } catch (err) {
        showToast('Failed to update order: ' + err.message, 'error');
    }
};

let rejectOrderTargetId = null;
let rejectOrderImagesState = [];

function revokeRejectOrderPreviews() {
    rejectOrderImagesState.forEach(item => {
        if (item.type === 'file' && item.previewUrl && item.previewUrl.startsWith('blob:')) {
            try { URL.revokeObjectURL(item.previewUrl); } catch (e) {}
        }
    });
}

function renderRejectOrderImagesPreview() {
    const grid = document.getElementById('reject-order-images-preview');
    if (!grid) return;
    if (rejectOrderImagesState.length === 0) {
        grid.innerHTML = '<div style="font-size: 0.78rem; color: var(--text-dim);">No proof/explanation images attached yet.</div>';
        return;
    }
    grid.innerHTML = rejectOrderImagesState.map((item, idx) => `
        <div style="position: relative; width: 92px; height: 74px; border-radius: 10px; overflow: hidden; border: 1px solid rgba(248,113,113,0.45); background: rgba(0,0,0,0.35);">
            <img src="${escAttr(item.previewUrl)}" alt="Rejection proof ${idx + 1}" style="width: 100%; height: 100%; object-fit: cover; display: block;">
            <button type="button" onclick="removeRejectOrderImage(${idx})" title="Remove image" style="position: absolute; top: 4px; right: 4px; width: 22px; height: 22px; border-radius: 50%; border: none; background: rgba(15,23,42,0.88); color: #fca5a5; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 800;">&times;</button>
        </div>
    `).join('');
}

window.openRejectOrderModal = function (orderId) {
    const order = currentOrders.find(o => o.id === orderId);
    if (!order) return;

    rejectOrderTargetId = orderId;
    revokeRejectOrderPreviews();
    const existingImgs = Array.isArray(order.rejection_images) ? order.rejection_images : [];
    rejectOrderImagesState = existingImgs.filter(Boolean).map(url => ({
        type: 'url',
        url,
        previewUrl: url,
        name: 'Existing image'
    }));

    const metaEl = document.getElementById('reject-order-meta');
    if (metaEl) {
        metaEl.textContent = `${order.software_title || 'Software'} (${order.package_name || 'Plan'}) • Customer: ${order.customer_name || 'User'} (${order.user_email || 'No email'})`;
    }
    const reasonEl = document.getElementById('reject-order-reason');
    if (reasonEl) {
        reasonEl.value = order.rejection_reason || document.getElementById('ord-note-' + orderId)?.value || order.admin_note || '';
    }
    const fileInput = document.getElementById('reject-order-images-input');
    if (fileInput) fileInput.value = '';
    const urlInput = document.getElementById('reject-order-image-url');
    if (urlInput) urlInput.value = '';
    const emailCb = document.getElementById('reject-order-send-email');
    if (emailCb) emailCb.checked = true;

    renderRejectOrderImagesPreview();
    const modal = document.getElementById('reject-order-modal');
    if (modal) {
        animateOpenModal(modal);
        if (window.lucide) lucide.createIcons();
    }
};

window.closeRejectOrderModal = function () {
    const modal = document.getElementById('reject-order-modal');
    if (modal) animateCloseModal(modal);
    revokeRejectOrderPreviews();
    rejectOrderImagesState = [];
    rejectOrderTargetId = null;
};

window.onRejectOrderFilesChange = function (input) {
    const files = Array.from(input?.files || []);
    if (!files.length) return;
    files.forEach(file => {
        if (!file.type.startsWith('image/')) return;
        const previewUrl = URL.createObjectURL(file);
        rejectOrderImagesState.push({ type: 'file', file, previewUrl, name: file.name });
    });
    input.value = '';
    renderRejectOrderImagesPreview();
};

window.addRejectOrderImageUrl = function () {
    const input = document.getElementById('reject-order-image-url');
    const url = (input?.value || '').trim();
    if (!url || !/^https?:\/\//i.test(url)) {
        showToast('Please enter a valid http/https image URL.', 'error');
        return;
    }
    rejectOrderImagesState.push({ type: 'url', url, previewUrl: url, name: 'External URL' });
    if (input) input.value = '';
    renderRejectOrderImagesPreview();
};

window.removeRejectOrderImage = function (idx) {
    const item = rejectOrderImagesState[idx];
    if (item && item.type === 'file' && item.previewUrl && item.previewUrl.startsWith('blob:')) {
        try { URL.revokeObjectURL(item.previewUrl); } catch (e) {}
    }
    rejectOrderImagesState.splice(idx, 1);
    renderRejectOrderImagesPreview();
};

window.confirmRejectOrder = async function () {
    if (!window.firebaseDb || !rejectOrderTargetId) return;
    const orderId = rejectOrderTargetId;
    const orderObj = currentOrders.find(o => o.id === orderId) || { id: orderId };
    const reason = (document.getElementById('reject-order-reason')?.value || '').trim();
    const sendEmail = document.getElementById('reject-order-send-email')?.checked !== false;
    const btn = document.getElementById('reject-order-confirm-btn');

    if (!reason) {
        showToast('Please enter a rejection reason so the customer knows why.', 'error');
        document.getElementById('reject-order-reason')?.focus();
        return;
    }

    const origBtnHtml = btn ? btn.innerHTML : '';
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span>Uploading Images &amp; Rejecting...</span>';
    }

    try {
        const uploadedUrls = [];
        for (const item of rejectOrderImagesState) {
            if (item.type === 'url' && item.url) {
                uploadedUrls.push(item.url);
            } else if (item.type === 'file' && item.file) {
                if (typeof window.uploadToImgBB !== 'function') {
                    throw new Error('Image uploader is unavailable.');
                }
                const url = await window.uploadToImgBB(item.file);
                if (url) uploadedUrls.push(url);
            }
        }

        const nowIso = new Date().toISOString();
        const updatePayload = {
            status: 'rejected',
            download_unlocked: false,
            admin_note: reason,
            rejection_reason: reason,
            rejection_images: uploadedUrls,
            rejected_at: nowIso,
            updated_at: nowIso
        };

        await window.firebaseDb.collection('orders').doc(orderId).update(updatePayload);

        let toastMsg = 'Order rejected with reason saved!';
        let toastType = 'success';

        if (sendEmail && orderObj.user_email && window.NexdvSiteSections?.sendCustomerOrderStatusEmail) {
            const emailRes = await window.NexdvSiteSections.sendCustomerOrderStatusEmail(
                { ...orderObj, ...updatePayload },
                'rejected',
                { admin_note: reason, rejection_reason: reason, rejection_images: uploadedUrls }
            );
            try {
                await window.firebaseDb.collection('orders').doc(orderId).update({
                    customer_email_status: emailRes?.ok ? 'sent' : 'failed',
                    customer_email_status_msg: emailRes?.ok ? `Rejection email sent to ${orderObj.user_email}` : (emailRes?.message || 'Customer email not sent')
                });
            } catch (e) {}

            if (emailRes?.ok) {
                toastMsg = `Order rejected & detailed email sent to ${orderObj.user_email}!`;
            } else {
                toastType = 'error';
                toastMsg = emailRes?.needsProvider
                    ? 'Order rejected in database, but configure Google Apps Script URL above to send customer emails.'
                    : `Order rejected, but email error: ${emailRes?.message || 'Failed'}`;
            }
        }

        closeRejectOrderModal();
        showToast(toastMsg, toastType);
        await loadOrders();
    } catch (err) {
        showToast('Failed to reject order: ' + err.message, 'error');
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = origBtnHtml;
            if (window.lucide) lucide.createIcons();
        }
    }
};

window.copyGoogleAppsScriptCode = async function () {
    const code = `function esc(str) {
  return String(str || '').replace(/[&<>"']/g, function(c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function row(label, valHtml) {
  return '<tr>' +
    '<td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;background:#f8fafc;color:#475569;font-size:13px;font-weight:700;width:36%;vertical-align:top;">' + esc(label) + '</td>' +
    '<td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;vertical-align:top;">' + valHtml + '</td>' +
  '</tr>';
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents || '{}');
    var senderName = data.from_name || 'NexDV Solutions';
    var replyTo = data.reply_to || 'info.nexdv@gmail.com';
    var to = data.to || data.to_email || 'info.nexdv@gmail.com';
    var subject = data.subject || (data.type === 'order_status_update' && data.order
      ? ('NexDV Solutions: ' + (String(data.status || data.order.status || '').toLowerCase() === 'approved' ? 'Order Approved' : 'Order Update') + ' - ' + (data.order.software_title || 'Software'))
      : (data.order ? ('New NexDV Order: ' + (data.order.software_title || 'Software')) : 'NexDV Solutions Notification'));
    var bodyText = data.message || '';
    var htmlBody = '';

    var mailAttachments = [];

    if (data.type === 'order_status_update' && data.order) {
      var o = data.order;
      var st = String(data.status || o.status || '').toLowerCase();
      var isApproved = st === 'approved';
      var accent = isApproved ? '#059669' : '#dc2626';
      var headingText = isApproved ? 'Your order is ready' : 'Update regarding your order';
      var rejImgs = Array.isArray(o.rejection_images) ? o.rejection_images : [];
      var imgsHtml = '';
      if (rejImgs.length > 0) {
        rejImgs.forEach(function(u, idx) {
          try {
            var resp = UrlFetchApp.fetch(u, { muteHttpExceptions: true });
            if (resp.getResponseCode() === 200) {
              mailAttachments.push(resp.getBlob().setName('proof-' + (idx + 1) + '.png'));
            }
          } catch (imgErr) {}
        });
        imgsHtml = '<div style="margin-top:8px;font-size:13px;color:#475569;"><strong>Reference image(s):</strong> Attached to this email (and visible in your Account Orders page).</div>';
      }
      var noteText = o.rejection_reason || o.admin_note || '';
      var custRows = '' +
        row('Order ID', esc(o.id)) +
        row('Software', esc(o.software_title) + ' (' + esc(o.package_name) + ' - ' + esc(o.billing_label) + ')') +
        row('Amount', esc(o.amount_paid)) +
        row('Method', esc(o.payment_method) + ' - ' + esc(o.bank_name)) +
        row('Reference ID', esc(o.payment_reference) + ' (' + esc(o.payment_date) + ')') +
        (o.license_key ? row('License Key', '<strong>' + esc(o.license_key) + '</strong>') : '');

      htmlBody = '<div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#0f172a;font-size:14px;line-height:1.6;">' +
        '<p style="margin-top:0;">Hi ' + esc(o.customer_name || 'Customer') + ',</p>' +
        '<p><strong style="color:' + accent + ';">' + esc(headingText) + '.</strong> ' + (isApproved
          ? 'Thank you for your order with NexDV Solutions. Your software access is now active in your account.'
          : 'We could not complete verification for this order yet. Please check the details below and resubmit when ready.') + '</p>' +
        '<table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;margin:14px 0;">' + custRows + '</table>' +
        (noteText ? '<div style="background:#f8fafc;border-left:4px solid ' + accent + ';padding:12px 14px;margin:14px 0;"><strong>' + (isApproved ? 'Note:' : 'Reason:') + '</strong><div style="margin-top:4px;white-space:pre-wrap;">' + esc(noteText) + '</div>' + imgsHtml + '</div>' : imgsHtml) +
        '<p style="margin:18px 0 8px 0;">Please visit the NexDV Solutions website and open <strong>Account &rarr; My Orders</strong> to view status and access your software.</p>' +
        '<p style="color:#64748b;font-size:13px;margin-top:18px;">Best regards,<br>' + esc(senderName) + '<br>' + esc(replyTo) + '</p>' +
      '</div>';
    } else if (data.order) {
      var ord = data.order;
      var adminUrl = data.admin_orders_url || ('https://nexdv.gleeze.com/admin/dashboard.html?tab=orders&orderId=' + encodeURIComponent(ord.id || ''));
      var digitsPhone = String(ord.phone || '').replace(/[^0-9]/g, '');
      var waUrl = digitsPhone ? ('https://wa.me/' + digitsPhone) : '';
      var receiptIsImg = Boolean(ord.receipt_url && /\\.(png|jpe?g|webp|gif)(\\?|$)|ibb\\.co/i.test(String(ord.receipt_url)));

      var ordRows = '' +
        row('Order ID', '<code>' + esc(ord.id || 'Pending') + '</code>') +
        row('Software &amp; Plan', '<strong>' + esc(ord.software_title) + '</strong> &mdash; ' + esc(ord.package_name) + ' (' + esc(ord.package_badge || 'PLAN') + ')') +
        row('Billing &amp; Amount', '<strong style="color:#059669;font-size:15px;">' + esc(ord.amount_paid) + '</strong> (' + esc(ord.billing_label || 'One-Time') + ')') +
        row('Customer Name', '<strong>' + esc(ord.customer_name) + '</strong>') +
        row('Logged-in Email', '<a href="mailto:' + esc(ord.user_email) + '" style="color:#2563eb;">' + esc(ord.user_email) + '</a>') +
        row('WhatsApp / Phone', esc(ord.phone)) +
        row('Payment Method', '<strong>' + esc(ord.payment_method) + '</strong>') +
        row('Bank / Payment App', esc(ord.bank_name) + ' &bull; Sender: ' + esc(ord.sender_name)) +
        row('Reference / Tx ID', '<code style="background:#eff6ff;color:#1d4ed8;padding:3px 8px;border-radius:4px;font-weight:700;">' + esc(ord.payment_reference) + '</code>') +
        row('Payment Date', esc(ord.payment_date)) +
        row('Submitted At', esc(ord.created_at || 'Just now'));

      htmlBody = '<div style="font-family:Arial,sans-serif;max-width:650px;margin:0 auto;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;background:#ffffff;color:#0f172a;">' +
        '<div style="background:linear-gradient(135deg,#07090f,#0f172a);padding:22px 24px;color:#ffffff;">' +
          '<div style="font-size:11px;letter-spacing:1.4px;font-weight:700;color:#34d399;text-transform:uppercase;">NEW ORDER PENDING VERIFICATION</div>' +
          '<h2 style="margin:6px 0 0 0;font-size:20px;">' + esc(ord.software_title || 'NexDV Software') + ' &mdash; ' + esc(ord.amount_paid || '') + '</h2>' +
        '</div>' +
        '<div style="padding:22px 24px;font-size:14px;line-height:1.55;">' +
          '<table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;margin-bottom:18px;">' + ordRows + '</table>' +
          (ord.receipt_url
            ? '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px;margin-bottom:18px;">' +
                '<div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:8px;">PAYMENT RECEIPT / SLIP</div>' +
                (receiptIsImg ? '<a href="' + esc(ord.receipt_url) + '" target="_blank"><img src="' + esc(ord.receipt_url) + '" alt="Receipt" style="max-width:100%;max-height:260px;border-radius:8px;border:1px solid #cbd5e1;display:block;margin-bottom:10px;"></a>' : '') +
                '<a href="' + esc(ord.receipt_url) + '" target="_blank" style="color:#2563eb;font-weight:700;text-decoration:none;">Open Full Receipt Image &rarr;</a>' +
              '</div>'
            : '') +
          '<div style="margin-top:20px;">' +
            '<a href="' + esc(adminUrl) + '" style="display:inline-block;background:#059669;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:9px;margin:0 10px 10px 0;">Approve / Review Order in Admin &rarr;</a>' +
            (waUrl ? '<a href="' + esc(waUrl) + '" style="display:inline-block;background:#0f172a;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:9px;margin:0 0 10px 0;">Chat on WhatsApp</a>' : '') +
          '</div>' +
        '</div>' +
      '</div>';
    }

    var mailOpts = {
      name: senderName,
      replyTo: replyTo
    };
    if (htmlBody) mailOpts.htmlBody = htmlBody;
    if (mailAttachments.length > 0) mailOpts.attachments = mailAttachments;

    try {
      GmailApp.sendEmail(to, subject, bodyText || 'NexDV Solutions Notification', mailOpts);
    } catch (gmailErr) {
      if (htmlBody) mailOpts.htmlBody = htmlBody;
      MailApp.sendEmail({
        to: to,
        name: senderName,
        replyTo: replyTo,
        subject: subject,
        body: bodyText || 'NexDV Solutions Notification',
        htmlBody: htmlBody || undefined,
        attachments: mailAttachments.length > 0 ? mailAttachments : undefined
      });
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: err.message })).setMimeType(ContentService.MimeType.JSON);
  }
}`;

    try {
        await navigator.clipboard.writeText(code);
        showToast('Google Apps Script code copied! Paste it at script.google.com under info.nexdv@gmail.com.', 'success');
    } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = code;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            showToast('Google Apps Script code copied!', 'success');
        } catch (err) {
            showToast('Copy failed — please copy from our instructions.', 'error');
        }
        document.body.removeChild(ta);
    }
};

window.deleteOrder = async function (orderId) {
    if (!window.firebaseDb) return;
    if (!confirm('Delete this order record permanently?')) return;
    try {
        await window.firebaseDb.collection('orders').doc(orderId).delete();
        showToast('Order deleted', 'success');
        await loadOrders();
    } catch (err) {
        showToast('Failed to delete order: ' + err.message, 'error');
    }
};

async function loadCustomers() {
    if (!window.firebaseDb) return;
    try {
        const snap = await window.firebaseDb.collection('customers').get();
        const rows = [];
        snap.forEach(doc => rows.push({ id: doc.id, ...doc.data() }));
        rows.sort((a, b) => new Date(b.last_login_at || b.created_at || 0) - new Date(a.last_login_at || a.created_at || 0));
        currentCustomers = rows;
        renderUsersList();
    } catch (err) {
        console.error('Error loading customers:', err);
    }
}

window.renderUsersList = function () {
    const listEl = document.getElementById('users-list');
    if (!listEl) return;

    const q = (document.getElementById('users-search-input')?.value || '').trim().toLowerCase();
    const filtered = currentCustomers.filter(u => {
        if (!q) return true;
        return [u.display_name, u.email, u.phone, u.business_name, u.uid].join(' ').toLowerCase().includes(q);
    });

    if (filtered.length === 0) {
        listEl.innerHTML = '<div class="glass-card" style="padding: 36px; text-align: center; color: var(--text-dim); grid-column: 1 / -1;">No customer logins recorded yet.</div>';
        return;
    }

    const appList = currentSoftware.filter(s => (s.type || '').toLowerCase() !== 'site_config');

    listEl.innerHTML = filtered.map(u => {
        const name = u.display_name || (u.email ? u.email.split('@')[0] : 'Customer');
        const initial = (name.charAt(0) || 'U').toUpperCase();
        const userOrders = currentOrders.filter(o => o.user_uid === u.uid || (u.email && o.user_email === u.email.toLowerCase()));
        const approvedCnt = userOrders.filter(o => o.status === 'approved').length;
        const pendingCnt = userOrders.filter(o => o.status === 'pending').length;
        const grantedIds = Array.isArray(u.granted_software_ids) ? u.granted_software_ids : [];
        const lastLogin = u.last_login_at ? new Date(u.last_login_at).toLocaleString() : 'N/A';

        const grantChipsHtml = appList.map(sw => {
            const isGranted = grantedIds.includes(sw.id);
            return `
                <button type="button" onclick="toggleCustomerSoftwareGrant('${escAttr(u.id)}', '${escAttr(sw.id)}', ${!isGranted})"
                    style="padding: 5px 10px; border-radius: 999px; font-size: 0.74rem; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; background: ${isGranted ? 'rgba(16,185,129,0.18)' : 'rgba(255,255,255,0.04)'}; border: 1px solid ${isGranted ? 'rgba(52,211,153,0.5)' : 'rgba(255,255,255,0.12)'}; color: ${isGranted ? '#6ee7b7' : '#94a3b8'};">
                    <i data-lucide="${isGranted ? 'check' : 'plus'}" style="width: 12px; height: 12px;"></i>
                    <span>${escAttr(sw.title)}</span>
                </button>
            `;
        }).join('');

        return `
            <div class="glass-card" style="padding: 20px; border-radius: 18px; display: flex; flex-direction: column; gap: 12px;">
                <div style="display: flex; align-items: center; gap: 12px;">
                    <div style="width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg, #2563eb, #10b981); display: flex; align-items: center; justify-content: center; font-weight: 800; color: #fff; flex-shrink: 0;">${escAttr(initial)}</div>
                    <div style="min-width: 0; flex: 1;">
                        <div style="font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escAttr(name)}</div>
                        <div style="font-size: 0.82rem; color: #93c5fd; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escAttr(u.email)}</div>
                    </div>
                    <span class="badge" style="margin: 0; font-size: 0.65rem;">${u.login_count || 1} logins</span>
                </div>

                <div style="font-size: 0.8rem; color: var(--text-dim); display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 10px 12px; background: rgba(0,0,0,0.25); border-radius: 10px;">
                    <div>Phone: <span style="color: #fff;">${escAttr(u.phone || '-')}</span></div>
                    <div>Business: <span style="color: #fff;">${escAttr(u.business_name || '-')}</span></div>
                    <div style="grid-column: 1 / -1;">Last Login: <span style="color: #cbd5e1;">${escAttr(lastLogin)}</span></div>
                    <div style="grid-column: 1 / -1;">Orders: <strong style="color: #fff;">${userOrders.length}</strong> (<span style="color: #34d399;">${approvedCnt} approved</span>, <span style="color: #fbbf24;">${pendingCnt} pending</span>)</div>
                </div>

                <div>
                    <div style="font-size: 0.74rem; color: var(--text-dim); margin-bottom: 6px; font-weight: 600;">Direct Download Access Grants (Click to Toggle):</div>
                    <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                        ${grantChipsHtml || '<span style="font-size: 0.78rem; color: var(--text-dim);">No software items loaded yet.</span>'}
                    </div>
                </div>
            </div>
        `;
    }).join('');
    if (window.lucide) lucide.createIcons();
};

window.toggleCustomerSoftwareGrant = async function (uid, softwareId, shouldGrant) {
    if (!window.firebaseDb) return;
    const cust = currentCustomers.find(c => c.id === uid);
    if (!cust) return;
    const current = Array.isArray(cust.granted_software_ids) ? [...cust.granted_software_ids] : [];
    const next = shouldGrant
        ? Array.from(new Set([...current, softwareId]))
        : current.filter(id => id !== softwareId);
    try {
        await window.firebaseDb.collection('customers').doc(uid).update({
            granted_software_ids: next,
            updated_at: new Date().toISOString()
        });
        cust.granted_software_ids = next;
        renderUsersList();
        showToast(shouldGrant ? 'Direct download access granted!' : 'Download access revoked!', 'success');
    } catch (err) {
        showToast('Failed to update access: ' + err.message, 'error');
    }
};

async function ensureAdminEmailRegistered(user) {
    if (!user || !user.email || !window.firebaseDb || !window.NexdvSiteSections) return;
    const S = window.NexdvSiteSections;
    const email = user.email.trim().toLowerCase();
    try {
        const currentSettings = await S.getOrderEmailSettings(true);
        const list = Array.isArray(currentSettings.admin_emails) ? currentSettings.admin_emails : [];
        if (!list.includes(email)) {
            const nextList = Array.from(new Set([...list, email]));
            await window.firebaseDb.collection('software').doc(S.ORDERS_CONFIG_DOC_ID).set({
                title: 'Site Orders Notification Configuration',
                type: 'site_config',
                version: '1.0',
                short_description: 'Order Email Settings',
                description: JSON.stringify({
                    notify_email: currentSettings.notify_email || 'info.nexdv@gmail.com',
                    apps_script_url: currentSettings.apps_script_url || '',
                    emailjs_service_id: currentSettings.emailjs_service_id || '',
                    emailjs_template_id: currentSettings.emailjs_template_id || '',
                    emailjs_public_key: currentSettings.emailjs_public_key || '',
                    admin_emails: nextList
                }),
                updated_at: new Date().toISOString()
            }, { merge: true });
            await S.getOrderEmailSettings(true);
        }
        const custRef = window.firebaseDb.collection('customers').doc(user.uid);
        const custSnap = await custRef.get();
        if (custSnap.exists && custSnap.data().role !== 'admin') {
            await custRef.set({ role: 'admin', updated_at: new Date().toISOString() }, { merge: true });
        }
    } catch (e) {}
}

// Authentication check & initial load
if (window.firebaseAuth) {
    window.firebaseAuth.onAuthStateChanged(async (user) => {
        if (!user) {
            window.location.href = 'index.html';
        } else {
            if (window.firebaseDb) {
                try {
                    if (window.NexdvSiteSections?.checkIsAdminAccount) {
                        const res = await window.NexdvSiteSections.checkIsAdminAccount(user);
                        if (res.isCustomerOnly) {
                            await window.firebaseAuth.signOut();
                            window.location.href = '../account.html';
                            return;
                        }
                    } else {
                        const custSnap = await window.firebaseDb.collection('customers').doc(user.uid).get();
                        if (custSnap.exists && custSnap.data().role === 'customer') {
                            await window.firebaseAuth.signOut();
                            window.location.href = '../account.html';
                            return;
                        }
                    }
                    loadOrderSettings().then(() => ensureAdminEmailRegistered(user));
                } catch (e) {}
            } else {
                loadOrderSettings();
            }
            loadSoftware();
            loadMessages();
            loadOrders();
            loadCustomers();
            loadFooterSettings();
            loadAboutSettings();
            const initTab = new URLSearchParams(window.location.search).get('tab');
            if (initTab) switchTab(initTab);
        }
    });
} else {
    // Fallback load
    loadSoftware();
    loadMessages();
    loadOrders();
    loadCustomers();
    loadOrderSettings();
    loadFooterSettings();
    loadAboutSettings();
    const initTab = new URLSearchParams(window.location.search).get('tab');
    if (initTab) switchTab(initTab);
}
