// ============================================
// 5. app/api/playlists/stats/route.ts - Get User Playlist Stats
// ============================================
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Playlist from '@/lib/models/Playlist';
import mongoose from 'mongoose';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    
    const userId = new mongoose.Types.ObjectId(session.user.id);
    
    const stats = await Playlist.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: null,
          totalPlaylists: { $sum: 1 },
          totalTracks: { $sum: { $size: '$tracks' } },
          publicPlaylists: {
            $sum: { $cond: ['$isPublic', 1, 0] }
          },
          privatePlaylists: {
            $sum: { $cond: ['$isPublic', 0, 1] }
          }
        }
      }
    ]);

    const result = stats[0] || {
      totalPlaylists: 0,
      totalTracks: 0,
      publicPlaylists: 0,
      privatePlaylists: 0
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching playlist stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' }, 
      { status: 500 }
    );
  }
}
