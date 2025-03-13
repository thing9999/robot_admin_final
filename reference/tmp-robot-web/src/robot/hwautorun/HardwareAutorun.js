import { useCallback, useEffect, useRef, useState } from "react";
// mui
import DirectionsRunIcon from '@mui/icons-material/DirectionsRun';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import { Alert, Backdrop, Box, Button, CircularProgress, Divider, Grid, MenuItem, Step, StepLabel, Stepper, TextField, Tooltip, Typography } from '@mui/material';
// component
import { useSelector } from 'react-redux';
import HealthChecker from "../diagnosis/HealthChecker";
import HardwareAutorunGuide from "./HardwareAutorunGuide";

export default function HardwareAutorun() {
    const { autorun } = useSelector(state => state.robot);

    const [url, setUrl] = useState(`ws://127.0.0.1:8099`);
    const [data,] = useState(`ls -al`);
    const [commandType,] = useState('on');
    const [response, setResponse] = useState(undefined);
    const [isWaiting, setIsWaiting] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [isAutoExecuting, setIsAutoExecuting] = useState(false);
    const [errorIndex, setErrorIndex] = useState(-1);
    const [autoExecuteIndex, setAutoExecuteIndex] = useState(-1);

    const socketRef = useRef();
    const currentCommandRef = useRef(undefined);
    const autoExecuteIndexRef = useRef(-1);

    const connectToServer = () => {
        try {
            if (socketRef.current && (socketRef.current.readyState === 0 || socketRef.current.readyState === 1)) {
                console.log('connectToServer() ignored as already connected.');
                return;
            }

            socketRef.current = new WebSocket(url);

            socketRef.current.onopen = () => {
                setIsConnected(true);
            }

            socketRef.current.onclose = (e) => {
                console.log('onclose', e);
                e.preventDefault();
                setIsConnected(false);
            }

            socketRef.current.onerror = (e) => {
                DEBUG && console.error(`onerror`, e);
                e.preventDefault();
                socketRef.current.close();
            }

            socketRef.current.onmessage = (msg) => {
                const data = JSON.parse(msg.data);
                DEBUG && console.log(`[onmessage]`, data);
                try {
                    let r;
                    if (currentCommandRef.current) {
                        const isPass = data.output?.includes(currentCommandRef.current.pass);
                        DEBUG && console.log(`autoExecuteIndex ${autoExecuteIndexRef.current} isPass=${isPass} error: ${errorIndex}`);
                        setResponse(`Expecting phrase: ${currentCommandRef.current.pass} ===> ${isPass ? 'PASS' : 'FAIL'}`);

                        if (autoExecuteIndexRef.current < autorun.length) {
                            if (isPass) {
                                DEBUG && console.log(`===> autoExecuteIndex ${autoExecuteIndexRef.current} PASS. next...`);
                                setAutoExecuteIndex(p => p + 1);
                            } else {
                                DEBUG && console.log(`===> autoExecuteIndex ${autoExecuteIndexRef.current} FAILED!!!`);
                                setErrorIndex(autoExecuteIndexRef.current);
                                setIsAutoExecuting(false);
                                setAutoExecuteIndex(-1);
                            }
                        } else {
                            DEBUG && console.log(`===> autoExecuteIndex ${autoExecuteIndexRef.current} COMPLETED`);
                            setIsAutoExecuting(false);
                            setAutoExecuteIndex(-1);
                        }
                    } else {
                        switch (data.type) {
                            case 'on':
                            case 'off':
                                r = JSON.stringify(data, null, 2);
                                break;
                            case 'shell':
                                if (data.result) {
                                    r = data.output;
                                } else {
                                    r = JSON.stringify(data, null, 2);
                                }
                                break;
                            default:
                                console.log(`invalid message ${data.type}`, data);
                                break;
                        }
                        setResponse(r);
                        setIsWaiting(false);
                    }
                } catch (err) {
                    console.error(err);
                }
            };

        } catch (err) {
            console.error(err);
        }
    }

    const disconnect = () => {
        socketRef.current.close();
    }

    const execute = () => {
        DEBUG && console.log(`execute() isAutoExecuting: ${isAutoExecuting} index: ${autoExecuteIndex}, error: ${errorIndex}`);
        if (!isAutoExecuting) {
            setIsAutoExecuting(true);
            switch (autoExecuteIndex) {
                case -1:
                    DEBUG && console.log(`prepare auto execution`);
                    if (errorIndex > -1) {
                        setTimeout(() => {
                            setErrorIndex(-1);
                            setAutoExecuteIndex(0);
                        }, 500);
                    } else {
                        currentCommandRef.current = autorun?.[0];
                        setAutoExecuteIndex(0);
                        setResponse(`Expecting phrase: ${currentCommandRef.current?.pass}`);
                    }
                    break;
                default:
                    if (!currentCommandRef.current) {
                        setResponse(`Waiting for response...`);
                        socketRef.current.send(JSON.stringify({
                            type: 'shell',
                            data: autorun[autoExecuteIndex]?.command
                        }));
                    }
                    break;
            }
        }
    }

    useEffect(() => {
        if (autoExecuteIndex > -1) {
            setResponse(`Sending command - autoExecuteIndex: ${autoExecuteIndex}`);
            socketRef.current?.send(JSON.stringify({
                type: 'shell',
                data: autorun[autoExecuteIndex].command
            }));
        }
    }, [autoExecuteIndex, autorun]);

    useEffect(() => {
        DEBUG_INFO && console.log(`Log: ${response}`);
    }, [response]);

    // eslint-disable-next-line no-unused-vars
    const sendToServer = useCallback(() => {
        setIsWaiting(true);
        socketRef.current.send(JSON.stringify({
            type: commandType,
            data
        }));
    }, [commandType, data]);

    // eslint-disable-next-line no-unused-vars
    const listCommands = () => {
        const r = [];
        r.push(<MenuItem disabled sx={{ color: 'green' }} key={-1} value={-1}>{`Select command to initialize`}</MenuItem>);
        r.push(<MenuItem sx={{ color: 'blue' }} key={999} value={999}>{`Execute All`}</MenuItem>);
        if (autorun) {
            for (let i = 0; i < autorun.length; i++) {
                const item = autorun[i];
                r.push(<MenuItem key={i} value={i}>{`${item.title}`}</MenuItem>);
            }
        };
        return r;
    }

    useEffect(() => {
        DEBUG && console.log(`autorun`, autorun);
    }, [autorun]);

    useEffect(() => {
        DEBUG && console.log(`autoExecuteIndex:${autoExecuteIndex}  errorIndex:${errorIndex}`);
        autoExecuteIndexRef.current = autoExecuteIndex;
    }, [autoExecuteIndex, errorIndex]);

    useEffect(() => {
        url && connectToServer();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (<Box>
        <Grid container spacing={3}>
            <Grid item xs={12} md={12}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, alignItems: 'end' }}>
                        <Typography variant='h4'>{`Hardware Autorun`}</Typography>
                        <HardwareAutorunGuide />
                        <HealthChecker />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, alignItems: 'end' }}>
                            <TextField
                                label="URL"
                                onChange={e => setUrl(e.target.value)}
                                value={url}
                                size="small"
                            />
                            <Button
                                variant={"contained"}
                                color={isConnected ? "warning" : "primary"}
                                onClick={() => isConnected ? disconnect() : connectToServer()}>
                                {`${isConnected ? 'Disconnect' : 'Connect'}`}
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Grid>
            <Grid item xs={12} md={12}>
                <Divider sx={{ my: 1, border: '2px solid #b8dffc' }} />
            </Grid>
            <Grid item xs={12} md={12}>
                <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2 }}>
                    <Typography variant="h5">Auto Execute</Typography>
                    {/* <FormControl size='small' fullWidth>
                        <InputLabel id="autorun">Auto Execute</InputLabel>
                        <Select
                            labelId="autorun"
                            id="autorun"
                            value={commandIndex}
                            label="Auto Execute"
                            onChange={e => setCommandIndex(e.target.value)}
                        >
                            {listCommands()}
                        </Select>
                    </FormControl> */}
                    <Box sx={{ flexGrow: 1 }}>
                        <Button
                            variant={`${isAutoExecuting ? "outlined" : "contained"}`}
                            color={"primary"}
                            onClick={() => execute()}
                            disabled={!autorun}
                            fullWidth
                        >
                            Execute
                        </Button>
                    </Box>
                </Box>

                {!autorun ?
                    <Alert severity="error">{`Autorun NOT supported. Check if hwautorun.json exists in the robot.`}</Alert>
                    :
                    <Box sx={{ width: '100%', p: 1, my: 1 }}>
                        <Stepper activeStep={autoExecuteIndex} alternativeLabel>
                            {autorun.map((item, index) => {
                                const itemProps = {};
                                DEBUG_INFO && console.log(`autoExecuteIndex:${autoExecuteIndex} index:${index} error:${errorIndex}`);
                                if (index === errorIndex) {
                                    itemProps.error = true;
                                    itemProps.optional = (
                                        <Typography variant="caption" color="error"><LocalFireDepartmentIcon /></Typography>
                                    );
                                } else if (index === autoExecuteIndex && index !== errorIndex) {
                                    itemProps.optional = (
                                        <Typography variant="caption" color="primary"><DirectionsRunIcon /></Typography>
                                    );
                                } else {
                                    itemProps.optional = undefined;
                                }

                                return (
                                    <Step key={index}>
                                        <Tooltip title={item.command}>
                                            <StepLabel {...itemProps}>
                                                {item.title}
                                            </StepLabel>
                                        </Tooltip>
                                    </Step>
                                );
                            })}
                        </Stepper>
                    </Box>
                }
            </Grid>
            <Grid item xs={12} md={12}>
                <Divider sx={{ my: 1, border: '2px solid #b8dffc' }} />
                {/* <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1 }}>
                    <FormControl size='small' fullWidth>
                        <InputLabel id="commandType">Command Type</InputLabel>
                        <Select
                            labelId="commandType"
                            id="commandType"
                            value={commandType}
                            label="Command Type"
                            onChange={e => setCommandType(e.target.value)}
                        >
                            <MenuItem value="on">Turn On</MenuItem>
                            <MenuItem value="off">Turn Off</MenuItem>
                            <MenuItem value="shell">Shell Command</MenuItem>
                        </Select>
                    </FormControl>
                    <Button
                        variant={"contained"}
                        color={"warning"}
                        onClick={() => sendToServer()}>
                        Send
                    </Button>
                    <Button
                        variant={"contained"}
                        color={"warning"}
                        onClick={() => sendToServer()}>
                        Restart
                    </Button>
                </Box>

                {commandType === 'shell' &&
                    <TextField
                        label="DATA"
                        onChange={e => setData(e.target.value)}
                        value={data}
                        size="small"
                    />
                } */}

                <Box sx={{ flexGrow: 1, position: 'relative', width: '100%', minHeight: '5rem' }}>
                    <>
                        {response &&
                            <Box sx={{ display: 'flex', width: '100%', justifyContent: 'end' }}>
                                <Typography variant="body2" color="blue">{response}</Typography>
                                {/* <TextField
                                    id="result"
                                    multiline
                                    disabled={isWaiting}
                                    rows={15}
                                    fullWidth
                                    label="Result"
                                    value={response}
                                    size="small"
                                /> */}
                            </Box>
                        }
                        {isWaiting &&
                            <Box sx={{ position: 'absolute', bgcolor: 'yellow', width: '100%', height: '100%', border: '3px solid red' }}>
                            </Box>
                        }
                    </>
                </Box>
            </Grid>
        </Grid>

        <Backdrop
            sx={(theme) => ({ color: '#fff', zIndex: theme.zIndex.drawer + 1 })}
            open={isAutoExecuting}
            onClick={() => console.log(`backdrop clicked`)}>
            <CircularProgress color="inherit" />
        </Backdrop>
    </Box>);
}

const DEBUG = true;
const DEBUG_INFO = false;