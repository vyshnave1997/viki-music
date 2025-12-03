// api/auth/logout/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  const cookieStore = await cookies();
  
  // Delete NextAuth session tokens
  cookieStore.delete('next-auth.session-token');
  cookieStore.delete('__Secure-next-auth.session-token');
  
  // Also delete your custom auth-token if you have one
  cookieStore.delete('auth-token');
  
  return NextResponse.json({ success: true });
}