// ============================================
// 5. middleware.ts
// ============================================
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Public routes
  const publicPaths = ['/', '/api/auth'];
  const isPublicPath = publicPaths.some(path => pathname.startsWith(path));
  
  // Check for session
  const token = request.cookies.get('next-auth.session-token') || 
                request.cookies.get('__Secure-next-auth.session-token');
  
  // Redirect logic
  if (!isPublicPath && !token) {
    return NextResponse.redirect(new URL('/', request.url));
  }
  
  if (pathname === '/' && token) {
    return NextResponse.redirect(new URL('/player', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};