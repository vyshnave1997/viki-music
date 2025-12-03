// ============================================
// lib/models/User.ts - UPDATED WITH ALBUM ART
// ============================================
import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: String,
  image: String,
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  likedTracks: [{ type: mongoose.Schema.Types.Mixed }],
  recentlyPlayed: [{ 
    track: { type: mongoose.Schema.Types.Mixed },
    playedAt: { type: Date, default: Date.now }
  }],
  uploadedTracks: [{
    id: String,
    title: String,
    artist: String,
    album: String, // NEW: Album name
    url: String,
    cloudinaryId: String,
    albumArt: String, // NEW: Cloudinary URL for album art
    albumArtCloudinaryId: String, // NEW: Cloudinary ID for album art deletion
    uploadedAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date, default: Date.now }
});

export default mongoose.models.User || mongoose.model('User', UserSchema);