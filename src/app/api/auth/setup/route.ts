import { NextResponse } from 'next/server';
import { getAuthUrl } from '@/lib/google/auth';

// GET /api/auth/setup - Redirect to Google OAuth consent screen
export async function GET() {
  try {
    const url = getAuthUrl();
    return NextResponse.redirect(url);
  } catch (error) {
    return NextResponse.json(
      { error: 'Google OAuth not configured. Check environment variables.' },
      { status: 500 }
    );
  }
}
