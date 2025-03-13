// mui
import { Box, Typography } from '@mui/material';

export default function PluginVizanti() {
    // const openUrl = (targetUrl = `http://localhost:5000`, type = 'iframe') => {
    //     switch (type) {
    //         case 'new':
    //             window.open(targetUrl, '_blank');
    //             break;
    //         case 'redirect':
    //             window.location.href = targetUrl;
    //             break;
    //         case 'iframe':
    //             setShowVizanti(!showVizanti);
    //             break;
    //         default:
    //             break;
    //     };
    // }

    return (<Box sx={{ width: '100%' }}>
        <Typography
            variant='h3'
            color='secondary'
            sx={{ textAlign: 'center', fontFamily: "Protest Guerrilla" }}
        >
            Vizanti
        </Typography>
        <iframe id="webrtc"
            title="WebRTC"
            width="100%"
            height="100%"
            frameBorder="0"
            // allow="camera;microphone"
            border="0"
            cellSpacing="0"
            style={{ border: '0px solid blue', height: '100%' }}
            src={`http://localhost:5000`}
        />
    </Box>);
}