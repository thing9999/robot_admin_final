import mqtt from 'precompiled-mqtt';
import { useEffect, useRef, useState } from 'react';
// mui
import VideoChatIcon from '@mui/icons-material/VideoChat';
import WifiOnIcon from '@mui/icons-material/Wifi';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { setMqttSocket } from '../redux/slices/flow.js';
// component
import { MQTT_TOPIC_ROBOT_TO_APP } from '../config-app.js';

let gIsConnecting = false;

export default function MqttClientAdminWebApp() {
    const { currentRobot, isWebrtcConnected } = useSelector(state => state.robot);
    const { mqttUrl } = useSelector(state => state.app);

    const dispatch = useDispatch();

    const [isMqttConnected, setIsMqttConnected] = useState(false);
    const [info, setInfo] = useState(undefined);
    const [warning] = useState(undefined);

    const mqttRef = useRef();

    useEffect(() => {
        const connect = (url) => {
            try {
                if (gIsConnecting) {
                    return;
                }
                gIsConnecting = true;

                if (isMqttConnected) {
                    disconnect();
                }
                mqttRef.current = mqtt.connect(url);

                mqttRef.current.on('connect', () => {
                    const topics = [
                        // `+${MQTT_TOPIC_ROBOT_TO_APP}`,
                        `${currentRobot.robotId}${MQTT_TOPIC_ROBOT_TO_APP}`
                    ]
                    mqttRef.current.subscribe(topics, (err, granted) => {
                        if (err) {
                            console.error(`MQTT failed to subscribe - ${err.message}`);
                        } else {
                            DEBUG_INFO && console.log(`MQTT Connected ${mqttUrl} \nsubscribed: ${JSON.stringify(granted)}`);
                            setInfo(`MQTT Connected ${mqttUrl} \nsubscribed: ${JSON.stringify(granted)}`);
                            setIsMqttConnected(true);
                            gIsConnecting = false;
                        }
                    });
                });

                mqttRef.current.on('disconnect', () => {
                    setIsMqttConnected(false);
                    console.error('MQTT Disconnected');
                });

                mqttRef.current.on('close', () => {
                    setIsMqttConnected(false);
                    console.error('MQTT Closed');
                });

                mqttRef.current.on('error', err => console.error(err));

                // mqttRef.current.on('message', handleMessage); ===> Overwritten by FlowControl.js

            } catch (err) {
                console.error(err);
            }
        }

        const disconnect = () => {
            try {
                console.log('[WebAppMqttClient] disconnecting...');
                mqttRef.current.end();
            } catch (err) {
                console.error(`[WebAppMqttClient] disconnect failed - ${err.message}`);
            }
        }

        mqttUrl && !isMqttConnected && currentRobot && connect(mqttUrl);

    }, [mqttUrl, isMqttConnected, currentRobot, dispatch, isWebrtcConnected])

    useEffect(() => {
        dispatch(setMqttSocket(isMqttConnected ? mqttRef.current : undefined));
    }, [isMqttConnected, dispatch])

    return (<>
        {currentRobot &&
            <Box>
                {isWebrtcConnected && <Tooltip title={`WebRTC 연결 중입니다.`}>
                    <IconButton
                        color={'primary'}
                        variant={'outlined'}
                    >
                        <VideoChatIcon />
                    </IconButton>
                </Tooltip>
                }
                <Tooltip title={`${isMqttConnected ? info : `MQTT가 연결되지 않았습니다 - ${mqttUrl}`}`}>
                    <IconButton
                        color={isMqttConnected ? 'primary' : 'error'}
                        variant={isMqttConnected ? 'outlined' : 'contained'}
                    >
                        {isMqttConnected ? <WifiOnIcon /> : <WifiOffIcon />}
                        {warning && <Typography variant='caption' color='red'>{`${warning}`}</Typography>}
                    </IconButton>
                </Tooltip>
            </Box >
        }
    </>);

}

const DEBUG_INFO = false;