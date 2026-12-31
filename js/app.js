/* ==========================================================================
   KolaJeda Application Bootstrap, Secret Triggers, Modal & Toast Utilities
   ========================================================================== */
window.KJ = window.KJ || {};
KJ.remoteAuth = false;
KJ.isHosted = false;
KJ.publicConfig = null;
KJ.authTokens = null;

KJ.apiRequest = async function (path, options) {
  const headers = { 'Content-Type': 'application/json' };
  if (KJ.authTokens && KJ.authTokens.access_token) {
    headers.Authorization = `Bearer ${KJ.authTokens.access_token}`;
  }
  const response = await fetch(path, {
    ...options,
    headers: { ...headers, ...(options && options.headers ? options.headers : {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Permintaan gagal (${response.status}).`);
  return data;
};

KJ.openOpsPortal = function () {
  document.getElementById('public-app').classList.add('hidden');
  document.getElementById('ops-app').classList.remove('hidden');
  if (window.location.hash !== '#ops') {
    history.replaceState(null, '', '#ops');
  }
  KJ.renderOpsPortal();
};

KJ.closeOpsPortal = function () {
  document.getElementById('ops-app').classList.add('hidden');
  document.getElementById('public-app').classList.remove('hidden');
  if (window.location.hash === '#ops' || window.location.hash === '#admin') {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  KJ.renderPublicSite();
};

KJ.setOpsTab = function (tabId) {
  KJ.opsTab = tabId;
  KJ.sidebarOpen = false;
  KJ.notifOpen = false;
  KJ.renderOpsPortal();
  if (tabId === 'ai-trends' && typeof KJ.loadMarketTrendSnapshot === 'function') {
    KJ.loadMarketTrendSnapshot();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

KJ.openModal = function (title, bodyHtml) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="modal-backdrop" onclick="if(event.target===this) KJ.closeModal()">
      <div class="modal-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h3 style="font-size:18px;">${KJ.esc(title)}</h3>
          <button class="btn btn-ghost btn-xs" onclick="KJ.closeModal()">✕ Tutup</button>
        </div>
        ${bodyHtml}
      </div>
    </div>
  `;
};

KJ.closeModal = function () {
  document.getElementById('modal-root').innerHTML = '';
};

KJ.toast = function (message) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3200);
};

KJ.deleteItem = function (collectionKey, idx, msg) {
  if (!Array.isArray(KJ.state[collectionKey])) return;
  KJ.state[collectionKey].splice(idx, 1);
  KJ.log(msg || `Menghapus data dari ${collectionKey}`);
  KJ.renderOpsPortal();
  KJ.toast(msg || 'Data dihapus.');
};

/* Global Secret Shortcut: Ctrl + Shift + K (or Cmd + Shift + K) */
document.addEventListener('keydown', function (e) {
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    const opsHidden = document.getElementById('ops-app').classList.contains('hidden');
    if (opsHidden) KJ.openOpsPortal();
    else KJ.closeOpsPortal();
  }
});

/* Hash Routing Support (#ops or #admin) */
window.addEventListener('hashchange', function () {
  const h = window.location.hash.toLowerCase();
  if (h === '#ops' || h === '#admin') {
    KJ.openOpsPortal();
  }
});

/* Boot Application */
document.addEventListener('DOMContentLoaded', async function () {
  try {
    const configResponse = await fetch('/api/config');
    if (configResponse.ok) {
      KJ.publicConfig = await configResponse.json();
      KJ.isHosted = Boolean(KJ.publicConfig.hosted);
      KJ.remoteAuth = Boolean(KJ.publicConfig.hasSupabase);
    }
  } catch (error) {
    KJ.remoteAuth = false;
  }

  try {
    if (KJ.remoteAuth) {
      const authHash = new URLSearchParams(window.location.hash.slice(1));
      const inviteToken = authHash.get('access_token');
      if (inviteToken) {
        KJ.authTokens = {
          access_token: inviteToken,
          refresh_token: authHash.get('refresh_token')
        };
        KJ.needsPasswordSetup = ['invite', 'recovery'].includes(authHash.get('type'));
        sessionStorage.setItem('kolajeda_auth_tokens', JSON.stringify(KJ.authTokens));
        history.replaceState(null, '', `${window.location.pathname}${window.location.search}#ops`);
      }
      if (KJ.state.settings.geminiApiKey) {
        KJ.state.settings.geminiApiKey = '';
        KJ.saveState();
      }
      const savedTokens = KJ.authTokens ? null : sessionStorage.getItem('kolajeda_auth_tokens');
      if (savedTokens) {
        KJ.authTokens = JSON.parse(savedTokens);
      }
      if (KJ.authTokens) {
        const result = await KJ.apiRequest('/api/session');
        if (KJ.needsPasswordSetup) {
          KJ.pendingAuthUser = result.user;
        } else {
          KJ.session = result.user;
          sessionStorage.setItem('kolajeda_ops_session', JSON.stringify(KJ.session));
        }
      } else {
        sessionStorage.removeItem('kolajeda_ops_session');
      }
    } else if (!KJ.isHosted) {
      const savedSess = sessionStorage.getItem('kolajeda_ops_session');
      if (savedSess) {
        const saved = JSON.parse(savedSess);
        const user = KJ.state.users.find(u => u.id === saved.id && u.status === 'Aktif');
        if (user) {
          KJ.session = { id: user.id, name: user.name, email: user.email, role: user.role };
        } else {
          sessionStorage.removeItem('kolajeda_ops_session');
        }
      }
    } else {
      sessionStorage.removeItem('kolajeda_ops_session');
      sessionStorage.removeItem('kolajeda_auth_tokens');
    }
  } catch (error) {
    KJ.session = null;
    KJ.authTokens = null;
    sessionStorage.removeItem('kolajeda_ops_session');
    sessionStorage.removeItem('kolajeda_auth_tokens');
    console.warn('Sesi portal tidak dapat dipulihkan:', error);
  }

  KJ.renderPublicSite();

  const h = window.location.hash.toLowerCase();
  if (KJ.needsPasswordSetup || h === '#ops' || h === '#admin') {
    KJ.openOpsPortal();
  }
});
