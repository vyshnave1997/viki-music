// ============================================
// app/api/upload/update/route.ts - UPDATE TRACK METADATA
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import getSession from '@/lib/auth';
import connectMongoDB from '@/lib/mongodb';
import User from '@/lib/models/User';

export async function POST(req: NextRequest) {
  console.log('📝 POST /api/upload/update - Updating track metadata');
  
  try {
    // 1. Check authentication
    const session = await getSession();
    if (!session || !session.user?.id) {
      console.log('❌ No session');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.log('✅ User authenticated:', session.user.id);

    // 2. Parse request body
    const body = await req.json();
    const { trackId, updates } = body;

    console.log('Update request:', { trackId, updates });

    if (!trackId) {
      return NextResponse.json({ 
        error: 'Missing track ID' 
      }, { status: 400 });
    }

    // 3. Connect to MongoDB and find user
    await connectMongoDB();
    const user = await User.findById(session.user.id);
    
    if (!user) {
      console.log('❌ User not found');
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // 4. Find the track in user's uploaded tracks
    if (!user.uploadedTracks || user.uploadedTracks.length === 0) {
      return NextResponse.json({ error: 'No uploaded tracks found' }, { status: 404 });
    }

    const trackIndex = user.uploadedTracks.findIndex(
      (track: any) => track.id === trackId || track.cloudinaryId === trackId
    );

    if (trackIndex === -1) {
      console.log('❌ Track not found:', trackId);
      return NextResponse.json({ error: 'Track not found' }, { status: 404 });
    }

    // 5. Update the track metadata
    const currentTrack = user.uploadedTracks[trackIndex];
    
    user.uploadedTracks[trackIndex] = {
      ...currentTrack,
      ...updates,
      updatedAt: new Date()
    };

    // 6. Save to database
    await user.save();
    
    console.log('✅ Track metadata updated successfully');
    return NextResponse.json({ 
      success: true, 
      track: user.uploadedTracks[trackIndex] 
    });
    
  } catch (error) {
    console.error('❌ Update Error:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    
    return NextResponse.json({ 
      error: 'Update failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}