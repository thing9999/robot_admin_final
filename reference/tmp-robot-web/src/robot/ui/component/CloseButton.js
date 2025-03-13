// mui
import CloseIcon from '@mui/icons-material/Close';
import { Box, IconButton } from '@mui/material';
// component
import { ZINDEX } from '../../config-app';

export default function CloseButton({
    onClose,
    isRelative = false,
    ...props
}) {
    const style = isRelative ? STYLE_RELATIVE : STYLE_FIXED;
    return (
        <Box sx={{ ...style, ...props.sx }}>
            <IconButton
                sx={{ color: 'white' }}
                color="error"
                onClick={() => onClose()}>
                <CloseIcon />
            </IconButton>
        </Box >
    );
}

const STYLE_RELATIVE = {
    position: 'relative',
    borderRadius: 1,
    background: 'rgba(255,10,10,0.6)',
    color: 'white',
    width: '3em',
    height: '2.3em',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    "&:hover": {
        backgroundColor: 'red',
        color: 'white',
    },
    border: '1px solid red'
}

const STYLE_FIXED = {
    position: 'absolute',
    zIndex: ZINDEX.WEBRTC,
    top: 30,
    right: 30,
    borderRadius: 1,
    background: 'rgba(255,10,10,0.6)',
    color: 'white',
    width: '3em',
    height: '3em',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    "&:hover": {
        backgroundColor: 'red',
        color: 'white',
    },
}
