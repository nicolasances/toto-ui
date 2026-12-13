/** What the height of a growing textarea depends on. All lengths in pixels. */
export interface TextAreaMeasure {
    contentHeight: number       // The height the content needs (the textarea's scrollHeight once its height is reset).
    lineHeight: number          // The height of one row.
    rows: number                // The minimum number of rows.
    maxRows: number             // The maximum number of rows before it scrolls. A value below rows counts as rows.
}

/** The height to give a growing textarea. */
export interface TextAreaHeight {
    height: number              // In pixels, between rows and maxRows rows.
    scrolls: boolean            // Whether the content is taller than the maximum, so the textarea must scroll.
}

/**
 * Works out the height of a textarea that grows with its content.
 *
 * Rules:
 * - Never lower than rows rows, even when empty.
 * - Never higher than maxRows rows: beyond that it scrolls.
 *
 * @param {TextAreaMeasure} measure - The content height, the row height and the row limits.
 *
 * @returns {TextAreaHeight} The height in pixels, and whether to scroll.
 */
export function textAreaHeight({ contentHeight, lineHeight, rows, maxRows }: TextAreaMeasure): TextAreaHeight {

    const minHeight = rows * lineHeight
    const maxHeight = Math.max(rows, maxRows) * lineHeight

    return { height: Math.min(Math.max(contentHeight, minHeight), maxHeight), scrolls: contentHeight > maxHeight }
}
