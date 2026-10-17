import { createHash } from 'crypto';

// Folders managed from the admin panel. Each maps to the Cloudinary asset folder
// `${CLOUDINARY_ROOT_FOLDER}/${folder}` and the public_id prefix `${folder}/`,
// which keeps delivery URLs short, e.g. .../image/upload/v123/artworks/Name.jpg
export const MEDIA_FOLDERS = ['works', 'artworks', 'photographs', 'images', 'logos'];

export interface CloudinaryFile {
  name: string;
  publicId: string;
  url: string;
  thumbnailUrl: string;
  size: number;
  type: string;
  modified: string;
}

export interface CloudinaryUploadResult {
  publicId: string;
  url: string;
  existing: boolean;
}

function getConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const rootFolder = process.env.CLOUDINARY_ROOT_FOLDER ?? 'asadportfolio';

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary credentials not configured (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)');
  }

  return { cloudName, apiKey, apiSecret, rootFolder };
}

export function isValidMediaFolder(folder: string): boolean {
  return MEDIA_FOLDERS.includes(folder);
}

// Cloudinary public_ids cannot contain these characters; spaces are allowed but
// make URLs awkward, so normalise them too.
export function sanitizeBaseName(name: string): string {
  return name.trim().replace(/[\s?&#\\%<>+/]+/g, '_');
}

export function stripExtension(fileName: string): string {
  return fileName.replace(/\.[^/.]+$/, '');
}

function assetFolderFor(folder: string): string {
  const { rootFolder } = getConfig();
  return rootFolder ? `${rootFolder}/${folder}` : folder;
}

function publicIdFor(folder: string, fileName: string): string {
  return `${folder}/${sanitizeBaseName(stripExtension(fileName))}`;
}

function sign(params: Record<string, string>, apiSecret: string): string {
  const toSign = Object.keys(params)
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&');
  return createHash('sha1').update(toSign + apiSecret).digest('hex');
}

async function signedPost(path: string, params: Record<string, string>, file?: Blob, fileName?: string) {
  const { cloudName, apiKey, apiSecret } = getConfig();
  const signedParams = { ...params, timestamp: Math.floor(Date.now() / 1000).toString() };

  const body = new FormData();
  for (const [key, value] of Object.entries(signedParams)) {
    body.append(key, value);
  }
  body.append('api_key', apiKey);
  body.append('signature', sign(signedParams, apiSecret));
  if (file) {
    body.append('file', file, fileName);
  }

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${path}`, {
    method: 'POST',
    body,
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error?.message || `Cloudinary request failed with status ${response.status}`);
  }

  return data;
}

async function adminGet(path: string) {
  const { cloudName, apiKey, apiSecret } = getConfig();
  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${path}`, {
    headers: {
      Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString('base64')}`,
    },
    cache: 'no-store',
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error?.message || `Cloudinary request failed with status ${response.status}`);
  }

  return data;
}

function thumbnailUrl(secureUrl: string): string {
  return secureUrl.replace('/image/upload/', '/image/upload/c_fill,w_400,h_160,q_auto,f_auto/');
}

export async function uploadToCloudinary(
  folder: string,
  fileName: string,
  file: Blob,
  { overwrite = false }: { overwrite?: boolean } = {},
): Promise<CloudinaryUploadResult> {
  const publicId = publicIdFor(folder, fileName);

  const data = await signedPost(
    'image/upload',
    {
      public_id: publicId,
      asset_folder: assetFolderFor(folder),
      display_name: publicId.split('/').pop() as string,
      overwrite: overwrite.toString(),
      invalidate: overwrite.toString(),
    },
    file,
    fileName,
  );

  return {
    publicId: data.public_id,
    url: data.secure_url,
    // Cloudinary returns the stored asset untouched when overwrite=false and the public_id is taken
    existing: !!data.existing,
  };
}

export async function listCloudinaryFiles(folder: string): Promise<CloudinaryFile[]> {
  const files: CloudinaryFile[] = [];
  let cursor: string | undefined;

  do {
    // List by public_id prefix rather than asset folder: delivery URLs, rename and
    // delete all key off the public_id, and some older assets sit in other asset folders
    const query = new URLSearchParams({ prefix: `${folder}/`, max_results: '500' });
    if (cursor) query.set('next_cursor', cursor);

    const data = await adminGet(`resources/image/upload?${query}`);
    for (const resource of data.resources ?? []) {
      if (resource.resource_type !== 'image') continue;
      const baseName = String(resource.public_id).split('/').pop();
      files.push({
        name: resource.format ? `${baseName}.${resource.format}` : String(baseName),
        publicId: resource.public_id,
        url: resource.secure_url,
        thumbnailUrl: thumbnailUrl(resource.secure_url),
        size: resource.bytes ?? 0,
        type: `image/${resource.format ?? 'unknown'}`,
        modified: resource.created_at,
      });
    }
    cursor = data.next_cursor;
  } while (cursor);

  return files.sort((a, b) => a.name.localeCompare(b.name));
}

export async function deleteFromCloudinary(folder: string, fileName: string): Promise<boolean> {
  const data = await signedPost('image/destroy', {
    public_id: publicIdFor(folder, fileName),
    invalidate: 'true',
  });
  return data.result === 'ok';
}

export async function renameOnCloudinary(folder: string, oldFileName: string, newFileName: string): Promise<CloudinaryUploadResult> {
  const data = await signedPost('image/rename', {
    from_public_id: publicIdFor(folder, oldFileName),
    to_public_id: publicIdFor(folder, newFileName),
    overwrite: 'false',
    invalidate: 'true',
  });

  return { publicId: data.public_id, url: data.secure_url, existing: false };
}
