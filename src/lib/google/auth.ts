import { google } from 'googleapis';
import { supabase } from '../supabase';

const SCOPES = ['https://www.googleapis.com/auth/calendar.readonly'];

export function getOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
  );
}

/**
 * Generate the Google OAuth2 authorization URL
 */
export function getAuthUrl(): string {
  const client = getOAuth2Client();
  return client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent', // Force consent to always get refresh token
    scope: SCOPES,
  });
}

/**
 * Exchange authorization code for tokens and store refresh token
 */
export async function exchangeCode(code: string) {
  const client = getOAuth2Client();
  const { tokens } = await client.getToken(code);

  if (tokens.refresh_token) {
    await supabase
      .from('settings')
      .upsert({
        key: 'google_refresh_token',
        value: tokens.refresh_token,
        updated_at: new Date().toISOString(),
      });
  }

  return tokens;
}

/**
 * Get an authenticated OAuth2 client using the stored refresh token
 */
export async function getAuthenticatedClient() {
  const { data, error } = await supabase
    .from('settings')
    .select('value')
    .eq('key', 'google_refresh_token')
    .single();

  if (error || !data) {
    return null;
  }

  const client = getOAuth2Client();
  client.setCredentials({ refresh_token: data.value });

  // When Google rotates the refresh token, save the new one
  client.on('tokens', async (tokens) => {
    if (tokens.refresh_token) {
      await supabase
        .from('settings')
        .upsert({
          key: 'google_refresh_token',
          value: tokens.refresh_token,
          updated_at: new Date().toISOString(),
        });
    }
  });

  return client;
}
