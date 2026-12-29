import '@testing-library/jest-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import TablePagination from './TablePagination'

jest.mock('react-redux', () => ({ useSelector: (selector) => selector({ customization: { isDarkMode: false } }) }))

test('shows the requested range and starts at page one after changing the limit', () => {
    const onChange = jest.fn()
    render(<TablePagination currentPage={3} limit={12} total={30} onChange={onChange} />)
    expect(screen.getByRole('status')).toHaveTextContent('Items 25 to 30 of 30')
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Items per page' }))
    fireEvent.click(screen.getByRole('option', { name: '24' }))
    expect(onChange).toHaveBeenCalledWith(1, 24)
})

test('recovers after deleting the last item on a page without requesting page zero', () => {
    const onChange = jest.fn()
    const { rerender } = render(<TablePagination currentPage={3} limit={12} total={25} onChange={onChange} />)
    rerender(<TablePagination currentPage={3} limit={12} total={24} onChange={onChange} />)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(2, 12)
    expect(screen.getByRole('status')).toHaveTextContent('Items 13 to 24 of 24')
    rerender(<TablePagination currentPage={2} limit={12} total={0} onChange={onChange} />)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
})
