import { Box, FormControl, MenuItem, Pagination, Select, Typography, useMediaQuery } from '@mui/material'
import { useEffect, useId, useRef } from 'react'
import { useTheme } from '@mui/material/styles'
import { useSelector } from 'react-redux'
import PropTypes from 'prop-types'

export const DEFAULT_ITEMS_PER_PAGE = 12

const TablePagination = ({ currentPage = 1, limit = DEFAULT_ITEMS_PER_PAGE, total = 0, onChange }) => {
    const theme = useTheme()
    const compact = useMediaQuery(theme.breakpoints.down('sm'))
    const customization = useSelector((state) => state.customization)
    const labelId = useId()
    const pages = Math.ceil(total / limit)
    const activePage = Math.min(currentPage, pages)
    const correction = useRef(null)

    // Deleting the last row can make the current page disappear. Request its
    // predecessor once, even if the parent supplies a new callback each render.
    useEffect(() => {
        if (pages > 0 && currentPage > pages) {
            const key = `${currentPage}-${pages}-${limit}`
            if (correction.current !== key) {
                correction.current = key
                onChange(pages, limit)
            }
        } else {
            correction.current = null
        }
    }, [currentPage, pages, limit, onChange])

    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1.5, mt: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                <Typography variant='body2' id={labelId}>
                    Items per page
                </Typography>
                <FormControl
                    variant='outlined'
                    size='small'
                    sx={{
                        minWidth: 80,
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: theme.palette.grey[900] + 25 },
                        '& .MuiSvgIcon-root': { color: customization.isDarkMode ? '#fff' : 'inherit' }
                    }}
                >
                    <Select labelId={labelId} value={limit} onChange={(event) => onChange(1, Number(event.target.value))}>
                        {[12, 24, 48, 100].map((size) => (
                            <MenuItem key={size} value={size}>
                                {size}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Box>
            {total > 0 && (
                <>
                    <Typography variant='body2' role='status' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                        Items {(activePage - 1) * limit + 1} to {Math.min(activePage * limit, total)} of {total}
                    </Typography>
                    <Pagination
                        count={pages}
                        page={activePage}
                        onChange={(_, page) => onChange(page, limit)}
                        color='primary'
                        siblingCount={compact ? 0 : 1}
                        sx={{
                            maxWidth: '100%',
                            width: { xs: '100%', sm: 'auto' },
                            '& .MuiPagination-ul': { justifyContent: 'center' },
                            '& .MuiPaginationItem-root': { mx: { xs: '1px', sm: '3px' } }
                        }}
                    />
                </>
            )}
        </Box>
    )
}

TablePagination.propTypes = {
    onChange: PropTypes.func.isRequired,
    currentPage: PropTypes.number,
    limit: PropTypes.number,
    total: PropTypes.number
}

export default TablePagination
