// ============================================
// app/api/recent/route.ts - FIXED VERSION
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    
    // Find user by email instead of ID (more reliable with NextAuth)
    const user = await User.findOne({ email: session.user.email });
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    // Sort and return recent tracks
    const recent = (user.recentlyPlayed || [])
      .sort((a: any, b: any) => new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime())
      .slice(0, 30)
      .map((item: any) => item.track);
    
    return NextResponse.json(recent);
  } catch (error) {
    console.error('GET /api/recent error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const track = await request.json();
    
    // Validate track data
    if (!track || !track.id || !track.title) {
      return NextResponse.json({ error: 'Invalid track data' }, { status: 400 });
    }

    await dbConnect();
    
    // Find user by email
    const user = await User.findOne({ email: session.user.email });
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    // Initialize recentlyPlayed if it doesn't exist
    if (!user.recentlyPlayed) {
      user.recentlyPlayed = [];
    }
    
    // Remove existing entry for this track
    user.recentlyPlayed = user.recentlyPlayed.filter(
      (item: any) => item.track?.id !== track.id
    );
    
    // Add new entry at the end
    user.recentlyPlayed.push({
      track: {
        id: track.id,
        title: track.title,
        artist: track.artist || 'Unknown Artist',
        url: track.url,
        artwork: track.artwork,
        duration: track.duration,
        source: track.source
      },
      playedAt: new Date()
    });
    
    // Keep only last 30 tracks
    if (user.recentlyPlayed.length > 30) {
      user.recentlyPlayed = user.recentlyPlayed.slice(-30);
    }
    
    // Save with error handling
    await user.save();
    
    console.log(`✅ Saved track "${track.title}" to recently played for user ${user.email}`);
    
    return NextResponse.json({ 
      success: true, 
      message: 'Track saved to recently played',
      trackTitle: track.title 
    });
    
  } catch (error) {
    console.error('POST /api/recent error:', error);
    return NextResponse.json({ 
      error: 'Failed to save track', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}