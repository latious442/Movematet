import { NextResponse } from 'next/server';
import { sql } from '../../lib/db';
import { validateToken } from '../../lib/jwt';

export const runtime = 'nodejs';

async function getAuthenticatedUser(request) {
  const token = request.cookies.get('movemate_session')?.value;
  const session = await validateToken(token);
  if (!session?.sub || !/^\d+$/.test(session.sub)) return null;

  const [user] = await sql`
    SELECT id, name
    FROM users
    WHERE id = ${session.sub}
    LIMIT 1
  `;
  return user || null;
}

export async function GET(request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return NextResponse.json({ error: 'Log in to view your messages.' }, { status: 401 });

    const [users, messages] = await Promise.all([
      sql`
        SELECT id, name
        FROM users
        WHERE id <> ${user.id}
        ORDER BY name
      `,
      sql`
        SELECT sender_name, receiver_name, sent_at AS send_at, text_body
        FROM messages
        WHERE sender_name = ${user.name}
          OR receiver_name = ${user.name}
        ORDER BY sent_at ASC
      `,
    ]);

    return NextResponse.json({ user, users, messages });
  } catch (error) {
    console.error('Failed to load messages:', error);
    return NextResponse.json({ error: 'Unable to load messages right now.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return NextResponse.json({ error: 'Log in to send a message.' }, { status: 401 });

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Message data could not be read.' }, { status: 400 });
    }

    const receiverName = typeof body?.receiver_name === 'string' ? body.receiver_name.trim() : '';
    const textBody = typeof body?.text_body === 'string' ? body.text_body.trim() : '';
    if (!receiverName || receiverName.length > 100 || receiverName === user.name) {
      return NextResponse.json({ error: 'Choose another valid user to message.' }, { status: 400 });
    }
    if (!textBody || textBody.length > 2000) {
      return NextResponse.json({ error: 'Messages must be between 1 and 2000 characters.' }, { status: 400 });
    }

    const [receiver] = await sql`
      SELECT id
      FROM users
      WHERE name = ${receiverName}
        AND id <> ${user.id}
      LIMIT 1
    `;
    if (!receiver) return NextResponse.json({ error: 'That user could not be found.' }, { status: 404 });

    const [message] = await sql`
      INSERT INTO messages (sender_name, receiver_name, sent_at, text_body)
      VALUES (${user.name}, ${receiverName}, NOW(), ${textBody})
      RETURNING sender_name, receiver_name, sent_at AS send_at, text_body
    `;
    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    console.error('Failed to send message:', error);
    return NextResponse.json({ error: 'Unable to send your message right now.' }, { status: 500 });
  }
}
