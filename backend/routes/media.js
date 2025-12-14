const express = require('express');
const router = express.Router();
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const { auth } = require('../middleware/auth');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed'));
  }
});

// Upload image
router.post('/upload', auth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}`;
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    
    // Ensure uploads directory exists
    await fs.mkdir(uploadsDir, { recursive: true });
    
    // Process and save original
    const originalPath = path.join(uploadsDir, `${filename}-original.webp`);
    await sharp(req.file.buffer)
      .webp({ quality: 90 })
      .toFile(originalPath);
    
    // Create thumbnail
    const thumbnailPath = path.join(uploadsDir, `${filename}-thumb.webp`);
    await sharp(req.file.buffer)
      .resize(400, 400, { fit: 'inside' })
      .webp({ quality: 80 })
      .toFile(thumbnailPath);
    
    // Get image metadata
    const metadata = await sharp(req.file.buffer).metadata();
    
    res.json({
      url: `/uploads/${filename}-original.webp`,
      thumbnail: `/uploads/${filename}-thumb.webp`,
      width: metadata.width,
      height: metadata.height,
      size: req.file.size,
      filename: req.file.originalname
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Crop/resize image
router.post('/edit', auth, async (req, res) => {
  try {
    const { imageUrl, width, height, x, y, cropWidth, cropHeight } = req.body;
    
    if (!imageUrl) {
      return res.status(400).json({ error: 'Image URL required' });
    }
    
    const imagePath = path.join(__dirname, '..', imageUrl);
    const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}`;
    const outputPath = path.join(__dirname, '..', 'uploads', `${filename}.webp`);
    
    let processor = sharp(imagePath);
    
    // Apply crop if specified
    if (cropWidth && cropHeight) {
      processor = processor.extract({
        left: Math.round(x || 0),
        top: Math.round(y || 0),
        width: Math.round(cropWidth),
        height: Math.round(cropHeight)
      });
    }
    
    // Apply resize if specified
    if (width || height) {
      processor = processor.resize(
        width ? Math.round(width) : null,
        height ? Math.round(height) : null,
        { fit: 'inside' }
      );
    }
    
    await processor.webp({ quality: 90 }).toFile(outputPath);
    
    const metadata = await sharp(outputPath).metadata();
    
    res.json({
      url: `/uploads/${filename}.webp`,
      width: metadata.width,
      height: metadata.height
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete image
router.delete('/:filename', auth, async (req, res) => {
  try {
    const { filename } = req.params;
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    const filePath = path.join(uploadsDir, filename);
    
    await fs.unlink(filePath);
    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    if (error.code === 'ENOENT') {
      return res.status(404).json({ error: 'File not found' });
    }
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
