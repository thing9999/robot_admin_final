import { useEffect, useState } from 'react';
// @mui
import {
    Box,
    Button,
    Paper,
    Step,
    StepContent,
    StepLabel,
    Stepper,
    Typography
} from '@mui/material';
import { alpha } from '@mui/material/styles';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { setNodeFabList } from '../../redux/slices/mapviewer';
import { setTicket } from '../../redux/slices/robot';
// component
import { ACTION, DESTINATION, SUPERVISOR } from '../../../common/config-global';
import { yawToQuaternion } from '../../util/mathUtil';
import OrientationDrawer from '../overlay/OrientationDrawer';
import SchedulerAction from './SchedulerAction';

// ----------------------------------------------------------------------

export default function SchedulerStatusUI({
    order,
    onCreateAction,
    onUpdateAction,
    onDeleteAction,
}) {
    const { selectedWaypointFab } = useSelector(state => state.mapviewer);

    const dispatch = useDispatch();

    const [activeStep, setActiveStep] = useState(0);

    const handleReset = () => {
        setActiveStep(0);
    };

    const findEdge = (node) => {
        return order.edges.filter(edge => edge.sequenceId > node.sequenceId && edge.startNodeId === node.nodeId)[0];
    }

    const initialPose = ({ x, y, theta }) => {
        try {
            const quaternion = yawToQuaternion(theta);
            console.log('quaternion', quaternion)
            const command = {
                to: DESTINATION.ROBOT,
                topic: SUPERVISOR.SINGLE_ACTION,
                data: {
                    topic: ACTION.NAV_INITIAL_POSE,
                    data: {
                        pose: {
                            position: {
                                x: x,
                                y: y,
                                z: 0
                            },
                            orientation: {
                                x: 0,
                                y: 0,
                                z: quaternion.z,
                                w: quaternion.w
                            }
                        }
                    }
                }
            }
            dispatch(setTicket(command));
        } catch (err) {
            console.error(`failed to initial pose`, err);
        }
    }

    const handleClick = (index) => {
        setActiveStep(index);
        dispatch(setNodeFabList(undefined));
    }

    useEffect(() => {
        console.log(`selectedWaypointFab`, selectedWaypointFab, 'order', order)
        if (selectedWaypointFab) {
            const waypointId = `${selectedWaypointFab.waypoint?.waypointId}`;
            for (let i = 0; i < order.nodes.length; i++) {
                if (order.nodes[i].nodeId === waypointId) {
                    setActiveStep(i);
                    break;
                }
            }
        }
    }, [selectedWaypointFab, order]);

    return (<>
        <Stepper activeStep={activeStep} orientation="vertical">
            {order.nodes?.map((node, index) => (
                <Step key={index}>
                    <StepLabel
                        onClick={() => handleClick(index)}
                        optional={index === activeStep ?
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, justifyContent: 'center', alignItems: 'start', p: 0.5 }}>
                                <Typography variant="caption">{`x:${node.nodePosition.x?.toFixed(2)} y:${node.nodePosition.y.toFixed(2)} θ:${node.nodePosition.theta?.toFixed(2)}`}</Typography>
                                <Typography variant="caption">{`#node-actions: ${node.actions?.length} released: ${node.released}`}</Typography>
                            </Box> : null}
                    >
                        {`NODE-${node.nodeId}   SEQ-${node.sequenceId}`}
                    </StepLabel>
                    <StepContent>
                        <SchedulerAction
                            node={node}
                            edge={findEdge(node)}
                            onCreateAction={onCreateAction}
                            onUpdateAction={onUpdateAction}
                            onDeleteAction={onDeleteAction}
                        />

                        <Button
                            sx={{ mt: 1 }}
                            color="info"
                            variant='contained'
                            onClick={() => initialPose(node.nodePosition)}>{`Initial Pose`}
                        </Button>

                        <OrientationDrawer node={node} />

                    </StepContent>
                </Step>
            ))}
        </Stepper >

        {activeStep === order.length && (
            <Paper
                sx={{
                    p: 3,
                    mt: 3,
                    bgcolor: (theme) => alpha(theme.palette.grey[500], 0.12),
                }}
            >
                <Typography paragraph>All steps completed - you&apos;re finished</Typography>
                <Button onClick={handleReset}>Reset</Button>
            </Paper>
        )
        }
    </>);
}
