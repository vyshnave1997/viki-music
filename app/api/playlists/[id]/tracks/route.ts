import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Track from '@/lib/models/Track';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    // Get all tracks from database
    const tracks = await Track.find({}).sort({ createdAt: -1 }).limit(200).lean();

    // Format tracks
    const formatted = tracks.map(track => ({
      id: track._id.toString(),
      title: track.title,
      artist: track.artist,
      artwork: track.artwork || '',
      url: track.url,
      duration: track.duration || 0,
      source: track.source || 'upload',
      isLive: track.isLive || false
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error('Error fetching tracks:', error);
    return NextResponse.json({ error: 'Failed to fetch tracks' }, { status: 500 });
  }
}