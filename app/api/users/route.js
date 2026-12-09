import { NextResponse } from 'next/server';
import { sql } from '../../lib/db';
import { validateToken } from '../../lib/jwt';

export const runtime = 'nodejs';

export async function GET(request) {
  const token = request.cookies.get('movemate_session')?.value;
  const session = await validateToken(token);
  if (!session?.sub || !/^\d+$/.test(session.sub)) {
    return NextResponse.json({ error: 'Log in to search users.' }, { status: 401 });
  }

  const search = new URL(request.url).searchParams.get('search')?.trim() || '';
  if (search.length > 100) {
    return NextResponse.json({ error: 'Search must be 100 characters or fewer.' }, { status: 400 });
  }
  if (!search) return NextResponse.json({ users: [] });

  try {
    const users = await sql`
      SELECT id, name, created_at
      FROM users
      WHERE id <> ${session.sub}
        AND position(lower(${search}) in lower(name)) > 0
      ORDER BY name
      LIMIT 50
    `;

    return NextResponse.json({ users });
  } catch (error) {
    console.error('Failed to fetch users:', error);
    return NextResponse.json(
      { error: 'Unable to search users right now.' },
      { status: 500 },
    );
  }
}

export async function POST() {
  return NextResponse.json(
    { error: 'Use /api/auth/register to create an account.' },
    { status: 410 },
  );
}
