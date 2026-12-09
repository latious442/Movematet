import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_FILES = 5;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

function configuredCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

function makeSignature(params, apiSecret) {
  const payload = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');
  return createHash('sha1').update(`${payload}${apiSecret}`).digest('hex');
}

export async function POST(request) {
  const config = configuredCloudinary();
  if (!config) {
    return NextResponse.json(
      { error: 'Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.' },
      { status: 503 },
    );
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Upload form data could not be read.' }, { status: 400 });
  }

  const files = formData.getAll('files').filter((value) => value instanceof File && value.size > 0);
  if (!files.length || files.length > MAX_FILES) {
    return NextResponse.json({ error: `Choose between 1 and ${MAX_FILES} photos.` }, { status: 400 });
  }
  for (const file of files) {
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: 'Use JPG, PNG, WebP, or AVIF images.' }, { status: 400 });
    }
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: 'Each photo must be 10 MB or smaller.' }, { status: 400 });
    }
  }

  try {
    const uploaded = await Promise.all(files.map(async (file) => {
      const timestamp = Math.floor(Date.now() / 1000);
      const params = { folder: 'movemate/listings', timestamp };
      const signature = makeSignature(params, config.apiSecret);
      const uploadData = new FormData();
      uploadData.set('file', file);
      uploadData.set('api_key', config.apiKey);
      uploadData.set('timestamp', String(timestamp));
      uploadData.set('folder', params.folder);
      uploadData.set('signature', signature);

      const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`, {
        method: 'POST',
        body: uploadData,
        cache: 'no-store',
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.error?.message || 'Cloudinary could not upload a photo.');
      return { url: result.secure_url, publicId: result.public_id, width: result.width, height: result.height };
    }));

    return NextResponse.json({ images: uploaded }, { status: 201 });
  } catch (error) {
    console.error('Cloudinary listing image upload failed:', error);
    return NextResponse.json({ error: 'Photo upload failed. Check the Cloudinary configuration and try again.' }, { status: 502 });
  }
}
