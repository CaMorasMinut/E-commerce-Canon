import { NextResponse } from 'next/server';

export function middleware(req) {
  const { pathname } = req.nextUrl;

  // Allow public and API assets
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/public') ||
    pathname === '/login' ||
    pathname === '/registro' ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  // Protect specific routes (home, cart, profile)
  const protectedPrefixes = ['/home', '/cart', '/profile'];
  const needsAuth = protectedPrefixes.some((p) => pathname.startsWith(p));
  if (!needsAuth) return NextResponse.next();

  // Try to read token cookie
  let token = null;
  try {
    // In middleware, req.cookies may provide .get()
    if (req.cookies && typeof req.cookies.get === 'function') {
      const c = req.cookies.get('token');
      token = c && c.value ? c.value : null;
    } else if (req.cookies) {
      token = req.cookies['token'];
    }
  } catch (err) {
    token = null;
  }

  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/home/:path*', '/cart/:path*', '/profile/:path*'],
};
