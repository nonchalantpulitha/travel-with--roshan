const express = require('express');
const { randomUUID } = require('node:crypto');
const cloudinary = require('cloudinary').v2;
const requireAdmin = require('../middleware/auth');

const router = express.Router();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

router.post(
  '/',
  requireAdmin,
  express.raw({
    type: ['image/jpeg', 'image/png', 'image/webp'],
    limit: '5mb',
  }),
  async (req, res) => {
    try {
      const b = req.body;

      if (!Buffer.isBuffer(b)) {
        return res.status(400).json({
          message: 'Select a JPG, PNG or WebP image.',
        });
      }

      const type = req.get('content-type');

      const ext =
        type === 'image/jpeg' &&
        b.length > 3 &&
        b[0] === 255 &&
        b[1] === 216 &&
        b[2] === 255
          ? 'jpg'
          : type === 'image/png' &&
              b.subarray(0, 8).equals(
                Buffer.from('89504e470d0a1a0a', 'hex')
              )
            ? 'png'
            : type === 'image/webp' &&
                b.length >= 12 &&
                b.toString('ascii', 0, 4) === 'RIFF' &&
                b.toString('ascii', 8, 12) === 'WEBP'
              ? 'webp'
              : null;

      if (!ext) {
        return res.status(400).json({
          message: 'Invalid image signature.',
        });
      }

      const result = await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            {
              folder: 'travel-with-roshan',
              public_id: randomUUID(),
              resource_type: 'image',
            },
            (error, uploadedImage) => {
              if (error) return reject(error);
              resolve(uploadedImage);
            }
          )
          .end(b);
      });

      return res.status(201).json({
        imageUrl: result.secure_url,
      });
    } catch (error) {
      console.error('Cloudinary upload failed:', error);
      return res.status(500).json({
        message: 'Image upload failed. Check the backend logs.',
      });
    }
  }
);

module.exports = router;