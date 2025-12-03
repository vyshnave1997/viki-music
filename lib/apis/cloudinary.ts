// ============================================
// lib/apis/cloudinary.ts - FIXED
// ============================================
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const cloudinaryAPI = {
  async uploadAudio(file: File, metadata: { title: string; artist: string }) {
    try {
      console.log('📤 Cloudinary: Starting audio upload for', file.name);
      
      // Convert File to Buffer
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      console.log('📦 Buffer created, size:', buffer.length, 'bytes');
      
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            resource_type: 'video', // Audio files use 'video' resource type
            folder: 'viki-music',
            public_id: `${Date.now()}_${metadata.title.replace(/[^a-zA-Z0-9]/g, '_')}`,
            tags: ['user-upload', metadata.artist],
          },
          (error, result) => {
            if (error) {
              console.error('❌ Cloudinary audio upload error:', error);
              reject(error);
            } else {
              console.log('✅ Cloudinary audio upload successful:', result?.public_id);
              resolve(result);
            }
          }
        );
        
        uploadStream.end(buffer);
      });
    } catch (error) {
      console.error('❌ Cloudinary uploadAudio error:', error);
      throw error;
    }
  },

  async uploadImage(file: File, metadata: { title: string }) {
    try {
      console.log('📤 Cloudinary: Starting image upload for', file.name);
      
      // Convert File to Buffer
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      console.log('📦 Image buffer created, size:', buffer.length, 'bytes');
      
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            resource_type: 'image',
            folder: 'viki-music/album-art',
            public_id: `${Date.now()}_${metadata.title.replace(/[^a-zA-Z0-9]/g, '_')}`,
            transformation: [
              { width: 500, height: 500, crop: 'fill' }, // Resize to 500x500
              { quality: 'auto' }
            ]
          },
          (error, result) => {
            if (error) {
              console.error('❌ Cloudinary image upload error:', error);
              reject(error);
            } else {
              console.log('✅ Cloudinary image upload successful:', result?.public_id);
              resolve(result);
            }
          }
        );
        
        uploadStream.end(buffer);
      });
    } catch (error) {
      console.error('❌ Cloudinary uploadImage error:', error);
      throw error;
    }
  },

  async deleteAudio(publicId: string) {
    try {
      console.log('🗑️ Cloudinary deleteAudio called for:', publicId);
      
      if (!publicId || typeof publicId !== 'string') {
        throw new Error(`Invalid public_id: ${publicId}`);
      }

      const result = await cloudinary.uploader.destroy(publicId, { 
        resource_type: 'video',
        invalidate: true
      });
      
      console.log('✅ Cloudinary audio delete result:', result);
      return result;
      
    } catch (error) {
      console.error('❌ Cloudinary delete audio error:', error);
      throw error;
    }
  },

  async deleteImage(publicId: string) {
    try {
      console.log('🗑️ Cloudinary deleteImage called for:', publicId);
      
      if (!publicId || typeof publicId !== 'string') {
        throw new Error(`Invalid public_id: ${publicId}`);
      }

      const result = await cloudinary.uploader.destroy(publicId, { 
        resource_type: 'image',
        invalidate: true
      });
      
      console.log('✅ Cloudinary image delete result:', result);
      return result;
      
    } catch (error) {
      console.error('❌ Cloudinary delete image error:', error);
      throw error;
    }
  }
};
// Also export for backward compatibility
export const deleteFromCloudinary = cloudinaryAPI.deleteAudio;
export default cloudinaryAPI;

export { cloudinary };