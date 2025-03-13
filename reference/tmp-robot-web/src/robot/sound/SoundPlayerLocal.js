import { useEffect, useRef, useState } from 'react';
// mui
import { Box, Button } from '@mui/material';
// redux
import { useSelector } from 'react-redux';
// component
import { PORT } from '../../common/config-global';
import { ZINDEX } from '../config-app';
// import GoogleTTS from '../../embodied/sound/GoogleTTS';
import SoundPlayerUtil from './SoundPlayerUtil';

// const MusicStatus = {
//     IDLE: "IDLE",
//     PLAYING: "PLAYING"
// }

// e.g. https://brohms.net:8445/Monolith.mp3
function getFilepath(isRobot, restApiUrl, mediaUrl) {
    const baseUrl = !isRobot ? `${restApiUrl}/` : `${window.location.protocol}//${window.location.hostname}:${window.location.port}/`;
    const port = isRobot ? PORT.FACE_APP_PORT_WS : (window.location.protocol === 'http:' ? PORT.HOMEPAGE_PORT_WS : PORT.HOMEPAGE_PORT_WSS);
    const filepath = `${baseUrl.replace('3000', `${port}`)}/${mediaUrl}`;
    DEBUG && console.log(`SoundPlayerLocal:filepath=${filepath}`);
    return filepath;
}


export default function SoundPlayerLocal({ audio, music, ttsText, userEmail }) {
    const { audioContext } = useSelector(state => state.app);
    const { isRobot } = useSelector(state => state.robot);
    const { restApiUrl } = useSelector(state => state.app);

    const [permissionRequired, setPermissionRequired] = useState(false);
    const [audioUrl, setAudioUrl] = useState(undefined);
    const [musicUrl, setMusicUrl] = useState(undefined);

    const audioContextRef = useRef();
    const musicContextRef = useRef();
    const soundRef = useRef();

    useEffect(() => {
        soundRef.current = new SoundPlayerUtil(audioContext);
        return () => {
            soundRef.current?.stopMusic();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); //audioContext

    useEffect(() => {
        audio && setAudioUrl({ ...audio });
    }, [audio]);

    useEffect(() => {
        music && setMusicUrl({ ...music });
    }, [music]);

    useEffect(() => {
        const playAudioFile = (audioUrl, loop = false) => {
            try {
                soundRef.current?.stopAudio();

                DEBUG && console.log(`playAudio ${audioUrl} loop=${loop}`);

                if (audioUrl) {
                    audioContextRef.current = soundRef.current.fetchAudio({
                        filepath: getFilepath(isRobot, restApiUrl, audioUrl),
                        onStop: () => DEBUG && console.log('audio stopped'),
                        onRequestPermission: () => setPermissionRequired(true),
                        loop,
                    });
                }
            } catch (err) {
                console.error(err);
            }
        }

        if (audioUrl) {
            playAudioFile(audioUrl.url, audioUrl.loop);
        }
    }, [audioUrl, isRobot, restApiUrl]);

    useEffect(() => {
        const playMusicFile = (musicUrl, loop = false) => {
            try {
                soundRef.current?.stopMusic();

                // if (musicStatusRef.current !== MusicStatus.IDLE) {
                //     DEBUG && console.log(`playMusicFile failed due to status=${musicStatusRef.current}`);
                //     return;
                // }
                DEBUG && console.log(`playMusic ${musicUrl || 'stopped'} ${musicUrl && 'loop=' + loop}`);

                if (musicUrl) {
                    musicContextRef.current = soundRef.current.fetchMusic({
                        filepath: getFilepath(isRobot, restApiUrl, musicUrl),
                        onStop: () => DEBUG && console.log('music stopped'),
                        onRequestPermission: () => setPermissionRequired(true),
                        loop,
                    });
                }
            } catch (err) {
                console.error(err);
            }
        }

        if (musicUrl) {
            playMusicFile(musicUrl.url, musicUrl.loop);
        }
    }, [musicUrl, isRobot, restApiUrl]);


    return (<>
        {/* <GoogleTTS
            ttsText={ttsText}
            hide={true}
            soundPlayer={soundRef.current}
            userEmail={userEmail}
        /> */}

        {permissionRequired &&
            <Box sx={{ position: 'absolute', top: 0, zIndex: ZINDEX.MUSIC_PERMISSION_REQUEST }}>
                <Button
                    onClick={() => {
                        audioContextRef.current && audioContextRef.current.resume();
                        setPermissionRequired(false);
                    }}
                    variant="contained"
                    color="error"
                    sx={{ m: '0.3em' }}>
                    Accept Audio Permission
                </Button>
            </Box>
        }
    </>);
}

const DEBUG = true;