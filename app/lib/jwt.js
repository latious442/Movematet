import { createHmac, timingSafeEqual } from 'node:crypto';

const ISSUER = 'movemate';
const AUDIENCE = 'movemate-app';
const TOKEN_LIFETIME = 7 * 24 * 60 * 60;

function getSecret() {
  const secret = process.env.AUTH_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SESSION_SECRET must be set to a random value of at least 32 characters.');
  }

  return secret;
}

function encode(value) {
  return Buffer.from(value).toString('base64url');
}

export async function generateToken(payload) {
  const sub = payload?.sub;

  if (!sub) {
    throw new Error('A subject is required to create a session token.');
  }

  const issuedAt = Math.floor(Date.now() / 1000);
  const header = encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const encodedPayload = encode(JSON.stringify({
    sub: String(sub),
    iss: ISSUER,
    aud: AUDIENCE,
    iat: issuedAt,
    exp: issuedAt + TOKEN_LIFETIME,
  }));
  const unsignedToken = `${header}.${encodedPayload}`;
  const signature = createHmac('sha256', getSecret())
    .update(unsignedToken)
    .digest('base64url');

  return `${unsignedToken}.${signature}`;
}

export async function validateToken(token) {
  if (!token) return null;

  try {
    const parts = token.split('.');
    if (parts.length !== 3 || parts.some((part) => !part)) return null;

    const [headerPart, payloadPart, signaturePart] = parts;
    const header = JSON.parse(Buffer.from(headerPart, 'base64url').toString('utf8'));
    if (header.alg !== 'HS256' || header.typ !== 'JWT') return null;

    const unsignedToken = `${headerPart}.${payloadPart}`;
    const expectedSignature = createHmac('sha256', getSecret())
      .update(unsignedToken)
      .digest();
    const actualSignature = Buffer.from(signaturePart, 'base64url');

    if (
      actualSignature.length !== expectedSignature.length
      || !timingSafeEqual(actualSignature, expectedSignature)
    ) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);

    if (
      payload.iss !== ISSUER
      || payload.aud !== AUDIENCE
      || typeof payload.sub !== 'string'
      || !Number.isInteger(payload.exp)
      || payload.exp <= now
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
