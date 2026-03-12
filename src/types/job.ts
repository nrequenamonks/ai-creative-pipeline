import type { SlotState } from './generation'

export type JobStatus = 'processing' | 'completed' | 'failed'

export interface Job {
    id: string
    campaignName: string
    prompt: string
    status: JobStatus
    progress?: number
    progressLabel?: string
    slots: SlotState[]
    thumbnail?: string
    createdAt: string
    completedAt?: string
    errorMessage?: string
}
