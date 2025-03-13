import { useCallback, useEffect, useRef, useState } from 'react';
// mui
import { Box, Button, Chip, Collapse, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Stack, TextField, Typography, Zoom } from '@mui/material';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedNodeFab } from '../../redux/slices/mapviewer';
import { setTicket } from '../../redux/slices/robot';
import { createNode, deleteNode, updateNode } from '../../redux/slices/site';
// component
import { ACTION, DESTINATION, SUPERVISOR } from '../../../common/config-global';
import { convertPoseToEuler, yawToQuaternion } from '../../util/mathUtil';
import { ROLE } from './config-fabric-vda';
import FabricMatrix from './FabricMaxtrix';

export default function NodeEditor({ isFullscreen, newNodeParams, onAdded }) {
    const { currentMap } = useSelector(state => state.site);
    const {
        selectedNodeFab,
        updatedNodeFab
    } = useSelector(state => state.mapviewer);
    const { robotState } = useSelector(state => state.robot);

    const dispatch = useDispatch();

    const [params, setParams] = useState({
        left: 0,
        top: 0,
        nodeId: 'New Node',
        type: ROLE.NODE,
        isReadOnly: true,
        x: 0,
        y: 0,
        theta: 0,
    });

    const [transition, setTransition] = useState(false);
    const [isAddNew, setIsAddNew] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

    const currentPoseRef = useRef();

    useEffect(() => {
        let params;
        if (selectedNodeFab) {
            params = {
                left: selectedNodeFab.left,
                top: selectedNodeFab.top,
                isReadOnly: selectedNodeFab.isReadOnly,
                node: selectedNodeFab.node,
            }
        } else if (newNodeParams) {
            setIsAddNew(true);
            params = newNodeParams;
        }

        if (params) {
            setParams(prev => {
                const p = { ...prev };
                p.left = params.left;
                p.top = params.top;
                p.isReadOnly = params.isReadOnly;

                const n = params.node;
                p.nodeId = n.nodeId;
                p.type = n.type || n.role;
                p.x = n.x;
                p.y = n.y;
                p.theta = n.theta;
                return p;
            });

            setTransition(false);
            setTimeout(() => setTransition(true), 100);
        }
    }, [selectedNodeFab, newNodeParams]);

    useEffect(() => {
        if (updatedNodeFab) {
            setParams(prev => {
                const coordinate = updatedNodeFab.coordinate;

                const p = { ...prev, ...coordinate };

                const update = { ...updatedNodeFab.node };
                update.nodeId = p.nodeId;
                update.type = p.type || p.role;
                update.x = parseFloat(coordinate.x);
                update.y = parseFloat(coordinate.y);
                update.isReadOnly = p.isReadOnly;

                dispatch(updateNode(update, currentMap.mapId));
                return p;
            });
        }
    }, [updatedNodeFab, dispatch, currentMap]);

    useEffect(() => {
        if (robotState?.currentPose) {
            currentPoseRef.current = convertPoseToEuler(robotState.currentPose);
        }
    }, [robotState]);

    const onUpdate = useCallback((obj) => {
        if (obj) {
            const update = { ...obj.node };
            update.type = params.type;
            update.x = parseFloat(params.x);
            update.y = parseFloat(params.y);
            update.theta = parseFloat(params.theta);
            update.top = parseFloat(params.top);
            update.left = parseFloat(params.left);
            update.isReadOnly = params.isReadOnly;

            DEBUG && console.log(`onUpdate`, update);
            dispatch(updateNode(update, currentMap.mapId));
        }
    }, [params, dispatch, currentMap]);

    const onAddNew = () => {
        const newNode = {
            ownerMapId: currentMap.mapId,
            nodeId: params.nodeId,
            type: params.type,
            x: parseFloat(params.x),
            y: parseFloat(params.y),
            theta: parseFloat(params.theta),
            top: parseFloat(params.top),
            left: parseFloat(params.left),
            isReadOnly: params.isReadOnly,
        }
        dispatch(createNode(newNode, currentMap.mapId));
        setIsAddNew(false);
        onAdded();
    }

    const onDelete = () => {
        if (selectedNodeFab) {
            dispatch(deleteNode(selectedNodeFab.node.nodeId, currentMap.mapId));
            dispatch(setSelectedNodeFab(undefined));
        }
    }

    const initialPose = () => {
        try {
            const n = selectedNodeFab.node;
            const orientation = yawToQuaternion(n.theta);
            const command = {
                to: DESTINATION.ROBOT,
                topic: SUPERVISOR.SINGLE_ACTION,
                data: {
                    topic: ACTION.NAV_INITIAL_POSE,
                    data: {
                        pose: {
                            position: {
                                x: n.x,
                                y: n.y,
                                z: 0
                            },
                            orientation
                        }
                    }
                }
            }

            console.log(`CHECK - initial Pose`, command);

            dispatch(setTicket(command));
        } catch (err) {
            console.error(`failed to initial pose`, err);
        }
    }

    const setRobotPose = (obj) => {
        try {
            const { x, y, theta } = currentPoseRef.current;

            DEBUG && console.log(`TBD apply theta ${theta} also`)

            const update = { ...obj.node };
            update.type = params.type;
            update.x = parseFloat(x);
            update.y = parseFloat(y);
            update.theta = parseFloat(theta);
            // update.top = parseFloat(top);
            // update.left = parseFloat(left);

            setParams(p => {
                const posX = x;
                const { ux } = FabricMatrix.getInstance().translatePoseRobotToUser(posX, 0);
                const posY = y;
                const { uy } = FabricMatrix.getInstance().translatePoseRobotToUser(0, posY);

                return { ...p, x: posX, y: posY, left: ux, top: uy }
            });

            DEBUG && console.log(`setRobotPose`, update);
            dispatch(updateNode(update, currentMap.mapId));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <Collapse in={((selectedNodeFab || newNodeParams) && params) !== undefined}>
            <Box sx={{
                position: isFullscreen ? 'fixed' : 'absolute',
                top: '10%',
                right: 0,
                zIndex: 10,
                width: { xs: '100%', md: '30rem' },
                p: 1,
                py: 2,
                borderTopLeftRadius: '20px',
                borderBottomLeftRadius: '20px',
                border: '2px solid yellow',
                background: isAddNew ? '#ebfa69' : '#9ef799',
                alignItems: "center",
                justifyContent: 'center',
            }}>
                <Zoom in={transition}>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', justifyContent: 'space-between' }}>
                        <Typography variant="h6" sx={{ pl: 2 }}>
                            {`Node Editor : ${isAddNew ? '<Create New>' : params?.nodeId} `}
                        </Typography>
                        <Chip
                            color={`${params.isReadOnly ? 'error' : 'primary'}`}
                            variant={`${params.isReadOnly ? 'outlined' : 'filled'}`}
                            label={`${params.isReadOnly ? 'Read Only' : 'Modifiable'}`}
                        />
                        <Typography variant="caption">{`ID: ${params?.nodeId}`}</Typography>
                    </Box>
                </Zoom>

                <Box sx={{ display: 'flex', gap: 1, flexDirection: 'row', my: '1em' }}>
                    <TextField
                        label="Node ID"
                        onChange={e => setParams(p => { return { ...p, nodeId: e.target.value } })}
                        value={params.nodeId}
                        size="small"
                    // disabled={!isAddNew}
                    />
                    <TextField
                        label="Type"
                        onChange={e => setParams(p => { return { ...p, type: e.target.value } })}
                        value={params.type}
                        size="small"
                        disabled
                    />
                    {/* <FormControlLabel
                        sx={{ width: '100%' }}
                        label={`${params.isReadOnly ? "Read Only" : "Modifiable"}`}
                        disabled={true}
                        control={
                            <Checkbox
                                checked={params.isReadOnly}
                                onChange={(e) => setParams(p => { return { ...p, isReadOnly: e.target.checked } })}
                            />
                        }
                    /> */}
                </Box>

                <Stack direction={'row'} spacing={1} sx={{ my: '1em' }}>
                    <TextField
                        label="User Map Left"
                        onChange={e => setParams(p => {
                            const left = e.target.value;
                            const { x } = FabricMatrix.getInstance().translatePoseUserToRobot(left, 0);
                            return { ...p, left, x }
                        })}
                        value={params.left}
                        size="small"
                    />
                    <TextField
                        label="User Map Top"
                        onChange={e => setParams(p => {
                            const top = e.target.value;
                            const { y } = FabricMatrix.getInstance().translatePoseUserToRobot(0, top);
                            return { ...p, top, y }
                        })}
                        value={params.top}
                        size="small"
                    />
                </Stack>
                <Stack direction={'row'} spacing={1} sx={{ my: '1em' }}>
                    <TextField
                        label="Robot X"
                        onChange={e => setParams(p => {
                            const posX = e.target.value;
                            const { x } = FabricMatrix.getInstance().translatePoseRobotToUser(posX, 0);
                            return { ...p, x: posX, left: x }
                        })}
                        value={params.x}
                        size="small"
                    />
                    <TextField
                        label="Robot Y"
                        onChange={e => setParams(p => {
                            const posY = e.target.value;
                            const { y } = FabricMatrix.getInstance().translatePoseRobotToUser(0, posY);
                            return { ...p, y: posY, top: y }
                        })}
                        value={params.y}
                        size="small"
                    />
                    <TextField
                        label="Robot Theta"
                        onChange={e => setParams(p => {
                            return { ...p, theta: e.target.value }
                        })}
                        value={params.theta}
                        size="small"
                    />
                </Stack>

                <Stack direction={'column'} spacing={1}>
                    <Stack direction={'row'} spacing={1} alignContent={'center'}>
                        {isAddNew ?
                            <>
                                <Button color='warning' variant='contained' onClick={() => onAddNew()}>{`Create`}</Button>
                                <Button color="warning" variant='contained' onClick={() => setIsAddNew(!isAddNew)}>{`Cancel`}</Button>
                            </>
                            :
                            <>
                                <Button disabled={params.isReadOnly} color='primary' variant='contained' onClick={() => onUpdate(selectedNodeFab)}>{`Update`}</Button>
                                <Button disabled={params.isReadOnly} color="error" variant='contained' onClick={() => setOpenDeleteDialog(true)}>{`Delete`}</Button>
                            </>
                        }
                        <Button color="info" variant='contained' onClick={() => initialPose()}>{`Initial Pose`}</Button>
                        <Button color="info" variant='contained' onClick={() => setRobotPose(selectedNodeFab)}>{`Set by Robot Pose`}</Button>
                    </Stack>
                </Stack>

                <Dialog
                    open={openDeleteDialog}
                    onClose={() => setOpenDeleteDialog(false)}
                    aria-labelledby="alert-dialog-title"
                    aria-describedby="alert-dialog-description"
                >
                    <DialogTitle id="alert-dialog-title">
                        {"Delete Node"}
                    </DialogTitle>
                    <DialogContent>
                        <DialogContentText id="alert-dialog-description">
                            정말 삭제하시겠습니까?
                            삭제 후 브라우저를 새로 고쳐야 반영됩니다.
                        </DialogContentText>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => { onDelete(); setOpenDeleteDialog(false); }}>네 (브라우저 새로고침 필요)</Button>
                        <Button onClick={() => { setOpenDeleteDialog(false); }}>아니오</Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </Collapse>
    );
}

const DEBUG = true;