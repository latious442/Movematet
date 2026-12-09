import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { sql } from '../../lib/db';
import { validateToken } from '../../lib/jwt';

export const runtime = 'nodejs';

const categories = new Set([
  'Furniture', 'Electronics', 'Appliances', 'Bedroom', 'Kitchen',
  'Study Essentials', 'Free Items',
]);
const deliveries = new Set(['Campus pickup', 'Local delivery', 'Campus pickup and local delivery']);
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

function makeCloudinarySignature(params, secret) {
  const payload = Object.entries(params)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');
  return createHash('sha1').update(`${payload}${secret}`).digest('hex');
}

async function uploadImage(file) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) throw new Error('Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.');
  if (!(file instanceof File) || !file.size) throw new Error('Choose one listing photo.');
  if (!ALLOWED_TYPES.has(file.type)) throw new Error('Use a JPG, PNG, WebP, or AVIF image.');
  if (file.size > MAX_FILE_BYTES) throw new Error('The photo must be 10 MB or smaller.');

  const timestamp = Math.floor(Date.now() / 1000);
  const params = { folder: 'movemate/listings', timestamp };
  const data = new FormData();
  data.set('file', file);
  data.set('api_key', apiKey);
  data.set('timestamp', String(timestamp));
  data.set('folder', params.folder);
  data.set('signature', makeCloudinarySignature(params, apiSecret));

  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, { method: 'POST', body: data, cache: 'no-store' });
  const result = await response.json();
  if (!response.ok) throw new Error(result?.error?.message || 'Cloudinary could not upload the photo.');
  return result.secure_url;
}

export async function GET() {
  try {
    const posts = await sql`
      SELECT p.id, p.caption, p.image, p.post_owner, p.delivery, p.category, p.created_at,
             u.name AS seller
      FROM posts p
      LEFT JOIN users u ON u.id = p.post_owner
      ORDER BY p.created_at DESC
    `;
    return NextResponse.json({ posts });
  } catch (error) {
    console.error('Failed to load posts:', error);
    return NextResponse.json({ error: 'Unable to load listings right now.' }, { status: 500 });
  }
}

export async function POST(request) {
  const token = request.cookies.get('movemate_session')?.value;
  const session = await validateToken(token);
  if (!session?.sub || !/^\d+$/.test(session.sub)) {
    return NextResponse.json({ error: 'Log in before creating a listing.' }, { status: 401 });
  }
  const ownerId = Number(session.sub);
  if (!Number.isSafeInteger(ownerId) || ownerId > 2147483647) {
    return NextResponse.json({ error: 'Your account ID cannot be stored in the current post_owner integer column.' }, { status: 409 });
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Listing form data could not be read.' }, { status: 400 });
  }

  const caption = String(formData.get('caption') || '').trim();
  const delivery = String(formData.get('delivery') || '').trim();
  const category = String(formData.get('category') || '').trim();
  if (!caption || caption.length > 100) {
    return NextResponse.json({ error: 'Caption is required and must be at most 100 characters.' }, { status: 400 });
  }
  if (!deliveries.has(delivery)) {
    return NextResponse.json({ error: 'Choose a delivery option.' }, { status: 400 });
  }
  if (!categories.has(category)) {
    return NextResponse.json({ error: 'Choose a valid category.' }, { status: 400 });
  }

  try {
    let image;
    try {
      image = await uploadImage(formData.get('image'));
    } catch (error) {
      return NextResponse.json({ error: error.message || 'Photo upload failed.' }, { status: 400 });
    }
    if (image.length > 255) {
      return NextResponse.json({ error: 'The Cloudinary URL exceeds the posts.image column limit. Increase it to VARCHAR(500) or TEXT.' }, { status: 422 });
    }
    const [post] = await sql`
      INSERT INTO posts (caption, image, post_owner, delivery, category)
      VALUES (${caption}, ${image}, ${ownerId}, ${delivery}, ${category})
      RETURNING id, caption, image, post_owner, delivery, category, created_at
    `;
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    console.error('Failed to create post:', error);
    return NextResponse.json({ error: 'Unable to publish this listing right now.' }, { status: 500 });
  }
}
