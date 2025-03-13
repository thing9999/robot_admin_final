import { useState } from 'react';
// mui
import { Box, Button, TextField } from '@mui/material';
// redux
import { useDispatch } from 'react-redux';
import { setTicket } from '../../redux/slices/robot';
// component
import { CONFIGURATION, DESTINATION, SUPERVISOR } from '../../../common/config-global';

export function SettingUIForm({
    defaultValue,
    title,
    confugrationKey,
    func,
    disabled
}) {
    const [candidate, setCandidate] = useState(defaultValue);

    const dispatch = useDispatch();

    const isValid = (m) => {
        const regex = /^(http:\/\/|https:\/\/|ws:\/\/|wss:\/\/).+:\d{4}$/;
        return regex.test(m);
    }

    const onClick = () => {
        if (candidate) {
            console.log(`candidate`, candidate);
            if (!isValid(candidate)) {
                // throw new Error(`${title} invalid`, candidate);
                console.warn(`${title} not valid but ignored`, candidate);
            }

            dispatch(func(candidate));
            if (confugrationKey) {
                dispatch(setTicket({
                    to: DESTINATION.ROBOT,
                    topic: SUPERVISOR.CONFIGURATION,
                    data: {
                        topic: CONFIGURATION.SET_URL,
                        key: confugrationKey,
                        value: candidate
                    }
                }));
            }
        }
    }

    return (<Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, width: 'auto' }}>
        <TextField
            id={title}
            label={title}
            onChange={e => setCandidate(e.target.value)}
            defaultValue={defaultValue}
            size="small"
            disabled={disabled}
        />
        <Button
            disabled={disabled}
            color="primary"
            variant='contained'
            onClick={onClick}>
            Set
        </Button>
    </Box>)
}
