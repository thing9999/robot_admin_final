import { useState } from 'react';
// mui
import { Box, Button, Chip, CircularProgress, Divider, Typography } from '@mui/material';
// redux 
import { useDispatch, useSelector } from 'react-redux';
import { setTicket } from '../redux/slices/robot';
// component
import { ACTION, CONFIGURATION, DESTINATION, SUPERVISOR } from '../../common/config-global';

// ----------------------------------------------------------------------

const Status = {
    IDLE: "Ready",
    STARTED: "Listening ROS2 topics..."
}

export default function Tester() {
    const { tf, scan } = useSelector(state => state.mapping);

    const dispatch = useDispatch();

    const [status, setStatus] = useState(Status.IDLE);

    const onButtonClick = () => {
        setStatus(status === Status.IDLE ? Status.STARTED : Status.IDLE);

        dispatch(setTicket({
            to: DESTINATION.ROBOT,
            topic: SUPERVISOR.CONFIGURATION,
            data: {
                topic: CONFIGURATION.ROS_NODE_SUBSCRIBE,
                data: {
                    type: status === Status.IDLE ? ACTION.SUBSCRIBE : ACTION.UNSUBSCRIBE,
                    name: 'MAPPING'
                }
            }
        }));
    }

    return (<>
        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, alignItems: 'center' }}>
            <Typography variant='h4'>TESTER</Typography>
            <Box sx={{ display: 'flex' }}>
                <Chip
                    label={status}
                    color={status === Status.IDLE ? 'primary' : 'default'}
                    variant={status === Status.IDLE ? 'outlined' : 'filled'}
                />
                {status !== Status.IDLE && <CircularProgress />}
                {/* <Typography variant='body2'>{`Listening ROS2 topics...`}</Typography>*/}
            </Box>
        </Box>
        <Divider sx={{ my: 1 }} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'center' }}>
            <Button
                variant={status === Status.IDLE ? 'contained' : 'outlined'}
                color={status === Status.IDLE ? 'primary' : 'secondary'}
                onClick={() => onButtonClick()}>
                {status === Status.IDLE ? 'START' : 'STOP'}
            </Button>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Divider textAlign="left" sx={{ color: 'gray' }}><Chip label="TF" /></Divider>
                {tf && <Typography variant='caption'>{JSON.stringify(tf, null, 2)}</Typography>}
                <Divider textAlign="left" sx={{ color: 'gray' }}><Chip label="SCAN" /></Divider>
                {scan && <Typography variant='caption'>{JSON.stringify(scan, null, 2)}</Typography>}
            </Box>
        </Box >
    </>);
}
