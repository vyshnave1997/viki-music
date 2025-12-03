// ============================================
// lib/models/User.ts - UPDATED WITH FULL METADATA SUPPORT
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
    // Basic identifiers
    id: String,
    cloudinaryId: String,
    
    // Core track info
    title: { type: String, required: true },
    artist: { type: String, required: true },
    album: String,
    url: { type: String, required: true },
    
    // Album art
    albumArt: String, // Cloudinary URL for album art
    albumArtCloudinaryId: String, // Cloudinary ID for album art deletion
    albumArtMimeType: String, // image/jpeg, image/png, etc.
    albumArtType: String, // Front Cover, Back Cover, etc.
    
    // Extended metadata fields
    genre: String, // Pop, Rock, Malayalam, Tamil, etc.
    language: String, // English, Malayalam, Tamil, Hindi, etc.
    mood: String, // Happy, Sad, Energetic, Romantic, etc.
    year: Number, // Release/Recording year
    composer: String, // Music composer(s)
    lyricist: String, // Lyricist/Songwriter
    movie: String, // Movie/Show name
    label: String, // Record label/Publisher
    copyright: String, // Copyright information
    comment: String, // Additional notes/comments
    
    // Technical metadata
    duration: Number, // Track duration in seconds
    format: String, // Audio format (mp3, wav, etc.)
    bitrate: String, // Audio bitrate
    sampleRate: Number, // Sample rate in Hz
    
    // Timestamps
    uploadedAt: { type: Date, default: Date.now },
    updatedAt: Date // Last metadata update
  }],
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date, default: Date.now }
});

// Index for faster queries on uploaded tracks
UserSchema.index({ 'uploadedTracks.title': 'text', 'uploadedTracks.artist': 'text' });
UserSchema.index({ 'uploadedTracks.genre': 1 });
UserSchema.index({ 'uploadedTracks.language': 1 });
UserSchema.index({ 'uploadedTracks.year': 1 });

export default mongoose.models.User || mongoose.model('User', UserSchema);