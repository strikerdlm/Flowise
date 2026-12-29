import { useEffect } from 'react'
import { getOS } from '@/utils/genericHelper'

const isMac = getOS() === 'macos'

const useSearchShortcut = (inputRef, enabled = true) => {
    useEffect(() => {
        const input = inputRef.current
        if (!enabled || !input) return

        let previousFocus
        const handleKeyDown = (event) => {
            if (event.defaultPrevented || event.isComposing || event.shiftKey || event.altKey || event.repeat) return
            if (event.key.toLowerCase() !== 'f' || !(isMac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey)) return
            // Keep native find in editors, over dialogs and in an already focused search.
            if (event.target?.closest?.('input, textarea, select, [role="textbox"]') || event.target?.isContentEditable) return
            if (document.querySelector('dialog[open], [aria-modal="true"]') || input.closest('[inert], [hidden], [aria-hidden="true"]'))
                return
            const origin = document.activeElement
            input.focus()
            if (document.activeElement === input) {
                event.preventDefault()
                previousFocus = origin
            }
        }

        const handleEscape = (event) => {
            // A populated search field uses its native Escape-to-clear behavior.
            if (event.key !== 'Escape' || input.value || event.defaultPrevented || event.isComposing) return
            if (previousFocus?.isConnected && previousFocus !== document.body) previousFocus.focus()
            else input.blur()
        }
        const forgetOrigin = () => {
            previousFocus = null
        }

        input.addEventListener('keydown', handleEscape)
        input.addEventListener('blur', forgetOrigin)
        document.addEventListener('keydown', handleKeyDown)
        return () => {
            input.removeEventListener('keydown', handleEscape)
            input.removeEventListener('blur', forgetOrigin)
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [inputRef, enabled])
}

export default useSearchShortcut
