import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const host = request.headers.get('host')?.split(':')[0]?.toLowerCase() ?? '';
  const redirectFrom = (process.env.REDIRECT_FROM_HOSTS ?? '900tools.com,www.900tools.com,900tools.com,www.900tools.com')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  const canonicalOrigin = process.env.NEXT_PUBLIC_CANONICAL_ORIGIN ?? 'https://tools.anantgrow.com';

  if (host && redirectFrom.includes(host)) {
    const target = new URL(request.nextUrl.pathname + request.nextUrl.search, canonicalOrigin);
    if (target.host !== host) {
      return NextResponse.redirect(target, 308);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.svg).*)'],
};
