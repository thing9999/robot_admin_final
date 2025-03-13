/* Deprecated - Not being used anymore */
import { useEffect, useState } from 'react';
// mui
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';
import { Box, IconButton } from '@mui/material';
// component
import { ZINDEX } from '../../config-app';

export default function FullscreenButton({ onFullscreen, defaultValue = false, ...props }) {
    const [isFullscreen, setIsFullscreen] = useState(defaultValue);

    useEffect(() => {
        onFullscreen(isFullscreen);
    }, [isFullscreen, onFullscreen]);

    return (
        <Box sx={{ ...props.sx }}>
            <IconButton
                sx={{ ...STYLE_MODAL_FULLSCREEN_BUTTON }}
                color="primary"
                onClick={() => setIsFullscreen(!isFullscreen)}>
                {isFullscreen ?
                    <FullscreenExitIcon sx={{ fontSize: '1em' }} />
                    :
                    <FullscreenIcon sx={{ fontSize: '1em' }} />
                }
            </IconButton>
        </Box>
    );
}

const STYLE_MODAL_FULLSCREEN_BUTTON = {
    position: 'absolute',
    zIndex: ZINDEX.WEBRTC,
    top: 30,
    right: 30,
    borderRadius: 20,
    background: 'rgba(243,247,2,0.7)',
    width: '2em',
    height: '2em',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    "&:hover": {
        backgroundColor: 'yellow',
        color: 'green',
    },
}
