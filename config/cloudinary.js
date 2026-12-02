// import { v2 as cloudinary } from 'cloudinary';
// import crypto from 'crypto';
// import fs from 'fs';
// import path from 'path';
// import { fileURLToPath } from 'url';
// import { env, hasCloudinaryConfig } from './env.js';

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);
// const localUploadDir = path.resolve(__dirname, '..', 'uploads');

// if (hasCloudinaryConfig()) {
//   cloudinary.config({
//     cloud_name: env.CLOUDINARY_CLOUD_NAME,
//     api_key: env.CLOUDINARY_API_KEY,
//     api_secret: env.CLOUDINARY_API_SECRET,
//   });
// }

// export async function uploadMediaBuffer(file, folder = 'campusdesk') {
//   if (!file || !file.buffer) {
//     return null;
//   }

//   const isPdf = file.mimetype === 'application/pdf';
//   const ext = isPdf
//     ? 'pdf'
//     : file.mimetype === 'image/png'
//     ? 'png'
//     : file.mimetype === 'image/webp'
//     ? 'webp'
//     : 'jpg';

//   async function saveLocalFallback() {
//     if (!fs.existsSync(localUploadDir)) {
//       fs.mkdirSync(localUploadDir, { recursive: true });
//     }
//     const safeName = `${crypto.randomUUID()}.${ext}`;
//     const targetPath = path.resolve(localUploadDir, safeName);
//     if (!targetPath.startsWith(localUploadDir + path.sep)) {
//       throw new Error('Invalid upload target path');
//     }
//     await fs.promises.writeFile(targetPath, file.buffer);

//     return {
//       url: `/uploads/${safeName}`,
//       publicId: safeName,
//       resourceType: isPdf ? 'pdf' : 'image',
//       originalName: file.originalname,
//       format: ext,
//       bytes: file.size,
//     };
//   }

//   if (hasCloudinaryConfig()) {
//     try {
//       return await new Promise((resolve, reject) => {
//         let settled = false;
//         const uploadStream = cloudinary.uploader.upload_stream(
//           {
//             folder,
//             resource_type: isPdf ? 'raw' : 'image',
//             use_filename: false,
//             unique_filename: true,
//             timeout: 45000,
//           },
//           (error, result) => {
//             if (settled) return;
//             settled = true;
//             if (error) {
//               return reject(error);
//             }
//             return resolve({
//               url: result.secure_url,
//               publicId: result.public_id,
//               resourceType: isPdf ? 'pdf' : 'image',
//               originalName: file.originalname,
//               format: result.format || ext,
//               bytes: result.bytes || file.size,
//             });
//           }
//         );

//         uploadStream.on('error', (err) => {
//           if (settled) return;
//           settled = true;
//           reject(err);
//         });

//         uploadStream.end(file.buffer);
//       });
//     } catch (err) {
//       if (err && err.http_code === 400) {
//         const badFileErr = new Error(err.message || 'Invalid attachment file.');
//         badFileErr.statusCode = 400;
//         throw badFileErr;
//       }
//       console.warn('[Cloudinary] Upload failed, using local storage fallback:', err.message);
//       return saveLocalFallback();
//     }
//   }

//   return saveLocalFallback();
// }

// export function getLocalUploadDir() {
//   if (!fs.existsSync(localUploadDir)) {
//     fs.mkdirSync(localUploadDir, { recursive: true });
//   }
//   return localUploadDir;
// }



import { v2 as cloudinary } from 'cloudinary';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { env, hasCloudinaryConfig } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const baseUploadRoot = process.env.VERCEL
  ? path.join(os.tmpdir(), 'campusdesk-uploads')
  : path.resolve(__dirname, '..', 'uploads');

if (hasCloudinaryConfig()) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
}

export function getLocalUploadDir() {
  if (!fs.existsSync(baseUploadRoot)) {
    fs.mkdirSync(baseUploadRoot, { recursive: true });
  }
  return baseUploadRoot;
}

export async function uploadMediaBuffer(file, folder = 'campusdesk') {
  if (!file || !file.buffer) {
    return null;
  }

  const isPdf = file.mimetype === 'application/pdf';
  const ext = isPdf
    ? 'pdf'
    : file.mimetype === 'image/png'
    ? 'png'
    : file.mimetype === 'image/webp'
    ? 'webp'
    : 'jpg';

  async function saveLocalFallback() {
    const uploadDir = getLocalUploadDir();
    const safeName = `${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(uploadDir, safeName);
    if (!targetPath.startsWith(uploadDir + path.sep)) {
      throw new Error('Invalid upload target path');
    }
    await fs.promises.writeFile(targetPath, file.buffer);

    return {
      url: `/uploads/${safeName}`,
      publicId: safeName,
      resourceType: isPdf ? 'pdf' : 'image',
      originalName: file.originalname,
      format: ext,
      bytes: file.size,
    };
  }

  if (hasCloudinaryConfig()) {
    try {
      return await new Promise((resolve, reject) => {
        let settled = false;
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder,
            resource_type: isPdf ? 'raw' : 'image',
            use_filename: false,
            unique_filename: true,
            timeout: 45000,
          },
          (error, result) => {
            if (settled) return;
            settled = true;
            if (error) {
              return reject(error);
            }
            return resolve({
              url: result.secure_url,
              publicId: result.public_id,
              resourceType: isPdf ? 'pdf' : 'image',
              originalName: file.originalname,
              format: result.format || ext,
              bytes: result.bytes || file.size,
            });
          }
        );

        uploadStream.on('error', (err) => {
          if (settled) return;
          settled = true;
          reject(err);
        });

        uploadStream.end(file.buffer);
      });
    } catch (err) {
      if (err && err.http_code === 400) {
        const badFileErr = new Error(err.message || 'Invalid attachment file.');
        badFileErr.statusCode = 400;
        throw badFileErr;
      }
      console.warn('[Cloudinary] Upload failed, using local storage fallback:', err.message);
      return saveLocalFallback();
    }
  }

  return saveLocalFallback();
}