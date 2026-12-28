import { z } from 'zod';
import type { ApiError } from '@/lib/utils/api-request';
import {
  MAX_PHOTO_MB,
  MAX_ROOM_PHOTOS,
  MAX_TOTAL_MB,
  PHOTO_ERRORS,
  PHOTO_TYPES,
  PREVIEW_MAX_SIDE,
  SEND_ERRORS,
  UPLOAD_MAX_SIDE,
  UPLOAD_QUALITY,
  type SendProblem,
} from '../constants/dashboard-photos-constants';

const MB = 1024 * 1024;

const photoFileSchema = z
  .file()
  .mime([...PHOTO_TYPES], PHOTO_ERRORS.type)
  .max(MAX_PHOTO_MB * MB, PHOTO_ERRORS.size);

/** The rooms part of the request, shaped like the API's RoomDto. */
export const roomPhotosSchema = z
  .array(
    z.object({
      name: z.string().min(1),
      images: z.array(photoFileSchema).min(1, PHOTO_ERRORS.missing).max(MAX_ROOM_PHOTOS, PHOTO_ERRORS.tooMany),
    }),
  )
  .min(1)
  .refine((rooms) => rooms.flatMap(({ images }) => images).reduce((sum, { size }) => sum + size, 0) <= MAX_TOTAL_MB * MB, PHOTO_ERRORS.total);

export interface Photo {
  id: string;
  /** What gets uploaded: the original, until its smaller copy is ready. */
  file: File;
  /** Width / height. A guess until the preview is ready. */
  ratio: number;
  /** Small copy to show, once it's made. */
  preview?: string;
}

const BLANK_RATIO = 4 / 3;
const photoId = ({ name, size, lastModified }: File) => `${name}-${size}-${lastModified}`;

/** Sorts picked files into new photos for a room and a message about any left out. Repeats are ignored quietly. */
export function pickPhotos(files: File[], current: Photo[]) {
  const problems = new Set<string>();
  const taken = new Set(current.map(({ id }) => id));
  const added: Photo[] = [];

  for (const file of files) {
    const id = photoId(file);
    if (taken.has(id)) continue;
    const { error } = photoFileSchema.safeParse(file);
    if (error) problems.add(error.issues[0].message);
    else if (taken.size >= MAX_ROOM_PHOTOS) problems.add(PHOTO_ERRORS.tooMany);
    else {
      taken.add(id);
      added.push({ id, file, ratio: BLANK_RATIO });
    }
  }
  return { added, message: [...problems].join(' ') };
}

function drawCopy(bitmap: ImageBitmap, maxSide: number) {
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#FFFFFF'; // JPEG has no transparency: without this, see-through PNGs turn black
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** A smaller JPEG to upload, or the original if that's already the lighter one. */
async function shrink(file: File, bitmap: ImageBitmap) {
  const canvas = drawCopy(bitmap, UPLOAD_MAX_SIDE);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', UPLOAD_QUALITY));
  if (!blob || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: blob.type, lastModified: file.lastModified });
}

/** Makes the copy to show (a data URL, so there's nothing to clean up) and the one to upload. Null if the photo can't be opened. */
export async function makePreview(file: File): Promise<Required<Omit<Photo, 'id'>> | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const ratio = bitmap.width / bitmap.height;
    const preview = drawCopy(bitmap, PREVIEW_MAX_SIDE).toDataURL('image/jpeg', 0.82);
    const upload = await shrink(file, bitmap);
    bitmap.close();
    // Very long or tall photos are cropped a little, so they don't take over the row.
    return { file: upload, preview, ratio: Math.min(2, Math.max(0.7, ratio)) };
  } catch {
    return null;
  }
}

/** Why the chosen time can't be booked. `loaded` and `failed` describe the list of open times. */
export function timeProblem({ slot, loaded, failed }: { slot: string | null; loaded: boolean; failed: boolean }): SendProblem {
  if (!slot) return SEND_ERRORS.noTime;
  if (loaded) return SEND_ERRORS.taken;
  return failed ? SEND_ERRORS.unchecked : SEND_ERRORS.checking;
}

/** What to say when the API turned the request down. */
export function sendProblem({ status, code }: ApiError): SendProblem {
  if (status === 409) return SEND_ERRORS.taken;
  // A 403 without this code comes from the login check, not from the unverified email.
  if (status === 403 && code === 'FORBIDDEN') return SEND_ERRORS.unverified;
  if (status === 403 && code === 'ADDRESS_REQUIRED') return SEND_ERRORS.noAddress;
  if (status === 403 && code === 'REQUEST_LIMIT') return SEND_ERRORS.tooMany;
  return SEND_ERRORS.failed;
}
