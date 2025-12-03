// ============================================
// app/api/playlists/[id]/route.ts - COMPLETE PLAYLIST OPERATIONS
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Playlist from '@/lib/models/Playlist';
import mongoose from 'mongoose';

// Validate MongoDB ObjectId
function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id) && /^[a-f\d]{24}$/i.test(id);
}

// ======================================
// GET - Get Single Playlist
// ======================================
export async function GET(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const params = await props.params;
    const playlistId = params.id;

    console.log('📖 GET Playlist:', playlistId);

    // Validate ObjectId format
    if (!isValidObjectId(playlistId)) {
      console.error('❌ Invalid playlist ID format:', playlistId);
      return NextResponse.json({ error: 'Invalid playlist ID' }, { status: 400 });
    }

    await dbConnect();

    const playlist = await Playlist.findById(playlistId).lean();

    if (!playlist) {
      return NextResponse.json({ error: 'Playlist not found' }, { status: 404 });
    }

    // Check ownership or public access
    if (playlist.userId !== session.user.id && !playlist.isPublic) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const formatted = {
      ...playlist,
      _id: playlist._id.toString(),
      userId: playlist.userId.toString()
    };

    console.log('✅ Playlist found:', formatted.name, '- Tracks:', formatted.tracks?.length || 0);

    return NextResponse.json(formatted);
  } catch (error) {
    console.error('❌ Error fetching playlist:', error);
    return NextResponse.json({ error: 'Failed to fetch playlist' }, { status: 500 });
  }
}

// ======================================
// PUT - Update Playlist (Add/Remove Track or Update Metadata)
// ======================================
export async function PUT(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const params = await props.params;
    const playlistId = params.id;

    console.log('🔄 PUT Playlist:', playlistId);

    // Validate ObjectId format
    if (!isValidObjectId(playlistId)) {
      console.error('❌ Invalid playlist ID format:', playlistId);
      return NextResponse.json({ error: 'Invalid playlist ID format' }, { status: 400 });
    }

    await dbConnect();

    // Find playlist and check ownership
    const playlist = await Playlist.findById(playlistId);

    if (!playlist) {
      return NextResponse.json({ error: 'Playlist not found' }, { status: 404 });
    }

    if (playlist.userId !== session.user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const body = await request.json();
    console.log('📦 Request body:', body);

    // Handle different update operations
    if (body.action === 'add' && body.track) {
      // Add track to playlist
      const track = body.track;

      // Validate track data
      if (!track.id || !track.title || !track.artist || !track.url) {
        return NextResponse.json(
          { error: 'Invalid track data. Required: id, title, artist, url' },
          { status: 400 }
        );
      }

      // Check if track already exists in playlist
      const trackExists = playlist.tracks.some((t: any) => t.id === track.id);
      
      if (trackExists) {
        return NextResponse.json(
          { error: 'Track already exists in playlist' },
          { status: 400 }
        );
      }

      // Add track with timestamp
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

      console.log('✅ Track added to playlist:', track.title);

      return NextResponse.json({
        message: 'Track added successfully',
        playlist: {
          ...playlist.toObject(),
          _id: playlist._id.toString(),
          userId: playlist.userId.toString()
        }
      });

    } else if (body.action === 'remove' && body.trackId) {
      // Remove track from playlist
      const trackId = body.trackId;

      const initialLength = playlist.tracks.length;
      playlist.tracks = playlist.tracks.filter((t: any) => t.id !== trackId);

      if (playlist.tracks.length === initialLength) {
        return NextResponse.json(
          { error: 'Track not found in playlist' },
          { status: 404 }
        );
      }

      await playlist.save();

      console.log('✅ Track removed from playlist:', trackId);

      return NextResponse.json({
        message: 'Track removed successfully',
        playlist: {
          ...playlist.toObject(),
          _id: playlist._id.toString(),
          userId: playlist.userId.toString()
        }
      });

    } else if (body.name || body.description !== undefined || body.isPublic !== undefined) {
      // Update playlist metadata
      if (body.name) playlist.name = body.name.trim();
      if (body.description !== undefined) playlist.description = body.description;
      if (body.isPublic !== undefined) playlist.isPublic = body.isPublic;

      await playlist.save();

      console.log('✅ Playlist metadata updated');

      return NextResponse.json({
        message: 'Playlist updated successfully',
        playlist: {
          ...playlist.toObject(),
          _id: playlist._id.toString(),
          userId: playlist.userId.toString()
        }
      });

    } else if (body.action === 'reorder' && Array.isArray(body.trackIds)) {
      // Reorder tracks in playlist
      const trackIds = body.trackIds;
      const trackMap = new Map(playlist.tracks.map((t: any) => [t.id, t]));
      
      const reorderedTracks = trackIds
        .map((id: string) => trackMap.get(id))
        .filter((t: any) => t !== undefined);

      if (reorderedTracks.length !== playlist.tracks.length) {
        return NextResponse.json(
          { error: 'Invalid track order' },
          { status: 400 }
        );
      }

      playlist.tracks = reorderedTracks;
      await playlist.save();

      console.log('✅ Playlist tracks reordered');

      return NextResponse.json({
        message: 'Tracks reordered successfully',
        playlist: {
          ...playlist.toObject(),
          _id: playlist._id.toString(),
          userId: playlist.userId.toString()
        }
      });

    } else {
      return NextResponse.json(
        { error: 'Invalid update operation' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('❌ Error updating playlist:', error);
    return NextResponse.json(
      { error: 'Failed to update playlist' },
      { status: 500 }
    );
  }
}

// ======================================
// DELETE - Delete Playlist
// ======================================
export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const params = await props.params;
    const playlistId = params.id;

    console.log('🗑️ DELETE Playlist:', playlistId);

    // Validate ObjectId format
    if (!isValidObjectId(playlistId)) {
      console.error('❌ Invalid playlist ID format:', playlistId);
      return NextResponse.json({ error: 'Invalid playlist ID' }, { status: 400 });
    }

    await dbConnect();

    const playlist = await Playlist.findById(playlistId);

    if (!playlist) {
      return NextResponse.json({ error: 'Playlist not found' }, { status: 404 });
    }

    // Check ownership
    if (playlist.userId !== session.user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    await Playlist.findByIdAndDelete(playlistId);

    console.log('✅ Playlist deleted successfully');

    return NextResponse.json({
      message: 'Playlist deleted successfully'
    });

  } catch (error) {
    console.error('❌ Error deleting playlist:', error);
    return NextResponse.json(
      { error: 'Failed to delete playlist' },
      { status: 500 }
    );
  }
}