// ============================================
// CRITICAL ISSUES IDENTIFIED & FIXED:
// ============================================
// 1. Next.js 15 params are now Promise objects (must await them)
// 2. mongoose.Types.ObjectId casting issues with string IDs
// 3. Inconsistent ID type handling between frontend and backend
// 4. Missing validation for ObjectId format
// ============================================

// ============================================
// app/api/playlists/[id]/route.ts - FIXED VERSION
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Playlist from '@/lib/models/Playlist';
import mongoose from 'mongoose';

// Helper function to validate MongoDB ObjectId
function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id) && /^[a-f\d]{24}$/i.test(id);
}

// GET - Fetch single playlist
export async function GET(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // CRITICAL FIX: Await params in Next.js 15
    const params = await props.params;
    const playlistId = params.id;

    console.log('GET Playlist - ID:', playlistId, 'User:', session.user.id);

    // Validate ObjectId format
    if (!isValidObjectId(playlistId)) {
      console.error('❌ Invalid playlist ID format:', playlistId);
      return NextResponse.json({ error: 'Invalid playlist ID' }, { status: 400 });
    }

    await dbConnect();
    
    const playlist = await Playlist.findOne({
      _id: playlistId,
      userId: session.user.id
    }).lean();
    
    if (!playlist) {
      console.log('❌ Playlist not found');
      return NextResponse.json({ error: 'Playlist not found' }, { status: 404 });
    }

    console.log('✅ Playlist found:', playlist.name);

    // Format response with string IDs
    const formatted = {
      _id: playlist._id.toString(),
      name: playlist.name,
      description: playlist.description || '',
      userId: playlist.userId.toString(),
      tracks: playlist.tracks || [],
      isPublic: playlist.isPublic || false,
      createdAt: playlist.createdAt,
      updatedAt: playlist.updatedAt
    };

    return NextResponse.json(formatted);
  } catch (error) {
    console.error('❌ GET Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch playlist' }, 
      { status: 500 }
    );
  }
}

// PUT - Update playlist (add/remove tracks or update info)
export async function PUT(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // CRITICAL FIX: Await params in Next.js 15
    const params = await props.params;
    const playlistId = params.id;

    const body = await request.json();
    const { track, action, name, description, isPublic } = body;

    console.log('===== PUT REQUEST =====');
    console.log('Playlist ID:', playlistId);
    console.log('Action:', action);
    console.log('Track:', track);
    console.log('User ID:', session.user.id);

    // Validate ObjectId format
    if (!isValidObjectId(playlistId)) {
      console.error('❌ Invalid playlist ID format:', playlistId);
      return NextResponse.json({ error: 'Invalid playlist ID' }, { status: 400 });
    }

    await dbConnect();
    
    // Find playlist - use string comparison for userId
    const playlist = await Playlist.findOne({
      _id: playlistId,
      userId: session.user.id // Compare as strings
    });
    
    if (!playlist) {
      console.log('❌ Playlist not found for ID:', playlistId);
      return NextResponse.json({ error: 'Playlist not found' }, { status: 404 });
    }

    console.log('✅ Playlist found:', playlist.name, 'Tracks:', playlist.tracks.length);

    // Update playlist info
    if (name !== undefined) {
      playlist.name = name.trim();
      console.log('📝 Updating name to:', name);
    }
    if (description !== undefined) {
      playlist.description = description;
      console.log('📝 Updating description');
    }
    if (isPublic !== undefined) {
      playlist.isPublic = isPublic;
      console.log('📝 Updating isPublic to:', isPublic);
    }

    // Handle track operations
    if (track && action) {
      if (action === 'add') {
        // Validate track data
        if (!track.id || !track.title || !track.artist || !track.url) {
          console.error('❌ Invalid track data:', track);
          return NextResponse.json({ 
            error: 'Invalid track data. Required: id, title, artist, url' 
          }, { status: 400 });
        }

        // Check if track already exists
        const exists = playlist.tracks.some((t: any) => t.id === track.id);
        
        if (exists) {
          console.log('ℹ️ Track already exists in playlist');
          return NextResponse.json({ 
            error: 'Track already exists in playlist' 
          }, { status: 400 });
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
        
        console.log('✅ Track added. Total tracks:', playlist.tracks.length);
        
      } else if (action === 'remove') {
        if (!track.id) {
          console.error('❌ No track ID provided for removal');
          return NextResponse.json({ 
            error: 'Track ID required for removal' 
          }, { status: 400 });
        }

        const beforeLength = playlist.tracks.length;
        playlist.tracks = playlist.tracks.filter((t: any) => t.id !== track.id);
        const removed = beforeLength - playlist.tracks.length;
        
        console.log(`✅ Removed ${removed} track(s). Remaining:`, playlist.tracks.length);
        
        if (removed === 0) {
          return NextResponse.json({ 
            error: 'Track not found in playlist' 
          }, { status: 404 });
        }
      } else {
        console.error('❌ Invalid action:', action);
        return NextResponse.json({ 
          error: 'Invalid action. Use "add" or "remove"' 
        }, { status: 400 });
      }
    }

    // Save with error handling
    try {
      await playlist.save();
      console.log('✅ Playlist saved successfully');
    } catch (saveError) {
      console.error('❌ Save error:', saveError);
      throw new Error('Failed to save playlist changes');
    }

    // Return formatted response
    const formatted = {
      _id: playlist._id.toString(),
      name: playlist.name,
      description: playlist.description,
      userId: playlist.userId.toString(),
      tracks: playlist.tracks,
      isPublic: playlist.isPublic,
      createdAt: playlist.createdAt,
      updatedAt: playlist.updatedAt
    };

    return NextResponse.json(formatted);
    
  } catch (error) {
    console.error('❌ PUT Error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to update playlist',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
}

// DELETE - Delete playlist
export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // CRITICAL FIX: Await params in Next.js 15
    const params = await props.params;
    const playlistId = params.id;

    console.log('DELETE Playlist - ID:', playlistId);

    // Validate ObjectId format
    if (!isValidObjectId(playlistId)) {
      console.error('❌ Invalid playlist ID format:', playlistId);
      return NextResponse.json({ error: 'Invalid playlist ID' }, { status: 400 });
    }

    await dbConnect();
    
    const result = await Playlist.findOneAndDelete({
      _id: playlistId,
      userId: session.user.id
    });
    
    if (!result) {
      console.log('❌ Playlist not found for deletion');
      return NextResponse.json({ error: 'Playlist not found' }, { status: 404 });
    }

    console.log('✅ Playlist deleted:', playlistId);
    
    return NextResponse.json({ 
      message: 'Playlist deleted successfully',
      id: playlistId 
    });
    
  } catch (error) {
    console.error('❌ DELETE Error:', error);
    return NextResponse.json(
      { error: 'Failed to delete playlist' }, 
      { status: 500 }
    );
  }
}

// ============================================
// app/api/playlists/route.ts - FIXED VERSION
// ============================================
export async function GET_ALL() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('GET All Playlists - User:', session.user.id);

    await dbConnect();
    
    const playlists = await Playlist.find({ 
      userId: session.user.id
    }).sort({ createdAt: -1 }).lean();

    console.log('✅ Found', playlists.length, 'playlists');

    // Ensure IDs are strings
    const formatted = playlists.map(p => ({
      _id: p._id.toString(),
      name: p.name,
      description: p.description || '',
      userId: p.userId.toString(),
      tracks: p.tracks || [],
      isPublic: p.isPublic || false,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error('❌ GET All Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch playlists' }, 
      { status: 500 }
    );
  }
}

export async function POST_CREATE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, description, isPublic } = await request.json();

    if (!name || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Playlist name is required' }, 
        { status: 400 }
      );
    }

    console.log('POST Create Playlist - Name:', name, 'User:', session.user.id);

    await dbConnect();

    // Create playlist
    const newPlaylist = new Playlist({
      name: name.trim(),
      description: description || '',
      userId: session.user.id, // Store as string
      tracks: [],
      isPublic: isPublic || false
    });

    await newPlaylist.save();

    console.log('✅ Playlist created:', newPlaylist._id.toString());

    // Return formatted response
    const response = {
      _id: newPlaylist._id.toString(),
      name: newPlaylist.name,
      description: newPlaylist.description,
      userId: newPlaylist.userId.toString(),
      tracks: newPlaylist.tracks,
      isPublic: newPlaylist.isPublic,
      createdAt: newPlaylist.createdAt,
      updatedAt: newPlaylist.updatedAt
    };

    return NextResponse.json(response, { status: 201 });
    
  } catch (error) {
    console.error('❌ POST Error:', error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: 'Failed to create playlist', details: error.message }, 
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to create playlist' }, 
      { status: 500 }
    );
  }
}