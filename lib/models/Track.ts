import mongoose, { Schema, Document } from 'mongoose';

export interface ITrack extends Document {
  title: string;
  artist: string;
  artwork?: string;
  url: string;
  duration: number;
  source: string;
  userId: string;
  isLive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TrackSchema = new Schema<ITrack>({
  title: {
    type: String,
    required: true,
    trim: true
  },
  artist: {
    type: String,
    required: true,
    trim: true
  },
  artwork: {
    type: String,
    default: ''
  },
  url: {
    type: String,
    required: true
  },
  duration: {
    type: Number,
    default: 0
  },
  source: {
    type: String,
    default: 'upload',
    enum: ['upload', 'youtube', 'soundcloud', 'spotify', 'radio', 'podcast']
  },
  userId: {
    type: String,
    required: true,
    index: true
  },
  isLive: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for faster queries
TrackSchema.index({ userId: 1, createdAt: -1 });
TrackSchema.index({ title: 'text', artist: 'text' });

const Track = mongoose.models.Track || mongoose.model<ITrack>('Track', TrackSchema);

export default Track;