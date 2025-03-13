import { useState } from 'react';
// mui
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Box, Button, Card, Collapse, FormControl, Grid, IconButton, InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material';
// redux 
import { getRobotList, setAlertMessage, setCurrentRobotById } from '../../redux/slices/robot';
import { loadMapById } from '../../redux/slices/site';
import { useDispatch, useSelector } from 'react-redux';
import axios from '../../util/axios';
import EditMapInfo from './EditMapInfo';

// ----------------------------------------------------------------------

const STYLE_BOX = {
    background: 'white',
    display: 'flex',
    flexDirection: 'column',
    p: 2,
    position: 'relative',
    width: '100%',// { xs: '100%', md: '70%' },
    borderRadius: 2,
    maxHeight: '100%',
    overflowY: 'auto',
}

export default function EditRobotInfo({ defaultOpen }) {
    const { currentRobot, supportedRobotTypeList } = useSelector(state => state.robot);

    const dispatch = useDispatch();

    const [robotId,] = useState(currentRobot.robotId);
    const [robotName, setRobotName] = useState(currentRobot.robotName);
    const [manipulatorType, setManipulatorType] = useState(currentRobot.manipulatorType || 'N/A');
    const [mapId,] = useState(currentRobot.robotMapId);

    const [isChanging, setIsChanging] = useState(false);
    const [showMapEditor, setShowMapEditor] = useState(defaultOpen);

    const onChange = (func) => {
        setIsChanging(true);
        func();
    }

    const onReset = () => {
        setRobotName(currentRobot.robotName);
        setManipulatorType(currentRobot.manipulatorType);
        setIsChanging(false);
    }

    const onSubmit = async (robot) => {
        try {
            let data = { ...robot };

            const formData = new FormData();
            formData.append('file', robot.photoURL);

            const r = await axios.post(`/upload_map/${robot.photoURL.path}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            })

            if (r.status === 200) {
                console.log(`map uploaded ${robot.photoURL.path}`);
                data.mapFilename = `${robot.photoURL.path}`;
            } else {
                console.error(`failed to upload map`);
            }

            data.mapUiSwapXY = robot.mapUiSwapXY === 'true';
            data.mapUiFlipX = robot.mapUiFlipX === 'true';
            data.mapUiFlipY = robot.mapUiFlipY === 'true';

            const response = await axios.post('/api/robots/update', {
                robot: data,
            });
            if (response.status === 200) {
                dispatch(getRobotList());
                dispatch(setCurrentRobotById(robot.robotId));
                dispatch(loadMapById(robot.robotMapId));
                dispatch(setAlertMessage(`Robot updated`));
            } else {
                throw new Error(`failed to edit robot`);
            }
        } catch (error) {
            console.error(error);
            // enqueueSnackbar('Failed to update!');
        }
    };

    const onUpdateRobotMapId = async (mapId) => {
        try {
            const data = {
                robotId: currentRobot.robotId,
                robotName: currentRobot.robotName,
                manipulatorType: currentRobot.manipulatorType,
                robotMapId: mapId,
                isChangingMap: true
            }
            console.log(`/robots/update`, data);
            const response = await axios.post('/api/robots/update', {
                robot: data,
            });

            if (response.status === 200) {
                dispatch(setAlertMessage(`Robot map has been updated to ${mapId}`));
            } else {
                throw new Error(`failed to edit robot`);
            }
        } catch (error) {
            console.error(error);
        }
    }

    return (<>
        <Box>
            <Grid container spacing={3}>
                <Grid item xs={12} md={12}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant='h4'>Robot Attribute</Typography>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <Button
                                variant='contained'
                                color='primary'
                                onClick={onSubmit}
                                disabled={!isChanging}>
                                UPDATE
                            </Button>
                            {isChanging &&
                                <Button
                                    variant='contained'
                                    color='warning'
                                    onClick={onReset}>
                                    RESET
                                </Button>
                            }
                        </Box>
                    </Box>
                </Grid>
                <Grid item xs={12} md={12}>
                    <Card sx={{ p: 3 }}>
                        <Box
                            rowGap={3}
                            columnGap={2}
                            display="grid"
                            gridTemplateColumns={{
                                xs: 'repeat(1, 1fr)',
                                sm: 'repeat(2, 1fr)',
                            }}
                        >
                            <TextField
                                label={'robotId'}
                                value={robotId}
                                disabled
                                size="small"
                            />
                            <TextField
                                label={'robotName'}
                                onChange={e => onChange(() => setRobotName(e.target.value))}
                                value={robotName}
                                size="small"
                            />

                            {supportedRobotTypeList &&
                                <FormControl size='small' fullWidth>
                                    <InputLabel id="manipulator-type">Manipulator Type</InputLabel>
                                    <Select
                                        labelId="manipulator-type"
                                        id="manipulator-type"
                                        value={manipulatorType}
                                        label="Manipulator Type"
                                        onChange={e => onChange(() => setManipulatorType(e.target.value))}>
                                        {supportedRobotTypeList.map(type => {
                                            return <MenuItem key={type} value={type}>
                                                {`${type}`}
                                            </MenuItem>
                                        })}
                                        <MenuItem value={'N/A'}>
                                            {`-`}
                                        </MenuItem>
                                    </Select>
                                </FormControl>
                            }

                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, justifyContent: 'space-between' }}>
                                <TextField
                                    sx={{ flexGrow: 1 }}
                                    label={'Current Map ID'}
                                    value={mapId}
                                    disabled
                                    size="small"
                                />
                                <IconButton
                                    sx={{ fontSize: 2 }}
                                    color="warning"
                                    onClick={() => setShowMapEditor(p => !p)}>
                                    {showMapEditor ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                </IconButton>
                            </Box>
                        </Box>
                    </Card>
                </Grid>
            </Grid>
        </Box>
        <Box sx={{ mb: 2 }}>
            <Collapse in={showMapEditor}>
                <EditMapInfo sx={STYLE_BOX} onUpdateRobotMapId={onUpdateRobotMapId} />
            </Collapse>
        </Box>
    </>);
}
