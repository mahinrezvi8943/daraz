export const SESSION_COOKIE_NAME =
  process.env.FIREBASE_SESSION_COOKIE_NAME || "__session";

export const SESSION_COOKIE_EXPIRES_DAYS = (() => {
  const raw = process.env.FIREBASE_SESSION_COOKIE_EXPIRES_DAYS;
  const parsed = raw ? Number(raw) : 5;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 5;
})();

export const SESSION_EXPIRES_IN_MS = SESSION_COOKIE_EXPIRES_DAYS * 24 * 60 * 60 * 1000;
