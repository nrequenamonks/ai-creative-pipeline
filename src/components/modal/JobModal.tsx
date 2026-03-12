import { useState, useEffect, useCallback } from 'react'
import { useSlotStore } from '../../store/slotStore'
import { useJobStore } from '../../store/jobStore'
import { useGeneration } from '../../hooks/useGeneration'
import { generateId } from '../../utils/id'
import type { SlotState, GenerationType } from '../../types/generation'
import type { SlotKey } from '../../config/webhooks'
import SlotImage from './SlotImage'
import SlotCopy from './SlotCopy'
import SlotVideo from './SlotVideo'
import SlotAudio from './SlotAudio'

const SLOT_CONFIG: { type: GenerationType; count: number }[] = [
    { type: 'image', count: 3 },
    { type: 'copy', count: 1 },
    { type: 'video', count: 2 },
]

// Maps type + index → named webhook SlotKey
const SLOT_KEY_MAP: Record<GenerationType, SlotKey[]> = {
    image: ['imageOriginal', 'imageEdited', 'imageEndCard'],
    copy: ['copyGenerate'],
    video: ['videoOriginal', 'videoEndcard'],
    audio: [],
}

const TYPE_META: Record<GenerationType, { label: string; icon: string }> = {
    image: { label: 'Images', icon: 'image' },
    copy: { label: 'Copy Headlines', icon: 'edit_note' },
    video: { label: 'Videos', icon: 'videocam' },
    audio: { label: 'Audio', icon: 'mic' },
}

interface JobModalProps {
    jobId?: string
    onClose: () => void
}

export default function JobModal({ jobId, onClose }: JobModalProps) {
    const { addJob, getJob } = useJobStore()
    const { initSlots, clearSlots, slots } = useSlotStore()
    const { trigger } = useGeneration()

    const existingJob = jobId ? getJob(jobId) : undefined

    const [campaignName, setCampaignName] = useState(existingJob?.campaignName ?? '')
    const [prompt, setPrompt] = useState(existingJob?.prompt ?? '')
    const [currentJobId] = useState(jobId ?? generateId('job'))
    const [showDiscardConfirm, setShowDiscard] = useState(false)
    const [isSaved, setIsSaved] = useState(false)

    const slotDefs = SLOT_CONFIG.flatMap(({ type, count }) =>
        Array.from({ length: count }, (_, i) => ({
            id: `${currentJobId}_${type}_${i + 1}`,
            type,
            index: i + 1,
        })),
    )

    useEffect(() => {
        initSlots(slotDefs.map((s) => s.id))

        // Rehydrate stored slot outputs for existing jobs (mock or saved)
        if (existingJob?.slots?.length) {
            const { setComplete, setError } = useSlotStore.getState()
            existingJob.slots.forEach((saved) => {
                if (saved.status === 'complete' && saved.output) {
                    setComplete(saved.id, saved.output)
                } else if (saved.status === 'error' && saved.error) {
                    setError(saved.id, saved.error)
                }
            })
        }

        return () => clearSlots()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentJobId])

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') handleClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const hasAnyResult = slotDefs.some((s) => slots[s.id]?.status === 'complete')
    const hasAnyLoading = slotDefs.some((s) => slots[s.id]?.status === 'loading')

    function handleClose() {
        if (hasAnyResult && !isSaved) { setShowDiscard(true); return }
        onClose()
    }
    function handleDiscard() { clearSlots(); onClose() }
    function handleSave() {
        const slotStates: SlotState[] = slotDefs.map((s) => ({
            id: s.id, type: s.type, index: s.index,
            status: slots[s.id]?.status ?? 'idle',
            output: slots[s.id]?.output,
            error: slots[s.id]?.error,
        }))
        addJob(campaignName || 'Untitled Campaign', prompt, slotStates)
        setIsSaved(true)
        onClose()
    }

    const handleGenerateAll = useCallback(() => {
        if (!prompt.trim()) return
        slotDefs.forEach((s) => {
            if ((slots[s.id]?.status ?? 'idle') === 'idle') {
                trigger({
                    slotId: s.id, type: s.type, prompt, jobId: currentJobId,
                    campaignName: campaignName || 'Untitled', slotIndex: s.index
                })
            }
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [prompt, campaignName, currentJobId, slots])

    const slotsByType = SLOT_CONFIG.map(({ type, count }) => ({
        type, count, slots: slotDefs.filter((s) => s.type === type),
    }))

    const inputStyle = {
        width: '100%',
        padding: '9px 12px',
        fontSize: 13,
        background: 'rgba(0,0,0,0.03)',
        border: '0.5px solid rgba(0,0,0,0.10)',
        borderRadius: 8,
        color: '#1A1D23',
        outline: 'none',
        transition: 'border-color 0.15s, box-shadow 0.15s',
        fontFamily: 'inherit',
    }

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto animate-fade-in"
                style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)', padding: '32px 16px' }}
                onClick={handleClose}
            >
                {/* Modal */}
                <div
                    className="bg-white w-full animate-scale-in my-auto relative"
                    style={{
                        maxWidth: 780,
                        borderRadius: 14,
                        boxShadow:
                            '0 0 0 0.5px rgba(0,0,0,0.08), 0 4px 8px rgba(0,0,0,0.06), 0 12px 32px rgba(0,0,0,0.10), 0 24px 64px rgba(0,0,0,0.06)',
                    }}
                    onClick={(e) => e.stopPropagation()}
                    role="dialog"
                    aria-modal="true"
                >
                    {/* ── Header ── */}
                    <div
                        className="flex items-center gap-3 px-6 pt-5 pb-4"
                        style={{ borderBottom: '0.5px solid rgba(0,0,0,0.08)' }}
                    >
                        <div
                            className="w-8 h-8 rounded-[8px] flex items-center justify-center flex-shrink-0"
                            style={{ background: '#EEF3FD' }}
                        >
                            <span className="material-icons-round" style={{ fontSize: 17, color: '#1A73E8' }}>
                                rocket_launch
                            </span>
                        </div>
                        <div className="flex-1">
                            <h2
                                className="font-sans font-semibold text-[#1A1D23]"
                                style={{ fontSize: 15, letterSpacing: '-0.01em' }}
                            >
                                Create New Asset Run
                            </h2>
                        </div>
                        <button onClick={handleClose} className="btn-ghost" style={{ padding: '4px 6px' }} aria-label="Close">
                            <span className="material-icons-round" style={{ fontSize: 18, color: '#7C8399' }}>close</span>
                        </button>
                    </div>

                    {/* ── Scrollable body ── */}
                    <div className="px-6 py-6 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 196px)' }}>

                        {/* Campaign Parameters */}
                        <section className="mb-8">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="material-icons-round" style={{ fontSize: 15, color: '#1A73E8' }}>settings</span>
                                <span
                                    className="font-sans font-semibold text-[#1A1D23]"
                                    style={{ fontSize: 14, letterSpacing: '-0.01em' }}
                                >
                                    Campaign Parameters
                                </span>
                            </div>
                            <p className="mb-5" style={{ fontSize: 12.5, color: '#7C8399', paddingLeft: 23 }}>
                                Define the scope and resources for this generation run.
                            </p>

                            <div className="mb-4">
                                <label
                                    className="block font-sans font-medium mb-1.5"
                                    style={{ fontSize: 12.5, color: '#4A5061' }}
                                    htmlFor="campaign-name"
                                >
                                    Campaign Name
                                </label>
                                <input
                                    id="campaign-name"
                                    type="text"
                                    placeholder="e.g. Summer Launch 2025"
                                    value={campaignName}
                                    onChange={(e) => setCampaignName(e.target.value)}
                                    style={{ ...inputStyle, maxWidth: 360 }}
                                    onFocus={(e) => {
                                        e.target.style.border = '0.5px solid #1A73E8'
                                        e.target.style.boxShadow = '0 0 0 3px rgba(26,115,232,0.10)'
                                        e.target.style.background = '#fff'
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.border = '0.5px solid rgba(0,0,0,0.10)'
                                        e.target.style.boxShadow = 'none'
                                        e.target.style.background = 'rgba(0,0,0,0.03)'
                                    }}
                                />
                            </div>

                            <div>
                                <label
                                    className="block font-sans font-medium mb-1.5"
                                    style={{ fontSize: 12.5, color: '#4A5061' }}
                                    htmlFor="creative-prompt"
                                >
                                    Creative Focus / User Prompt
                                </label>
                                <textarea
                                    id="creative-prompt"
                                    placeholder="Describe the aesthetic, mood, and key messaging..."
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    rows={3}
                                    style={{ ...inputStyle, resize: 'vertical' }}
                                    onFocus={(e) => {
                                        e.target.style.border = '0.5px solid #1A73E8'
                                        e.target.style.boxShadow = '0 0 0 3px rgba(26,115,232,0.10)'
                                        e.target.style.background = '#fff'
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.border = '0.5px solid rgba(0,0,0,0.10)'
                                        e.target.style.boxShadow = 'none'
                                        e.target.style.background = 'rgba(0,0,0,0.03)'
                                    }}
                                />
                            </div>
                        </section>

                        {/* Divider */}
                        <div style={{ height: '0.5px', background: 'rgba(0,0,0,0.07)', marginBottom: 24 }} />

                        {/* Available Generations */}
                        <section>
                            <div className="flex items-center justify-between mb-5">
                                <div>
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <span style={{ color: '#1A73E8', fontWeight: 700, fontSize: 14 }}>✦</span>
                                        <span
                                            className="font-sans font-semibold text-[#1A1D23]"
                                            style={{ fontSize: 14, letterSpacing: '-0.01em' }}
                                        >
                                            Available Generations
                                        </span>
                                    </div>
                                    <p style={{ fontSize: 12, color: '#7C8399', paddingLeft: 22 }}>
                                        Configure and trigger individual asset generations.
                                    </p>
                                </div>
                                <button
                                    onClick={handleGenerateAll}
                                    disabled={!prompt.trim() || hasAnyLoading}
                                    className="btn-primary"
                                    style={{ fontSize: 12.5, padding: '8px 16px' }}
                                >
                                    <span className="material-icons-round" style={{ fontSize: 14 }}>auto_awesome</span>
                                    Generate All
                                </button>
                            </div>

                            {slotsByType.map(({ type, count, slots: typeSlots }) => (
                                <div key={type} className="mb-8">
                                    {/* Section label */}
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="material-icons-round" style={{ fontSize: 13, color: '#B4BACA' }}>
                                            {TYPE_META[type].icon}
                                        </span>
                                        <span
                                            className="font-sans font-semibold uppercase tracking-wider"
                                            style={{ fontSize: 10.5, color: '#B4BACA', letterSpacing: '0.09em' }}
                                        >
                                            {TYPE_META[type].label} ({count} {count === 1 ? 'slot' : 'slots'})
                                        </span>
                                    </div>

                                    {(type === 'image') && (() => {
                                        const originalImageSlot = typeSlots.find((s) => s.index === 1)
                                        const editedImageSlot = typeSlots.find((s) => s.index === 2)

                                        const originalCompleted = !!useSlotStore.getState().slots[originalImageSlot?.id ?? '']?.output
                                        const editedCompleted = !!useSlotStore.getState().slots[editedImageSlot?.id ?? '']?.output

                                        const originalImageBase64 = originalCompleted ? useSlotStore.getState().slots[originalImageSlot!.id]?.output?.base64 : undefined
                                        const editedImageBase64 = editedCompleted ? useSlotStore.getState().slots[editedImageSlot!.id]?.output?.base64 : undefined

                                        return (
                                            <div className="grid grid-cols-3 gap-3">
                                                {typeSlots.map((s) => {
                                                    const isDisabled = (s.index === 2 && !originalCompleted) || (s.index === 3 && !editedCompleted)

                                                    let refBase64 = undefined
                                                    if (s.index === 2) refBase64 = originalImageBase64
                                                    if (s.index === 3) refBase64 = editedImageBase64

                                                    return (
                                                        <SlotImage key={s.id} slotId={s.id} index={s.index}
                                                            slotKey={SLOT_KEY_MAP.image[s.index - 1]}
                                                            jobId={currentJobId} campaignName={campaignName} prompt={prompt}
                                                            disabled={isDisabled}
                                                            referenceImageBase64={refBase64}
                                                        />
                                                    )
                                                })}
                                            </div>
                                        )
                                    })()}
                                    {(type === 'video') && (() => {
                                        const imageSlots = slotsByType.find(t => t.type === 'image')?.slots ?? []
                                        const allImagesCompleted = imageSlots.every(s => !!useSlotStore.getState().slots[s.id]?.output)

                                        const originalImageSlot = imageSlots.find(s => s.index === 1)
                                        const endcardImageSlot = imageSlots.find(s => s.index === 3)

                                        const originalImageBase64 = originalImageSlot
                                            ? useSlotStore.getState().slots[originalImageSlot.id]?.output?.base64
                                            : undefined
                                        const endcardImageBase64 = endcardImageSlot
                                            ? useSlotStore.getState().slots[endcardImageSlot.id]?.output?.base64
                                            : undefined

                                        return (
                                            <div className="grid grid-cols-2 gap-3">
                                                {typeSlots.map((s) => {
                                                    // Video 1 → original image, Video 2 → endcard image
                                                    const refBase64 = s.index === 1 ? originalImageBase64 : endcardImageBase64
                                                    return (
                                                        <SlotVideo key={s.id} slotId={s.id} index={s.index}
                                                            slotKey={SLOT_KEY_MAP.video[s.index - 1]}
                                                            jobId={currentJobId} campaignName={campaignName} prompt={prompt}
                                                            disabled={!allImagesCompleted}
                                                            referenceImageBase64={refBase64}
                                                        />
                                                    )
                                                })}
                                            </div>
                                        )
                                    })()}
                                    {(type === 'copy') && (() => {
                                        const allImagesCompleted = slotsByType.find(t => t.type === 'image')?.slots.every(s => !!useSlotStore.getState().slots[s.id]?.output) ?? false
                                        const originalImageSlot = slotsByType.find(t => t.type === 'image')?.slots.find(s => s.index === 1)
                                        const editedImageSlot = slotsByType.find(t => t.type === 'image')?.slots.find(s => s.index === 2)
                                        const endcardImageSlot = slotsByType.find(t => t.type === 'image')?.slots.find(s => s.index === 3)

                                        const imageOutputs = allImagesCompleted ? [
                                            useSlotStore.getState().slots[originalImageSlot!.id]?.output?.base64,
                                            useSlotStore.getState().slots[editedImageSlot!.id]?.output?.base64,
                                            useSlotStore.getState().slots[endcardImageSlot!.id]?.output?.base64,
                                        ].filter(Boolean) as string[] : undefined

                                        return (
                                            <div className="flex flex-col gap-2.5">
                                                {typeSlots.map((s) => (
                                                    <SlotCopy key={s.id} slotId={s.id} index={s.index}
                                                        slotKey={SLOT_KEY_MAP.copy[s.index - 1]}
                                                        jobId={currentJobId} campaignName={campaignName} prompt={prompt}
                                                        disabled={!allImagesCompleted}
                                                        imageOutputs={imageOutputs}
                                                    />
                                                ))}
                                            </div>
                                        )
                                    })()}
                                    {(type === 'audio') && (
                                        <div className="flex flex-col gap-2.5">
                                            {typeSlots.map((s) => (
                                                <SlotAudio key={s.id} slotId={s.id} index={s.index}
                                                    jobId={currentJobId} campaignName={campaignName} prompt={prompt} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </section>
                    </div>

                    {/* ── Footer ── */}
                    <div
                        className="flex items-center justify-end gap-2.5 px-6 py-4"
                        style={{
                            borderTop: '0.5px solid rgba(0,0,0,0.08)',
                            background: '#FAFBFC',
                            borderRadius: '0 0 14px 14px',
                        }}
                    >
                        <button onClick={handleDiscard} className="btn-secondary" style={{ fontSize: 13 }}>
                            Discard Run
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!hasAnyResult}
                            className="btn-primary"
                            style={{ fontSize: 13 }}
                        >
                            Save Asset Run
                        </button>
                    </div>
                </div>
            </div>

            {/* Discard confirmation */}
            {showDiscardConfirm && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center px-4 animate-fade-in"
                    style={{ background: 'rgba(0,0,0,0.45)' }}
                >
                    <div
                        className="bg-white rounded-[12px] w-full max-w-sm p-6 animate-scale-in"
                        style={{
                            boxShadow:
                                '0 0 0 0.5px rgba(0,0,0,0.10), 0 8px 24px rgba(0,0,0,0.14), 0 32px 64px rgba(0,0,0,0.10)',
                        }}
                    >
                        <h3
                            className="font-sans font-semibold text-[#1A1D23] mb-2"
                            style={{ fontSize: 15, letterSpacing: '-0.01em' }}
                        >
                            Discard this run?
                        </h3>
                        <p className="mb-6" style={{ fontSize: 13, color: '#7C8399', lineHeight: 1.5 }}>
                            Generated assets haven't been saved and will be lost.
                        </p>
                        <div className="flex gap-2.5 justify-end">
                            <button onClick={() => setShowDiscard(false)} className="btn-secondary" style={{ fontSize: 13 }}>
                                Keep Editing
                            </button>
                            <button
                                onClick={handleDiscard}
                                className="btn-primary"
                                style={{ fontSize: 13, background: '#EA4335' }}
                                onMouseEnter={(e) => ((e.target as HTMLButtonElement).style.background = '#C5221F')}
                                onMouseLeave={(e) => ((e.target as HTMLButtonElement).style.background = '#EA4335')}
                            >
                                Discard
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
