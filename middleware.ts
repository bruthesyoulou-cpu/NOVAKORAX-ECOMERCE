import { proxy } from './proxy';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  return await proxy(req);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
