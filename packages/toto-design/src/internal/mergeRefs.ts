import type { Ref, RefCallback } from 'react'

/**
 * Gives one ref callback that sets several refs, for a component that needs a ref of its own and also passes on the one it was given.
 *
 * @param {(Ref<T> | undefined)[]} refs - The refs to set. Missing ones are skipped.
 *
 * @returns {RefCallback<T>} The callback to use as ref.
 */
export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {

    return (value: T | null) => {

        for (const ref of refs) {
            if (typeof ref === 'function') ref(value)
            else if (ref) ref.current = value
        }
    }
}
