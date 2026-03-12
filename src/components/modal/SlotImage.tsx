import { useState } from 'react'
import { useSlotStore } from '../../store/slotStore'
import { useGeneration } from '../../hooks/useGeneration'
import type { SlotKey } from '../../config/webhooks'

interface SlotImageProps {
    slotId: string
    index: number
    jobId: string
    campaignName: string
    prompt: string
    slotKey: SlotKey
    disabled?: boolean
    referenceImageBase64?: string
}

const IMAGE_LABELS: Record<number, string> = {
    1: 'Original',
    2: 'Edited',
    3: 'Endcard',
}

export default function SlotImage({ slotId, index, jobId, campaignName, prompt, slotKey, disabled, referenceImageBase64 }: SlotImageProps) {
    const slot = useSlotStore((s) => s.slots[slotId])
    const resetSlot = useSlotStore((s) => s.resetSlot)
    const setCustomPrompt = useSlotStore((s) => s.setCustomPrompt)
    const setComplete = useSlotStore((s) => s.setComplete)
    const setLoading = useSlotStore((s) => s.setLoading)
    const { trigger } = useGeneration()
    const [showPrompt, setShowPrompt] = useState(false)

    const status = slot?.status ?? 'idle'

    const handleGenerate = () => {
        if (disabled) return
        trigger({ slotId, type: 'image', slotKey, prompt, jobId, campaignName, slotIndex: index, referenceImageBase64 })
    }

    const handleMockup = async (e: React.MouseEvent) => {
        e.stopPropagation()
        if (disabled) return

        const file = `/mock/mockup_photo_${((index - 1) % 3) + 1}.png`
        setLoading(slotId)

        try {
            const res = await fetch(file)
            const blob = await res.blob()
            const bitmap = await createImageBitmap(blob)
            const canvas = document.createElement('canvas')
            canvas.width = 450
            canvas.height = 800
            const ctx = canvas.getContext('2d')
            if (ctx) {
                ctx.drawImage(bitmap, 0, 0, 450, 800)
                const base64data = canvas.toDataURL('image/png')
                setComplete(slotId, {
                    url: file,
                    base64: base64data,
                    driveFileName: `mockup_photo_${index}.png`,
                })
            }
        } catch (err) {
            console.error('Failed to load mockup image:', err)
        }
    }

    return (
        <div className="flex flex-col gap-1.5">
            <div
                className={`relative rounded-card overflow-hidden flex items-center justify-center transition-all duration-300 ${status === 'idle'
                    ? disabled
                        ? 'border-2 border-dashed border-border bg-black/5 opacity-50 cursor-not-allowed'
                        : 'border-2 border-dashed border-border bg-surface hover:border-google-blue hover:bg-google-blue-light/30 cursor-pointer'
                    : status === 'loading'
                        ? 'border-2 border-google-blue bg-google-blue-light/20'
                        : status === 'complete'
                            ? 'border-2 border-border bg-white'
                            : 'border-2 border-google-red bg-google-red-light'
                    }`}
                style={{ aspectRatio: '9 / 16' }}
                onClick={status === 'idle' && !disabled ? handleGenerate : undefined}
            >
                {status === 'idle' && (
                    <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-2 text-text-disabled select-none">
                        <span className="material-icons-round text-4xl">image</span>
                        <span className="text-xs font-medium text-text-secondary">
                            {IMAGE_LABELS[index] ?? `Image ${index}`}
                        </span>
                        <span
                            className="font-sans font-semibold tracking-wider uppercase"
                            style={{ fontSize: 9, color: '#B4BACA', letterSpacing: '0.1em' }}
                        >
                            9 × 16
                        </span>
                    </div>
                )}

                {status === 'loading' && (
                    <div className="flex flex-col items-center gap-3">
                        <div className="slot-spinner" />
                        <span className="text-[11px] font-semibold text-google-blue tracking-widest uppercase">
                            Processing...
                        </span>
                    </div>
                )}

                {status === 'complete' && slot?.output && (
                    <>
                        <img
                            src={(slot.output.url?.replace('export=view', 'export=download')) ?? (slot.output.base64 ? (slot.output.base64.startsWith('data:') ? slot.output.base64 : `data:image/png;base64,${slot.output.base64}`) : undefined) ?? (slot.output.driveFileId ? `https://drive.google.com/uc?export=download&id=${slot.output.driveFileId}` : undefined)}
                            alt={`Generated image ${index}`}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/0 hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                            <div className="flex gap-2">
                                <button
                                    onClick={(e) => { e.stopPropagation(); window.open(slot.output?.url, '_blank') }}
                                    className="p-2 bg-white rounded-full shadow-modal"
                                    aria-label="View full image"
                                >
                                    <span className="material-icons-round text-base text-text-primary">open_in_new</span>
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); resetSlot(slotId) }}
                                    className="p-2 bg-white rounded-full shadow-modal"
                                    aria-label="Regenerate"
                                >
                                    <span className="material-icons-round text-base text-text-primary">refresh</span>
                                </button>
                            </div>
                        </div>
                        {slot.output.driveFileName && (
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                                <span className="text-white text-[10px] truncate block">{slot.output.driveFileName}</span>
                            </div>
                        )}
                    </>
                )}

                {status === 'error' && (
                    <div className="flex flex-col items-center gap-2 px-3 text-center">
                        <span className="material-icons-round text-google-red text-3xl">error_outline</span>
                        <span className="text-xs text-google-red font-medium">{slot?.error?.message ?? 'Generation failed'}</span>
                        <button
                            onClick={handleGenerate}
                            className="mt-1 text-[11px] text-google-blue font-medium hover:underline"
                        >
                            Retry
                        </button>
                    </div>
                )}
            </div>

            {/* Individual Prompt Drawer */}
            {status === 'idle' && !disabled && (
                <div className="flex flex-col gap-1.5 mt-1">
                    {!showPrompt ? (
                        <div className="flex items-center justify-between gap-1">
                            <button
                                onClick={() => setShowPrompt(true)}
                                className="text-[11px] font-medium text-google-blue hover:text-google-blue-dark flex items-center justify-center gap-0.5 py-1 transition-colors"
                            >
                                <span className="material-icons-round text-[13px]">add</span>
                                Instruction
                            </button>
                            <button
                                onClick={handleMockup}
                                className="text-[10px] font-medium text-text-secondary hover:text-text-primary px-2 py-0.5 rounded border border-border bg-surface transition-colors"
                            >
                                Mockup
                            </button>
                        </div>
                    ) : (
                        <div className="animate-fade-in flex flex-col gap-2 p-3 rounded-lg border-ink-subtle" style={{ background: 'rgba(0,0,0,0.02)', border: '0.5px solid rgba(0,0,0,0.08)' }}>
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
                                    {IMAGE_LABELS[index]} Prompt
                                </span>
                                <button onClick={() => { setShowPrompt(false); setCustomPrompt(slotId, '') }} className="text-text-disabled hover:text-text-primary flex items-center">
                                    <span className="material-icons-round text-[14px]">close</span>
                                </button>
                            </div>
                            <textarea
                                value={slot?.customPrompt ?? ''}
                                onChange={(e) => setCustomPrompt(slotId, e.target.value)}
                                placeholder="e.g. Make it cinematic lighting..."
                                className="w-full text-xs p-2 rounded-md outline-none focus:ring-2 focus:ring-google-blue/20 transition-all font-sans resize-none"
                                style={{ background: '#fff', border: '0.5px solid rgba(0,0,0,0.1)' }}
                                rows={2}
                            />
                            <button onClick={handleGenerate} className="mt-1 btn-primary w-full justify-center" style={{ fontSize: 11, padding: '6px 12px' }}>
                                Generate using instruction
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
