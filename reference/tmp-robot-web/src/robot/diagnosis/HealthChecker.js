import { useEffect, useRef, useState } from "react";
// mui
import { Box, Chip, Divider, FormControl, FormControlLabel, FormGroup, IconButton, InputLabel, MenuItem, Modal, Select, Stack, Switch, TextField, Tooltip, Typography } from '@mui/material';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
// redux
import { useSelector } from 'react-redux';
// component
import CloseButton from "../ui/component/CloseButton";
import HealthCheckerNet from './HealthCheckerNet';
import HealthCheckerRobot from './HealthCheckerRobot';
import HealthCheckerRos from './HealthCheckerRos';

const HEARTBEAT_TIMEOUT = 10000;

export default function HealthChecker({ showDetail = false, showUpdateSetting = false }) {
    const { heartbeat } = useSelector(state => state.ros);

    const heartbeatTimerRef = useRef();
    const isHeartbeatReceived = useRef(false);

    const [show, setShow] = useState(showDetail);
    const [showController, setShowController] = useState(false);

    const [rosItem, setRosItem] = useState(undefined);

    const [nodeList, setNodeList] = useState(undefined);
    const [selectedNode, setSelectedNode] = useState("none");
    const [nodeKey, setNodeKey] = useState('');
    const [nodeValue, setNodeValue] = useState('');

    const [heartbeatLost, setHeartbeatLost] = useState(true);

    useEffect(() => {
        if (!heartbeatTimerRef.current) {
            heartbeatTimerRef.current = setInterval(() => {
                if (!isHeartbeatReceived.current) {
                    setHeartbeatLost(true);
                } else {
                    isHeartbeatReceived.current = false;
                }
            }, HEARTBEAT_TIMEOUT);
        }
        return () => {
            clearInterval(heartbeatTimerRef.current);
            heartbeatTimerRef.current = null;
        }
    }, []);

    useEffect(() => {
        isHeartbeatReceived.current = true;
        setHeartbeatLost(false);
    }, [heartbeat]);

    useEffect(() => {
        const updateNodeList = () => {
            const r = Object.values(rosItem).map((item, key) => (
                item.name && <MenuItem key={key} value={item.name}>{item.name}</MenuItem>
            ))
            setNodeList(r);
        }

        rosItem && updateNodeList();
    }, [rosItem]);

    return (<>
        <Box sx={{ display: "flex" }}>
            <Tooltip title={`Diagnosis`}>
                <IconButton
                    color={`${heartbeatLost ? 'warning' : 'secondary'}`}
                    onClick={() => setShow(!show)}>
                    <MonitorHeartIcon />
                </IconButton>
            </Tooltip>

            {showUpdateSetting &&
                <FormGroup sx={{ mx: 2 }}>
                    <FormControlLabel control={<Switch checked={showController} onChange={() => setShowController(!showController)} />} label="Update Settings" />
                </FormGroup>
            }
        </Box>

        <Modal
            open={show}
            onClose={() => setShow(false)}
            aria-labelledby={`Diagnosis`}
            aria-describedby={`Diagnosis`}
            sx={{ height: '100%', overflowY: 'auto' }}
        >
            <Box sx={{
                m: 2, p: 2, bgcolor: 'white', borderRadius: 2,
                display: 'flex', flexDirection: 'column', gap: 1
            }}>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                    <Typography variant='h4'>Diagnosis</Typography>
                    <Typography
                        variant='caption'
                        color={`${heartbeatLost ? 'error' : 'primary'}`}>
                        {` Last updated at ${new Date()}`}
                    </Typography>
                    {heartbeatLost && <Typography
                        variant='caption'
                        color={`error`}>
                        {`🚨 NO HEARTBEAT!`}
                    </Typography>
                    }
                </Box>


                <Divider textAlign="center"><Chip label='Robot Web-app' /></Divider>
                <HealthCheckerNet />

                <Divider textAlign="center"><Chip label='RobotApp' /></Divider>
                <HealthCheckerRobot heartbeat={heartbeat} callback={item => setRosItem(item)} />
                <Typography variant='caption'>{` last updated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`}</Typography>

                <Divider textAlign="center"><Chip label='ROS' /></Divider>
                <HealthCheckerRos rosItem={rosItem} />

                <CloseButton onClose={() => setShow(false)} />
            </Box>
        </Modal >

        {showController &&
            <Box sx={{ position: "fixed", p: '0.7em', borderRadius: '10px', width: '100%', left: 0, bottom: 0, background: 'yellow' }}>
                <Stack direction="row" spacing={1}>
                    <FormControl sx={{ minWidth: "20%", width: "auto" }} size="small">
                        <InputLabel id="select02">Node</InputLabel>
                        <Select
                            labelId="select02-label"
                            id="select02"
                            label="Node"
                            value={selectedNode}
                            onChange={e => setSelectedNode(e.target.value)}
                        >
                            <MenuItem value="none">None</MenuItem>
                            {nodeList}
                        </Select>
                    </FormControl>

                    <FormControl sx={{ minWidth: "20%", width: "auto" }} size="small">
                        <TextField
                            size="small"
                            id="nodeKey"
                            label="Key"
                            value={nodeKey}
                            onChange={e => setNodeKey(e.target.value)}
                        />
                    </FormControl>

                    <FormControl sx={{ minWidth: "20%", width: "auto" }} size="small">
                        <TextField
                            size="small"
                            id="nodeValue"
                            label="Value"
                            value={nodeValue}
                            onChange={e => setNodeValue(e.target.value)}
                        />
                    </FormControl>
                </Stack>
            </Box>
        }
    </>
    )
}