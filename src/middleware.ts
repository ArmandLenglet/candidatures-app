import { NextResponse, type NextRequest } from 'next/server';

/** Redirige vers /login si aucun cookie de session (la validation reelle est faite cote serveur dans chaque route). */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith('/login') || pathname.startsWith('/api/auth')) return NextResponse.next();
  if (!req.cookies.get('candidatures_session')) {
    if (pathname.startsWith('/api')) return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 });
    return NextResponse.redirect(new URL('/login', req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
