// ============================================
// 27. app/api/recent/route.ts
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
  
  const recent = user.recentlyPlayed
    .sort((a: any, b: any) => b.playedAt - a.playedAt)
    .slice(0, 30)
    .map((item: any) => item.track);
  
  return NextResponse.json(recent);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const track = await request.json();

  await dbConnect();
  const user = await User.findById(session.user.id);
  
  user.recentlyPlayed = user.recentlyPlayed.filter(
    (item: any) => item.track.id !== track.id
  );
  
  user.recentlyPlayed.push({
    track,
    playedAt: new Date()
  });
  
  if (user.recentlyPlayed.length > 30) {
    user.recentlyPlayed = user.recentlyPlayed.slice(-30);
  }
  
  await user.save();
  return NextResponse.json({ success: true });
}