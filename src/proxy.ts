import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/admin')) {
    const hasStaffGate = request.cookies.get('newsight_staff_gate')?.value === '1';
    const hasSession = Boolean(request.cookies.get('newsight_session')?.value);

    if (!hasStaffGate && !hasSession) {
      return NextResponse.rewrite(new URL('/_not-found', request.url), { status: 404 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
