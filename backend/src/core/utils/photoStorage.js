const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const config = require('../../config/config');
const { BadRequestError } = require('../errors/AppError');

const UPLOADS_ROOT = path.resolve(__dirname, '../../../uploads');
const STUDENT_PHOTOS_DIR = path.join(UPLOADS_ROOT, 'students');
const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

/**
 * Validate and persist a base64 data-URL student photo.
 * In production (ephemeral cloud hosts), stores the resized data URL directly in MySQL.
 * In local development, saves the image file to disk under /uploads/students.
 */
function saveStudentPhoto(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') {
    throw new BadRequestError('Invalid photo format.');
  }

  const match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) {
    throw new BadRequestError('Photo must be a valid JPG, PNG, or WEBP image.');
  }

  const mimeType = match[1].toLowerCase();
  const ext = MIME_TO_EXT[mimeType];
  if (!ext) {
    throw new BadRequestError('Unsupported image type. Allowed: JPG, PNG, WEBP.');
  }

  const cleanBase64 = match[2].replace(/\s/g, '');
  const buffer = Buffer.from(cleanBase64, 'base64');
  if (!buffer.length || buffer.length > MAX_PHOTO_BYTES) {
    throw new BadRequestError('Photo size must be under 2 MB.');
  }

  // On cloud hosts (e.g., Render/Koyeb) with ephemeral disks, store directly in DB
  if (config.isProduction || process.env.PHOTO_STORAGE === 'db') {
    return {
      photoUrl: `data:${mimeType};base64,${cleanBase64}`,
      filePath: null,
    };
  }

  fs.mkdirSync(STUDENT_PHOTOS_DIR, { recursive: true });

  const fileName = `${crypto.randomUUID()}.${ext}`;
  const filePath = path.join(STUDENT_PHOTOS_DIR, fileName);
  fs.writeFileSync(filePath, buffer);

  return {
    photoUrl: `/uploads/students/${fileName}`,
    filePath,
  };
}

/**
 * Safely delete a previously saved student photo from disk.
 */
function deleteStudentPhoto(photoUrl) {
  if (!photoUrl || typeof photoUrl !== 'string') return;
  if (!photoUrl.startsWith('/uploads/students/')) return;

  const fileName = path.basename(photoUrl);
  const targetPath = path.join(STUDENT_PHOTOS_DIR, fileName);
  if (fs.existsSync(targetPath)) {
    try {
      fs.unlinkSync(targetPath);
    } catch (_) {
      // Non-fatal cleanup failure
    }
  }
}

module.exports = {
  saveStudentPhoto,
  deleteStudentPhoto,
  MAX_PHOTO_BYTES,
};
