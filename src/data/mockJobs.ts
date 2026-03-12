import type { Job } from '../types/job'
import type { SlotState } from '../types/generation'

const A = (folder: string, file: string) => `/mockAssets/${folder}/${file}`

function makeSlots(jobId: string, overrides: Partial<SlotState>[]): SlotState[] {
    const defaults: { type: SlotState['type']; index: number }[] = [
        { type: 'image', index: 1 },
        { type: 'image', index: 2 },
        { type: 'image', index: 3 },
        { type: 'copy', index: 1 },
        { type: 'video', index: 1 },
        { type: 'video', index: 2 },
    ]
    return defaults.map((d, i) => ({
        id: `${jobId}_${d.type}_${d.index}`,
        type: d.type,
        index: d.index,
        status: 'complete',
        ...overrides[i],
    }))
}

// ── Completed runs ───────────────────────────────────────────────────────────

const job1Id = 'mock_job_001'
const job1Slots = makeSlots(job1Id, [
    { output: { url: A('Mock01', 'original.png'), driveFileName: 'P10_Pro_Original.png', width: 450, height: 800 } },
    { output: { url: A('Mock01', 'edited.png'), driveFileName: 'P10_Pro_Edited.png', width: 450, height: 800 } },
    { output: { url: A('Mock01', 'endcard.png'), driveFileName: 'P10_Pro_Endcard.png', width: 450, height: 800 } },
    { output: { headline1: 'Noise is now optional.', headline2: 'Change the strap to leather.', endcardHeadline: 'Walk your own path with Pixel.' } },
    { output: { url: A('Mock01', 'originaVideo.mp4'), driveFileName: 'P10_Pro_Original_Video.mp4' } },
    { output: { url: A('Mock01', 'endcardVideo.mp4'), driveFileName: 'P10_Pro_Endcard_Video.mp4' } },
])

const job2Id = 'mock_job_002'
const job2Slots = makeSlots(job2Id, [
    { output: { url: A('Mock02', 'original.png'), driveFileName: 'Summer_Original.png', width: 450, height: 800 } },
    { output: { url: A('Mock02', 'edited.png'), driveFileName: 'Summer_Edited.png', width: 450, height: 800 } },
    { output: { url: A('Mock02', 'endcard.png'), driveFileName: 'Summer_Endcard.png', width: 450, height: 800 } },
    { output: { headline1: 'See everything. Miss nothing.', headline2: 'Designed to match your mood.', endcardHeadline: 'Pixel. Made to be you.' } },
    { output: { url: A('Mock02', 'originalVideo.mp4'), driveFileName: 'Summer_Original_Video.mp4' } },
    { output: { url: A('Mock02', 'endcardVideo.mp4'), driveFileName: 'Summer_Endcard_Video.mp4' } },
])

const job3Id = 'mock_job_003'
const job3Slots = makeSlots(job3Id, [
    { output: { url: A('Mock03', 'original.png'), driveFileName: 'Holiday_Original.png', width: 450, height: 800 } },
    { output: { url: A('Mock03', 'edited.jpg'), driveFileName: 'Holiday_Edited.jpg', width: 450, height: 800 } },
    { output: { url: A('Mock03', 'endcard.png'), driveFileName: 'Holiday_Endcard.png', width: 450, height: 800 } },
    { output: { headline1: 'The camera that thinks ahead.', headline2: 'Switch to Hazel in seconds.', endcardHeadline: 'Your phone, your way.' } },
    { output: { url: A('Mock03', 'originalVideo.mp4'), driveFileName: 'Holiday_Original_Video.mp4' } },
    { output: { url: A('Mock03', 'endcardVideo.mp4'), driveFileName: 'Holiday_Endcard_Video.mp4' } },
])

// ── Active runs ──────────────────────────────────────────────────────────────

const job4Id = 'mock_job_004'
const job4Slots: SlotState[] = [
    { id: `${job4Id}_image_1`, type: 'image', index: 1, status: 'complete', output: { url: A('Mock04', 'original.png'), driveFileName: 'Colours_Original.png', width: 450, height: 800 } },
    { id: `${job4Id}_image_2`, type: 'image', index: 2, status: 'complete', output: { url: A('Mock04', 'edited.png'), driveFileName: 'Colours_Edited.png', width: 450, height: 800 } },
    { id: `${job4Id}_image_3`, type: 'image', index: 3, status: 'complete', output: { url: A('Mock04', 'endcard.png'), driveFileName: 'Colours_Endcard.png', width: 450, height: 800 } },
    { id: `${job4Id}_copy_1`, type: 'copy', index: 1, status: 'complete', output: { headline1: 'Your colour, your call.', headline2: 'Three shades. One phone.', endcardHeadline: 'Pixel in Peony.' } },
    { id: `${job4Id}_video_1`, type: 'video', index: 1, status: 'loading' },
    { id: `${job4Id}_video_2`, type: 'video', index: 2, status: 'idle' },
]

const job5Id = 'mock_job_005'
const job5Slots: SlotState[] = [
    { id: `${job5Id}_image_1`, type: 'image', index: 1, status: 'complete', output: { url: A('Mock05', 'original.png'), driveFileName: 'AOD_Original.png', width: 450, height: 800 } },
    { id: `${job5Id}_image_2`, type: 'image', index: 2, status: 'loading' },
    { id: `${job5Id}_image_3`, type: 'image', index: 3, status: 'idle' },
    { id: `${job5Id}_copy_1`, type: 'copy', index: 1, status: 'idle' },
    { id: `${job5Id}_video_1`, type: 'video', index: 1, status: 'idle' },
    { id: `${job5Id}_video_2`, type: 'video', index: 2, status: 'idle' },
]

// ── Export ───────────────────────────────────────────────────────────────────

export const MOCK_JOBS: Job[] = [
    {
        id: job4Id,
        campaignName: 'Pixel P10 Pro — Colours Edition',
        prompt: 'Showcase the new colour options — Peony, Hazel, and Obsidian. Vibrant, fashion-forward.',
        status: 'processing',
        progress: 50,
        progressLabel: 'Generating videos…',
        slots: job4Slots,
        thumbnail: A('Mock04', 'original.png'),
        createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    },
    {
        id: job5Id,
        campaignName: 'Q2 Performance — Always-On Display',
        prompt: 'Highlight the always-on display and battery life. Minimal, clean, tech-focused aesthetic.',
        status: 'processing',
        progress: 20,
        progressLabel: 'Generating images…',
        slots: job5Slots,
        thumbnail: A('Mock05', 'original.png'),
        createdAt: new Date(Date.now() - 1000 * 60 * 4).toISOString(),
    },
    {
        id: job1Id,
        campaignName: 'Pixel P10 Pro — Launch',
        prompt: 'Highlight the AI camera features of the new Pixel P10 Pro. Premium, modern, photography-focused.',
        status: 'completed',
        progress: 100,
        slots: job1Slots,
        thumbnail: A('Mock01', 'original.png'),
        createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        completedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    },
    {
        id: job2Id,
        campaignName: 'Summer 2025 — Lifestyle',
        prompt: 'Lifestyle summer campaign, vibrant and energetic. Focus on customisation and colour options.',
        status: 'completed',
        progress: 100,
        slots: job2Slots,
        thumbnail: A('Mock02', 'original.png'),
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        completedAt: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString(),
    },
    {
        id: job3Id,
        campaignName: 'Holiday Edition — Gift Guide',
        prompt: 'Warm and aspirational holiday campaign. Position Pixel as the perfect gift for creatives.',
        status: 'completed',
        progress: 100,
        slots: job3Slots,
        thumbnail: A('Mock03', 'original.png'),
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        completedAt: new Date(Date.now() - 1000 * 60 * 60 * 47).toISOString(),
    },
]
