import '@testing-library/jest-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import ViewHeader from './ViewHeader'

const find = { key: 'f', ctrlKey: true }

test('search can appear after mount and Escape returns to the initiating action', () => {
    const action = <button>New flow</button>
    const { rerender, unmount } = render(<ViewHeader title='Flows'>{action}</ViewHeader>)
    const button = screen.getByRole('button', { name: 'New flow' })
    button.focus()
    expect(fireEvent.keyDown(button, find)).toBe(true)
    rerender(
        <ViewHeader title='Flows' search searchPlaceholder='Filter by name'>
            {action}
        </ViewHeader>
    )
    const input = screen.getByRole('searchbox', { name: 'Filter by name' })
    expect(fireEvent.keyDown(button, find)).toBe(false)
    expect(input).toHaveFocus()
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(button).toHaveFocus()
    unmount()
    expect(fireEvent.keyDown(document, find)).toBe(true)
})

test('does not steal browser find from editors, open dialogs or modified shortcuts', () => {
    render(
        <ViewHeader title='Flows' search>
            <textarea aria-label='Notes' />
            <button>New flow</button>
        </ViewHeader>
    )
    const button = screen.getByRole('button', { name: 'New flow' })
    expect(fireEvent.keyDown(screen.getByRole('textbox'), find)).toBe(true)
    expect(fireEvent.keyDown(button, { ...find, altKey: true })).toBe(true)
    expect(fireEvent.keyDown(button, { ...find, shiftKey: true })).toBe(true)
    expect(fireEvent.keyDown(button, { ...find, isComposing: true })).toBe(true)
    const modal = document.createElement('dialog')
    modal.open = true
    document.body.appendChild(modal)
    try {
        expect(fireEvent.keyDown(button, find)).toBe(true)
    } finally {
        modal.remove()
    }
    expect(fireEvent.keyDown(button, find)).toBe(false)
    expect(screen.getByRole('searchbox')).toHaveFocus()
})
