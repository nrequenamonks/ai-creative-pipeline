import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Job, JobStatus } from '../types/job'
import type { SlotState } from '../types/generation'
import { generateId } from '../utils/id'
import { MOCK_JOBS } from '../data/mockJobs'

interface JobStore {
    jobs: Job[]
    addJob: (campaignName: string, prompt: string, slots: SlotState[]) => string
    updateJobStatus: (jobId: string, status: JobStatus, extra?: Partial<Job>) => void
    removeJob: (jobId: string) => void
    cloneJob: (jobId: string) => string | null
    getJob: (jobId: string) => Job | undefined
}

export const useJobStore = create<JobStore>()(
    persist(
        (set, get) => ({
            jobs: MOCK_JOBS as Job[],

            addJob: (campaignName, prompt, slots) => {
                const id = generateId('job')
                const job: Job = {
                    id,
                    campaignName,
                    prompt,
                    status: 'processing',
                    progress: 0,
                    slots,
                    createdAt: new Date().toISOString(),
                }
                set((s) => ({ jobs: [job, ...s.jobs] }))
                return id
            },

            updateJobStatus: (jobId, status, extra = {}) => {
                set((s) => ({
                    jobs: s.jobs.map((j) =>
                        j.id === jobId
                            ? {
                                ...j,
                                status,
                                ...(status === 'completed' ? { completedAt: new Date().toISOString() } : {}),
                                ...extra,
                            }
                            : j,
                    ),
                }))
            },

            removeJob: (jobId) => {
                set((s) => ({ jobs: s.jobs.filter((j) => j.id !== jobId) }))
            },

            cloneJob: (jobId) => {
                const job = get().jobs.find((j) => j.id === jobId)
                if (!job) return null
                const newId = generateId('job')
                const cloned: Job = {
                    ...job,
                    id: newId,
                    status: 'processing',
                    progress: 0,
                    createdAt: new Date().toISOString(),
                    completedAt: undefined,
                    slots: job.slots.map((s) => ({ ...s, status: 'idle', output: undefined, error: undefined })),
                }
                set((state) => ({ jobs: [cloned, ...state.jobs] }))
                return newId
            },

            getJob: (jobId) => get().jobs.find((j) => j.id === jobId),
        }),
        { name: 'ai-pipeline-jobs-v2' },
    ),
)
