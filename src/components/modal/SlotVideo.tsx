import { useState } from 'react'
import { useSlotStore } from '../../store/slotStore'
import { useGeneration } from '../../hooks/useGeneration'
import type { SlotKey } from '../../config/webhooks'

interface SlotVideoProps {
    slotId: string
    index: number
    jobId: string
    campaignName: string
    prompt: string
    slotKey: SlotKey
    disabled?: boolean
    referenceImageBase64?: string
}

export default function SlotVideo({ slotId, index, jobId, campaignName, prompt, slotKey, disabled, referenceImageBase64 }: SlotVideoProps) {
    const slot = useSlotStore((s) => s.slots[slotId])
    const resetSlot = useSlotStore((s) => s.resetSlot)
    const setCustomPrompt = useSlotStore((s) => s.setCustomPrompt)
    const setComplete = useSlotStore((s) => s.setComplete)
    const { trigger } = useGeneration()
    const [showPrompt, setShowPrompt] = useState(false)

    const status = slot?.status ?? 'idle'

    const MOCKUP_VIDEOS: Record<number, string> = {
        1: '/mock/videoOriginal_mock.mp4',
        2: '/mock/videoEndcard_mock.mp4',
    }

    const handleGenerate = () => {
        if (disabled) return
        trigger({ slotId, type: 'video', slotKey, prompt, jobId, campaignName, slotIndex: index, referenceImageBase64 })
    }

    const handleMockup = (e: React.MouseEvent) => {
        e.stopPropagation()
        if (disabled) return
        const file = MOCKUP_VIDEOS[index] ?? MOCKUP_VIDEOS[1]
        setComplete(slotId, {
            url: file,
            driveFileName: `mockup_video_${index}.mp4`,
        })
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
                            ? 'border-2 border-border bg-black'
                            : 'border-2 border-google-red bg-google-red-light'
                    }`}
                style={{ aspectRatio: '9 / 16' }}
                onClick={status === 'idle' && !disabled ? handleGenerate : undefined}
            >
                {status === 'idle' && (
                    <div className="flex flex-col items-center gap-2 text-text-disabled select-none">
                        <span className="material-icons-round text-4xl">videocam</span>
                        <span className="text-xs font-medium text-text-secondary">Video {index}</span>
                        <span
                            className="font-sans font-semibold tracking-wider uppercase"
                            style={{ fontSize: 9, color: '#B4BACA', letterSpacing: '0.1em' }}
                        >
                            9 × 16
                        </span>
                    </div>
                )}

                {status === 'loading' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                        <div className="slot-spinner" />
                        <span className="text-[11px] font-semibold text-google-blue tracking-widest uppercase">
                            Generating...
                        </span>
                    </div>
                )}

                {status === 'complete' && slot?.output && (() => {
                    const out = slot.output!
                    // Prefer URL, then prefix raw base64 with the correct data URI, then Drive fallback
                    const videoSrc = out.url?.replace('export=view', 'export=download')
                        ?? (out.base64
                            ? (out.base64.startsWith('data:') ? out.base64 : `data:video/mp4;base64,${out.base64}`)
                            : undefined)
                        ?? (out.driveFileId ? `https://drive.google.com/uc?export=download&id=${out.driveFileId}` : undefined)

                    return (
                        <>
                            <video
                                src={videoSrc}
                                className="w-full h-full object-cover"
                                controls
                                playsInline
                            />
                            <div className="absolute top-2 right-2 flex gap-1">
                                <button
                                    onClick={(e) => { e.stopPropagation(); resetSlot(slotId) }}
                                    className="p-1.5 bg-black/50 hover:bg-black/70 rounded-full transition-colors"
                                    aria-label="Regenerate"
                                >
                                    <span className="material-icons-round text-white text-sm">refresh</span>
                                </button>
                            </div>
                            {out.driveFileName && (
                                <div className="absolute bottom-8 left-0 right-0 px-2">
                                    <span className="text-white/70 text-[10px] truncate block">{out.driveFileName}</span>
                                </div>
                            )}
                        </>
                    )
                })()}

                {status === 'error' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
                        <span className="material-icons-round text-google-red text-3xl">error_outline</span>
                        <span className="text-xs text-google-red">{slot?.error?.message ?? 'Generation failed'}</span>
                        <button onClick={handleGenerate} className="text-xs text-google-blue font-medium hover:underline">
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
                                className="text-[11px] font-medium text-google-blue hover:text-google-blue-dark flex items-center gap-0.5 py-1 transition-colors"
                            >
                                <span className="material-icons-round text-[13px]">add</span>
                                Specific instruction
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
                                    Video {index} Prompt
                                </span>
                                <button onClick={() => { setShowPrompt(false); setCustomPrompt(slotId, '') }} className="text-text-disabled hover:text-text-primary flex items-center">
                                    <span className="material-icons-round text-[14px]">close</span>
                                </button>
                            </div>
                            <textarea
                                value={slot?.customPrompt ?? ''}
                                onChange={(e) => setCustomPrompt(slotId, e.target.value)}
                                placeholder="e.g. Slow zoom out, focus on center product..."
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
