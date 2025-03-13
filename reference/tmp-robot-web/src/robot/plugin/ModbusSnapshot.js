/* Deprecated - Not being used anymore */
import { useEffect, useRef, useState } from "react";
// mui
import RefreshIcon from '@mui/icons-material/Refresh';
import WysiwygIcon from '@mui/icons-material/Wysiwyg';
import { Alert, Box, Chip, Divider, FormControlLabel, FormGroup, IconButton, Modal, Stack, Switch, TextField, Typography } from '@mui/material';
// redux
import { setAlertMessage } from "../redux/slices/robot";
import { useDispatch } from "react-redux";
// component
import CloseButton from "../ui/component/CloseButton";

const ModbusSnapshot = ({ onStart, ...props }) => {
    const dispatch = useDispatch();

    const [updatedByClient, setUpdatedByClient] = useState(undefined);
    const [showSetting, setShowSetting] = useState(false);
    const [snapshot, setSnapshot] = useState(undefined);
    const [dataToBeUpdated, setDataToBeUpdated] = useState({});

    const showSettingRef = useRef();
    const backupRef = useRef();

    useEffect(() => {
        showSettingRef.current = showSetting;
        onStart(showSetting);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showSetting]);

    useEffect(() => {
        if (modbus) {
            if (modbus.error) {
                console.error(`[Modbus Error] ${modbus.error}`)
                dispatch(setAlertMessage(`[Modbus Error] ${modbus.error}`));
            }
            backupRef.current = modbus;
            if (!showSettingRef.current) {
                setSnapshot(modbus);
                setUpdatedByClient(modbus);
            }
        }
    }, [modbus, dispatch]);

    const handleChange = (entity, type, value) => {
        const val = type !== 'title' && parseInt(value);
        setSnapshot(prev => ({
            ...prev,
            [entity]: {
                ...prev[entity],
                [type]: val
            }
        }));
        setDataToBeUpdated(prev => ({
            ...prev,
            [entity]: {
                ...prev[entity],
                [type]: val
            },
        }));
    }

    return (
        <Box sx={{ ...props?.sx, position: 'relative', justifyContent: 'center' }}>
            {props.minimize ?
                <IconButton
                    onClick={() => setShowSetting(!showSetting)}
                    color={'primary'}
                    variant={'outlined'}>
                    <WysiwygIcon />
                </IconButton>
                :
                <FormGroup sx={{ mx: 2 }}>
                    <FormControlLabel control={<Switch checked={showSetting} onChange={() => setShowSetting(!showSetting)} />} label="Modbus Snapshot" />
                </FormGroup>
            }

            <Modal
                open={showSetting}
                onClose={() => setShowSetting(false)}
                aria-labelledby={`Modbus Snapshot`}
                aria-describedby={`Modbus Snapshot`}
            >
                <Box sx={STYLE_MAIN}>

                    {updatedByClient &&
                        <Alert variant="standard" severity="warning" onClick={() => setUpdatedByClient(false)}>
                            {`클라이언트가 데이터를 업데이트했습니다. Last Updated  ${new Date().toLocaleTimeString()}`}
                        </Alert>
                    }
                    <CloseButton onClose={() => setShowSetting(false)} />

                    <Divider textAlign="center" sx={{ color: 'gray' }}>
                        <Chip label="In Robot App settings/snapshot.json" />
                        <IconButton
                            onClick={() => {
                                setSnapshot(backupRef.current);
                                setDataToBeUpdated({})
                            }}
                            color={'primary'}
                            variant={'outlined'}>
                            <RefreshIcon />
                        </IconButton>
                    </Divider>

                    {snapshot &&
                        Object.keys(snapshot).map(entity => (
                            <Stack key={`${entity}`} direction={'row'} spacing={1}>
                                <Typography variant="body2" sx={{ minWidth: '20%', pl: 2 }}>{`${entity}`}</Typography>
                                <TextField
                                    label={`Address`}
                                    value={snapshot[entity].address}
                                    type='number'
                                    inputProps={{ min: snapshot[entity].min || 0, max: snapshot[entity].max || 999 }}
                                    onChange={e => handleChange(entity, 'address', e.target.value)}
                                    fullWidth
                                    // disabled={snapshot[entity].disabled}
                                    size="small"
                                />
                                <TextField
                                    label={`Value`}
                                    value={snapshot[entity].value}
                                    type='number'
                                    onChange={e => handleChange(entity, 'value', e.target.value)}
                                    fullWidth
                                    disabled={snapshot[entity].disabled}
                                    size="small"
                                />
                                <TextField
                                    label={`Min`}
                                    value={snapshot[entity].min}
                                    type='number'
                                    onChange={e => handleChange(entity, 'min', e.target.value)}
                                    fullWidth
                                    disabled={snapshot[entity].disabled}
                                    size="small"
                                />
                                <TextField
                                    label={`Max`}
                                    value={snapshot[entity].max}
                                    type='number'
                                    onChange={e => handleChange(entity, 'max', e.target.value)}
                                    fullWidth
                                    disabled={snapshot[entity].disabled}
                                    size="small"
                                />
                            </Stack>
                        ))
                    }
                </Box>
            </Modal>
        </Box>
    );
}

const STYLE_MAIN = {
    background: 'white',
    m: 1, p: 1,
    paddingTop: 2,
    position: 'relative',
    width: '98%',
    borderRadius: 2,
    maxHeight: '100%', overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
}

export { ModbusSnapshot };
