(function () {
    let authMode = 'login';
    let currentUserObj = null;

    function S() {
        return window.NexdvSiteSections;
    }

    function esc(v) {
        return S() ? S().escapeSiteHtml(v) : String(v || '');
    }

    window.setAccountAuthMode = function (mode) {
        authMode = mode === 'register' ? 'register' : 'login';
        const isReg = authMode === 'register';
        const regFields = document.getElementById('acc-reg-fields');
        const heading = document.getElementById('acc-auth-heading');
        const sub = document.getElementById('acc-auth-sub');
        const submitBtn = document.getElementById('acc-auth-submit');
        const tabLogin = document.getElementById('acc-tab-login');
        const tabReg = document.getElementById('acc-tab-register');
        const forgotBtn = document.getElementById('acc-forgot-btn');

        if (regFields) regFields.style.display = isReg ? 'flex' : 'none';
        const nameIn = document.getElementById('acc-in-name');
        const phoneIn = document.getElementById('acc-in-phone');
        if (nameIn) nameIn.required = isReg;
        if (phoneIn) phoneIn.required = isReg;

        if (heading) heading.textContent = isReg ? 'Create Your Account' : 'Sign In to Your Account';
        if (sub) {
            sub.textContent = isReg
                ? 'Register with your email to purchase paid software and track your order downloads.'
                : 'Sign in with your email to purchase software, track order verification, and access unlocked downloads.';
        }
        if (submitBtn) {
            submitBtn.innerHTML = isReg
                ? '<i data-lucide="user-plus" style="width: 17px;"></i> <span>Create Account</span>'
                : '<i data-lucide="log-in" style="width: 17px;"></i> <span>Sign In</span>';
        }
        if (tabLogin) tabLogin.classList.toggle('active', !isReg);
        if (tabReg) tabReg.classList.toggle('active', isReg);
        if (forgotBtn) forgotBtn.style.display = isReg ? 'none' : 'inline-block';
        if (window.lucide) lucide.createIcons();
    };

    window.switchAccountPanel = function (panel) {
        const isOrders = panel !== 'profile';
        const ordersPanel = document.getElementById('acc-panel-orders');
        const profilePanel = document.getElementById('acc-panel-profile');
        const btnOrders = document.getElementById('acc-panel-btn-orders');
        const btnProfile = document.getElementById('acc-panel-btn-profile');

        if (ordersPanel) ordersPanel.style.display = isOrders ? 'block' : 'none';
        if (profilePanel) profilePanel.style.display = isOrders ? 'none' : 'block';
        if (btnOrders) btnOrders.classList.toggle('active', isOrders);
        if (btnProfile) btnProfile.classList.toggle('active', !isOrders);
    };

    window.sendAccountPasswordReset = async function (fromProfile) {
        const email = fromProfile
            ? (currentUserObj && currentUserObj.email)
            : (document.getElementById('acc-in-email')?.value || '').trim();
        const msgEl = document.getElementById(fromProfile ? 'acc-prof-status' : 'acc-auth-msg');
        if (!email) {
            if (msgEl) {
                msgEl.style.display = 'block';
                msgEl.style.color = '#fbbf24';
                msgEl.textContent = 'Enter your email address first, then click Forgot password.';
            }
            return;
        }
        try {
            await window.firebaseAuth.sendPasswordResetEmail(email);
            if (msgEl) {
                msgEl.style.display = 'block';
                msgEl.style.color = '#34d399';
                msgEl.textContent = `Password reset email sent to ${email}. Check your inbox.`;
            }
        } catch (err) {
            if (msgEl) {
                msgEl.style.display = 'block';
                msgEl.style.color = '#f87171';
                msgEl.textContent = err.message || 'Could not send reset email.';
            }
        }
    };

    window.signInCustomerWithGoogle = async function () {
        if (!S()) return;
        const msgEl = document.getElementById('acc-auth-msg');
        if (msgEl) msgEl.style.display = 'none';
        try {
            await S().signInWithGoogleCustomer();
            const redirectTarget = new URLSearchParams(window.location.search).get('redirect');
            if (redirectTarget && !redirectTarget.startsWith('http')) {
                window.location.href = redirectTarget;
            }
        } catch (err) {
            if (msgEl) {
                msgEl.style.display = 'block';
                msgEl.style.color = '#f87171';
                msgEl.textContent = err.message || 'Google sign-in failed.';
            }
        }
    };

    window.uploadCustomerAvatar = async function (input) {
        const file = input && input.files && input.files[0];
        if (!file || !currentUserObj || !S()) return;
        const statusEl = document.getElementById('acc-prof-status');
        try {
            if (!window.uploadToImgBB) throw new Error('Image upload unavailable');
            const url = await window.uploadToImgBB(file);
            if (currentUserObj.updateProfile) {
                await currentUserObj.updateProfile({ photoURL: url });
            }
            const updatedProfile = await S().upsertCustomerProfile(currentUserObj, { photo_url: url });
            if (window.__nexdvRefreshNavAvatar) {
                window.__nexdvRefreshNavAvatar(currentUserObj, updatedProfile);
            }
            await window.refreshCustomerPortal();
            if (statusEl) {
                statusEl.style.display = 'block';
                statusEl.style.color = '#34d399';
                statusEl.textContent = 'Profile picture updated!';
            }
        } catch (err) {
            if (statusEl) {
                statusEl.style.display = 'block';
                statusEl.style.color = '#f87171';
                statusEl.textContent = 'Avatar upload failed: ' + (err.message || '');
            }
        } finally {
            input.value = '';
        }
    };

    window.logoutCustomerAccount = async function () {
        if (!window.firebaseAuth) return;
        try { localStorage.removeItem('nexdv_cached_auth_v1'); } catch (e) {}
        await window.firebaseAuth.signOut();
    };

    async function loadSoftwareLookupMap() {
        const map = new Map();
        const allList = [];
        if (!window.firebaseDb) return { map, allList };
        try {
            const snap = await window.firebaseDb.collection('software').get();
            snap.forEach(doc => {
                const d = { id: doc.id, ...doc.data() };
                if ((d.type || '').toLowerCase() === 'site_config') return;
                allList.push(d);
                map.set(doc.id, d);
                if (d.title) map.set('title:' + d.title.trim().toLowerCase(), d);
            });
        } catch (e) {}
        return { map, allList };
    }

    function parseSoftwareMeta(appDoc, allSoftwareList) {
        if (!appDoc) return { downloadUrl: '', bonusUrl: '', bonusTitle: '', pricingPlans: [] };
        let parsed = {};
        try {
            parsed = typeof appDoc.description === 'string' ? JSON.parse(appDoc.description) : (appDoc.description || {});
        } catch (e) {}
        const downloadUrl = S().isValidDownloadUrl(parsed.download_link) ? parsed.download_link : '';
        const pricingPlans = S().getEffectivePricingPlans ? S().getEffectivePricingPlans(appDoc.title || '', parsed) : [];
        const resolvedBonus = parsed.included_app ? S().resolveIncludedApp(parsed.included_app, allSoftwareList, []) : null;
        const bonusUrl = resolvedBonus && S().isValidDownloadUrl(resolvedBonus.download_link) ? resolvedBonus.download_link : '';
        return {
            downloadUrl,
            pricingPlans,
            bonusUrl,
            bonusTitle: (resolvedBonus && resolvedBonus.title) || ''
        };
    }

    window.refreshCustomerPortal = async function () {
        if (!currentUserObj || !S()) return;
        const ordersListEl = document.getElementById('acc-orders-list');
        const grantsWrapEl = document.getElementById('acc-direct-grants-wrap');
        if (!ordersListEl) return;

        ordersListEl.innerHTML = '<div style="color: var(--text-dim); padding: 12px 0;">Loading your orders and download permissions...</div>';
        const [profile, orders, lookup] = await Promise.all([
            S().getCurrentCustomerProfile(currentUserObj),
            S().fetchUserOrders(currentUserObj),
            loadSoftwareLookupMap()
        ]);

        const avatarInfo = S().resolveUserAvatar(currentUserObj, profile);
        const dashName = document.getElementById('acc-dash-name');
        const dashEmail = document.getElementById('acc-dash-email');
        const dashAvatar = document.getElementById('acc-dash-avatar');
        if (dashName) dashName.textContent = avatarInfo.displayName;
        if (dashEmail) dashEmail.textContent = avatarInfo.email || '';
        if (dashAvatar) {
            if (avatarInfo.photoUrl) {
                dashAvatar.innerHTML = `<img src="${esc(avatarInfo.photoUrl)}" alt="${esc(avatarInfo.displayName)}" referrerpolicy="no-referrer" style="width: 100%; height: 100%; object-fit: cover; display: block;">`;
                const img = dashAvatar.querySelector('img');
                if (img) {
                    img.onerror = () => { dashAvatar.textContent = avatarInfo.initial; };
                }
            } else {
                dashAvatar.textContent = avatarInfo.initial;
            }
        }

        const setVal = (id, v) => {
            const el = document.getElementById(id);
            if (el) el.value = v || '';
        };
        setVal('acc-prof-name', (profile && profile.display_name) || currentUserObj.displayName || '');
        setVal('acc-prof-email', currentUserObj.email || '');
        setVal('acc-prof-phone', (profile && profile.phone) || '');
        setVal('acc-prof-business', (profile && profile.business_name) || '');

        const approvedOrders = orders.filter(o => o.status === 'approved');
        const pendingOrders = orders.filter(o => o.status === 'pending');
        const directGrants = Array.isArray(profile && profile.granted_software_ids) ? profile.granted_software_ids : [];

        const statTotal = document.getElementById('acc-stat-total');
        const statApproved = document.getElementById('acc-stat-approved');
        const statPending = document.getElementById('acc-stat-pending');
        if (statTotal) statTotal.textContent = String(orders.length);
        if (statApproved) statApproved.textContent = String(new Set([...approvedOrders.map(o => o.software_id || o.software_title), ...directGrants]).size);
        if (statPending) statPending.textContent = String(pendingOrders.length);

        if (grantsWrapEl) {
            if (directGrants.length > 0) {
                const grantCards = directGrants.map(swId => {
                    const sw = lookup.map.get(swId);
                    if (!sw) return '';
                    const meta = parseSoftwareMeta(sw, lookup.allList);
                    const bonusAttr = meta.bonusUrl
                        ? ` data-bonus-url="${esc(meta.bonusUrl)}" onclick="window.NexdvSiteSections.triggerBonusAppDownload(this.dataset.bonusUrl)"`
                        : '';
                    return `
                        <div class="acc-order-card" style="border-color: rgba(52, 211, 153, 0.38); background: rgba(16, 185, 129, 0.06);">
                            <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
                                <div>
                                    <div style="font-weight: 700; color: #fff; font-size: 1.05rem;">${esc(sw.title)}</div>
                                    <div style="font-size: 0.8rem; color: #a7f3d0;">Admin Direct Download Access Granted</div>
                                </div>
                                ${meta.downloadUrl ? `<a href="${esc(meta.downloadUrl)}" target="_blank" rel="noopener"${bonusAttr} class="btn-primary" style="padding: 9px 18px; font-size: 0.86rem;"><i data-lucide="download" style="width: 15px;"></i> Download</a>` : ''}
                            </div>
                        </div>
                    `;
                }).filter(Boolean).join('');
                grantsWrapEl.innerHTML = grantCards ? `<div style="display:flex; flex-direction:column; gap:12px;">${grantCards}</div>` : '';
            } else {
                grantsWrapEl.innerHTML = '';
            }
        }

        if (orders.length === 0) {
            ordersListEl.innerHTML = `
                <div style="text-align: center; padding: 36px 18px; color: var(--text-dim);">
                    <p style="margin: 0 0 16px;">You have not submitted any software orders yet.</p>
                    <a href="pc.html" class="btn-primary" style="padding: 10px 22px;">Browse PC Software</a>
                </div>
            `;
            if (window.lucide) lucide.createIcons();
            return;
        }

        ordersListEl.innerHTML = orders.map(order => {
            const st = (order.status || 'pending').toLowerCase();
            const statusClass = st === 'approved' ? 'is-approved' : (st === 'rejected' ? 'is-rejected' : 'is-pending');
            const statusLabel = st === 'approved'
                ? 'Approved — Download Unlocked'
                : (st === 'rejected' ? 'Rejected' : 'Pending Verification');

            const sw = (order.software_id && lookup.map.get(order.software_id))
                || (order.software_title && lookup.map.get('title:' + order.software_title.trim().toLowerCase()));
            const meta = parseSoftwareMeta(sw, lookup.allList);
            const isUnlocked = st === 'approved' && order.download_unlocked !== false;
            const pkgDownloadUrl = S().resolveOrderDownloadUrl
                ? S().resolveOrderDownloadUrl(order, meta.pricingPlans, meta.downloadUrl)
                : (order.package_download_url || meta.downloadUrl);
            const feeBreakdownHtml = order.software_fee
                ? `<div style="font-size: 0.75rem; color: #fde68a; margin-top: 2px;">${order.software_fee_only ? 'One-Time Software Fee' : `Plan: ${esc(order.plan_fee || '-')} + Setup: ${esc(order.software_fee)}`}</div>`
                : '';
            const bonusAttr = meta.bonusUrl
                ? ` data-bonus-url="${esc(meta.bonusUrl)}" onclick="window.NexdvSiteSections.triggerBonusAppDownload(this.dataset.bonusUrl)"`
                : '';

            const submittedDate = order.created_at ? new Date(order.created_at).toLocaleString() : 'Recent';
            const rejReason = st === 'rejected' ? (order.rejection_reason || order.admin_note || '') : '';
            const rejImages = (st === 'rejected' && Array.isArray(order.rejection_images)) ? order.rejection_images : [];
            const rejGalleryHtml = rejImages.length > 0
                ? `<div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px;">${rejImages.map((u, idx) => `<a href="${esc(u)}" target="_blank" rel="noopener" title="Open rejection proof ${idx + 1}" style="display: inline-block; border-radius: 10px; overflow: hidden; border: 1px solid rgba(248,113,113,0.45);"><img src="${esc(u)}" alt="Rejection Proof ${idx + 1}" style="width: 68px; height: 68px; object-fit: cover; display: block;"></a>`).join('')}</div>`
                : '';

            return `
                <div class="acc-order-card">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap;">
                        <div>
                            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 4px;">
                                <span class="badge" style="margin: 0; font-size: 0.68rem;">${esc((order.package_badge || 'ORDER').toUpperCase())}</span>
                                <h3 style="margin: 0; font-size: 1.15rem;">${esc(order.software_title)} — ${esc(order.package_name)}</h3>
                            </div>
                            <div style="font-size: 0.8rem; color: var(--text-dim);">Order ID: ${esc(order.id)} • Submitted ${esc(submittedDate)}</div>
                        </div>
                        <span class="acc-status-pill ${statusClass}">${esc(statusLabel)}</span>
                    </div>

                    <div class="acc-meta-grid">
                        <div><span style="color: var(--text-dim); display: block; font-size: 0.74rem;">Billing &amp; Paid</span><strong style="color: #34d399;">${esc(order.amount_paid)}</strong> <span style="color: var(--text-dim);">(${esc(order.billing_label)})</span>${feeBreakdownHtml}</div>
                        <div><span style="color: var(--text-dim); display: block; font-size: 0.74rem;">Payment Method</span><span style="color: #fff;">${esc(order.payment_method)}</span></div>
                        <div><span style="color: var(--text-dim); display: block; font-size: 0.74rem;">Bank / Sender</span><span style="color: #fff;">${esc(order.bank_name)} • ${esc(order.sender_name)}</span></div>
                        <div><span style="color: var(--text-dim); display: block; font-size: 0.74rem;">Ref ID &amp; Date</span><span style="color: #93c5fd; font-family: monospace;">${esc(order.payment_reference)}</span> <span style="color: var(--text-dim);">(${esc(order.payment_date)})</span></div>
                    </div>

                    ${order.license_key ? `<div style="padding: 9px 14px; border-radius: 10px; background: rgba(16,185,129,0.1); border: 1px dashed rgba(52,211,153,0.45); color: #a7f3d0; font-family: monospace; font-size: 0.86rem;">License Key: <strong>${esc(order.license_key)}</strong></div>` : ''}
                    ${st === 'rejected' && (rejReason || rejImages.length > 0) ? `
                        <div style="padding: 12px 14px; border-radius: 12px; background: rgba(239,68,68,0.1); border: 1px solid rgba(248,113,113,0.35); color: #fecaca; font-size: 0.84rem;">
                            <div><strong>Rejection Reason:</strong> ${esc(rejReason || 'See attached image(s)')}</div>
                            ${rejGalleryHtml}
                        </div>
                    ` : (order.admin_note ? `<div style="padding: 9px 14px; border-radius: 10px; background: rgba(59,130,246,0.08); border: 1px solid rgba(59,130,246,0.25); color: #cbd5e1; font-size: 0.84rem;"><strong>Admin Note:</strong> ${esc(order.admin_note)}</div>` : '')}

                    <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                        ${isUnlocked && pkgDownloadUrl ? `
                            <a href="${esc(pkgDownloadUrl)}" target="_blank" rel="noopener"${bonusAttr} class="btn-primary" style="padding: 10px 18px; font-size: 0.86rem;">
                                <i data-lucide="download" style="width: 15px;"></i> Download ${esc(order.package_name || order.software_title)}
                            </a>
                            ${meta.bonusUrl ? `<span style="font-size: 0.78rem; color: #93c5fd;">Includes free ${esc(meta.bonusTitle || 'Mobile App')} (auto-downloads)</span>` : ''}
                        ` : ''}
                        ${st === 'rejected' && sw ? `<a href="pc.html?id=${encodeURIComponent(sw.id)}#pricing" class="btn-primary" style="padding: 9px 16px; font-size: 0.82rem;"><i data-lucide="rotate-cw" style="width: 14px;"></i> Resubmit Order</a>` : ''}
                        ${order.receipt_url ? `<a href="${esc(order.receipt_url)}" target="_blank" rel="noopener" class="btn-outline" style="padding: 9px 15px; font-size: 0.82rem;"><i data-lucide="receipt" style="width: 14px;"></i> View Receipt</a>` : ''}
                        ${sw ? `<a href="pc.html?id=${encodeURIComponent(sw.id)}" class="btn-outline" style="padding: 9px 15px; font-size: 0.82rem;">Open Software Page</a>` : ''}
                    </div>
                </div>
            `;
        }).join('');

        if (window.lucide) lucide.createIcons();
    };

    document.addEventListener('DOMContentLoaded', () => {
        const authForm = document.getElementById('acc-auth-form');
        if (authForm) {
            authForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const msgEl = document.getElementById('acc-auth-msg');
                const btn = document.getElementById('acc-auth-submit');
                const email = (document.getElementById('acc-in-email')?.value || '').trim();
                const password = document.getElementById('acc-in-password')?.value || '';
                const name = (document.getElementById('acc-in-name')?.value || '').trim();
                const phone = (document.getElementById('acc-in-phone')?.value || '').trim();
                const business = (document.getElementById('acc-in-business')?.value || '').trim();

                if (!window.firebaseAuth) return;
                if (msgEl) msgEl.style.display = 'none';
                if (btn) btn.disabled = true;

                try {
                    if (window.firebaseAuthPersistencePromise) {
                        await window.firebaseAuthPersistencePromise;
                    }
                    if (authMode === 'login') {
                        const cred = await window.firebaseAuth.signInWithEmailAndPassword(email, password);
                        await S().upsertCustomerProfile(cred.user, { recordLogin: true });
                    } else {
                        const cred = await window.firebaseAuth.createUserWithEmailAndPassword(email, password);
                        if (name && cred.user.updateProfile) {
                            await cred.user.updateProfile({ displayName: name });
                        }
                        if (cred.user.sendEmailVerification && window.location.protocol !== 'file:') {
                            cred.user.sendEmailVerification().catch(() => {});
                        }
                        await S().upsertCustomerProfile(cred.user, {
                            display_name: name,
                            phone,
                            business_name: business,
                            recordLogin: true
                        });
                    }
                    const redirectTarget = new URLSearchParams(window.location.search).get('redirect');
                    if (redirectTarget && !redirectTarget.startsWith('http')) {
                        window.location.href = redirectTarget;
                    }
                } catch (err) {
                    if (msgEl) {
                        msgEl.style.display = 'block';
                        msgEl.style.color = '#f87171';
                        msgEl.textContent = err.message || 'Authentication failed.';
                    }
                } finally {
                    if (btn) btn.disabled = false;
                }
            });
        }

        const profileForm = document.getElementById('acc-profile-form');
        if (profileForm) {
            profileForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                if (!currentUserObj || !S()) return;
                const statusEl = document.getElementById('acc-prof-status');
                const saveBtn = document.getElementById('acc-prof-save');
                const name = (document.getElementById('acc-prof-name')?.value || '').trim();
                const phone = (document.getElementById('acc-prof-phone')?.value || '').trim();
                const business = (document.getElementById('acc-prof-business')?.value || '').trim();

                if (saveBtn) saveBtn.disabled = true;
                try {
                    if (name && currentUserObj.updateProfile) {
                        await currentUserObj.updateProfile({ displayName: name });
                    }
                    const updatedProf = await S().upsertCustomerProfile(currentUserObj, {
                        display_name: name,
                        phone,
                        business_name: business
                    });
                    if (window.__nexdvRefreshNavAvatar) {
                        window.__nexdvRefreshNavAvatar(currentUserObj, updatedProf);
                    }
                    if (statusEl) {
                        statusEl.style.display = 'block';
                        statusEl.style.color = '#34d399';
                        statusEl.textContent = 'Account details updated!';
                    }
                    await window.refreshCustomerPortal();
                } catch (err) {
                    if (statusEl) {
                        statusEl.style.display = 'block';
                        statusEl.style.color = '#f87171';
                        statusEl.textContent = 'Failed to save changes: ' + (err.message || '');
                    }
                } finally {
                    if (saveBtn) saveBtn.disabled = false;
                }
            });
        }

        const loadingEl = document.getElementById('acc-loading');
        const authView = document.getElementById('acc-auth-view');
        const dashView = document.getElementById('acc-dashboard-view');

        if (window.firebaseAuth) {
            window.firebaseAuth.onAuthStateChanged(async (user) => {
                currentUserObj = user;
                if (loadingEl) loadingEl.style.display = 'none';
                if (user) {
                    if (authView) authView.style.display = 'none';
                    if (dashView) dashView.style.display = 'flex';
                    if (window.location.hash === '#orders') {
                        window.switchAccountPanel('orders');
                    }
                    await window.refreshCustomerPortal();
                } else {
                    if (dashView) dashView.style.display = 'none';
                    if (authView) authView.style.display = 'block';
                }
            });
        } else {
            if (loadingEl) loadingEl.style.display = 'none';
            if (authView) authView.style.display = 'block';
        }
    });
})();
