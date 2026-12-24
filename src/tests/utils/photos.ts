import { PHOTO_TYPES } from '@/components/dashboard/constants/dashboard-photos-constants';

const MB = 1024 * 1024;

/** A photo file. `mb` only changes the size it reports, so big ones cost nothing. */
export function photoFile(name: string, { type = PHOTO_TYPES[0], mb }: { type?: string; mb?: number } = {}) {
    const file = new File([name], name, { type, lastModified: 1 });
    if (mb !== undefined) Object.defineProperty(file, 'size', { value: mb * MB });
    return file;
}

/**
 * What jsdom lacks for the photos page: decoding, drawing and scrolling. A file named "broken…" can't be decoded.
 * `copy` is what the smaller JPEG to upload holds; without it none can be made, and the original is what gets uploaded.
 * Undo with vi.unstubAllGlobals() and vi.restoreAllMocks().
 */
export function stubPhotoApis({ width = 1200, height = 800, copy }: { width?: number; height?: number; copy?: string } = {}) {
    const bitmap = { width, height, close: vi.fn() };
    const pen = { fillStyle: '', fillRect: vi.fn(), drawImage: vi.fn() };
    const canvasSizes: number[][] = [];
    const uploadSizes: number[][] = [];
    // Newer Chrome returns a promise here.
    const scrollTo = vi.fn(() => Promise.resolve());
    const scrollIntoView = vi.fn();

    vi.stubGlobal('scrollTo', scrollTo);
    vi.stubGlobal('createImageBitmap', vi.fn((file: File) =>
        file.name.startsWith('broken') ? Promise.reject(new DOMException('Cannot decode')) : Promise.resolve(bitmap)));
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(pen as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(function (this: HTMLCanvasElement) {
        canvasSizes.push([this.width, this.height]);
        return 'data:image/jpeg;base64,preview';
    });
    const toBlob = vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (this: HTMLCanvasElement, done, type) {
        uploadSizes.push([this.width, this.height]);
        done(copy === undefined ? null : new Blob([copy], { type }));
    });
    Element.prototype.scrollIntoView = scrollIntoView;

    return { bitmap, pen, canvasSizes, uploadSizes, toBlob, scrollTo, scrollIntoView };
}
