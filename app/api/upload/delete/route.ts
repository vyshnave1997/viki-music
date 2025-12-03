// ============================================
// app/api/upload/delete/route.ts
// Dedicated route for deleting uploaded tracks
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import getSession from '@/lib/auth';
import connectMongoDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import { cloudinaryAPI } from '@/lib/apis/cloudinary';

export async function POST(req: NextRequest) {
  console.log('🗑️ POST /api/upload/delete - Delete handler started');
  
  try {
    // 1. Check authentication
    const session = await getSession();
    if (!session || !session.user?.id) {
      console.log('❌ Unauthorized - no session');
      return NextResponse.json({ 
        error: 'Unauthorized',
        message: 'You must be logged in to delete uploads' 
      }, { status: 401 });
    }
    console.log('✅ User authenticated:', session.user.id);

    // 2. Parse request body
    const body = await req.json();
    const { cloudinaryId } = body;
    
    console.log('🗑️ Request to delete:', cloudinaryId);
    console.log('🗑️ ID type:', typeof cloudinaryId);
    
    if (!cloudinaryId) {
      return NextResponse.json({ 
        error: 'Missing cloudinaryId',
        message: 'cloudinaryId is required in request body'
      }, { status: 400 });
    }

    // 3. Connect to database
    console.log('💾 Connecting to database...');
    await connectMongoDB();
    const user = await User.findById(session.user.id);
    
    if (!user) {
      console.log('❌ User not found');
      return NextResponse.json({ 
        error: 'User not found' 
      }, { status: 404 });
    }

    // 4. Check if track exists in user's uploads
    const track = user.uploadedTracks?.find(
      (track: any) => track.cloudinaryId === cloudinaryId || track.id === cloudinaryId
    );

    if (!track) {
      console.log('❌ Track not found in user uploads');
      console.log('Available tracks:', user.uploadedTracks?.map((t: any) => t.cloudinaryId));
      return NextResponse.json({ 
        error: 'Track not found',
        message: 'This track does not exist or does not belong to you'
      }, { status: 404 });
    }

    // 5. Delete from Cloudinary
    let cloudinaryDeleted = false;
    try {
      console.log('☁️ Deleting audio from Cloudinary...');
      await cloudinaryAPI.deleteAudio(cloudinaryId);
      cloudinaryDeleted = true;
      
      // Also delete album art if it exists
      if (track.albumArtCloudinaryId) {
        console.log('☁️ Deleting album art from Cloudinary...');
        await cloudinaryAPI.deleteImage(track.albumArtCloudinaryId);
      }
      
      console.log('✅ Cloudinary delete successful');
    } catch (cloudinaryError) {
      console.error('⚠️ Cloudinary delete error:', cloudinaryError);
      console.log('⚠️ Continuing with database deletion...');
      // Continue anyway - the file might already be deleted from Cloudinary
    }

    // 6. Remove from database
    console.log('💾 Removing from database...');
    const beforeCount = user.uploadedTracks?.length || 0;
    console.log('📊 Tracks before delete:', beforeCount);
    
    user.uploadedTracks = user.uploadedTracks?.filter(
      (upload: any) => 
        upload.cloudinaryId !== cloudinaryId && 
        upload.id !== cloudinaryId
    ) || [];
    
    const afterCount = user.uploadedTracks.length;
    console.log('📊 Tracks after delete:', afterCount);
    console.log('📊 Deleted:', beforeCount - afterCount, 'track(s)');
    
    await user.save();
    console.log('✅ Database updated successfully');

    return NextResponse.json({ 
      success: true, 
      deleted: cloudinaryId,
      message: 'Track deleted successfully',
      cloudinaryDeleted,
      remainingTracks: afterCount
    });
    
  } catch (error) {
    console.error('❌ DELETE error:', error);
    console.error('❌ Error type:', error instanceof Error ? error.constructor.name : typeof error);
    console.error('❌ Error message:', error instanceof Error ? error.message : String(error));
    console.error('❌ Error stack:', error instanceof Error ? error.stack : 'No stack');
    
    return NextResponse.json({ 
      error: 'Delete failed',
      message: error instanceof Error ? error.message : 'Unknown error',
      details: error instanceof Error ? error.toString() : String(error)
    }, { status: 500 });
  }
}