import { useEffect, useRef, useState } from 'react';
// mui
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Stack, TextField, Typography } from "@mui/material";
// redux
import { useDispatch, useSelector } from 'react-redux';
import { setContextMenuCoord, setSelectedNodeFab } from '../redux/slices/mapviewer.js';
import { readNodeList } from '../redux/slices/site.js';
// component
import { ZINDEX } from '../config-app.js';
import uuidv4 from '../util/uuidv4.js';
import { NODE_COORD_FRACTION_DIGIT, ROLE } from './core/config-fabric-vda.js';
import FabricControl from './core/FabricControl.js';
import FabricMatrix from './core/FabricMaxtrix.js';
import NodeEditor from './core/NodeEditor.js';
import DrawSnapshot from './draw/DrawSnapshot.js';

const UPDATE_SNAPSHOT_INTERVAL = 1000;

export default function MapViewer({ snapshots, isScheduling }) {
    const { currentMap, nodeList } = useSelector(state => state.site);
    const { restApiUrl } = useSelector(state => state.app);
    const { selectedRobotId, contextMenuCoord } = useSelector(state => state.mapviewer);
    const { isRobot, currentRobot, robotState } = useSelector(state => state.robot);

    const dispatch = useDispatch();

    const [newNodeParams, setNewNodeParams] = useState(undefined);
    const [errors,] = useState(undefined);

    const parent = useRef();
    const canvas = useRef();
    const fabricControl = useRef();
    const fabric = useRef();
    const drawSnapshot = useRef();
    const isInitialized = useRef(false);
    const currentRobotUserMapXYRef = useRef();

    const getRobotPose = (snapshots, selectedRobotId) => {
        let selectedRobotPose = {};
        snapshots.forEach((snapshot) => {
            try {
                const robotId = snapshot.robotId;
                if (robotId === selectedRobotId) {
                    const robotState = JSON.parse(snapshot.raw);
                    const x = robotState.currentPose?.position?.x || 0;
                    const y = robotState.currentPose?.position?.y || 0;
                    const userMapXY = FabricMatrix.getInstance().translatePoseRobotToUser(x, y);
                    selectedRobotPose = { ...userMapXY }
                    return;
                }
            } catch (err) {
                console.error(err);
            }
        });
        return selectedRobotPose;
    }

    useEffect(() => {
        if (currentMap && restApiUrl) {
            FabricMatrix.getInstance().setMap(currentMap);
            fabricControl.current = new FabricControl({
                canvas: canvas.current,
                parentDiv: parent.current,
                dispatch,
                map: currentMap
            });
            fabric.current = fabricControl.current.initFabric(`${restApiUrl}/map/${currentMap.filename}`);
            drawSnapshot.current = new DrawSnapshot({
                fab: fabric.current,
                isRobot,
                currentRobotId: currentRobot.robotId,
                currentMapId: currentMap.mapId,
                interval: UPDATE_SNAPSHOT_INTERVAL,
                dispatch
            });

            window.addEventListener('resize', () => fabricControl.current?.resizeFab());


            return () => {
                // fabricRef.current && fabricRef.current.dispose();    // error occurred when open & close the page fast
                window.removeEventListener('resize', fabricControl.current?.resizeFab());
                fabricControl.current?.destroy();
            };
        }
    }, [currentMap, restApiUrl, dispatch, isRobot, currentRobot]);

    useEffect(() => {
        fabricControl.current?.selectRobot(selectedRobotId);
    }, [selectedRobotId]);

    useEffect(() => {
        const objects = fabric.current?.getObjects();
        objects?.forEach(obj => {
            if (obj.role === ROLE.NODE || obj.role === ROLE.NODE) {
                obj.set({
                    lockMovementX: isScheduling,
                    lockMovementY: isScheduling,
                });
            }
        });
    }, [isScheduling]);

    useEffect(() => {
        if (snapshots && isInitialized.current) {
            drawSnapshot.current.draw(snapshots);
        }
    }, [snapshots]);

    useEffect(() => {
        if (snapshots && isInitialized.current && selectedRobotId) {
            currentRobotUserMapXYRef.current = getRobotPose(snapshots, selectedRobotId);
        }
    }, [snapshots, selectedRobotId]);

    useEffect(() => {
        if (nodeList) {
            console.log('nodeList', nodeList);
            drawSnapshot.current?.drawNodeList(nodeList);
            isInitialized.current = true;
        }
    }, [nodeList, dispatch]);

    useEffect(() => {
        const funcContextMenu = (event) => event.preventDefault();

        window.addEventListener("contextmenu", funcContextMenu);

        dispatch(readNodeList(currentMap.mapId));

        return () => {
            window.removeEventListener("contextmenu", funcContextMenu);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // useEffect(() => {
    //     waypointFabListRef.current = waypointFabList;
    //     if (waypointFabList && currentMap) {
    //         // DEBUG && console.log('waypointFabList', waypointFabList)
    //         // currentRobotUserMapXYRef.current = drawOrder.current.draw(waypointFabList);

    //         // return () => {
    //         //     drawOrder.current.destroy();
    //         // }
    //     }
    // }, [waypointFabList, currentMap, dispatch]);


    // useEffect(() => {
    //     const process = async (vda) => {

    //         if (vda.orderState) {
    //             console.log(`vda.orderState replaced to robotState`, vda.orderState);
    //             /* // TODO all order state?? (multi-robot)
    //             currentRobotUserMapXYRef.current = await drawOrderState.current?.draw(vda.orderState);
    //             if (vda.orderState.errors) {
    //                 const fatalErrors = [];
    //                 vda.orderState.errors.forEach(err => {
    //                     if (err.error_level === ErrorLevel.FATAL) {
    //                         fatalErrors.push(`${err.error_type} error: ${err.error_description}`);
    //                     }
    //                 });
    //                 if (fatalErrors.length > 0) {
    //                     // too much sound
    //                     // dispatch(setAudioFile({ url: SOUND.ALARM }));
    //                     setErrors(fatalErrors);
    //                 } else {
    //                     setErrors(undefined);
    //                 }
    //             } */
    //         }

    //         // if (vda.order) {
    //         //     const waypoints = await drawWaypoint.current.drawWaypointsFromOrder(vda.order);
    //         //     drawOrder.current.drawFromOrder(vda.order, waypoints);
    //         // }
    //     }

    //     if (vda) {
    //         // process(vda);
    //     }
    // }, [vda]);

    const create = (mapX, mapY) => {
        const xy = FabricMatrix.getInstance().translatePoseUserToRobot(mapX, mapY, NODE_COORD_FRACTION_DIGIT);
        DEBUG && console.log('createNode xy', xy, mapX, mapY);
        fabric.current.holder.removeTemp();
        const n = {
            left: parseFloat(mapX),
            top: parseFloat(mapY),
            isReadOnly: false,
            node: {
                nodeId: `${uuidv4('nxxxxx')}`,
                type: ROLE.NODE,
                x: parseFloat(xy.x),
                y: parseFloat(xy.y),
                theta: 0,
            }
        }
        setNewNodeParams(n);
        dispatch(setSelectedNodeFab(undefined));
        dispatch(setContextMenuCoord(undefined));
    }

    const createNode = () => {
        const mapX = contextMenuCoord.mapX;
        const mapY = contextMenuCoord.mapY;
        create(mapX, mapY);
    }

    const createNodeFromCurrentPose = () => {
        const mapX = currentRobotUserMapXYRef.current.x;
        const mapY = currentRobotUserMapXYRef.current.y;
        create(mapX, mapY);
    }

    return (<>
        {currentMap &&
            <Box sx={{ width: '100%', height: '100%' }}>
                <Box ref={parent} sx={{ width: '100%', height: '100%' }}>
                    <Box sx={{ position: 'absolute', width: '100%', height: '100%', bgcolor: '#99c1f1' }}>
                        <canvas
                            ref={canvas}
                            style={{ width: '100%', height: '100%' }}
                            onContextMenu={e => e.preventDefault()}
                        />
                    </Box>
                </Box>
            </Box>
        }

        {contextMenuCoord &&
            <Box sx={{
                position: 'absolute',
                top: contextMenuCoord.top,
                left: contextMenuCoord.left,
                bgcolor: 'rgba(191, 222, 53, 0.7)',
                borderRadius: 2,
                p: 1
            }}>
                <Stack direction={"column"} spacing={1}>
                    <Button variant='contained' onClick={() => createNode()}>Create Node@Here</Button>
                    {selectedRobotId && <Button variant='contained' onClick={() => createNodeFromCurrentPose()}>{`Create Node@${selectedRobotId}`}</Button>}
                </Stack>
            </Box>
        }

        {/* {!isScheduling &&
            <WaypointEditor
                // isFullscreen={true}
                newWaypointParams={newWaypointParams}
                onAdded={() => { setNewWaypointParams(undefined) }}
            />
        } */}

        <Box sx={{
            zIndex: ZINDEX.MAPVIEW_CONTEXT_MENU,
            position: 'fixed',
            px: 2,
            py: 1,
            bottom: 0,
            width: '100%',
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: 0.5,
            bgcolor: 'rgba(135, 189, 250, 0.8)'
        }}>
            {errors?.length > 0 &&
                <Box sx={{
                    bgcolor: 'red',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.5,
                    p: 0.5,
                    px: 2,
                    borderRadius: 2,
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    {errors.map((error, idx) =>
                        <Typography key={idx} variant='h6' color='white'>{error}</Typography>)
                    }
                </Box>
            }

            {robotState &&
                <Box sx={{ flexGrow: 1 }}>
                    <Accordion sx={{ '&.Mui-expanded': { backgroundColor: 'rgba(255,255,255,0.5)' } }}>
                        <AccordionSummary
                            expandIcon={<ArrowDropDownIcon />}
                            aria-controls="panel1-content"
                            id="panel1-header">
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                <Typography>Show Order State</Typography>
                                {robotState.errors?.length > 0 && <Typography variant="caption">{`${robotState.errors.length} errors`}</Typography>}
                            </Box>
                        </AccordionSummary>
                        <AccordionDetails>
                            <TextField
                                multiline
                                rows={15}
                                fullWidth
                                label="Robot State"
                                value={`${JSON.stringify(robotState, null, 2)}`}
                                size="small"
                            />
                        </AccordionDetails>
                    </Accordion>
                </Box>
            }
        </Box>

        {!isScheduling &&
            <NodeEditor
                newNodeParams={newNodeParams}
                onAdded={() => { setNewNodeParams(undefined) }}
            />
        }

    </>);
}

const DEBUG = true;