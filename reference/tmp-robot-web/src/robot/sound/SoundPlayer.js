import { useEffect, useState } from 'react';
// mui
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import { IconButton } from '@mui/material';
// redux
import { useSelector } from 'react-redux';
// component
import SoundPlayerLocal from './SoundPlayerLocal';

export default function SoundPlayer({ userEmail }) {
    const { audioFile, musicFile, ttsText } = useSelector(state => state.app);

    const [audioUrl, setAudioUrl] = useState(undefined);
    const [musicUrl, setMusicUrl] = useState(undefined);

    useEffect(() => {
        if (audioFile) {
            setAudioUrl({ ...audioFile });
        }
    }, [audioFile]);

    useEffect(() => {
        if (musicFile) {
            setMusicUrl({ ...musicFile });
        }
    }, [musicFile]);

    return (<>
        <SoundPlayerLocal
            audio={audioUrl}
            music={musicUrl}
            ttsText={ttsText}
            userEmail={userEmail}
        />
        <IconButton
            color={'primary'}
            variant={'contained'}
            onClick={() => setMusicUrl((musicUrl && musicUrl.loop === true) ? { loop: false } : { url: 'ruben-draw-trajectory.mp3', loop: true })}
        >
            <VolumeUpIcon />
        </IconButton>
    </>);
}