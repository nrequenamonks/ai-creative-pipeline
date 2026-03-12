import { useSlotStore } from '../../store/slotStore'
import { useGeneration } from '../../hooks/useGeneration'

interface SlotAudioProps {
    slotId: string
    index: number
    jobId: string
    campaignName: string
    prompt: string
}

export default function SlotAudio({ slotId, index, jobId, campaignName, prompt }: SlotAudioProps) {
    const slot = useSlotStore((s) => s.slots[slotId])
    const resetSlot = useSlotStore((s) => s.resetSlot)
    const { trigger } = useGeneration()

    const status = slot?.status ?? 'idle'

    const handleGenerate = () => {
        trigger({ slotId, type: 'audio', prompt, jobId, campaignName, slotIndex: index })
    }

    return (
        <div
            className={`relative rounded-xl p-4 flex items-center gap-4 transition-all duration-300 min-h-[80px] ${status === 'idle'
                    ? 'border-2 border-dashed border-border bg-surface hover:border-google-blue cursor-pointer'
                    : status === 'loading'
                        ? 'border-2 border-google-blue bg-google-blue-light/20'
                        : status === 'complete'
                            ? 'border-2 border-border bg-white'
                            : 'border-2 border-google-red bg-google-red-light'
                }`}
            onClick={status === 'idle' ? handleGenerate : undefined}
        >
            {status === 'idle' && (
                <>
                    <div className="w-10 h-10 rounded-full bg-border flex items-center justify-center flex-shrink-0">
                        <span className="material-icons-round text-text-disabled text-xl">mic</span>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-text-secondary">Audio {index}</p>
                        <p className="text-xs text-text-disabled">Click to generate</p>
                    </div>
                </>
            )}

            {status === 'loading' && (
                <>
                    <div className="w-10 h-10 rounded-full bg-google-blue-light flex items-center justify-center flex-shrink-0">
                        <span className="material-icons-round text-google-blue text-xl">mic</span>
                    </div>
                    {/* Equalizer animation */}
                    <div className="flex items-end gap-0.5 h-6">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div
                                key={i}
                                className="eq-bar"
                                style={{ animationDelay: `${i * 0.1}s` }}
                            />
                        ))}
                    </div>
                    <span className="text-xs text-google-blue font-medium ml-2 animate-pulse">Generating...</span>
                </>
            )}

            {status === 'complete' && slot?.output && (
                <>
                    <div className="w-10 h-10 rounded-full bg-google-blue flex items-center justify-center flex-shrink-0">
                        <span className="material-icons-round text-white text-xl">volume_up</span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text-primary mb-1">
                            Audio {index}
                            {slot.output.voice && <span className="text-text-disabled text-xs ml-2">({slot.output.voice})</span>}
                        </p>
                        {slot.output.url ? (
                            <audio src={slot.output.url} controls className="w-full h-8" />
                        ) : (
                            <div className="h-2 bg-google-blue-light rounded-full w-full" />
                        )}
                    </div>
                    <button
                        onClick={(e) => { e.stopPropagation(); resetSlot(slotId) }}
                        className="btn-ghost p-1.5 rounded-full"
                        aria-label="Regenerate"
                    >
                        <span className="material-icons-round text-base">refresh</span>
                    </button>
                </>
            )}

            {status === 'error' && (
                <div className="flex items-center gap-3 w-full">
                    <span className="material-icons-round text-google-red text-2xl">error_outline</span>
                    <span className="text-xs text-google-red flex-1">{slot?.error?.message ?? 'Generation failed'}</span>
                    <button onClick={handleGenerate} className="text-xs text-google-blue font-medium hover:underline">
                        Retry
                    </button>
                </div>
            )}
        </div>
    )
}
