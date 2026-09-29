import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env";

cloudinary.config({
  cloud_name: env.cloudinaryCloudName,
  api_key: env.cloudinaryApiKey,
  api_secret: env.cloudinaryApiSecret,
  secure: true,
});

/**
 * Uploads a base64 or remote image to Cloudinary and returns the secure URL.
 * The admin panel / frontend is expected to send either a data URI or an
 * already-hosted URL; raw multipart file uploads can be wired in the same
 * way using multer + this function if needed later.
 */
export async function uploadImage(
  source: string,
  folder = "furusato"
): Promise<string> {
  const result = await cloudinary.uploader.upload(source, {
    folder,
    resource_type: "image",
  });
  return result.secure_url;
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret
  );
}

/** Uploads an in-memory file (e.g. from multer) and returns its URL + public id. */
export function uploadImageBuffer(
  buffer: Buffer,
  folder = "furusato"
): Promise<{ url: string; publicId: string }> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (err, result) => {
        if (err || !result) {
          reject(err ?? new Error("Cloudinary upload failed"));
          return;
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

export { cloudinary };
