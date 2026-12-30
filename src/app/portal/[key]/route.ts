import { NextResponse } from 'next/server';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  context: { params: Promise<{ key: string }> }
) {
  const { key } = await context.params;
  const expectedKey = process.env.STAFF_PORTAL_KEY?.trim();

  if (!expectedKey || !key) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const keyBuf = Buffer.from(key);
  const expectedBuf = Buffer.from(expectedKey);

  const isValid =
    keyBuf.length === expectedBuf.length &&
    crypto.timingSafeEqual(keyBuf, expectedBuf);

  if (!isValid) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const loginUrl = new URL('/admin/login', request.url);
  const response = NextResponse.redirect(loginUrl);

  response.cookies.set('newsight_staff_gate', '1', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 12, // 12 hours
  });

  return response;
}
