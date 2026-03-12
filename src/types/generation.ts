// Generation types
export type GenerationType = 'image' | 'copy' | 'video' | 'audio'
export type SlotStatus = 'idle' | 'loading' | 'complete' | 'error'

export interface GenerationOutput {
    // Image / Video
    url?: string
    base64?: string
    driveFileId?: string
    driveFileName?: string
    width?: number
    height?: number
    duration?: number
    resolution?: string
    // Copy
    text?: string
    variations?: string[]
    headline1?: string
    headline2?: string
    endcardHeadline?: string
    // Audio
    voice?: string
}

export interface SlotState {
    id: string
    type: GenerationType
    index: number
    status: SlotStatus
    customPrompt?: string
    output?: GenerationOutput
    error?: { code: string; message: string }
}

export type GenerationRequest = {
    jobId: string
    campaignName: string
    prompt: string
    individualPrompt?: string
    type: GenerationType
    slotIndex: number
    slotId: string
    referenceImageBase64?: string
    imageOutputs?: string[]
    metadata?: Record<string, unknown>
}

export type GenerationResponse = {
    status: 'success' | 'error'
    slotId: string
    type: GenerationType
    output?: GenerationOutput
    error?: { code: string; message: string }
}
