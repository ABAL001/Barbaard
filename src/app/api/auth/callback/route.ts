import { NextRequest, NextResponse } from 'next/server';
import { exchangeCode } from '@/lib/google/auth';

// GET /api/auth/callback - Handle Google OAuth callback
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const error = request.nextUrl.searchParams.get('error');

  if (error) {
    return NextResponse.redirect(new URL('/setup?error=denied', request.url));
  }

  if (!code) {
    return NextResponse.redirect(new URL('/setup?error=no_code', request.url));
  }

  try {
    await exchangeCode(code);
    return NextResponse.redirect(new URL('/setup?success=true', request.url));
  } catch (err) {
    console.error('OAuth callback error:', err);
    return NextResponse.redirect(new URL('/setup?error=exchange_failed', request.url));
  }
}
