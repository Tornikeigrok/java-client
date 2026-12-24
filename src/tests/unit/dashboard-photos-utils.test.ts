import {
    MAX_PHOTO_MB,
    MAX_ROOM_PHOTOS,
    MAX_TOTAL_MB,
    PHOTO_ERRORS,
    PHOTO_SLOTS,
    PREVIEW_MAX_SIDE,
} from '@/components/dashboard/constants/dashboard-photos-constants';
import { makePreview, pickPhotos, roomPhotosSchema } from '@/components/dashboard/utils/dashboard-photos-utils';
import { photoFile, stubPhotoApis } from '../utils/photos';

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

const names = ({ added }: ReturnType<typeof pickPhotos>) => added.map(({ file }) => file.name);

describe('photo limits', () => {
    // The API: @Size(max = 2) images, max-file-size=10MB, max-request-size=100MB.
    it('stay within what the API accepts', () => {
        expect(MAX_ROOM_PHOTOS).toBe(2);
        expect(MAX_PHOTO_MB).toBeLessThanOrEqual(10);
        expect(MAX_TOTAL_MB).toBeLessThan(100);
    });

    it('have one slot per photo', () => {
        expect(PHOTO_SLOTS).toHaveLength(MAX_ROOM_PHOTOS);
    });
});

describe('pickPhotos', () => {
    it.each(['image/jpeg', 'image/png', 'image/webp'])('takes %s', (type) => {
        const picked = pickPhotos([photoFile('a', { type })], []);
        expect(names(picked)).toEqual(['a']);
        expect(picked.message).toBe('');
    });

    // The API reads the first bytes and refuses anything but JPEG, PNG and WebP.
    it.each(['image/heic', 'image/gif', 'image/svg+xml', 'application/pdf', ''])('refuses type "%s"', (type) => {
        expect(pickPhotos([photoFile('a', { type })], [])).toEqual({ added: [], message: PHOTO_ERRORS.type });
    });

    it('takes a photo of exactly the largest size, and refuses one just over', () => {
        expect(names(pickPhotos([photoFile('a', { mb: MAX_PHOTO_MB })], []))).toEqual(['a']);
        expect(pickPhotos([photoFile('a', { mb: MAX_PHOTO_MB + 0.001 })], [])).toEqual({ added: [], message: PHOTO_ERRORS.size });
    });

    it('keeps the first photos that fit and says why the rest are left out', () => {
        const picked = pickPhotos(['a', 'b', 'c'].map((name) => photoFile(name)), []);
        expect(names(picked)).toEqual(['a', 'b']);
        expect(picked.message).toBe(PHOTO_ERRORS.tooMany);
    });

    it('counts the photos the room already has', () => {
        const { added: current } = pickPhotos([photoFile('a')], []);
        const picked = pickPhotos([photoFile('b'), photoFile('c')], current);
        expect(names(picked)).toEqual(['b']);
        expect(picked.message).toBe(PHOTO_ERRORS.tooMany);
    });

    it('ignores repeats quietly, even in a full room', () => {
        const files = [photoFile('a'), photoFile('b')];
        const { added: current } = pickPhotos(files, []);
        expect(pickPhotos(files, current)).toEqual({ added: [], message: '' });
        expect(names(pickPhotos([files[0], files[0]], []))).toEqual(['a']);
    });

    it('takes the good ones from a mixed pick, and says each problem once', () => {
        const picked = pickPhotos(
            [photoFile('a.pdf', { type: 'application/pdf' }), photoFile('b.gif', { type: 'image/gif' }), photoFile('big', { mb: 50 }), photoFile('good')],
            [],
        );
        expect(names(picked)).toEqual(['good']);
        expect(picked.message).toBe(`${PHOTO_ERRORS.type} ${PHOTO_ERRORS.size}`);
    });
});

describe('roomPhotosSchema', () => {
    const issues = (rooms: { name: string; images: File[] }[]) =>
        roomPhotosSchema.safeParse(rooms).error?.issues.map(({ path, message }) => ({ path, message }));

    it('passes one or two photos per room, and gives the same files back', () => {
        const rooms = [{ name: 'Kitchen', images: [photoFile('a')] }, { name: 'Pantry', images: [photoFile('b'), photoFile('c')] }];
        const { data } = roomPhotosSchema.safeParse(rooms);
        expect(data?.map(({ name }) => name)).toEqual(['Kitchen', 'Pantry']);
        expect(data?.[1].images[1]).toBe(rooms[1].images[1]);
    });

    // The page finds the room to point at from path[0].
    it('points at every room without a photo', () => {
        expect(issues([{ name: 'Kitchen', images: [] }, { name: 'Pantry', images: [photoFile('a')] }, { name: 'Closet', images: [] }])).toEqual([
            { path: [0, 'images'], message: PHOTO_ERRORS.missing },
            { path: [2, 'images'], message: PHOTO_ERRORS.missing },
        ]);
    });

    it('refuses a third photo, and a request with no rooms', () => {
        expect(issues([{ name: 'Kitchen', images: ['a', 'b', 'c'].map((name) => photoFile(name)) }])).toEqual([
            { path: [0, 'images'], message: PHOTO_ERRORS.tooMany },
        ]);
        expect(roomPhotosSchema.safeParse([]).success).toBe(false);
    });

    it('limits all photos together, without blaming a room', () => {
        const room = (mb: number) => ({ name: 'Kitchen', images: [photoFile('a', { mb }), photoFile('b', { mb })] });
        const each = MAX_TOTAL_MB / 10;

        expect(roomPhotosSchema.safeParse(Array.from({ length: 5 }, () => room(each))).success).toBe(true);
        expect(issues(Array.from({ length: 5 }, () => room(each + 0.1)))).toEqual([{ path: [], message: PHOTO_ERRORS.total }]);
    });
});

describe('makePreview', () => {
    it.each([
        ['a wide photo', 4000, 3000, [PREVIEW_MAX_SIDE, 675]],
        ['a tall photo', 3000, 4000, [675, PREVIEW_MAX_SIDE]],
        ['a small photo, which is not blown up', 300, 200, [300, 200]],
    ])('shrinks by the longest side: %s', async (_, width, height, size) => {
        const { canvasSizes } = stubPhotoApis({ width, height });
        const preview = await makePreview(photoFile('a'));

        expect(canvasSizes).toEqual([size]);
        expect(preview?.ratio).toBeCloseTo(width / height);
        expect(preview?.preview).toMatch(/^data:image\/jpeg/);
    });

    it.each([
        ['panorama', 6000, 1000, 2],
        ['very tall', 1000, 6000, 0.7],
    ])('keeps a %s photo from taking over the row', async (_, width, height, ratio) => {
        stubPhotoApis({ width, height });
        expect((await makePreview(photoFile('a')))?.ratio).toBe(ratio);
    });

    it('frees the full-size photo once it is drawn', async () => {
        const { bitmap } = stubPhotoApis();
        await makePreview(photoFile('a'));
        expect(bitmap.close).toHaveBeenCalledOnce();
    });

    // JPEG has no transparency, so see-through PNGs used to come out black.
    it('paints white before drawing the photo', async () => {
        const { pen } = stubPhotoApis();
        await makePreview(photoFile('a.png', { type: 'image/png' }));

        expect(pen.fillStyle).toBe('#FFFFFF');
        expect(pen.fillRect.mock.invocationCallOrder[0]).toBeLessThan(pen.drawImage.mock.invocationCallOrder[0]);
    });

    it('gives null for a file that cannot be opened', async () => {
        stubPhotoApis();
        await expect(makePreview(photoFile('broken.jpg'))).resolves.toBeNull();
    });
});
