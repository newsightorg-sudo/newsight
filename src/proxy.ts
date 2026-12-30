import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const ENCRYPTED_PORTAL_PREFIX = '/ns-9f4a8c2e7b1d6034';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Encrypted staff/admin/reporter portal prefix -> internally rewrite to /admin/*
  if (
    pathname === ENCRYPTED_PORTAL_PREFIX ||
    pathname.startsWith(`${ENCRYPTED_PORTAL_PREFIX}/`)
  ) {
    // If already signed in and visiting /login, redirect straight to dashboard
    if (
      pathname === `${ENCRYPTED_PORTAL_PREFIX}/login` &&
      Boolean(request.cookies.get('newsight_session')?.value)
    ) {
      return NextResponse.redirect(new URL(ENCRYPTED_PORTAL_PREFIX, request.url));
    }

    const subPath = pathname.slice(ENCRYPTED_PORTAL_PREFIX.length) || '';
    const targetUrl = new URL(`/admin${subPath}`, request.url);
    targetUrl.search = request.nextUrl.search;
    return NextResponse.rewrite(targetUrl);
  }

  // 2. Block direct /admin and /admin/* access from customers/public
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const hasSession = Boolean(request.cookies.get('newsight_session')?.value);
    if (!hasSession) {
      return NextResponse.rewrite(new URL('/_not-found', request.url), { status: 404 });
    }
    // If authenticated, redirect /admin/* to the encrypted portal prefix
    const subPath = pathname.slice('/admin'.length) || '';
    const portalUrl = new URL(`${ENCRYPTED_PORTAL_PREFIX}${subPath}`, request.url);
    portalUrl.search = request.nextUrl.search;
    return NextResponse.redirect(portalUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/ns-9f4a8c2e7b1d6034/:path*', '/ns-9f4a8c2e7b1d6034'],
};
