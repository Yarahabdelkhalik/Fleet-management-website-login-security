import { createApp } from 'vue';
import App from './App.vue';

const SESSION_STORAGE_KEY = 'awa_fleet_auth_session_v1';
const IDLE_TIMEOUT_MS = 15 * 60 * 1000;

function hasValidPortalSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1) return false;
    if (typeof parsed.integrity !== 'string' || parsed.integrity.length !== 64) return false;
    if (!parsed.user || typeof parsed.user.id !== 'string') return false;
    const now = Date.now();
    if (typeof parsed.expiresAt !== 'number' || now >= parsed.expiresAt) return false;
    if (typeof parsed.lastActivityAt !== 'number' || now - parsed.lastActivityAt >= IDLE_TIMEOUT_MS) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function isEmbeddedInSameOriginPortal() {
  try {
    return window.self !== window.top && window.parent.location.origin === window.location.origin;
  } catch {
    return false;
  }
}

function redirectToPortalLogin() {
  const basePath = window.location.pathname.startsWith('/Fleet-management-website/')
    ? '/Fleet-management-website'
    : '';
  const target = `${basePath}/login?next=${encodeURIComponent('/portal/services/gps-tracking')}`;
  window.location.replace(target);
}

// In production/static builds (e.g., GitHub Pages), prevent direct unauthenticated
// access to `/gps-app/index.html` outside the authenticated Services Portal iframe.
const allowStandaloneDev = Boolean(import.meta.env?.DEV);

if (!allowStandaloneDev && (!isEmbeddedInSameOriginPortal() || !hasValidPortalSession())) {
  redirectToPortalLogin();
} else {
  createApp(App).mount('#app');
}
