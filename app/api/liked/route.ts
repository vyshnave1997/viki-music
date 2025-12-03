// ============================================
// 26. app/api/liked/route.ts
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await dbConnect();
  const user = await User.findById(session.user.id);
  return NextResponse.json(user.likedTracks || []);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const track = await request.json();

  await dbConnect();
  const user = await User.findById(session.user.id);
  
  const exists = user.likedTracks.some((t: any) => t.id === track.id);
  
  if (exists) {
    user.likedTracks = user.likedTracks.filter((t: any) => t.id !== track.id);
  } else {
    user.likedTracks.push(track);
  }
  
  await user.save();
  return NextResponse.json(user.likedTracks);
}