// ============================================
// app/api/upload/route.ts - ENHANCED WITH FULL METADATA
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import getSession from '@/lib/auth';
import connectMongoDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import { cloudinaryAPI } from '@/lib/apis/cloudinary';

// GET: List all uploads for current user
export async function GET(req: NextRequest) {
  console.log('📥 GET /api/upload - Fetching uploads');
  
  try {
    const session = await getSession();
    console.log('Session:', session?.user?.id ? 'Valid' : 'None');
    
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectMongoDB();
    const user = await User.findById(session.user.id);
    
    if (!user) {
      console.log('❌ User not found:', session.user.id);
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    const uploads = user.uploadedTracks || [];
    console.log('✅ Returning', uploads.length, 'uploaded tracks');
    
    return NextResponse.json(uploads);
  } catch (error) {
    console.error('❌ GET Error:', error);
    return NextResponse.json({ 
      error: 'Failed to load uploads',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// POST: Upload new audio file with full metadata
export async function POST(req: NextRequest) {
  console.log('📤 POST /api/upload - Starting upload');
  
  try {
    // 1. Check authentication
    const session = await getSession();
    if (!session || !session.user?.id) {
      console.log('❌ No session');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.log('✅ User authenticated:', session.user.id);

    // 2. Parse form data
    console.log('📦 Parsing form data...');
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const title = formData.get('title') as string;
    const artist = formData.get('artist') as string;
    
    // Basic fields
    const album = formData.get('album') as string | null;
    const albumArt = formData.get('albumArt') as File | null;
    
    // Extended metadata fields
    const genre = formData.get('genre') as string | null;
    const language = formData.get('language') as string | null;
    const mood = formData.get('mood') as string | null;
    const year = formData.get('year') as string | null;
    const composer = formData.get('composer') as string | null;
    const lyricist = formData.get('lyricist') as string | null;
    const movie = formData.get('movie') as string | null;
    const label = formData.get('label') as string | null;
    const copyright = formData.get('copyright') as string | null;
    const comment = formData.get('comment') as string | null;

    console.log('Form data:', {
      hasFile: !!file,
      fileName: file?.name,
      fileSize: file?.size,
      title,
      artist,
      album,
      genre,
      language,
      mood,
      year,
      hasAlbumArt: !!albumArt
    });

    if (!file || !title || !artist) {
      return NextResponse.json({ 
        error: 'Missing required fields',
        details: { hasFile: !!file, hasTitle: !!title, hasArtist: !!artist }
      }, { status: 400 });
    }

    // 3. Check Cloudinary configuration
    if (!process.env.CLOUDINARY_CLOUD_NAME || 
        !process.env.CLOUDINARY_API_KEY || 
        !process.env.CLOUDINARY_API_SECRET) {
      console.error('❌ Cloudinary not configured');
      return NextResponse.json({ 
        error: 'Server configuration error - Cloudinary credentials missing' 
      }, { status: 500 });
    }

    // 4. Upload audio to Cloudinary
    console.log('☁️ Uploading audio to Cloudinary...');
    const audioResult = await cloudinaryAPI.uploadAudio(file, { title, artist }) as { 
      public_id: string; 
      secure_url: string;
      duration?: number;
      format?: string;
    };
    console.log('✅ Audio upload successful:', audioResult.public_id);

    // 5. Upload album art to Cloudinary if provided
    let albumArtUrl = null;
    let albumArtCloudinaryId = null;
    let albumArtMimeType = null;
    let albumArtType = null;
    
    if (albumArt) {
      try {
        console.log('🖼️ Uploading album art to Cloudinary...');
        
        // Get MIME type from form data or default to jpeg
        albumArtMimeType = formData.get('albumArtMimeType') as string || 'image/jpeg';
        albumArtType = formData.get('albumArtType') as string || 'Front Cover';
        
        console.log('Album art metadata:', { albumArtMimeType, albumArtType });
        
        const artResult = await cloudinaryAPI.uploadImage(albumArt, { 
          title: `${title} - ${albumArtType}` 
        }) as { 
          public_id: string; 
          secure_url: string;
        };
        albumArtUrl = artResult.secure_url;
        albumArtCloudinaryId = artResult.public_id;
        console.log('✅ Album art upload successful:', artResult.public_id);
      } catch (artError) {
        console.error('⚠️ Album art upload failed:', artError);
        // Continue without album art
      }
    }

    // 6. Save to MongoDB with full metadata
    console.log('💾 Saving to database with full metadata...');
    await connectMongoDB();
    const user = await User.findById(session.user.id);
    
    if (!user) {
      console.log('❌ User not found');
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    const uploadData = {
      id: audioResult.public_id,
      cloudinaryId: audioResult.public_id,
      
      // Basic info
      title,
      artist,
      album: album || undefined,
      url: audioResult.secure_url,
      
      // Album art with metadata
      albumArt: albumArtUrl || undefined,
      albumArtCloudinaryId: albumArtCloudinaryId || undefined,
      albumArtMimeType: albumArtMimeType || undefined,
      albumArtType: albumArtType || undefined,
      
      // Extended metadata
      genre: genre || undefined,
      language: language || undefined,
      mood: mood || undefined,
      year: year ? parseInt(year) : undefined,
      composer: composer || undefined,
      lyricist: lyricist || undefined,
      movie: movie || undefined,
      label: label || undefined,
      copyright: copyright || undefined,
      comment: comment || undefined,
      
      // Technical info
      duration: audioResult.duration || undefined,
      format: audioResult.format || undefined,
      
      uploadedAt: new Date()
    };

    if (!user.uploadedTracks) {
      user.uploadedTracks = [];
    }
    user.uploadedTracks.push(uploadData);
    await user.save();

    console.log('✅ Upload complete and saved to database with full metadata');
    return NextResponse.json(uploadData);
    
  } catch (error) {
    console.error('❌ POST Error:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    
    return NextResponse.json({ 
      error: 'Upload failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}