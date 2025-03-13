import { useCallback, useEffect, useRef, useState } from "react";
import axios from '../util/axios.js';
// mui
import RepeatIcon from '@mui/icons-material/Repeat';
import RepeatOnIcon from '@mui/icons-material/RepeatOn';
import SwapCallsIcon from '@mui/icons-material/SwapCalls';
import { AppBar, Box, Container, IconButton, Toolbar, Tooltip, Typography } from "@mui/material";
// redux
import { useDispatch, useSelector } from 'react-redux';
import { setIsLoop, setSelectedRobotId } from "../redux/slices/mapviewer.js";
// component
import MqttClientMultirobotApp from "../connect/MqttClientMultirobotApp.js";
import { ManualMapViewer } from "../ui/component/Manual.js";
import SettingUIMapEditor from "../ui/setting/SettingUIMapEditor.js";
import MapViewer from "./MapViewer.js";
import SchedulerUI from "./scheduler/SchedulerUI.js";
import RobotStateUI from "./state/RobotStateUI.js";
// import ActionTemplateEditor from "./overlay/ActionTemplateEditor.js";

const UPDATE_SNAPSHOT_INTERVAL = 1000;

// const USE_SOUND = false;

export default function MapViewerApp({
    user,
    title = 'Map Viewer',
    ...props
}) {
    const { isLoop } = useSelector(state => state.mapviewer);
    const { selectedRobotId } = useSelector(state => state.mapviewer);
    const { currentMap } = useSelector(state => state.site);

    const dispatch = useDispatch();

    const [isScheduling, setIsScheduling] = useState(false);
    const [ticketToPub, setTicketToPub] = useState(undefined);
    const [snapshots, setSnapshots] = useState(undefined);

    const drawSnapshotTimer = useRef();

    const refreshSnapshot = useCallback(async () => {
        try {
            const response = await axios.get('/api/snapshot/list', {
                params: { mapId: currentMap.mapId }
            });

            setSnapshots(response.data.snapshot);
        } catch (err) {
            console.error(err);
        }
    }, [currentMap]);

    useEffect(() => {
        refreshSnapshot();
        drawSnapshotTimer.current = setInterval(() => refreshSnapshot(), UPDATE_SNAPSHOT_INTERVAL);

        return () => {
            clearInterval(drawSnapshotTimer.current);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // useEffect(() => {
    //     if (USE_SOUND && robotState) {
    //         if (robotState?.naviStatus !== robotStateRef.current?.naviStatus) {
    //             switch (robotState.naviStatus) {
    //                 case "accepted":
    //                     dispatch(setMusicFile({ url: MUSIC.MONOLITH, loop: true }));
    //                     break;
    //                 default:
    //                     dispatch(setMusicFile({ url: undefined, loop: false }));
    //                     break;
    //             }
    //         }

    //         if (robotState.actionStates) {
    //             const index = robotState.actionStates.findIndex(action => action.actionStatus === 'RUNNING');
    //             if (index < 0) {
    //                 dispatch(setMusicFile({ url: undefined, loop: false }));
    //             }
    //             if (robotStateActionIndexRef.current !== index) {
    //                 console.log(robotStateActionIndexRef.current, index)
    //                 const action = robotState.actionStates[index];
    //                 console.log('actionType', action?.actionType)
    //                 if (action?.actionType) {
    //                     switch (action.actionType) {
    //                         case VDA_ACTION.SPIN_WAIST:
    //                             dispatch(setMusicFile({ url: MUSIC.MECHANICAL01, loop: true }));
    //                             break;
    //                         case VDA_ACTION.VLA:
    //                         default:
    //                             dispatch(setMusicFile({ url: MUSIC.MECHANICAL02, loop: true }));
    //                             break;
    //                     }
    //                 } else {
    //                     dispatch(setMusicFile({ url: undefined, loop: false }));
    //                 }
    //             }
    //             robotStateActionIndexRef.current = index;
    //         }
    //         robotStateRef.current = robotState;
    //     }

    // }, [robotState, dispatch]);

    return (<Box sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    }}>
        <AppBar position="static" color="info">
            <Container maxWidth="xl">
                <Toolbar disableGutters>
                    <Typography
                        variant="h6"
                        noWrap
                        sx={{
                            mr: 2,
                            display: 'flex',
                            fontFamily: 'monospace',
                            fontWeight: 700,
                            letterSpacing: '.05rem',
                            color: 'inherit',
                            textDecoration: 'none',
                        }}
                    >
                        {`🧭 ${title}`}
                    </Typography>

                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        gap: 1,
                        alignItems: 'center',
                        justifyContent: 'space-between'
                    }}>
                        <MqttClientMultirobotApp ticket={ticketToPub} />

                        {/* <ActionTemplateEditor /> */}

                        <SettingUIMapEditor />

                        <Tooltip title="Scheduler">
                            <IconButton
                                color="secondary"
                                onClick={() => setIsScheduling(!isScheduling)}>
                                <SwapCallsIcon />
                            </IconButton>
                        </Tooltip>

                        <Tooltip title="Repeat">
                            <IconButton
                                color={isLoop ? "secondary" : "gray"}
                                onClick={() => dispatch(setIsLoop(!isLoop))} >
                                {isLoop ? <RepeatOnIcon /> : <RepeatIcon />}
                            </IconButton>
                        </Tooltip>
                    </Box>
                </Toolbar>
            </Container>
        </AppBar >

        <Box sx={{
            position: 'abolsute',
            width: '100%',
            height: '100%',
            flexGrow: 1,
        }}>
            <MapViewer
                isScheduling={isScheduling}
                snapshots={snapshots}
            />
            <ManualMapViewer />
        </Box>

        {selectedRobotId &&
            <RobotStateUI
                snapshots={snapshots}
                onClose={() => dispatch(setSelectedRobotId(undefined))}
                onTicket={setTicketToPub}
                style={{
                    position: 'absolute',
                    top: '4rem',
                    right: 0,
                    width: { xs: '100%', md: '30rem' },
                    height: 'calc(90% - 4rem)',
                }}
                user={user}
            />
        }

        {isScheduling &&
            <SchedulerUI
                user={user}
                onClose={() => setIsScheduling(false)}
                style={{
                    position: 'absolute',
                    top: '4rem',
                    right: 0,
                    width: { xs: '100%', md: '30rem' },
                    height: 'calc(90% - 4rem)',
                    zoom: props?.sx?.zoom || 1.0
                }}
            />
        }

    </Box>)
}