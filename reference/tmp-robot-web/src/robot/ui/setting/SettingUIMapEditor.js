// mui
import TuneIcon from '@mui/icons-material/Tune';
import { Box } from '@mui/material';
// component
import { ModalWrapper } from '../component/ModalWrapper';
import EditMapInfo from '../sections/EditMapInfo';

export default function SettingUIMapEditor() {
    return (
        <ModalWrapper
            icon={<TuneIcon />}
            title='Map Editor'
        >
            <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                m: 1,
                position: 'relative',
                width: { xs: '98%', md: '75%' },
                border: '2px solid gray',
                borderRadius: 2,
                maxHeight: '100%',
                overflowY: 'auto',
            }}>
                <EditMapInfo sx={{ pt: 10 }} />
            </Box>
        </ModalWrapper>
    );
}