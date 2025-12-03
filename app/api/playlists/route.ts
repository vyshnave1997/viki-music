import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Playlist from '@/lib/models/Playlist';

// ======================================
// Internal GET logic
// ======================================
async function GET_ALL(sessionUserId: string) {
  await dbConnect();

  const playlists = await Playlist.find({ userId: sessionUserId })
    .sort({ createdAt: -1 })
    .lean();

  return playlists.map(p => ({
    ...p,
    _id: p._id.toString(),
    userId: p.userId.toString()
  }));
}

// ======================================
// Internal POST logic
// ======================================
async function CREATE_PLAYLIST(
  userId: string,
  body: any
) {
  const { name, description, isPublic } = body;

  if (!name || name.trim().length === 0)
    return NextResponse.json(
      { error: 'Playlist name is required' },
      { status: 400 }
    );

  await dbConnect();

  const playlist = new Playlist({
    name: name.trim(),
    description: description || '',
    userId,
    tracks: [],
    isPublic: isPublic || false
  });

  await playlist.save();

  return {
    ...playlist.toObject(),
    _id: playlist._id.toString(),
    userId: playlist.userId.toString()
  };
}

// ======================================
// GET /api/playlists
// ======================================
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const playlists = await GET_ALL(session.user.id);

  return NextResponse.json(playlists);
}

// ======================================
// POST /api/playlists
// ======================================
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();

  const result = await CREATE_PLAYLIST(session.user.id, body);

  return NextResponse.json(result, { status: 201 });
}
