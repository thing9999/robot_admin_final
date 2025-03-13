import mqtt from 'precompiled-mqtt';
import { useCallback, useEffect, useRef, useState } from 'react';
// mui
import WifiOnIcon from '@mui/icons-material/Wifi';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
// redux
import { useSelector } from 'react-redux';
// component
import { MQTT_TOPIC_APP_TO_ROBOT } from '../config-app.js';

export default function MqttClientMultirobotApp({ ticket }) {
    const { mqttUrl } = useSelector(state => state.app);

    const [isMqttConnected, setIsMqttConnected] = useState(false);
    const [info, setInfo] = useState(undefined);
    const [warning] = useState(undefined);

    const mqttRef = useRef();

    const connect = useCallback((url) => {
        try {
            mqttRef.current = mqtt.connect(url);

            mqttRef.current.on('connect', () => {
                console.log(`Multrirobot MQTT (Publish Only) connected ${mqttUrl})}`);
                setInfo(`Multrirobot MQTT (Publish Only) connected ${mqttUrl}`);
                setIsMqttConnected(true);
            });

            mqttRef.current.on('disconnect', () => {
                setIsMqttConnected(false);
                console.log('Multrirobot MQTT (Publish Only) disconnected');
            });

            mqttRef.current.on('close', () => {
                setIsMqttConnected(false);
                console.log('Multrirobot MQTT (Publish Only) closed');
            });

            mqttRef.current.on('error', err => console.error(err));

            mqttRef.current.on('message', (topic, m) => {
                // According to VDA5050, OrderState is received by MQTT, 
                // however, it is saved to back-end database as snapshot 
                // since the web browser (this MultirobotMqttClient) is not always running 
                console.log(`[MultirobotMqttClient]`, topic, new TextDecoder('utf-8').decode(m));
            });

        } catch (err) {
            console.error(err);
        }
    }, [mqttUrl]);

    const disconnect = useCallback(() => {
        try {
            console.log('[MultirobotMqttClient] disconnecting...');
            mqttRef.current.end();
        } catch (err) {
            console.error(`[MultirobotMqttClient] disconnect failed - ${err.message}`);
        }
    }, []);

    useEffect(() => {
        if (ticket) {
            mqttRef.current.publish(`${ticket.to}${MQTT_TOPIC_APP_TO_ROBOT}`, JSON.stringify(ticket));
        }
    }, [ticket]);

    useEffect(() => {
        if (mqttUrl) {
            connect(mqttUrl);
        }
        return () => disconnect();
    }, [mqttUrl, connect, disconnect]);

    return (<>
        <Box>
            <Tooltip title={`${isMqttConnected ? info : `MQTT disconnected - ${mqttUrl}`}`}>
                <IconButton
                    color={isMqttConnected ? 'secondary' : 'error'}
                    variant={isMqttConnected ? 'outlined' : 'contained'}
                >
                    {isMqttConnected ? <WifiOnIcon /> : <WifiOffIcon />}
                    {warning && <Typography variant='caption' color='red'>{`${warning}`}</Typography>}
                </IconButton>
            </Tooltip>
        </Box >
    </>);

}
