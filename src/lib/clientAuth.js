// Client-side auth helper: stores token in localStorage and wraps fetch
// This small library helps the front-end remember who is logged in.
// Imagine a tiny pigeon (token) that we tuck into `localStorage` to say
// "this person is logged in". We also send that pigeon with API requests.
const TOKEN_KEY = "token";

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
  try {
    // Save the pigeon token and ring a small bell so the app updates.
    window.dispatchEvent(new CustomEvent('authChanged'));
  } catch (e) {}
}

export function clearToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  try {
    // Throw the pigeon away and ring the bell again.
    window.dispatchEvent(new CustomEvent('authChanged'));
  } catch (e) {}
}

export async function apiFetch(path, opts = {}) {
  const headers = new Headers(opts.headers || {});
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (!headers.get("Content-Type")) headers.set("Content-Type", "application/json");

  const res = await fetch(path, { ...opts, headers });
  const text = await res.text().catch(() => "");
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (e) {
    data = text;
  }
  return { ok: res.ok, status: res.status, data };
}

export async function register(username, email, password) {
  return apiFetch("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, email, password }),
  });
}

export async function login(emailOrUsername, password) {
  return apiFetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ emailOrUsername, password }),
  });
}

export async function me() {
  return apiFetch("/api/auth/me", { method: "GET" });
}

export function logout() {
  clearToken();
}

export default {
  getToken,
  setToken,
  clearToken,
  apiFetch,
  register,
  login,
  me,
  logout,
};
// Small helpers that call the server for register/login/whoami/logout.
