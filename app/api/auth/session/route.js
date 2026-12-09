import { NextResponse } from 'next/server';
import { sql } from '../../../lib/db';
import { validateToken } from '../../../lib/jwt';

export const runtime = 'nodejs';
const SESSION_COOKIE = 'movemate_session';

export async function GET(request) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const payload = await validateToken(token);
  const userId = payload?.sub;
  if (!userId) return NextResponse.json({ user: null });
  try {
    const [user] = await sql`
      SELECT id, name, email, created_at
      FROM users
      WHERE id = ${userId}
      LIMIT 1
    `;
    if (!user) return NextResponse.json({ user: null });
    return NextResponse.json({ user });
  } catch (error) {
    console.error('Session lookup failed:', error);
    return NextResponse.json({ error: 'Unable to check your session.' }, { status: 500 });
  }
}
