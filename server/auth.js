import jwt from 'jsonwebtoken';

const SECRET = process.env.SANTA_JWT_SECRET || 'dimexon-secret-santa-dev-secret-change-me';
const COOKIE = 'santa_session';
const MAX_AGE = 1000 * 60 * 60 * 24 * 14; // 14 days

export function issueToken(participant) {
  return jwt.sign({ id: participant.id, isAdmin: !!participant.isAdmin }, SECRET, {
    expiresIn: '14d',
  });
}

export function setSessionCookie(res, token) {
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: MAX_AGE,
    // secure can be enabled behind HTTPS/nginx in prod via env
    secure: process.env.SANTA_SECURE_COOKIE === '1',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE);
}

export function readToken(req) {
  const raw = req.cookies?.[COOKIE];
  if (!raw) return null;
  try {
    return jwt.verify(raw, SECRET);
  } catch {
    return null;
  }
}

export { COOKIE };
