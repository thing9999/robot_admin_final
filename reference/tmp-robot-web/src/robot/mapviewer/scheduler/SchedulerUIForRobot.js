import { useCallback, useEffect, useRef, useState } from 'react';
// mui
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import DeleteIcon from '@mui/icons-material/Delete';
import DrawIcon from '@mui/icons-material/Draw';
import EditOffIcon from '@mui/icons-material/EditOff';
import PlayCircleFilledWhiteIcon from '@mui/icons-material/PlayCircleFilledWhite';
import SaveIcon from '@mui/icons-material/Save';
import { Accordion, AccordionDetails, AccordionSummary, Box, Divider, IconButton, TextField, Tooltip, Typography } from '@mui/material';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { setNodeFabList } from '../../redux/slices/mapviewer';
import { setAlertMessage, setTicket } from '../../redux/slices/robot';
// component
import { DESTINATION, SUPERVISOR } from '../../../common/config-global';
import CloseButton from '../../ui/component/CloseButton';
import axios from '../../util/axios';
import { ROLE } from '../core/config-fabric-vda';
import FabricMatrix from '../core/FabricMaxtrix';
import SchedulerStatusUI from './SchedulerStatusUI';
// import { ScheduleSelector } from './ScheduleSelector';
import { VDA_SCHEME } from '../../protocol/vda5050/config-vda';

const STORAGE_KEY_VDA_ORDER = 'brohmsVDAOrder';
// eslint-disable-next-line no-unused-vars
const USE_SCHEDULE_SELECTOR = true;

const DEFAULT_ORDER = { nodes: [], edges: [] }

export default function SchedulerUIForRobot({ user, onClose, style }) {
    const { selectedWaypointFab, isLoop } = useSelector(state => state.mapviewer);
    const { waypointList } = useSelector(state => state.site);
    const { isRobot, currentRobot } = useSelector(state => state.robot);

    const dispatch = useDispatch();

    const [order, setOrder] = useState(DEFAULT_ORDER);
    const [isClickToDraw, setIsClickToDraw] = useState(false);
    // eslint-disable-next-line no-unused-vars
    const [scheduleToSave, setScheduleToSave] = useState(undefined);

    const sequenceIdRef = useRef(1);
    const waypointFabListRef = useRef([]);
    const isClickToDrawRef = useRef(true);

    const reset = useCallback(() => {
        DEBUG_INFO && console.log('reset');
        setOrder(DEFAULT_ORDER);
        waypointFabListRef.current = [];
        dispatch(setNodeFabList(waypointFabListRef.current));
    }, [dispatch]);

    const onCreateAction = (m) => {
        DEBUG && console.log('onCreateAction', m)
        setOrder(p => {
            try {
                const updated = { ...p }
                if (m.role === ROLE.NODE) {
                    updated.nodes.forEach(node => {
                        if (node.nodeId === m.id && node.sequenceId === m.sequenceId) {
                            node.actions.push(m.action);
                        }
                    })
                } else if (m.role === ROLE.EDGE) {
                    updated.edges.forEach(edge => {
                        if (edge.edgeId === m.id && edge.sequenceId === m.sequenceId) {
                            edge.actions.push(m.action);
                        }
                    })
                }
                return updated;
            } catch (err) {
                console.error(err);
                dispatch(setAlertMessage('cannot create action'));
                return p;
            }
        })
    }

    const onUpdateAction = (m) => {
        DEBUG && console.log('onUpdateAction', m)
        setOrder(p => {
            const updated = { ...p }
            if (m.role === ROLE.NODE) {
                updated.nodes.forEach(node => {
                    if (node.nodeId === m.id && node.sequenceId === m.sequenceId) {
                        node.actions.forEach(act => {
                            if (act.actionId === m.action.actionId) {
                                act = Object.assign(act, m.action);
                            }
                        })
                    }
                })
            } else if (m.role === ROLE.EDGE) {
                updated.edges.forEach(edge => {
                    if (edge.edgeId === m.id && edge.sequenceId === m.sequenceId) {
                        edge.actions.forEach(act => {
                            if (act.actionId === m.action.actionId) {
                                act = Object.assign(act, m.action);
                            }
                        })
                    }
                })
            }
            return updated;
        })
    }

    const onDeleteAction = (m) => {
        DEBUG && console.log('onDeleteAction', m)
        setOrder(p => {
            const updated = { ...p }
            if (m.role === ROLE.NODE) {
                updated.nodes.forEach(node => {
                    if (node.nodeId === m.id && node.sequenceId === m.sequenceId) {
                        node.actions = node.actions.filter(act => act.actionId !== m.action.actionId)
                    }
                })
            } else if (m.role === ROLE.EDGE) {
                updated.edges.forEach(edge => {
                    if (edge.edgeId === m.id && edge.sequenceId === m.sequenceId) {
                        edge.actions = edge.actions.filter(act => act.actionId !== m.action.actionId)
                    }
                })
            }
            return updated;
        })
    }

    const startOrder = () => {
        dispatch(setTicket({
            to: DESTINATION.ROBOT,
            topic: SUPERVISOR.SET_VDA5050,
            data: {
                schema: VDA_SCHEME.ORDER,
                ...order,
                fromWebApp: true,
                isLoop
            }
        }));
    }

    const save = () => {
        try {
            const saveToServer = async (data) => {
                const url = '/api/vda/save';
                const response = await axios.post(url, {
                    userId: user.userId,
                    robotId: currentRobot.robotId,
                    vda: data,
                });

                if (response.status === 200) {
                    DEBUG && console.log('saveToServer succeeded');
                } else {
                    console.error(`saveToServer failed ${response.data?.message}`);
                    return;
                }
            }

            const data = JSON.stringify({
                order,
                fabs: waypointFabListRef.current
            });

            setScheduleToSave(data);

            if (!isRobot && user) {
                saveToServer(data)
            } else {
                localStorage.setItem(STORAGE_KEY_VDA_ORDER, data);
            }
            dispatch(setAlertMessage('VDA5050 Order Saved!'))
        } catch (err) {
            console.error(err);
        }
    }

    useEffect(() => {
        isClickToDrawRef.current = isClickToDraw;
    }, [isClickToDraw]);

    useEffect(() => {
        try {
            const findLastSeqId = (order) => {
                let seq = -1;
                order.nodes.forEach(node => seq = node.sequenceId > seq ? node.sequenceId : seq);
                order.edges.forEach(edge => seq = edge.sequenceId > seq ? edge.sequenceId : seq);
                return seq;
            }

            const createNodeEdge = (order, waypoint, lastSequenceId) => {
                const nodeId = waypoint.waypointId;
                let sequenceId = lastSequenceId + 1;

                let edge = undefined;
                const nodes = order.nodes;
                if (nodes.length > 0) {
                    const prevNode = nodes[nodes.length - 1];
                    edge = {
                        edgeId: `${prevNode.nodeId}_${nodeId}`,
                        sequenceId: sequenceId,
                        startNodeId: `${prevNode.nodeId}`,
                        endNodeId: `${nodeId}`,
                        released: false,
                        actions: []
                    }
                    sequenceId++;
                }

                const node = {
                    nodeId: `${waypoint.waypointId}`,
                    sequenceId: sequenceId,
                    released: false,
                    nodePosition: {
                        x: waypoint.posX,
                        y: waypoint.posY,
                        mapId: "local"
                    },
                    actions: []
                }
                sequenceId++;
                return { node, edge }
            }

            if (selectedWaypointFab?.waypoint && isClickToDrawRef.current) {
                setOrder(p => {
                    let lastSequenceId = findLastSeqId(p);
                    DEBUG_INFO && console.log(`node last sequence ID = ${lastSequenceId}`);
                    const result = createNodeEdge(p, selectedWaypointFab.waypoint, lastSequenceId);
                    return {
                        nodes: [
                            ...p.nodes,
                            result.node
                        ],
                        edges: result.edge ?
                            [
                                ...p.edges,
                                result.edge
                            ]
                            :
                            p.edges
                    }
                });

                DEBUG_INFO && console.log('waypointFabListRef.current', waypointFabListRef.current, '....push', selectedWaypointFab)
                const m = {
                    left: selectedWaypointFab.left,
                    top: selectedWaypointFab.top,
                    width: selectedWaypointFab.width,
                    height: selectedWaypointFab.height,
                    title: selectedWaypointFab.waypoint?.title,
                    waypointId: selectedWaypointFab.waypoint?.waypointId,
                }
                waypointFabListRef.current = [...waypointFabListRef.current, m];
                dispatch(setNodeFabList(waypointFabListRef.current));
            }
        } catch (err) {
            console.log('waypointFabListRef.current', waypointFabListRef.current)
            console.error(err);
        }
    }, [selectedWaypointFab, dispatch]);

    useEffect(() => {
        const syncFabricObjectListCoordinates = (r) => {
            try {
                const newOrder = {};
                Object.assign(newOrder, r);

                DEBUG && console.log('sync waypoint fab objects in order', waypointFabListRef.current);
                waypointFabListRef.current?.forEach(fabObj => {
                    const item = waypointList?.filter(w => w.waypointId === fabObj.waypointId)[0];
                    if (item) {
                        const robotPos = FabricMatrix.getInstance().translatePoseRobotToUser(item.posX, item.posY);
                        fabObj.left = robotPos.x;
                        fabObj.top = robotPos.y;
                        fabObj.title = item.waypoint?.title;

                        newOrder.order.nodes.forEach(node => {
                            if (node.nodeId === `${item.waypointId}`) {
                                if (item.posX !== node.nodePosition.x) {
                                    node.nodePosition.x = item.posX;
                                }
                                if (item.posY !== node.nodePosition.y) {
                                    node.nodePosition.y = item.posY;
                                }
                            }
                        })
                    }
                });
                return newOrder.order;

            } catch (err) {
                console.error(`failed to sync waypointList and waypointFabList ${err.message}`);
                console.error(err);
            }
        }

        const loadFromServer = async () => {
            try {
                const url = '/api/vda/load';
                const response = await axios.get(url, {
                    params: {
                        userId: user?.userId,
                        robotId: currentRobot.robotId,
                    }
                });

                if (response.status === 200) {
                    DEBUG_INFO && console.log('loadFromServer() returns:', response.data.vda);
                    return response.data.vda;
                } else {
                    DEBUG && console.error(`loadFromServer failed ${response.data?.message}`);
                    return localStorage.getItem(STORAGE_KEY_VDA_ORDER);
                }
            } catch (err) {
                console.error(err);
                return localStorage.getItem(STORAGE_KEY_VDA_ORDER);
            }
        }

        const load = async () => {
            sequenceIdRef.current = 1;
            const savedOrder = isRobot ? localStorage.getItem(STORAGE_KEY_VDA_ORDER) : await loadFromServer();
            if (savedOrder && savedOrder !== null) {
                const m = JSON.parse(savedOrder);
                waypointFabListRef.current = m.fabs;
                const revisedOrder = syncFabricObjectListCoordinates(m);
                DEBUG_INFO && console.log(`VDA revisedOrder`, revisedOrder.nodes && revisedOrder.nodes[0]?.nodePosition?.theta);
                setOrder(revisedOrder);
                dispatch(setNodeFabList(waypointFabListRef.current));
            }
        }

        load();

        return () => {
            reset();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // eslint-disable-next-line no-unused-vars
    const loadSchedule = useCallback((savedSchedule) => {
        const syncFabricObjectListCoordinates = (r) => {
            try {
                const newOrder = {};
                Object.assign(newOrder, r);

                DEBUG && console.log('sync waypoint fab objects in order', waypointFabListRef.current, newOrder);
                waypointFabListRef.current?.forEach(fabObj => {
                    const item = waypointList?.filter(w => w.waypointId === fabObj.waypointId)[0];
                    if (item) {
                        const robotPos = FabricMatrix.getInstance().translatePoseRobotToUser(item.posX, item.posY);
                        fabObj.left = robotPos.x;
                        fabObj.top = robotPos.y;
                        fabObj.title = item.waypoint?.title;

                        newOrder.order.nodes.forEach(node => {
                            if (node.nodeId === `${item.waypointId}`) {
                                if (item.posX !== node.nodePosition.x) {
                                    node.nodePosition.x = item.posX;
                                }
                                if (item.posY !== node.nodePosition.y) {
                                    node.nodePosition.y = item.posY;
                                }
                            }
                        })
                    }
                });
                return newOrder.order;

            } catch (err) {
                console.log(`failed to sync waypointList and waypointFabList ${err.message}`);
                console.error(err);
            }
        }

        if (savedSchedule && savedSchedule !== null) {
            const data = JSON.parse(savedSchedule.data);
            console.log(`onLoadSchedule`, data);
            waypointFabListRef.current = data.fabs;
            const revisedOrder = syncFabricObjectListCoordinates(data);
            DEBUG_INFO && console.log(`VDA revisedOrder`, revisedOrder.nodes && revisedOrder.nodes[0]?.nodePosition?.theta);
            setOrder(revisedOrder);
            dispatch(setNodeFabList(waypointFabListRef.current));
        }
    }, [dispatch, waypointList]);

    return (
        <Box sx={{
            width: 'fit-content',
            height: '100%',
            p: 1,
            // borderRadius: '20px',
            // background: '#9ef799',
            alignItems: "center",
            justifyContent: 'center',
        }}>
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <Typography variant="h6" sx={{ pl: 2 }}>
                    {`VDA5050 ORDER`}
                </Typography>
                <Tooltip title={isClickToDraw ? "Stop drawing VDA order" : "Start drawing VDA order"}>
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
                </IconButton>
                <CloseButton isRelative={true} onClose={() => onClose()} />
            </Box>

            {/* {USE_SCHEDULE_SELECTOR &&
                <ScheduleSelector
                    scheduleToSave={scheduleToSave}
                    userId={isRobot ? 1 : user?.userId}
                    onLoadSchedule={(schedule) => loadSchedule(schedule)}
                />
            } */}

            <Divider sx={{ my: 1 }} />

            {order && <SchedulerStatusUI
                order={order}
                onCreateAction={onCreateAction}
                onUpdateAction={onUpdateAction}
                onDeleteAction={onDeleteAction}
            />}

            <Accordion sx={{ '&.Mui-expanded': { backgroundColor: 'rgba(255,255,255,0.5)' } }}>
                <AccordionSummary
                    expandIcon={<ArrowDropDownIcon />}
                    aria-controls="panel1-content"
                    id="panel1-header">
                    <Typography>Show Order</Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <TextField
                        multiline
                        rows={15}
                        fullWidth
                        label="VDA 5050 Order"
                        value={`${JSON.stringify(order, null, 2)}`}
                        size="small"
                    />
                </AccordionDetails>
            </Accordion>
        </Box >
    );
}

const DEBUG = true;
const DEBUG_INFO = false;