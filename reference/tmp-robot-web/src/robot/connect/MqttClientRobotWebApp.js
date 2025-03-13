/* Deprecated - Not being used anymore */
import mqtt from 'precompiled-mqtt';
import { useEffect, useRef, useState } from 'react';
// mui
import WifiOnIcon from '@mui/icons-material/Wifi';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import { IconButton, Tooltip } from '@mui/material';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { setMqttSocket } from '../redux/slices/flow.js';
// component
import { MQTT_TOPIC_APP_TO_ROBOT, MQTT_TOPIC_BRAIN_TO_ROBOT } from '../config-app.js';

let gIsConnecting = false;

export default function MqttClientRobotWebApp() {
	const { currentRobot, isWebrtcConnected } = useSelector(state => state.robot);
	const { mqttUrl } = useSelector(state => state.app);

	const dispatch = useDispatch();

	const [isMqttConnected, setIsMqttConnected] = useState(false);
	const [info, setInfo] = useState(undefined);
  
	const mqttRef = useRef();

	useEffect(() => {
		const connect = (url) => {
			try {
				if (gIsConnecting) {
					return;
				}
				gIsConnecting = true;

				DEBUG && console.log(`[RobotAppMqttClient] connecting... ${url}`);
				if (isMqttConnected) {
					disconnect();
				}
				mqttRef.current = mqtt.connect(url);

				mqttRef.current.on('connect', () => {
					const topics = [
						`${currentRobot.robotId}${MQTT_TOPIC_APP_TO_ROBOT}`,
						`${currentRobot.robotId}${MQTT_TOPIC_BRAIN_TO_ROBOT}`,
					]
					DEBUG && console.log(`[RobotAppMqttClient] connected`);
					mqttRef.current.subscribe(topics, (err, granted) => {
						if (err) {
							console.error(`MQTT failed to subscribe - ${err.message}`);
						} else {
							setInfo(`MQTT Connected ${mqttUrl} \nsubscribed: ${JSON.stringify(granted)}`);
							setIsMqttConnected(true);
							gIsConnecting = false;
						}
					});
				});

				mqttRef.current.on('disconnect', () => {
					setIsMqttConnected(false);
					console.error('[RobotAppMqttClient] MQTT Disconnected');
				});

				mqttRef.current.on('close', () => {
					setIsMqttConnected(false);
					console.error('[RobotAppMqttClient] MQTT Closed');
				});

				mqttRef.current.on('error', err => console.error(`[RobotAppMqttClient]`, err));

				// mqttRef.current.on('message', m => mqttRef.current.onMessage && mqttRef.current.onMessage(m));

			} catch (err) {
				console.error(err);
			}
		}

		const disconnect = () => {
			try {
				DEBUG && console.log('[RobotAppMqttClient] disconnecting...');
				mqttRef.current.end();
			} catch (err) {
				console.error(`[RobotAppMqttClient] disconnect failed - ${err.message}`);
			}
		}

		mqttUrl && !isMqttConnected && currentRobot && connect(mqttUrl);

	}, [mqttUrl, isMqttConnected, isWebrtcConnected, currentRobot, dispatch])

	useEffect(() => {
		dispatch(setMqttSocket(isMqttConnected ? mqttRef.current : undefined));
	}, [isMqttConnected, dispatch])

	return (
		<Tooltip title={`${isMqttConnected ? info : `MQTT not connected - ${mqttUrl}`}`}>
			<IconButton
				color={isMqttConnected ? 'primary' : 'error'}
				variant={isMqttConnected ? 'outlined' : 'contained'}
			>
				{isMqttConnected ? <WifiOnIcon /> : <WifiOffIcon />}
			</IconButton>
		</Tooltip>
	);
};

const DEBUG = false;