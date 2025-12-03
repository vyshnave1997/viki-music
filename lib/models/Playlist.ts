// ============================================
// lib/models/Playlist.ts - Playlist Model (SIMPLIFIED)
// ============================================
import mongoose, { Schema, Document } from 'mongoose';

export interface ITrack {
  id: string;
  title: string;
  artist: string;
  artwork?: string;
  url: string;
  duration: number;
  source: string;
  addedAt?: Date;
}

export interface IPlaylist extends Document {
  name: string;
  description?: string;
  userId: string;
  tracks: ITrack[];
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TrackSchema = new Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  artist: { type: String, required: true },
  artwork: { type: String },
  url: { type: String, required: true },
  duration: { type: Number, default: 0 },
  source: { type: String, default: 'unknown' },
  addedAt: { type: Date, default: Date.now }
}, { _id: false });

const PlaylistSchema = new Schema<IPlaylist>({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  userId: {
    type: String, // Store as string instead of ObjectId
    required: true,
    index: true
  },
  tracks: {
    type: [TrackSchema],
    default: []
  },
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

// Index for faster queries
PlaylistSchema.index({ userId: 1, createdAt: -1 });

// Prevent model recompilation in development
const Playlist = mongoose.models.Playlist || mongoose.model<IPlaylist>('Playlist', PlaylistSchema);

export default Playlist;