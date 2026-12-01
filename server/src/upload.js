// Receives and cleans uploaded profile photos (Multer + sharp).
import path from "node:path";
import multer from "multer";
import sharp from "sharp";
import { HttpError, badRequest } from "./errors.js";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const EXTENSIONS_BY_TYPE = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};
const REAL_FORMATS = ["jpeg", "png", "webp"];

// The file stays in memory until sharp has rebuilt it, so nothing unchecked reaches the disk.
const uploader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PHOTO_BYTES, files: 1, fields: 0 },
  fileFilter(req, file, done) {
    const extensions = EXTENSIONS_BY_TYPE[file.mimetype];
    const matches = extensions && extensions.includes(path.extname(file.originalname).toLowerCase());
    if (matches) done(null, true);
    else done(badRequest("Use a JPG, PNG or WebP image."));
  },
}).single("photo");

// Middleware: puts the uploaded file in req.file, or answers 400 / 413.
export function receivePhoto(req, res, next) {
  uploader(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") return next(new HttpError(413, "Use an image under 5 MB."));
      return next(badRequest("Send one photo file."));
    }
    if (error) return next(error instanceof HttpError ? error : badRequest("The upload couldn't be read. Try again."));
    if (!req.file) return next(badRequest("Choose a photo to upload."));
    next();
  });
}

// Crops to a 400x400 webp. Rebuilding the image also drops its metadata (such as GPS location).
// The real format is read from the bytes, so a renamed file can't pass as a photo.
export async function processAvatar(buffer) {
  try {
    const image = sharp(buffer, { limitInputPixels: 50_000_000 });
    const { format } = await image.metadata();
    if (!REAL_FORMATS.includes(format)) throw new Error(`Unsupported format: ${format}`);
    return await image
      .rotate() // apply the camera's orientation before the metadata is dropped
      .resize(400, 400, { fit: "cover" })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw badRequest("That file isn't a valid image. Use a JPG, PNG or WebP.");
  }
}
