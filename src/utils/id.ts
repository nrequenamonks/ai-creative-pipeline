// Generate a unique ID with a readable prefix
export function generateId(prefix: string = 'id'): string {
    const timestamp = Date.now().toString(36)
    const random = Math.random().toString(36).substring(2, 7)
    return `${prefix}_${timestamp}_${random}`.toUpperCase()
}

// Generate a shorter display ID (e.g. #RUN-92841)
export function generateRunNumber(): string {
    return Math.floor(90000 + Math.random() * 9999).toString()
}
