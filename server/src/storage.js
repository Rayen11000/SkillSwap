// Where profile photos are kept. This is the only file that knows photos live on the local disk:
// to move to Cloudinary (or S3) later, rewrite saveAvatar and deleteAvatar here to call that service
// and return its URL. Routes only store whatever path saveAvatar returns.
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const UPLOADS_DIR = fileURLToPath(new URL("../uploads", import.meta.url));
const AVATARS_DIR = path.join(UPLOADS_DIR, "avatars");
const AVATARS_URL = "/uploads/avatars/";

// Saves a finished webp image and returns the path to store on the user.
// The name is built from the user id and the time, never from the client's filename.
export async function saveAvatar(userId, buffer) {
  await mkdir(AVATARS_DIR, { recursive: true });
  let timestamp = Date.now();
  for (;;) {
    const name = `${userId}-${timestamp}.webp`;
    try {
      // "wx" fails instead of overwriting, so two uploads can never share a file.
      await writeFile(path.join(AVATARS_DIR, name), buffer, { flag: "wx" });
      return `${AVATARS_URL}${name}`;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      timestamp += 1; // two uploads in the same millisecond: take the next free name
    }
  }
}

// Deletes a photo this user uploaded. Links, empty values and other users' files are ignored.
// Never throws: a leftover file must not undo a profile change that is already saved.
export async function deleteAvatar(userId, photo) {
  if (!photo || !photo.startsWith(AVATARS_URL)) return;
  const name = photo.slice(AVATARS_URL.length);
  const prefix = `${userId}-`;
  if (!name.startsWith(prefix) || !/^\d+\.webp$/.test(name.slice(prefix.length))) return;
  try {
    await unlink(path.join(AVATARS_DIR, name));
  } catch (error) {
    if (error.code !== "ENOENT") console.error("Could not delete old photo:", error.message);
  }
}
