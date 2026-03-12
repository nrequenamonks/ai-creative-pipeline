import type { GenerationType } from '../types/generation'

// ─── Per-slot webhook keys ─────────────────────────────────────────────────
export type SlotKey =
    | 'imageOriginal'
    | 'imageEdited'
    | 'imageEndCard'
    | 'copyGenerate'
    | 'videoOriginal'
    | 'videoEndcard'

// Replace these with your actual n8n webhook URLs
export const WEBHOOK_SLOTS: Record<SlotKey, string> = {
    imageOriginal: 'http://localhost:5678/webhook-test/image-original',
    imageEdited: 'http://localhost:5678/webhook-test/image-edited',
    imageEndCard: 'http://localhost:5678/webhook-test/image-endcard',
    copyGenerate: 'http://localhost:5678/webhook-test/copy-generate',
    videoOriginal: 'http://localhost:5678/webhook-test/video-original',
    videoEndcard: 'http://localhost:5678/webhook-test/video-endcard',
}

// Fallback: legacy type-level URLs (used if slotKey not provided)
export const WEBHOOK_URLS: Record<GenerationType, string> = {
    image: 'http://localhost:5678/webhook-test/image',
    copy: 'http://localhost:5678/webhook-test/copy',
    video: 'http://localhost:5678/webhook-test/video',
    audio: 'http://localhost:5678/webhook-test/audio',
}

// Optional: single fan-out webhook
export const WEBHOOK_ALL = 'http://localhost:5678/webhook-test/gen-all'

// Set to false to call real webhooks, true for mock/demo mode
export const USE_MOCK = false
