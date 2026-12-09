import { NextResponse } from 'next/server';
import { sql } from '../../lib/db';

export async function GET() {
  try {
    const users = await sql`
      SELECT id, name, created_at
      FROM users
      WHERE email IS NOT NULL
      ORDER BY id
    `;

    return NextResponse.json(users);
  } catch (error) {
    console.error('Failed to fetch users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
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
