import { useState } from 'react';
// mui
import { Alert, Box, Button, Chip, Divider, IconButton, Modal, Stack } from '@mui/material';
// component
import StarsIcon from '@mui/icons-material/Stars';
import Iconify from '../ui/component/Iconify.js';
import { TASK, ZINDEX } from '../config-app.js';

const FlowControlTester = () => {
    const [showSetting, setShowSetting] = useState(false);

    const taskToRobot = (topic, data) => {
        // dispatch(setTicket({
        //     to: DESTINATION.ROBOT,
        //     type: ,
        //     topic,
        //     data
        // }));
    }

    return (<Box sx={{ position: 'relative', justifyContent: 'center' }}>
        <IconButton
            color={'info'}
            variant={'contained'}
            onClick={() => setShowSetting(!showSetting)}
        >
            <StarsIcon />
        </IconButton>

        <Modal
            open={showSetting}
            onClose={() => setShowSetting(false)}
            aria-labelledby={`Settings`}
            aria-describedby={`settings`}
        >
            <>
                <Box
                    onClick={() => setShowSetting(false)}
                    sx={STYLE_MODAL_CLOSE_BUTTON}>
                    <Iconify width={40} icon="carbon:close" />
                </Box>

                <Box sx={STYLE_MAIN}>

                    <Alert severity='info'>Test for Tasks or Actions</Alert>

                    <Divider textAlign="left" sx={{ color: 'gray' }}><Chip label="TASK to Robot" /></Divider>

                    <Stack sx={{ m: 1 }} direction={'row'} spacing={1}>
                        <Button
                            variant="contained"
                            onClick={() => taskToRobot(TASK.BEEP, {})}>
                            {TASK.BEEP}
                        </Button>
                    </Stack>

                    <Divider textAlign="left" sx={{ color: 'gray' }}><Chip label="Actions" /></Divider>
                </Box>
            </>
        </Modal>
    </Box >
    );
}

const STYLE_MAIN = {
    background: 'white',
    m: 1, p: 1,
    paddingTop: 2,
    position: 'relative',
    width: '98%',
    borderRadius: 2,
    maxHeight: '100%', overflowY: 'auto',
}

const STYLE_MODAL_CLOSE_BUTTON = {
    position: 'absolute', zIndex: ZINDEX.WEBRTC, top: 10, right: 30,
    borderRadius: '10px', background: 'rgba(255,10,10,0.6)',
    color: 'white', width: '3em', height: '3em',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    "&:hover": {
        backgroundColor: 'red',
        color: 'white',
    },
}

export default FlowControlTester;