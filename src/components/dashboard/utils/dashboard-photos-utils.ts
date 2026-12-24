import { z } from 'zod';
import { MAX_PHOTO_MB, MAX_ROOM_PHOTOS, MAX_TOTAL_MB, PHOTO_ERRORS, PHOTO_TYPES, PREVIEW_MAX_SIDE } from '../constants/dashboard-photos-constants';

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
  /** The original, for uploading. */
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

/** Draws a small copy of a photo, or gives null if it can't be opened. A data URL, so there's nothing to clean up. */
export async function makePreview(file: File): Promise<Required<Pick<Photo, 'preview' | 'ratio'>> | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const ratio = bitmap.width / bitmap.height;
    const scale = Math.min(1, PREVIEW_MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const pen = canvas.getContext('2d')!;
    pen.fillStyle = '#FFFFFF'; // JPEG has no transparency: without this, see-through PNGs turn black
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    // Very long or tall photos are cropped a little, so they don't take over the row.
    return { preview: canvas.toDataURL('image/jpeg', 0.82), ratio: Math.min(2, Math.max(0.7, ratio)) };
  } catch {
    return null;
  }
}
