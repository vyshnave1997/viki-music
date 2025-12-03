import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Playlist from '@/lib/models/Playlist';
import mongoose from 'mongoose';

// Validate objectId
function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id) && /^[a-f\d]{24}$/i.test(id);
}

// ============================================
// POST - Add track to playlist
// /api/playlists/[id]/tracks
// ============================================
export async function POST(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // IMPORTANT FIX: Await params (Next.js 15)
    const { id: playlistId } = await props.params;

    if (!isValidObjectId(playlistId)) {
      return NextResponse.json(
        { error: 'Invalid playlist ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { track } = body;

    if (!track || !track.id) {
      return NextResponse.json(
        { error: 'Track data missing or invalid' },
        { status: 400 }
      );
    }

    await dbConnect();

    const playlist = await Playlist.findOne({
      _id: playlistId,
      userId: session.user.id
    });

    if (!playlist) {
      return NextResponse.json(
        { error: 'Playlist not found' },
        { status: 404 }
      );
    }

    // Check if exists already
    const exists = playlist.tracks.some((t: any) => t.id === track.id);
    if (exists) {
      return NextResponse.json(
        { error: 'Track already exists in playlist' },
        { status: 400 }
      );
    }

    // Add track
    playlist.tracks.push({
      id: track.id,
      title: track.title,
      artist: track.artist,
      artwork: track.artwork || '',
      url: track.url,
      duration: track.duration || 0,
      source: track.source || 'unknown',
      addedAt: new Date()
    });

    await playlist.save();

    return NextResponse.json({
      message: 'Track added',
      playlist: {
        ...playlist.toObject(),
        _id: playlist._id.toString()
      }
    });
  } catch (error) {
    console.error('POST /tracks error:', error);
    return NextResponse.json(
      { error: 'Failed to add track' },
      { status: 500 }
    );
  }
}
