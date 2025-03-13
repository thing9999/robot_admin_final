// mui
import { Box } from '@mui/material';

export function RobotAppItemWrapper({
    children,
    ...props
}) {
    return (<>
        <Box sx={{
            display: 'flex',
            flexDirection: 'column',
        }}>
            <Box sx={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                m: 2,
                p: 2,
                pt: 3,
                border: '3px solid #b8dffc',
                borderRadius: 2,
                width: { xs: '100%', md: '70%' },
                bgcolor: 'white',
                maxHeight: '100%',
                overflowY: 'auto',
                ...props.sx
            }}>
                {children}
            </Box>
        </Box>
    </>);
}
