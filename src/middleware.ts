import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const AUTH_COOKIE_NAME = 'admin_session';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  if (pathname === '/login') {
    return NextResponse.next();
  }

  // Protect the root and /stock pages
  if (pathname === '/' || pathname.startsWith('/stock')) {
    const session = request.cookies.get(AUTH_COOKIE_NAME);
    if (session?.value !== 'authenticated') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
