import { useSlotStore } from '../store/slotStore'
import { WEBHOOK_URLS, WEBHOOK_SLOTS, USE_MOCK } from '../config/webhooks'
import type { SlotKey } from '../config/webhooks'
import type { GenerationType, GenerationOutput } from '../types/generation'

interface TriggerOptions {
    slotId: string
    type: GenerationType
    slotKey?: SlotKey          // specific named webhook — takes priority
    prompt: string
    jobId: string
    campaignName: string
    slotIndex: number
    referenceImageBase64?: string
    imageOutputs?: string[]
}

// Mock responses for development/demo
function getMockOutput(type: GenerationType): Promise<GenerationOutput> {
    const delay = 2000 + Math.random() * 2000
    return new Promise<GenerationOutput>((resolve) => {
        setTimeout(() => {
            switch (type) {
                case 'image':
                    resolve({
                        url: `https://picsum.photos/seed/${Math.random().toFixed(4)}/450/800`,
                        driveFileName: 'generated_image.png',
                        width: 450, height: 800,
                    })
                    break
                case 'copy':
                    resolve({
                        headline1: ['Noise is now optional.', 'See everything. Miss nothing.', 'The camera that thinks ahead.'][Math.floor(Math.random() * 3)],
                        headline2: ['Change the strap to leather.', 'Switch to Hazel in seconds.', 'Designed to match your mood.'][Math.floor(Math.random() * 3)],
                        endcardHeadline: ['Walk your own path with Pixel.', 'Pixel. Made to be you.', 'Your phone, your way.'][Math.floor(Math.random() * 3)],
                    })
                    break
                case 'video':
                    resolve({
                        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                        driveFileName: 'generated_video.mp4',
                    })
                    break
                case 'audio':
                    resolve({ url: '', voice: 'en-US-Wavenet-D', duration: 30 })
                    break
                default:
                    resolve({})
            }
        }, delay)
    })
}

export function useGeneration() {
    const { setLoading, setComplete, setError, getSlot } = useSlotStore()

    const trigger = async (opts: TriggerOptions) => {
        setLoading(opts.slotId)

        const customPrompt = getSlot(opts.slotId)?.customPrompt
        let finalPrompt = customPrompt && customPrompt.trim().length > 0 ? customPrompt.trim() : opts.prompt

        if (opts.type === 'copy' && (!customPrompt || customPrompt.trim().length === 0)) {
            finalPrompt = "Create 3 copy elements for a google pixel video, Headline1, Headline2, and Endcard Headline. "
        }

        try {
            if (USE_MOCK) {
                const output = await getMockOutput(opts.type)
                setComplete(opts.slotId, output)
                return
            }

            // Prefer the named slot webhook; fall back to the type-level URL
            const url = opts.slotKey
                ? WEBHOOK_SLOTS[opts.slotKey]
                : WEBHOOK_URLS[opts.type]

            // Strip any MIME type prefixes (e.g. data:image/png;base64,) to send pure base64 strings
            const stripPrefix = (str?: string) => str ? str.replace(/^data:image\/[a-z]+;base64,/, '') : undefined;
            const pureReferenceBase64 = stripPrefix(opts.referenceImageBase64);
            const pureImageOutputs = opts.imageOutputs?.map(str => stripPrefix(str) as string);

            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...opts,
                    prompt: finalPrompt,
                    referenceImageBase64: pureReferenceBase64,
                    imageOutputs: pureImageOutputs
                }),
            })

            if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`)

            const data = await res.json() as {
                status: string
                output?: GenerationOutput
                copy?: { headline1?: string; headline2?: string; endcardHeadline?: string }
                error?: { code: string; message: string }
            }

            if (data.status === 'error' && data.error) {
                setError(opts.slotId, data.error)
            } else if (data.copy) {
                // Copy payload shape: { status, copy: { headline1, headline2, endcardHeadline } }
                setComplete(opts.slotId, {
                    headline1: data.copy.headline1,
                    headline2: data.copy.headline2,
                    endcardHeadline: data.copy.endcardHeadline,
                })
            } else if (data.output) {
                // Standard shape: { status, output: { base64, driveFileName, ... } }
                setComplete(opts.slotId, data.output)
            } else {
                throw new Error('Invalid response structure from webhook')
            }
        } catch (err: unknown) {
            setError(opts.slotId, {
                code: 'NETWORK_ERROR',
                message: err instanceof Error ? err.message : 'Unknown error',
            })
        }
    }

    return { trigger }
}
