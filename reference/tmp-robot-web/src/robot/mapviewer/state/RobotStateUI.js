import { useEffect, useRef, useState } from 'react';
// mui
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Chip, Divider, TextField, Typography } from '@mui/material';
// redux
import { useSelector } from 'react-redux';
// component
import { SUPERVISOR } from '../../../common/config-global';
import { HMI } from '../../config-app';
import CommandParser from '../../protocol/CommandParser';
import VDAParser from '../../protocol/vda5050/VDAParser';
import CloseButton from '../../ui/component/CloseButton';
import ActionStatusUI from '../overlay/ActionStatusUI';
import SchedulerUIForRobot from '../scheduler/SchedulerUIForRobot';
import { RobotSelector } from './RobotSelector';
import RobotStateUIACS from './RobotStateUIACS';

export default function RobotStateUI({
    snapshots,
    onClose,
    onTicket,
    style,
    user,
}) {
    const { selectedRobotId } = useSelector(state => state.mapviewer);
    const { isRobot, currentRobot } = useSelector(state => state.robot);

    const [robotState, setRobotState] = useState(undefined);
    const [testWaypoint, setTestWaypoint] = useState(5);

    const vdaParserRef = useRef(new VDAParser());

    const _wrap = (summary, details, key, expanded) => {
        return (<>
            <Accordion
                sx={{ '&.Mui-expanded': { backgroundColor: 'rgba(255,255,255,0.5)' } }}
                defaultExpanded={expanded || false}
            >
                <AccordionSummary
                    expandIcon={<ArrowDropDownIcon />}
                    aria-controls={`${key}-content`}
                    id={`${key}-header`}>
                    {summary}
                </AccordionSummary>
                <AccordionDetails>
                    {details}
                </AccordionDetails>
            </Accordion >
        </>);
    }

    const _getHeaderWithStatus = (title, status, errorCases = [], extraInfo) => {
        const isErrorStatus = errorCases.filter(ec => ec === status).length > 0;

        return <Box sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 1
        }}>
            <Typography variant='caption'>{title}</Typography>
            {status &&
                <Chip
                    label={`${status}`}
                    variant={`${isErrorStatus ? 'filled' : 'outlined'}`}
                    color={`${isErrorStatus ? 'error' : 'primary'}`}
                    sx={{ width: 'fit-content' }}
                />
            }
            {extraInfo && <Typography variant='caption'>{extraInfo}</Typography>}
        </Box>
    }

    useEffect(() => {
        if (snapshots && selectedRobotId) {
            setRobotState(JSON.parse(snapshots.filter(s => s.robotId === selectedRobotId)[0].raw));
        } else {
            setRobotState(undefined);
        }
    }, [selectedRobotId, snapshots]);

    const getPose = () => {
        try {
            return `🐾 x:${robotState.currentPose.position.x.toFixed(2)} y:${robotState.currentPose.position.y.toFixed(2)} z:${robotState.currentPose.orientation.z.toFixed(2)} w:${robotState.currentPose.orientation.w.toFixed(2)}`
        } catch (err) {
            return `🐾 No Pose`;
        }
    }

    const sendHmiCommand = (address, value) => {
        try {
            onTicket({
                to: selectedRobotId,
                type: SUPERVISOR.HMI_COMMAND,
                address,
                value
            });
        } catch (err) {
            console.error(err);
        }
    }

    const sendCommand = (data) => {
        try {
            onTicket({
                to: selectedRobotId,
                type: SUPERVISOR.VDA_INSTANT_ACTIONS,
                ...data
            });
        } catch (err) {
            console.error(err);
        }
    }

    const showVDA5050 = () => {
        if (!robotState?.currentPose) {
            return <></>
        }

        const trafficId = vdaParserRef.current.getTrafficId(robotState) || '';

        const isDoingAction = robotState.actionStates?.length > 0;
        const extraInfo = `N${parseInt(robotState.lastNodeId)} ${isDoingAction ? '🦾' : ''} ${robotState.paused ? '⏸️' : ''}`

        const header = _getHeaderWithStatus('Status', robotState.status, ['IDLE'], extraInfo);
        const body = <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5
        }}>
            <Typography key={1} variant='caption'>{getPose()}</Typography>
            <Typography key={2} variant='caption'>{`node: ${robotState.lastNodeId || '∅'} seq: ${robotState.lastNodeSequenceId}`}</Typography>
            {robotState.nodeStates?.length > 0 &&
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.3 }}>
                    {robotState.nodeStates.map(n => <Chip
                        size='small'
                        key={n.sequenceId}
                        label={`${parseInt(n.nodeId)}`}
                        variant={parseInt(n.sequenceId) === robotState.lastNodeSequenceId ? 'filled' : 'outlined'}
                        color={parseInt(n.sequenceId) === robotState.lastNodeSequenceId ? 'primary' : 'info'}
                    />)}
                </Box>
            }
            <Box sx={{
                display: 'flex',
                gap: 0.5,
            }}>
                <Chip
                    key={1}
                    label={`${robotState.paused ? `Paused ${trafficId ? `by🚦${trafficId}` : ''}` : 'Not Paused'}`}
                    variant={`${robotState.paused ? 'filled' : 'outlined'}`}
                    color='warning'
                />
                <Chip
                    key={2}
                    label={`${robotState.driving ? 'Driving' : 'Not Driving'}`}
                    variant={`${robotState.driving ? 'filled' : 'outlined'}`}
                    color='warning'
                />
                <Chip
                    key={3}
                    label={`${robotState.operatingMode}`}
                    variant={`${robotState.operatingMode === "MANUAL" ? 'filled' : 'outlined'}`}
                    color='warning'
                />
            </Box>
            {robotState.actionStates?.length > 0 && <ActionStatusUI actionStates={robotState.actionStates} />}
        </Box>

        const key = 'Status';
        return _wrap(header, body, key, true);
    }

    const showScheduler = () => {
        // if (!robotState?.heartbeat) {
        //     return <></>
        // }

        const header = _getHeaderWithStatus('Scheduler');

        const body = <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5
        }}>
            <SchedulerUIForRobot user={user} />
        </Box>

        const key = 'Scheduler';
        return _wrap(header, body, key);
    }


    // eslint-disable-next-line no-unused-vars
    const showACS = () => {
        if (!robotState?.acs) {
            return <></>
        }

        const header = _getHeaderWithStatus('ACS', robotState.acs.status, ['DISCONNECTED', 'IDLE', 'ERROR']);
        const body = <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5
        }}>
            <Typography variant='caption'>{`ACS ${robotState.acs.host}:${robotState.acs.port} 🤖${robotState.acs.robotId}`}</Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
                <Button variant='contained' onClick={() => sendCommand(new CommandParser().connect())}>Connect ACS</Button>
                <Button variant='contained' onClick={() => sendCommand(new CommandParser().disconnect())}>Disconnect ACS</Button>
            </Box>
        </Box>
        const key = 'ACS';

        return _wrap(header, body, key);
    }

    const showHeartbeat = () => {
        if (!robotState?.heartbeat) {
            return <></>
        }

        const header = _getHeaderWithStatus('Heartbeat');

        const r = Object.keys(robotState.heartbeat['ROS2'])?.filter(key => robotState.heartbeat['ROS2'][key]?.status?.includes('started'));
        const text = `${r}`.replace(/,/g, ' ');
        const body = <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5
        }}>
            <Typography variant='caption'>{`REST: ${robotState.heartbeat['APP']?.['RestApi']}`}</Typography>
            <Typography variant='caption'>{`ROS2: ${text}`}</Typography>
        </Box>

        const key = 'Heartbeat';
        return _wrap(header, body, key);
    }

    const showTester = () => {
        if (!selectedRobotId) {
            return <></>
        }

        const header = _getHeaderWithStatus('Test');
        const body = <>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    <Button
                        variant='contained'
                        onClick={() => sendCommand(new CommandParser().cancel())}>
                        Cancel
                    </Button>
                    <Button
                        variant='contained'
                        onClick={() => sendCommand(new CommandParser().pause())}>
                        Pause
                    </Button>
                    <Button
                        variant='contained'
                        onClick={() => sendCommand(new CommandParser().resume())}>
                        Resume
                    </Button>
                </Box>
            </Box>

            <Accordion sx={{ mt: 1, '&.Mui-expanded': { backgroundColor: 'rgba(255,255,255,0.5)' } }}>
                <AccordionSummary
                    expandIcon={<ArrowDropDownIcon />}
                    aria-controls="panel2-content"
                    id="panel2-header">
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                        <Typography variant='body2'>ACS Test</Typography>
                        {/* <Typography variant="caption" sx={{ bgcolor: '#c4edf2', p: 1, borderRadius: 10 }}>{`Selected Robot: ${selectedRobotId}`}</Typography> */}
                    </Box>
                </AccordionSummary>
                <AccordionDetails>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, borderRadius: 2 }}>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            <Button
                                variant='contained'
                                onClick={() => sendHmiCommand(HMI.REMOVED_FROM_ACS, 1)}>
                                Remove from ACS
                            </Button>
                            <Button
                                variant='contained'
                                onClick={() => sendHmiCommand(HMI.JOB_CALL, 1)}>
                                Job Call
                            </Button>
                            <Button
                                variant='contained'
                                onClick={() => sendHmiCommand(HMI.FORCED_START, 1)}>
                                Forced Start
                            </Button>
                            <Button
                                variant='contained'
                                onClick={() => sendHmiCommand(HMI.RETURN_HOME, 1)}>
                                Return Home
                            </Button>
                        </Box>

                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, width: 'auto' }}>
                            <TextField
                                id={'ei'}
                                label={'New Waypoint'}
                                onChange={e => setTestWaypoint(e.target.value)}
                                value={testWaypoint}
                                size="small"
                            />
                            <Button
                                color="primary"
                                variant='contained'
                                onClick={() => {
                                    sendHmiCommand(40032, parseInt(testWaypoint));
                                    setTimeout(() => sendHmiCommand(HMI.SET_WAYPOINT_BY_USER_INPUT, parseInt(testWaypoint)), 1000);
                                    setTimeout(() => sendHmiCommand(HMI.INITIAL_POSE, 1), 2000);
                                }}>
                                Initial Pose & Home
                            </Button>
                        </Box>

                        <Divider sx={{ my: 1 }} />
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, bgcolor: 'yellow', borderRadius: 2 }}>
                            <Typography sx={{ m: 1 }} variant='h5' color='red'>Test purpose only</Typography>
                            <Typography sx={{ m: 1 }} variant='caption' color='red'>🚨경고🚨 아래 명령은 레지스터 값만 바꾸는 명령이므로 테스트용으로만 사용하며, 사용 후에는 로봇 상태가 꼬일 수 있습니다.</Typography>
                            <Box sx={{ display: 'flex', gap: 1, m: 0.5 }}>
                                <Button variant='contained' onClick={() => sendHmiCommand(40102, 0)}>Set To Manual</Button>
                                <Button variant='contained' onClick={() => sendHmiCommand(40102, 1)}>Set To Auto</Button>
                            </Box>
                        </Box>
                    </Box>
                </AccordionDetails>
            </Accordion>
        </>

        const key = 'Test';
        return _wrap(header, body, key);
    }

    return (
        <Box sx={{
            width: { xs: '100%', md: '30rem' },
            height: '100%',
            overflowY: 'scroll',
            p: 1,
            borderTopLeftRadius: '20px',
            borderBottomLeftRadius: '20px',
            background: '#ededaf',
            alignItems: "center",
            justifyContent: 'center',
            ...style,
        }}>
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <Typography variant="h6" sx={{ pl: 2 }}>
                    {`ROBOT STATE`}
                </Typography>

                {/* <Tooltip title={isClickToDraw ? "Stop drawing VDA order" : "Start drawing VDA order"}>
                    <IconButton
                        color={isClickToDraw ? "primary" : "gray"}
                        onClick={() => setIsClickToDraw(!isClickToDraw)}>
                        {isClickToDraw ? <DrawIcon /> : <EditOffIcon />}
                    </IconButton>
                </Tooltip>
                <IconButton
                    color="primary"
                    onClick={() => startOrder()}>
                    <PlayCircleFilledWhiteIcon />
                </IconButton>
                <IconButton
                    color="primary"
                    onClick={() => save()}>
                    <SaveIcon />
                </IconButton>
                <IconButton
                    color="warning"
                    onClick={() => reset()}>
                    <DeleteIcon />
                </IconButton> */}
                <CloseButton isRelative={true} onClose={() => onClose()} />
            </Box>

            <Box sx={{
                display: 'flex',
                alignItems: 'left',
                flexDirection: 'column',
                border: '2px solid #ffffee',
                borderRadius: '1em',
                p: 1,
                pl: 2,
                m: 1,
                gap: 0.5
            }}>
                {isRobot ?
                    <Typography variant="body1" sx={{ px: 2 }}>Robot ID: {`${currentRobot.robotId}`}</Typography>
                    :
                    <RobotSelector snapshots={snapshots} />
                }

                {/* {showACS()} */}
                <RobotStateUIACS
                    selectedRobotId={selectedRobotId}
                    onTicket={onTicket}
                    robotState={robotState}
                />
                {showVDA5050()}
                {showScheduler()}
                {showHeartbeat()}
                {showTester()}
            </Box>
        </Box>
    );
}