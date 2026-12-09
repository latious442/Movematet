import { NextResponse } from 'next/server';
import { sql } from '../../lib/db';
import { validateToken } from '../../lib/jwt';

export const runtime = 'nodejs';

async function getOwnerId(request) {
  const token = request.cookies.get('movemate_session')?.value;
  const session = await validateToken(token);
  if (!session?.sub || !/^\d+$/.test(session.sub)) return null;

  const ownerId = Number(session.sub);
  return Number.isSafeInteger(ownerId) && ownerId > 0 && ownerId <= 2147483647
    ? ownerId
    : null;
}

export async function GET(request) {
  try {
    const ownerId = await getOwnerId(request);
    if (!ownerId) return NextResponse.json({ error: 'Log in to view saved listings.' }, { status: 401 });

    const posts = await sql`
      SELECT p.id, p.caption, p.image, p.post_owner, p.delivery, p.category, p.created_at,
             u.name AS seller
      FROM saved_posts s
      JOIN posts p ON p.id = s.post_id
      LEFT JOIN users u ON u.id = p.post_owner
      WHERE s.owner_id = ${ownerId}
      ORDER BY p.created_at DESC
    `;
    return NextResponse.json({ posts });
  } catch (error) {
    console.error('Failed to load saved posts:', error);
    return NextResponse.json({ error: 'Unable to load saved listings right now.' }, { status: 500 });
  }
}

export async function POST(request) {
  const ownerId = await getOwnerId(request);
  if (!ownerId) return NextResponse.json({ error: 'Log in to save listings.' }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Saved listing data could not be read.' }, { status: 400 });
  }

  const postId = Number(body?.post_id);
  if (!Number.isSafeInteger(postId) || postId <= 0 || postId > 2147483647) {
    return NextResponse.json({ error: 'Choose a valid listing to save.' }, { status: 400 });
  }

  try {
    const [post] = await sql`SELECT id FROM posts WHERE id = ${postId} LIMIT 1`;
    if (!post) return NextResponse.json({ error: 'That listing could not be found.' }, { status: 404 });

    await sql`
      INSERT INTO saved_posts (owner_id, post_id)
      SELECT ${ownerId}, ${postId}
      WHERE NOT EXISTS (
        SELECT 1 FROM saved_posts WHERE owner_id = ${ownerId} AND post_id = ${postId}
      )
    `;
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error('Failed to save post:', error);
    return NextResponse.json({ error: 'Unable to save this listing right now.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const ownerId = await getOwnerId(request);
  if (!ownerId) return NextResponse.json({ error: 'Log in to update saved listings.' }, { status: 401 });

  const postId = Number(new URL(request.url).searchParams.get('post_id'));
  if (!Number.isSafeInteger(postId) || postId <= 0 || postId > 2147483647) {
    return NextResponse.json({ error: 'Choose a valid listing to remove.' }, { status: 400 });
  }

  try {
    await sql`DELETE FROM saved_posts WHERE owner_id = ${ownerId} AND post_id = ${postId}`;
    return NextResponse.json({ saved: false });
  } catch (error) {
    console.error('Failed to unsave post:', error);
    return NextResponse.json({ error: 'Unable to remove this saved listing right now.' }, { status: 500 });
  }
}
