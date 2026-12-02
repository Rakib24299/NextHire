
import cloudinary, { configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
/**
 * @desc    Upload an image or PDF file to Cloudinary
 * @route   POST /api/v1/upload
 * @access  Protected
 */
export const uploadFile = async (req, res) => {
  try {
    if (!isCloudinaryConfigured()) {
      return res.status(503).json({
        success: false,
        message:
          'Cloudinary is not configured. Please add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to server/.env.'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a file to upload.'
      });
    }

    configureCloudinary();

    const isPdf = req.file.mimetype === 'application/pdf';
    const folder = isPdf ? 'NextHire/resumes' : 'NextHire/images';

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: isPdf ? 'raw' : 'image'
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      stream.end(req.file.buffer);
    });

    res.status(200).json({
      success: true,
      message: 'File uploaded successfully.',
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id
    });
  } catch (error) {
    console.error('Upload File Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while uploading file.'
    });
  }
};
