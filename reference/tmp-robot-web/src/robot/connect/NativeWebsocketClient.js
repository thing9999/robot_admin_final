import { useEffect, useRef, useState } from "react";
// mui
import PersonOnIcon from '@mui/icons-material/Person';
import PersonOffIcon from '@mui/icons-material/PersonOff';
import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Divider, IconButton, Modal, Stack, Tooltip, Typography } from '@mui/material';
// redux
import { useDispatch, useSelector } from "react-redux";
import { setNativeSocket, setNativeStatus } from "../redux/slices/flow";
// component
import { NetworkStatus, ZINDEX } from '../config-app';
import { setNativeUrl } from "../redux/slices/app";
import { SettingUIForm } from "../ui/setting/SettingUIForm";
import Iconify from "../ui/component/Iconify";

const MAX_RETRY_COUNT = 5;

const StatusMessage = {}
StatusMessage[NetworkStatus.IDLE] = { title: '로봇 앱', sub: '', button1: '창 닫기', button2: '오프라인' }
StatusMessage[NetworkStatus.CONNECTED] = { title: '로봇 앱과 연결되었습니다.', sub: '', button1: 'OK' }
StatusMessage[NetworkStatus.CONNECTING] = { title: '로봇 앱과 연결 중입니다.', sub: '잠시만 기다리세요.', button1: '창 닫기', button2: '오프라인' }
StatusMessage[NetworkStatus.CLOSED] = { title: '로봇 앱이 응답하지 않습니다.', sub: '다시 연결할까요?', button1: '연결하기' }
StatusMessage[NetworkStatus.DISCONNECTED_BY_OTHERS] = { title: '다른 브라우저에서 로봇 앱이 연결었습니다.', sub: '다시 연결할까요? (다른 브라우저 연결이 끊어집니다)', button1: '다시 연결', button2: '오프라인' }

export default function NativeWebsocketClient() {
    const { nativeUrl } = useSelector(state => state.app);
    const { nativeStatus, nativeReceive } = useSelector(state => state.flow);

    const dispatch = useDispatch();

    const isNativeConnected = nativeStatus === NetworkStatus.CONNECTED;

    const [connectionCounter, setConnectionCounter] = useState(0);
    const [showChangeNativeUrl, setShowChangeNativeUrl] = useState(false);
    const [openModal, setOpenModal] = useState(true);
    const [retryCounter, setRetryCounter] = useState(MAX_RETRY_COUNT);

    const socketRef = useRef();
    const retryTimer = useRef();
    const currentNativeUrlRef = useRef(nativeUrl);

    useEffect(() => {
        if (!socketRef.current) {
            setConnectionCounter(1);
            retryTimer.current = setInterval(() => setRetryCounter(p => p - 1), 1000);
        }

        return () => {
            clearInterval(retryTimer.current);
            retryTimer.current = undefined;

            socketRef.current?.close();
            console.log(`ROS2 disconnected`);
        }
    }, []);

    useEffect(() => {
        if (retryCounter < 0) {
            setConnectionCounter(p => p + 1);
            setRetryCounter(MAX_RETRY_COUNT);
        }
    }, [retryCounter]);

    useEffect(() => {
        dispatch(setNativeSocket(isNativeConnected ? socketRef.current : undefined));
        setOpenModal(!isNativeConnected);
    }, [isNativeConnected, dispatch]);

    useEffect(() => {
        const connect = () => {
            if (socketRef.current && (socketRef.current.readyState === 0 || socketRef.current.readyState === 1)) {
                console.error(`already connected socketRef.current:`, socketRef.current);
                return;
            }

            dispatch(setNativeStatus(NetworkStatus.CONNECTING));

            DEBUG && console.log(`[RobotNativeClient] connecting to ${nativeUrl}`);
            socketRef.current = new WebSocket(nativeUrl);

            socketRef.current.onopen = () => {
                DEBUG && console.log('[RobotNativeClient] onopen');
                dispatch(setNativeStatus(NetworkStatus.CONNECTED));
                clearInterval(retryTimer.current);
                retryTimer.current = undefined;
            }

            socketRef.current.onclose = (e) => {
                console.log('[RobotNativeClient] onclose', e);
                e.preventDefault();
                dispatch(setNativeStatus(
                    e.code === 4444 ? NetworkStatus.DISCONNECTED_BY_OTHERS : NetworkStatus.CLOSED
                ));
                try {
                    socketRef.current.close();
                } catch (err) {
                    console.error(err);
                }
            }

            socketRef.current.onerror = (e) => {
                console.error(`[RobotNativeClient] onerror`, e);
                e.preventDefault();
                socketRef.current.close();
            }

            socketRef.current.onmessage = (msg) => {
                console.log(`onmessage`, msg)
            }
        }

        if (connectionCounter > 0) {
            connect();
        }

    }, [connectionCounter, dispatch, nativeUrl]);

    useEffect(() => {
        try {
            if (nativeReceive) {
                socketRef.current.onmessage = (msg) => nativeReceive(msg);
            }
        } catch (err) {
            console.error(err);
        }
    }, [nativeReceive]);

    const onModalClick1 = () => {
        switch (nativeStatus) {
            case NetworkStatus.CONNECTING:
            case NetworkStatus.DISCONNECTED_BY_OTHERS:
            case NetworkStatus.CLOSED:
                setConnectionCounter(connectionCounter + 1);
                break;
            default:
                break;
        }
    }

    const onModalClick2 = () => {
        switch (nativeStatus) {
            default:
                setOpenModal(false);
                break;
        }
    }

    useEffect(() => {
        if (showChangeNativeUrl) {
            if (nativeUrl !== currentNativeUrlRef.current) {
                setTimeout(() => window.location.reload(), 3000);
            }
        }
        currentNativeUrlRef.current = nativeUrl;
    }, [nativeUrl, showChangeNativeUrl]);

    return (<>
        <Modal
            open={openModal}
            onClose={() => setOpenModal(false)}
            aria-labelledby={`modal`}
            aria-describedby={`modal`}>
            <Box>
                <Box
                    onClick={() => setOpenModal(false)}
                    sx={MODAL_STYLE}>
                    <Iconify width={40} icon="carbon:close" />
                </Box>
                <Box sx={{
                    display: 'flex',
                    flexDirection: "column",
                    width: '100%',
                    height: '100vh',
                    alignItems: 'center',
                    textAlign: 'center',
                    p: 5,
                    backgroundColor: 'rgba(255,255,255,0.6)'
                }}>
                    <Box sx={{ flexGrow: 1 }}>
                        <Typography variant='h1' sx={{ my: 5 }}>🥺🥀</Typography>
                        <Typography variant='h2' sx={{ my: 1, px: 10 }}>{`${StatusMessage[nativeStatus].title}`}</Typography>
                        <Typography variant='h3' sx={{ my: 2 }}>{`${StatusMessage[nativeStatus].sub}`}</Typography>
                        <Stack sx={{ width: 'fit-content', margin: 'auto', my: 1 }} direction={'row'} spacing={2}>
                            <Button
                                variant='contained'
                                color="primary"
                                onClick={() => onModalClick1()}>
                                {`${StatusMessage[nativeStatus].button1}`}
                            </Button>
                            {StatusMessage[nativeStatus].button2 && <Button
                                variant='contained'
                                color="error"
                                onClick={() => onModalClick2()}>
                                {`${StatusMessage[nativeStatus].button2}`}
                            </Button>
                            }
                        </Stack>
                    </Box>

                    <Box sx={{ flexGrow: 1, my: 3 }}>
                        <Divider sx={{ my: 1 }} ><Chip label={`🧐 CHECKLIST`} color='info' /></Divider>
                        <Stack direction={'column'} spacing={1}>
                            <Typography variant='body2'>{`${nativeUrl} 로봇 앱 주소가 맞나요?`}</Typography>
                            <Typography variant='body2'>{`로봇 앱이 정상적으로 동작하나요?`}</Typography>
                            <Typography variant='body2'>{`로봇 웹앱 Status: ${nativeStatus}`}</Typography>
                            <Button onClick={() => setShowChangeNativeUrl(true)} variant="contained" color='warning'>Change Robot App URL</Button>
                        </Stack>
                    </Box>
                </Box>
            </Box>
        </Modal>

        <Tooltip title={`${isNativeConnected ? `Robot Connected ${nativeUrl}` : `로봇이 연결되지 않았습니다. ${nativeUrl}`}`}>
            <IconButton
                color={isNativeConnected ? 'primary' : 'error'}
                variant={isNativeConnected ? 'outlined' : 'contained'}
            >
                {isNativeConnected ? <PersonOnIcon /> : <PersonOffIcon />}
            </IconButton>
        </Tooltip>

        <Dialog
            open={showChangeNativeUrl}
            onClose={() => setShowChangeNativeUrl(false)}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
        >
            <DialogTitle id="alert-dialog-title">
                {"Change Robot App URL"}
            </DialogTitle>
            <DialogContent>
                <DialogContentText id="alert-dialog-description">
                    <Box sx={{ m: 1, p: 1, border: '2px solid orange', borderRadius: 2, display: 'flex', flexDirection: 'column', gap: 1, justifyContent: 'center', alignItems: 'center' }}>
                        <Typography variant="h3" color={'orange'}>{`Test Purpose Only`}</Typography>
                        <Typography variant="h5">{`로봇앱은 localhost로 구성되어야 합니다.`}</Typography>
                        <Typography variant="body2">{`Current Robot App URL ${nativeUrl}`}</Typography>
                        <Typography variant="body2">{`로봇 앱 주소를 변경하면 자동으로 reload됩니다.`}</Typography>
                        <Divider sx={{ border: '1px dashed orange', width: '80%', my: 2 }} />
                        <SettingUIForm
                            defaultValue={nativeUrl}
                            title={'Robot URL'}
                            func={setNativeUrl}
                        />
                    </Box>
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={() => { setShowChangeNativeUrl(false); }}>Cancel</Button>
            </DialogActions>
        </Dialog>
    </>)
}

const MODAL_STYLE = {
    position: 'absolute',
    zIndex: ZINDEX.ALERT, top: 10, right: 30,
    borderRadius: '10px', background: 'rgba(255,10,10,0.9)',
    color: 'white', width: '3em', height: '3em',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    "&:hover": {
        backgroundColor: 'red',
        color: 'white',
    },
}

const DEBUG = false;