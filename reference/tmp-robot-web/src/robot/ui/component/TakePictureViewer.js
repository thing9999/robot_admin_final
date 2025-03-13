/* Deprecated - Not being used anymore */
import { useEffect, useRef, useState } from "react";
// mui
import { Box, Divider, Typography } from '@mui/material';
// redux
import { useSelector } from 'react-redux';
import Iconify from "./Iconify";
import { ZINDEX } from "../../config-app";

const TakePictureViewer = () => {
    const { takePictureToApp } = useSelector(state => state.ros);

    const [show, setShow] = useState(false);

    const canvasRef = useRef(null);

    useEffect(() => {
        if (takePictureToApp && takePictureToApp.data) {
            setShow(true);
            const img = new Image();
            img.onload = () => {
                try {
                    const canvas = canvasRef.current;
                    const ctx = canvas.getContext('2d');
                    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                    ctx.drawImage(img, 0, 0, canvasRef.current.width, canvasRef.current.height);
                } catch (err) {
                    console.error(err.message);
                }
            }

            try {
                img.src = takePictureToApp.data;
            } catch (err) {
                takePictureToApp && console.error(takePictureToApp);
            }
        }
    }, [takePictureToApp]);

    return (
        <Box
            sx={{
                display: show ? 'block' : 'none',
                position: 'fixed',
                bottom: 0,
                left: 0,
                zIndex: ZINDEX.LOGGING,
                border: '2px solid #dead5f',
                p: '1em',
                m: '0.5em',
                background: '#fcf6ed',
                width: '50%',
            }}
            onClick={() => setShow(false)}
        >
            <Typography variant="body1">방금 찍은 사진</Typography>
            <Box
                onClick={() => setShow(false)}
                sx={MODAL_STYLE}>
                <Iconify width={20} icon="carbon:close" />
            </Box>
            <Divider sx={{ my: '0.5em' }} />
            <canvas ref={canvasRef} style={{ width: '100%' }} />
        </Box>
    )
}

const MODAL_STYLE = {
    position: 'absolute', zIndex: 3, top: 10, right: 30,
    borderRadius: '10px', background: 'rgba(255,10,10,0.6)',
    color: 'white', width: '2em', height: '2em',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    "&:hover": {
        backgroundColor: 'red',
        color: 'white',
    },
}

export { TakePictureViewer };
