import { useState } from 'react'
import { useSlotStore } from '../../store/slotStore'
import { useGeneration } from '../../hooks/useGeneration'
import type { SlotKey } from '../../config/webhooks'

interface SlotCopyProps {
    slotId: string
    index: number
    jobId: string
    campaignName: string
    prompt: string
    slotKey: SlotKey
    disabled?: boolean
    imageOutputs?: string[]
}

export default function SlotCopy({ slotId, index, jobId, campaignName, prompt, slotKey, disabled, imageOutputs }: SlotCopyProps) {
    const slot = useSlotStore((s) => s.slots[slotId])
    const resetSlot = useSlotStore((s) => s.resetSlot)
    const setCustomPrompt = useSlotStore((s) => s.setCustomPrompt)
    const { trigger } = useGeneration()
    const [showPrompt, setShowPrompt] = useState(false)

    const status = slot?.status ?? 'idle'

    const handleGenerate = () => {
        if (disabled) return
        trigger({ slotId, type: 'copy', slotKey, prompt, jobId, campaignName, slotIndex: index, imageOutputs })
    }

    return (
        <div className="flex flex-col gap-1.5">
            <div
                className={`relative rounded-xl p-4 flex flex-col gap-2 transition-all duration-300 min-h-[100px] ${status === 'idle'
                    ? disabled
                        ? 'border-2 border-dashed border-border bg-black/5 opacity-50 cursor-not-allowed'
                        : 'border-2 border-dashed border-border bg-surface hover:border-google-blue cursor-pointer'
                    : status === 'loading'
                        ? 'border-2 border-google-blue bg-google-blue-light/20'
                        : status === 'complete'
                            ? 'border-2 border-google-green bg-white'
                            : 'border-2 border-google-red bg-google-red-light'
                    }`}
                onClick={status === 'idle' && !disabled ? handleGenerate : undefined}
            >
                <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
                        Copy Variations
                    </span>
                    {status === 'complete' && (
                        <button
                            onClick={(e) => { e.stopPropagation(); resetSlot(slotId) }}
                            className="btn-ghost p-1 rounded-full"
                            aria-label="Regenerate"
                        >
                            <span className="material-icons-round text-sm">refresh</span>
                        </button>
                    )}
                    {status === 'idle' && (
                        <span className="material-icons-round text-text-disabled text-base">auto_awesome</span>
                    )}
                </div>

                {status === 'idle' && (
                    <p className="text-text-disabled text-sm">Click to generate copy variations...</p>
                )}

                {status === 'loading' && (
                    <div className="flex-1 flex flex-col gap-2">
                        <div className="shimmer h-4 rounded w-full" />
                        <div className="shimmer h-4 rounded w-3/4" />
                    </div>
                )}

                {status === 'complete' && slot?.output && (() => {
                    const out = slot.output

                    // New structured copy payload (headline1 / headline2 / endcardHeadline)
                    if (out.headline1 || out.headline2 || out.endcardHeadline) {
                        const fields: { label: string; value?: string }[] = [
                            { label: 'Headline 1', value: out.headline1 },
                            { label: 'Headline 2', value: out.headline2 },
                            { label: 'Endcard Headline', value: out.endcardHeadline },
                        ]
                        return (
                            <div className="flex flex-col gap-2 mt-1">
                                {fields.map(({ label, value }) =>
                                    value ? (
                                        <div key={label} className="flex flex-col gap-0.5">
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">{label}</span>
                                            <div className="p-2.5 bg-black/5 rounded-md text-text-primary text-sm font-medium leading-snug border border-black/5">
                                                {value}
                                            </div>
                                        </div>
                                    ) : null
                                )}
                            </div>
                        )
                    }

                    // Legacy fallback: variations array or plain text
                    return (
                        <div className="flex flex-col gap-2 mt-1">
                            {out.variations && out.variations.length > 0 ? (
                                out.variations.map((v, i) => (
                                    <div key={i} className="p-2.5 bg-black/5 rounded-md text-text-primary text-sm font-medium leading-snug border border-black/5">
                                        {v}
                                    </div>
                                ))
                            ) : out.text ? (
                                <div className="p-2.5 bg-black/5 rounded-md text-text-primary text-sm font-medium leading-snug border border-black/5">
                                    {out.text}
                                </div>
                            ) : null}
                        </div>
                    )
                })()}

                {status === 'error' && (
                    <div className="flex items-center gap-2">
                        <span className="material-icons-round text-google-red text-base">error_outline</span>
                        <span className="text-xs text-google-red">{slot?.error?.message ?? 'Failed'}</span>
                        <button onClick={handleGenerate} className="ml-auto text-xs text-google-blue font-medium hover:underline">
                            Retry
                        </button>
                    </div>
                )}
            </div>

            {/* Individual Prompt Drawer */}
            {status === 'idle' && !disabled && (
                <div className="flex flex-col gap-1.5 mt-0.5">
                    {!showPrompt ? (
                        <button
                            onClick={() => setShowPrompt(true)}
                            className="text-xs font-medium text-google-blue hover:text-google-blue-dark flex items-center gap-1 transition-colors self-start"
                        >
                            <span className="material-icons-round text-[14px]">add</span>
                            Specific instruction
                        </button>
                    ) : (
                        <div className="animate-fade-in flex flex-col gap-2 p-3 rounded-lg border-ink-subtle" style={{ background: 'rgba(0,0,0,0.02)', border: '0.5px solid rgba(0,0,0,0.08)' }}>
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
                                    Copy Prompt
                                </span>
                                <button onClick={() => { setShowPrompt(false); setCustomPrompt(slotId, '') }} className="text-text-disabled hover:text-text-primary flex items-center">
                                    <span className="material-icons-round text-[14px]">close</span>
                                </button>
                            </div>
                            <textarea
                                value={slot?.customPrompt ?? ''}
                                onChange={(e) => setCustomPrompt(slotId, e.target.value)}
                                placeholder="e.g. Keep it under 10 words, very punchy..."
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
