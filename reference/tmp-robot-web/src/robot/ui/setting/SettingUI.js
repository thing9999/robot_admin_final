import { useState } from 'react';
// mui
import SettingsIcon from '@mui/icons-material/Settings';
import { Alert, Box, Button, Checkbox, Chip, Divider, FormControl, FormControlLabel, FormGroup, IconButton, InputLabel, MenuItem, Modal, Select, Switch, Zoom } from '@mui/material';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { setFcmUrl, setLangChainUrl, setMqttUrl, setNativeUrl, setRestApiUrl, setRole, setSpeechApiUrl, setVisionApiUrl } from '../../redux/slices/app';
import { setEnableBackgroundAnimation, setEnableLocalAudio, setEnableVideoChatUI, setLocalVideoType } from '../../redux/slices/media';
import { setDisplayVideoUrl } from '../../redux/slices/robot';
// component
import CloseButton from '../component/CloseButton';
import { SettingUIForm } from './SettingUIForm';
import SettingUIMapEditor from './SettingUIMapEditor';

const startupApp = localStorage.getItem("brohmsRobotAppStartFeature");

export default function SettingUI({ isRobot, minimize, ...props }) {
    // const { groupId, signalingUrl } = useSelector(state => state.signaling);

    const { displayVideoUrl } = useSelector(state => state.robot);
    const { localVideoType, enableBackgroundAnimation, enableLocalAudio, enableVideoChatUI } = useSelector(state => state.media);
    const { restApiUrl, nativeUrl, mqttUrl, speechApiUrl, langChainUrl, visionApiUrl, fcmUrl, role } = useSelector(state => state.app);

    const dispatch = useDispatch();
    // const dispatchEmbodied = useDispatch();

    const [showSetting, setShowSetting] = useState(false);

    const [defaultApp, setDefaultApp] = useState(startupApp === null ? "none" : startupApp);

    return (
        <Box sx={{
            ...props?.sx,
            position: 'relative',
            justifyContent: 'center',
        }}>
            {minimize ?
                <IconButton
                    onClick={() => setShowSetting(!showSetting)}
                    color={'primary'}
                    variant={'outlined'}>
                    <SettingsIcon />
                </IconButton>
                :
                <FormGroup sx={{ mx: 2 }}>
                    <FormControlLabel control={<Switch checked={showSetting} onChange={() => setShowSetting(!showSetting)} />} label="Setting" />
                </FormGroup>
            }

            <Modal
                open={showSetting}
                onClose={() => setShowSetting(false)}
                aria-labelledby={`Settings`}
                aria-describedby={`settings`}
            ><>
                    <Zoom in={showSetting} timeout={500}>
                        <Box sx={{
                            background: 'white',
                            display: 'flex',
                            flexDirection: 'column',
                            m: 1,
                            p: 1,
                            paddingTop: 2,
                            position: 'relative',
                            width: { xs: '98%', md: '50%' },
                            borderRadius: 2,
                            maxHeight: '100%',
                            overflowY: 'auto',
                        }}>
                            <CloseButton onClose={() => setShowSetting(false)} />

                            <Alert severity='info' sx={{ my: 1 }} >각종 URL들은 로봇 앱 preference.json 설정 값에 따라 자동 설정됩니다.</Alert>

                            <Divider textAlign="left" sx={{ color: 'gray' }}><Chip label="Robot App Preference.json" /></Divider>

                            <Box sx={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 2, my: 1 }}>
                                <SettingUIForm
                                    defaultValue={restApiUrl}
                                    title={'REST API URL'}
                                    confugrationKey={'restApiUrl'}
                                    func={setRestApiUrl}
                                    disabled={isRobot}
                                />
                                <SettingUIForm
                                    defaultValue={mqttUrl}
                                    title={'MQTT Broker URL'}
                                    confugrationKey={'mqttUrl'}
                                    func={setMqttUrl}
                                    disabled={isRobot}
                                />
                                <SettingUIForm
                                    defaultValue={speechApiUrl}
                                    title={'Speech API URL'}
                                    func={setSpeechApiUrl}
                                    disabled={isRobot}
                                />
                                <SettingUIForm
                                    defaultValue={langChainUrl}
                                    title={'Lang Chain URL'}
                                    func={setLangChainUrl}
                                    disabled={isRobot}
                                />
                                <SettingUIForm
                                    defaultValue={visionApiUrl}
                                    title={'Vision API URL'}
                                    func={setVisionApiUrl}
                                    disabled={isRobot}
                                />
                                <SettingUIForm
                                    defaultValue={fcmUrl}
                                    title={'FCM URL'}
                                    confugrationKey={'fcmUrl'}
                                    func={setFcmUrl}
                                    disabled={isRobot}
                                />
                                <SettingUIForm
                                    defaultValue={nativeUrl}
                                    title={'Robot URL'}
                                    func={setNativeUrl}
                                    disabled={true}
                                />
                            </Box>

                            <Divider textAlign="left" sx={{ color: 'gray' }}><Chip label="Web Settings" /></Divider>

                            <Box sx={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 2, my: 1 }}>
                                {/* <SettingUIForm
                                    defaultValue={groupId}
                                    title={'WebRTC Group ID'}
                                    func={setGroupId}
                                /> */}
                            </Box>

                            <Box sx={{
                                display: 'flex',
                                flexDirection: 'row',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: 2,
                            }}>
                                <FormControl size='small' fullWidth>
                                    <InputLabel id="role-label">Role</InputLabel>
                                    <Select
                                        labelId="role-label"
                                        id="role"
                                        value={role}
                                        label="Role"
                                        onChange={e => dispatch(setRole(e.target.value))}
                                    >
                                        <MenuItem value="web">Web</MenuItem>
                                        <MenuItem value="face">Robot Face</MenuItem>
                                        <MenuItem value="robot">Robot App</MenuItem>
                                        {/* <MenuItem value="edge-server">Edge Server</MenuItem>
                                    <MenuItem value="edge-robot">Edge Robot</MenuItem>
                                    <MenuItem value="homepage">Video Chat Only</MenuItem> */}
                                    </Select>
                                </FormControl>
                                <FormControl size='small' fullWidth>
                                    <InputLabel id="local-video">Local Video Type</InputLabel>
                                    <Select
                                        labelId="local-video"
                                        id="local-video"
                                        value={localVideoType}
                                        label="Local Video"
                                        onChange={e => dispatch(setLocalVideoType(e.target.value))}
                                    >
                                        <MenuItem value="webcam">웹캠</MenuItem>
                                        <MenuItem value="robot">ROS2 이미지</MenuItem>
                                        <MenuItem value="default">기본</MenuItem>
                                    </Select>
                                </FormControl>
                            </Box>

                            <Box sx={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 2, my: 1 }}>
                                <FormControlLabel control={<Checkbox checked={enableLocalAudio} onClick={() => dispatch(setEnableLocalAudio(!enableLocalAudio))} />} label="Enable Audio" />
                                <FormControlLabel control={<Checkbox checked={enableVideoChatUI} onClick={() => dispatch(setEnableVideoChatUI(!enableVideoChatUI))} />} label="Enable VideoChat UI" />
                                <FormControlLabel control={<Checkbox checked={enableBackgroundAnimation} onClick={() => dispatch(setEnableBackgroundAnimation(!enableBackgroundAnimation))} />} label="Enable Background Animation" />
                            </Box>

                            <Divider textAlign="left" sx={{ color: 'gray' }}><Chip label="Look&Feel" /></Divider>

                            <Box sx={{
                                display: 'flex',
                                flexDirection: 'row',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: 2,
                                my: 1,
                            }}>
                                <FormControl size='small' fullWidth>
                                    <InputLabel id="robot-face">Robot Dislay</InputLabel>
                                    <Select
                                        labelId="robot-face"
                                        id="robot-face"
                                        value={displayVideoUrl}
                                        label="Robot Display"
                                        onChange={e => dispatch(setDisplayVideoUrl(e.target.value))}
                                    >
                                        <MenuItem value="video07_robot_face_0_neutral.mp4">로봇 얼굴</MenuItem>
                                        <MenuItem value="video01.mp4">삼각지</MenuItem>
                                        <MenuItem value="video02.mp4">무한입장</MenuItem>
                                        <MenuItem value="video03.mp4">미러볼</MenuItem>
                                        <MenuItem value="video04.mp4">타임기어</MenuItem>
                                        <MenuItem value="video05.mp4">심박</MenuItem>
                                        <MenuItem value="video06.mp4">번개</MenuItem>
                                        <MenuItem value="rexel">Rexel</MenuItem>
                                    </Select>
                                </FormControl>

                                <FormControl size='small' fullWidth>
                                    <InputLabel id="da-label">Startup Application (+reload)</InputLabel>
                                    <Select
                                        labelId="da-label"
                                        id="da"
                                        value={defaultApp}
                                        label="Startup Application"
                                        onChange={e => {
                                            localStorage.setItem("brohmsRobotAppStartFeature", e.target.value);
                                            setDefaultApp(e.target.vallue)
                                            window.location.reload();
                                        }}
                                    >
                                        <MenuItem value="none">None</MenuItem>
                                        <MenuItem value="LangChain">Hel-Ro LLM</MenuItem>
                                        <MenuItem value="Navigation">VDA5050</MenuItem>
                                        <MenuItem value="Manipulation">Teleoperation</MenuItem>
                                    </Select>
                                </FormControl>
                            </Box>

                            <Box sx={{
                                display: 'flex',
                                flexDirection: 'row',
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}>
                                <Button
                                    sx={{ m: 1 }}
                                    variant="contained"
                                    onClick={() => {
                                        dispatch(setRole(role === 'face' ? 'robot' : 'face'));
                                        setShowSetting(false);
                                    }}>
                                    {role !== 'face' ? '얼굴모드 ON' : '얼굴모드 OFF'}
                                </Button>

                                <Button
                                    sx={{ m: 1 }}
                                    variant="contained"
                                    onClick={() => {
                                        dispatch(setRole('web'));
                                        window.location.reload();
                                    }}>
                                    Web-app mode
                                </Button>

                                <Button
                                    sx={{ m: 1 }}
                                    color="error"
                                    variant="contained"
                                    onClick={() => {
                                        localStorage.clear();
                                        window.location.reload();
                                    }}>
                                    Clear LocalStorage
                                </Button>

                                <SettingUIMapEditor />
                            </Box>
                        </Box>
                    </Zoom>
                </></Modal>
        </Box>
    );
}