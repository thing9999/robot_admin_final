import { useCallback, useEffect, useRef, useState } from 'react';
// mui
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import DeleteIcon from '@mui/icons-material/Delete';
import DrawIcon from '@mui/icons-material/Draw';
import EditOffIcon from '@mui/icons-material/EditOff';
import PlayCircleFilledWhiteIcon from '@mui/icons-material/PlayCircleFilledWhite';
import SaveIcon from '@mui/icons-material/Save';
import { Accordion, AccordionDetails, AccordionSummary, Box, Divider, IconButton, MenuItem, Select, TextField, Tooltip, Typography } from '@mui/material';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { setNodeFabList } from '../../redux/slices/mapviewer';
import { getRobotList, setAlertMessage, setTicket } from '../../redux/slices/robot';
// component
import { DESTINATION, SUPERVISOR } from '../../../common/config-global';
import { VDA_SCHEME } from '../../protocol/vda5050/config-vda';
import CloseButton from '../../ui/component/CloseButton';
import axios from '../../util/axios';
import { ROLE } from '../core/config-fabric-vda';
import FabricMatrix from '../core/FabricMaxtrix';
import SchedulerStatusUI from './SchedulerStatusUI';
// import { ScheduleSelector } from './ScheduleSelector';

const STORAGE_KEY_VDA_ORDER = 'brohmsVDAOrder';
// const USE_SCHEDULE_SELECTOR = true;

const DEFAULT_ORDER = { nodes: [], edges: [] }

export default function SchedulerUI({ user, onClose, style }) {
    const { selectedNodeFab, isLoop } = useSelector(state => state.mapviewer);
    const { nodeList } = useSelector(state => state.site);
    const { isRobot, currentRobot, robots } = useSelector(state => state.robot);

    const dispatch = useDispatch();

    const [vdaOrder, setVDAOrder] = useState(DEFAULT_ORDER);
    const [isClickToDraw, setIsClickToDraw] = useState(false);
    // eslint-disable-next-line no-unused-vars
    const [scheduleToSave, setScheduleToSave] = useState(undefined);
    const [selectedRobotIdForSchedule, setSelectedRobotIdForSchedule] = useState(isRobot ? currentRobot.robotId : 'empty');

    const sequenceIdRef = useRef(1);
    const nodeFabListRef = useRef([]);
    const isClickToDrawRef = useRef(true);

    const listRobots = () => {
        const r = [];
        r.push(<MenuItem disabled sx={{ color: 'green' }} key={'empty'} value={'empty'}>{`Select robot to see its schedule`}</MenuItem>);
        if (robots) {
            for (let i = 0; i < robots.length; i++) {
                const robot = robots[i];
                r.push(<MenuItem key={robot.robotId} value={robot.robotId}>{`${robot.robotId}`}</MenuItem>);
            }
        };
        return r;
    }

    const onRobotChange = (e) => {
        if (e.target.value !== 'empty') {
            setSelectedRobotIdForSchedule(e.target.value);
        }
    }

    const reset = useCallback(() => {
        DEBUG_INFO && console.log('reset');
        dispatch(getRobotList());
        setVDAOrder(DEFAULT_ORDER);
        nodeFabListRef.current = [];
        dispatch(setNodeFabList(nodeFabListRef.current));
    }, [dispatch]);

    const onCreateAction = (m) => {
        DEBUG && console.log('onCreateAction', m)
        setVDAOrder(p => {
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
        setVDAOrder(p => {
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
        setVDAOrder(p => {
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
                ...vdaOrder,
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
                order: vdaOrder,
                fabs: nodeFabListRef.current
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

            const createNodeEdge = (order, node, lastSequenceId) => {
                const nodeId = node.nodeId;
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

                const n = {
                    nodeId: `${node.nodeId}`,
                    sequenceId: sequenceId,
                    released: false,
                    nodePosition: {
                        x: node.x,
                        y: node.y,
                        mapId: "local"
                    },
                    actions: []
                }
                sequenceId++;
                return { node: n, edge }
            }

            if (selectedNodeFab?.node && isClickToDrawRef.current) {
                setVDAOrder(p => {
                    let lastSequenceId = findLastSeqId(p);
                    DEBUG && console.log(`node last sequence ID = ${lastSequenceId}`);
                    const result = createNodeEdge(p, selectedNodeFab.node, lastSequenceId);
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

                DEBUG_INFO && console.log('nodeFabListRef.current', nodeFabListRef.current, '....push', selectedNodeFab)
                const m = {
                    left: selectedNodeFab.left,
                    top: selectedNodeFab.top,
                    width: selectedNodeFab.width,
                    height: selectedNodeFab.height,
                    nodeId: selectedNodeFab.node?.nodeId,
                }
                nodeFabListRef.current = [...nodeFabListRef.current, m];
                dispatch(setNodeFabList(nodeFabListRef.current));
            }
        } catch (err) {
            console.log('nodeFabListRef.current', nodeFabListRef.current)
            console.error(err);
        }
    }, [selectedNodeFab, dispatch]);

    useEffect(() => {
        const syncFabricObjectListCoordinates = (r) => {
            try {
                const newOrder = {};
                Object.assign(newOrder, r);

                DEBUG && console.log('sync node fab objects in order', nodeFabListRef.current);
                nodeFabListRef.current?.forEach(fabObj => {
                    const item = nodeList?.filter(n => n.nodeId === fabObj.nodeId)[0];
                    if (item) {
                        const robotPos = FabricMatrix.getInstance().translatePoseRobotToUser(item.x, item.y);
                        fabObj.left = robotPos.x;
                        fabObj.top = robotPos.y;

                        newOrder.order.nodes.forEach(node => {
                            if (node.nodeId === `${item.nodeId}`) {
                                if (item.x !== node.nodePosition.x) {
                                    node.nodePosition.x = item.x;
                                }
                                if (item.y !== node.nodePosition.y) {
                                    node.nodePosition.y = item.y;
                                }
                            }
                        })
                    }
                });
                return newOrder.order;

            } catch (err) {
                console.error(`failed to sync nodeList and nodeFabList ${err.message}`);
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
                nodeFabListRef.current = m.fabs;
                const revisedOrder = syncFabricObjectListCoordinates(m);
                DEBUG_INFO && console.log(`VDA revisedOrder`, revisedOrder.nodes && revisedOrder.nodes[0]?.nodePosition?.theta);
                setVDAOrder(revisedOrder);
                dispatch(setNodeFabList(nodeFabListRef.current));
                dispatch(getRobotList());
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

                DEBUG && console.log('sync node fab objects in order', nodeFabListRef.current, newOrder);
                nodeFabListRef.current?.forEach(fabObj => {
                    const item = nodeList?.filter(w => w.nodeId === fabObj.nodeId)[0];
                    if (item) {
                        const robotPos = FabricMatrix.getInstance().translatePoseRobotToUser(item.x, item.y);
                        fabObj.left = robotPos.x;
                        fabObj.top = robotPos.y;

                        newOrder.order.nodes.forEach(node => {
                            if (node.nodeId === `${item.nodeId}`) {
                                if (item.x !== node.nodePosition.x) {
                                    node.nodePosition.x = item.x;
                                }
                                if (item.y !== node.nodePosition.y) {
                                    node.nodePosition.y = item.y;
                                }
                            }
                        })
                    }
                });
                return newOrder.order;

            } catch (err) {
                console.log(`failed to sync nodeList and nodeFabList ${err.message}`);
                console.error(err);
            }
        }

        if (savedSchedule && savedSchedule !== null) {
            const data = JSON.parse(savedSchedule.data);
            console.log(`onLoadSchedule`, data);
            nodeFabListRef.current = data.fabs;
            const revisedOrder = syncFabricObjectListCoordinates(data);
            DEBUG_INFO && console.log(`VDA revisedOrder`, revisedOrder.nodes && revisedOrder.nodes[0]?.nodePosition?.theta);
            setVDAOrder(revisedOrder);
            dispatch(setNodeFabList(nodeFabListRef.current));
        }
    }, [dispatch, nodeList]);

    return (
        <Box sx={{
            width: { xs: '100%', md: '30rem' },
            height: '100%',
            overflowY: 'scroll',
            p: 1,
            borderTopLeftRadius: '20px',
            borderBottomLeftRadius: '20px',
            background: '#9ef799',
            alignItems: "center",
            justifyContent: 'center',
            // transition: 'opacity 1s ease, height 1s ease'
            ...style,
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

            {!isRobot &&
                <Select
                    labelId="schedule"
                    id="schedule"
                    value={selectedRobotIdForSchedule || 'empty'}
                    size="small"
                    fullWidth
                    onChange={onRobotChange}
                >
                    {listRobots()}
                </Select>
            }

            {/* {USE_SCHEDULE_SELECTOR &&
                <ScheduleSelector
                    scheduleToSave={scheduleToSave}
                    userId={isRobot ? 1 : user?.userId}
                    onLoadSchedule={(schedule) => loadSchedule(schedule)}
                />
            } */}

            <Divider sx={{ my: 1 }} />

            {vdaOrder && <SchedulerStatusUI
                order={vdaOrder}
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
                        value={`${JSON.stringify(vdaOrder, null, 2)}`}
                        size="small"
                    />
                </AccordionDetails>
            </Accordion>
        </Box >
    );
}

const DEBUG = true;
const DEBUG_INFO = false;