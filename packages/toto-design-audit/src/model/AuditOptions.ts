/** The default perceptual distance (CIEDE2000) under which two colors are suggested as near-duplicates. */
export const DEFAULT_COLOR_THRESHOLD = 3

/** What the user can tune about an audit. */
export interface AuditOptions {
    colorThreshold: number;     // Colors closer than this CIEDE2000 distance, with the same alpha, are clustered together.
}
