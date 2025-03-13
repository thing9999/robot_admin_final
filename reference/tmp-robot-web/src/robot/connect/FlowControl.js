import { useEffect, useRef } from 'react';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { setMqttSendFunc, setNativeReceive, setNativeSend, setWebrtcSendFunc } from '../redux/slices/flow.js';
import { setTicket } from '../redux/slices/robot.js';
// component
import { ACTION, CONFIGURATION, SUPERVISOR, DESTINATION } from '../../common/config-global.js';
import { MQTT_TOPIC_APP_TO_ROBOT, MQTT_TOPIC_ROBOT_TO_APP } from '../config-app.js';
import OnMessageMqtt from './OnMessageMqtt.js';
import OnMessageRobotNative from './OnMessageRobotNative.js';
import OnMessageWebrtc from './OnMessageWebrtc.js';
import NativeWebsocketClientTaskParser from './NativeWebsocketClientTaskParser.js';

const BLOCK_MQTT = false;

const FlowControl = ({
    OnMessageRobotNativeClass
}) => {
    const { ticket, isRobot, isWebrtcConnected } = useSelector(state => state.robot);
    const { nativeSocket, mqttSocket, peers, dedicatedListener } = useSelector(state => state.flow);

    const { currentRobot } = useSelector(state => state.robot);
    const { localVideoType } = useSelector(state => state.media);
    const { pois } = useSelector(state => state.site);

    const dispatch = useDispatch();

    const webrtcSendFunc = useRef();
    const webrtcReceiver = useRef();
    const mqttSendFunc = useRef();
    const mqttReceiver = useRef();
    const nativeSendFunc = useRef();
    const robotNativeReceiver = useRef();
    const taskParser = useRef();
    const poiRef = useRef();

    const isRobotRef = useRef(isRobot);
    const isWebrtcConnectedRef = useRef(isWebrtcConnected);

    useEffect(() => {
        DEBUG_INFO && console.log(`📌FlowControl📌 isRobot:${isRobot}`);
        webrtcReceiver.current = new OnMessageWebrtc(dispatch);
        if (!BLOCK_MQTT) {
            mqttReceiver.current = new OnMessageMqtt(dispatch);
        }
        robotNativeReceiver.current = new (OnMessageRobotNativeClass || OnMessageRobotNative)(dispatch);
        isRobotRef.current = isRobot;
    }, [isRobot, dispatch, OnMessageRobotNativeClass]);

    useEffect(() => {
        isWebrtcConnectedRef.current = isWebrtcConnected;
    }, [isWebrtcConnected]);

    useEffect(() => {
        if (nativeSocket) {
            nativeSendFunc.current = m => {
                const msg = JSON.stringify(m);
                DEBUG_WS && console.log(`🤖➜🦾🚀`, msg);
                nativeSocket.send(msg);
            }
            dispatch(setNativeSend(nativeSendFunc.current));
            dispatch(setNativeReceive((msg) => robotNativeReceiver.current.receiveFromRobot(msg.data)));
        }
    }, [nativeSocket, dispatch]);

    useEffect(() => {
        // TODO multi-robot
        if (peers && peers[0]) {
            webrtcSendFunc.current = m => peers[0].sendDataToPeer(JSON.stringify(m));
            if (isRobotRef.current) {
                webrtcReceiver.current.setNativeSendFunc(nativeSendFunc.current);
                peers[0].onRemoteDataExtra = webrtcReceiver.current.receiveFromApp;
            } else {
                peers[0].onRemoteDataExtra = webrtcReceiver.current.receiveFromRobot;
            }
        } else {
            webrtcSendFunc.current = undefined;
        }

        dispatch(setWebrtcSendFunc(webrtcSendFunc.current));
        robotNativeReceiver.current?.setStatusForward(webrtcSendFunc.current);
    }, [peers, dispatch]);

    useEffect(() => {
        if (currentRobot && !BLOCK_MQTT) {
            if (mqttSocket) {
                const topic = `${currentRobot.robotId}${isRobotRef.current ? MQTT_TOPIC_ROBOT_TO_APP : MQTT_TOPIC_APP_TO_ROBOT}`;
                mqttSendFunc.current = m => mqttSocket.publish(topic, JSON.stringify(m));
                if (isRobotRef.current) {
                    mqttReceiver.current.setNativeSendFunc(nativeSendFunc.current);
                    mqttSocket.on('message', mqttReceiver.current.receiveFromApp);
                } else {
                    mqttSocket.on('message', mqttReceiver.current.receiveFromRobot);
                }
            } else {
                mqttSendFunc.current = undefined;
            }

            dispatch(setMqttSendFunc(mqttSendFunc.current)); // for direct sending
        }
    }, [mqttSocket, dispatch, currentRobot]);

    useEffect(() => {
        if (dedicatedListener) {
            // DEBUG && console.log(`FlowControl dedicatedListener`, dedicatedListener);
            if (isRobotRef.current) {
                robotNativeReceiver.current.setDedicatedListener(dedicatedListener);
            } else {
                webrtcReceiver.current.setDedicatedListener(dedicatedListener);
            }
        }
    }, [dedicatedListener]);

    useEffect(() => {
        try {
            if (ticket) {
                switch (ticket.to) {
                    case DESTINATION.APP:
                        if (isRobotRef.current) {
                            if (isWebrtcConnectedRef.current) {
                                DEBUG && console.log(`🤖➜👤 [Webrtc]`, JSON.stringify(ticket));
                                webrtcSendFunc.current(ticket);
                            } else {
                                if (!BLOCK_MQTT) {
                                    DEBUG && console.log(`🤖➜👤 [MQTT]`, JSON.stringify(ticket));
                                    mqttSendFunc.current?.(ticket);
                                }
                            }
                        } else {
                            console.log(`🔥🔥🔥 APP-to-APP ignored at the moment ${ticket.topic}`);
                        }
                        break;
                    case DESTINATION.ROBOT:
                        if (isRobotRef.current) {
                            ticket.data?.topic !== ACTION.INSTRUCT_VLA && DEBUG && console.log(`🤖➜🦾`, JSON.stringify(ticket));
                            nativeSendFunc.current && nativeSendFunc.current(ticket);
                        } else {
                            if (isWebrtcConnectedRef.current) {
                                DEBUG && console.log(`👤➜🤖 [Webrtc]`, JSON.stringify(ticket));
                                webrtcSendFunc.current(ticket);
                            } else {
                                if (!BLOCK_MQTT) {
                                    DEBUG && console.log(`👤➜🤖 [MQTT]`, JSON.stringify(ticket));
                                    mqttSendFunc.current(ticket);
                                }
                            }
                        }
                        break;
                    default:
                        DEBUG && console.log(`unknown message`, ticket);
                        break;
                }
            }
        } catch (err) {
            console.error(err);
        }
    }, [ticket]);

    useEffect(() => {
        if (pois) {
            poiRef.current = pois;
            taskParser.current = new NativeWebsocketClientTaskParser(pois, dispatch);
            robotNativeReceiver.current.setParser(taskParser.current);
        }
    }, [pois, dispatch]);

    useEffect(() => {
        const configure = {
            to: DESTINATION.ROBOT,
            topic: SUPERVISOR.CONFIGURATION,
            data: {
                topic: CONFIGURATION.ENABLE_ROBOT_JOINT,
                data: localVideoType === 'robot'
            }
        }
        dispatch(setTicket(configure));
    }, [localVideoType, dispatch]);

    useEffect(() => {
        if (BLOCK_MQTT) {
            console.log(`🔔 MQTT is blocked`);
        } else {
            console.log(`🔔 MQTT is enabled while no WebRTC`);
        }
    }, []);

    return (<></>);
}

export default FlowControl;

const DEBUG = false;
const DEBUG_INFO = false;
const DEBUG_WS = false;
