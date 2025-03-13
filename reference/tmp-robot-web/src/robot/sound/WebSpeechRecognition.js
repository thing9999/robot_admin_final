import { useEffect, useRef, useState } from 'react';
// mui
import { Chip } from '@mui/material';
import WebSpeechRecognitionUtil from './WebSpeechRecognitionUtil';

export default function WebSpeechRecognition({ words, language, onDetect }) {
    const [recognitionStatus, setRecognitionStatus] = useState('');

    const micUtil = useRef();

    useEffect(() => {
        if (!micUtil.current) {
            micUtil.current = new WebSpeechRecognitionUtil({
                words,
                language,
                onDetect,
                enableSTT: false,
                // canvas: canvasRef.current,
                // onRecord: blob => dispatch(setLangChainStatus({ status: LLMStatus.RECORGNIZING, blob: blob })),
                // onStartRecording: () => dispatch(setLangChainStatus({ status: LLMStatus.LISTENING })),
                onRecognitionStatus: t => {
                    DEBUG_INFO && console.log(`onRecognitionStatus: ${t}`);
                    setRecognitionStatus(t);
                },
                onPauseResume: (m) => {
                    try {
                        console.log(`onPauseResume`, m);
                        switch (m) {
                            case 'pause':
                                // if (langChainStatusRef.current?.status === LLMStatus.ACTING) {
                                //     prevLangChainStatusDataRef.current = langChainStatusRef.current.data;
                                //     dispatch(setLangChainStatus({ status: LLMStatus.ACTION_PAUSED, data: prevLangChainStatusDataRef.current }));
                                //     dispatch(setTicket({
                                //         to: DESTINATION.ROBOT,
                                //         topic: SUPERVISOR.PAUSE,
                                //     }));
                                //     dispatch(setAlertMessage('PAUSE'));
                                // }
                                break;
                            case 'resume':
                                // if (langChainStatusRef.current?.status === LLMStatus.ACTION_PAUSED) {
                                //     dispatch(setLangChainStatus({
                                //         status: LLMStatus. ACTING,
                                //         data: prevLangChainStatusDataRef.current,
                                //         resume: true
                                //     }));
                                //     dispatch(setTicket({
                                //         to: DESTINATION.ROBOT,
                                //         topic: SUPERVISOR.RESUME,
                                //     }));
                                //     dispatch(setAlertMessage('RESUME'));
                                // }
                                break;
                            default:
                                break;
                        }
                    } catch (err) {
                        console.error(err);
                    }
                }
            });
        }

        micUtil.current.start();

        return () => {
            micUtil.current?.destroy();
        };
    }, [language, onDetect, words]);

    return (
        <Chip label={`${recognitionStatus}`} />
    );
}

const DEBUG_INFO = false;