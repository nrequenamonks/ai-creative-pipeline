import { create } from 'zustand'
import type { SlotStatus, GenerationOutput } from '../types/generation'

interface SlotData {
    status: SlotStatus
    customPrompt?: string
    output?: GenerationOutput
    error?: { code: string; message: string }
}

interface SlotStore {
    slots: Record<string, SlotData>
    initSlots: (slotIds: string[]) => void
    setCustomPrompt: (slotId: string, prompt: string) => void
    setLoading: (slotId: string) => void
    setComplete: (slotId: string, output: GenerationOutput) => void
    setError: (slotId: string, error: { code: string; message: string }) => void
    resetSlot: (slotId: string) => void
    clearSlots: () => void
    getSlot: (slotId: string) => SlotData | undefined
}

export const useSlotStore = create<SlotStore>((set, get) => ({
    slots: {},

    initSlots: (slotIds) => {
        const fresh: Record<string, SlotData> = {}
        slotIds.forEach((id) => { fresh[id] = { status: 'idle' } })
        set({ slots: fresh })
    },

    setCustomPrompt: (slotId, prompt) =>
        set((s) => ({ slots: { ...s.slots, [slotId]: { ...s.slots[slotId], customPrompt: prompt } } })),

    setLoading: (slotId) =>
        set((s) => ({ slots: { ...s.slots, [slotId]: { ...s.slots[slotId], status: 'loading' } } })),

    setComplete: (slotId, output) =>
        set((s) => ({ slots: { ...s.slots, [slotId]: { status: 'complete', output } } })),

    setError: (slotId, error) =>
        set((s) => ({ slots: { ...s.slots, [slotId]: { status: 'error', error } } })),

    resetSlot: (slotId) =>
        set((s) => ({ slots: { ...s.slots, [slotId]: { status: 'idle' } } })),

    clearSlots: () => set({ slots: {} }),

    getSlot: (slotId) => get().slots[slotId],
}))
