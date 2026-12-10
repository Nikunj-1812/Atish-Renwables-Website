const TOKEN_KEY = 'admin_token';
const USER_KEY = 'admin_user';

export const UNAUTHORIZED_EVENT = 'atish:unauthorized';

function isJwtExpired(token) {
  if (!token) return true;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

export function getToken() {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token && isJwtExpired(token)) {
    clearSession();
    return null;
  }
  return token;
}

export function getAdminUser() {
  return sessionStorage.getItem(USER_KEY) || 'Admin';
}

export function setSession({ token, username }) {
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  }
  sessionStorage.setItem(USER_KEY, username || 'Admin');
}

export function clearSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function isAuthenticated() {
  return Boolean(getToken());
}
