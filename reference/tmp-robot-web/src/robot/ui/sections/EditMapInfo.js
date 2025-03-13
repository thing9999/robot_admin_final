import { useCallback, useEffect, useState } from 'react';
// @mui
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { Box, Button, Card, FormControl, Grid, InputLabel, MenuItem, Select, TextField, Tooltip, Typography } from '@mui/material';
// redux 
import { useDispatch, useSelector } from 'react-redux';
import { setAlertMessage } from '../../redux/slices/robot';
import { loadMapById } from '../../redux/slices/site';
// component
import axios from '../../util/axios';

export default function EditMapInfo({
    onUpdateRobotMapId,
    ...props
}) {
    const { currentRobot } = useSelector(state => state.robot);

    const dispatch = useDispatch();

    const [mapList, setMapList] = useState(undefined);

    const [selectedMapId, setSelectedMapId] = useState(undefined);
    const [mapId, setMapId] = useState('');
    const [version, setVersion] = useState('');
    const [width, setWidth] = useState(0);
    const [height, setHeight] = useState(0);
    const [originX, setOriginX] = useState(0);
    const [originY, setOriginY] = useState(0);
    const [resolution, setResolution] = useState(0);
    const [uiInitialZoom, setUiInitialZoom] = useState(0);
    const [uiInitialPanX, setUiInitialPanX] = useState(0);
    const [uiInitialPanY, setUiInitialPanY] = useState(0);
    const [uiIconScale, setUiIconScale] = useState(0);
    const [uiFlipY, setUiFlipY] = useState(false);
    const [uiSwapXY, setUiSwapXY] = useState(false);
    const [filename, setFilename] = useState('');

    const [isChanging, setIsChanging] = useState(false);

    const getData = () => {
        console.log(uiFlipY)
        return {
            mapId: parseInt(mapId),
            version,
            width: parseInt(width),
            height: parseInt(height),
            originX: parseFloat(originX),
            originY: parseFloat(originY),
            resolution: parseFloat(resolution),
            uiInitialPanX: parseInt(uiInitialPanX),
            uiInitialPanY: parseInt(uiInitialPanY),
            uiIconScale: parseFloat(uiIconScale),
            uiFlipY,
            uiSwapXY,
            filename,
        }
    }

    const onChange = (func) => {
        setIsChanging(true);
        func();
    }

    const onReset = () => {
        reset(selectedMapId);
        setIsChanging(false);
    }

    const onUpdate = async () => {
        try {
            const mapData = getData();

            // if (robot.photoURL) {
            //     const formData = new FormData();
            //     formData.append('file', robot.photoURL);

            //     const r = await axios.post(`/upload_map/${robot.photoURL.path}`, formData, {
            //         headers: { 'Content-Type': 'multipart/form-data' },
            //     })

            //     if (r.status === 200) {
            //         console.log(`map uploaded ${robot.photoURL.path}`);
            //         data.mapFilename = `${robot.photoURL.path}`;
            //     } else {
            //         console.error(`failed to upload map`);
            //     }
            // }

            console.log(`map data`, mapData)

            const response = await axios.post('/api/maps/update', {
                map: mapData,
            });
            if (response.status === 200) {
                dispatch(loadMapById(mapId));
                dispatch(setAlertMessage(`Map updated`));
            } else {
                throw new Error(`failed to edit robot`);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const onDelete = () => {
        window.alert('Under construction')
    }

    const reset = useCallback((mapId) => {
        const data = mapList.filter(m => m.mapId === mapId)[0];
        console.log(`selectedMapId changed to ${mapId}`, data);
        setMapId(data.mapId);
        setVersion(data.version || '');
        setWidth(data.width || 0);
        setHeight(data.height || 0);
        setOriginX(data.originX || 0);
        setOriginY(data.originY || 0);
        setResolution(data.resolution || 0);
        setUiInitialZoom(data.uiInitialZoom || 0);
        setUiInitialPanX(data.uiInitialPanX || 0);
        setUiInitialPanY(data.uiInitialPanY || 0);
        setUiIconScale(data.uiIconScale || 0);
        setUiFlipY(data.uiFlipY);
        setUiSwapXY(data.uiSwapXY);
        setFilename(data.filename || '');
    }, [mapList]);

    useEffect(() => {
        if (selectedMapId) {
            reset(selectedMapId);
        }
    }, [selectedMapId, reset]);

    useEffect(() => {
        const getMapList = async () => {
            const response = await axios.get('/api/maps');
            setMapList(response.data.maps);
            setSelectedMapId(currentRobot.robotMapId);
        }
        getMapList();
        //eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <Box sx={{
            ...props.sx,
            background: '#fcf2d7',
        }}>
            <Grid container spacing={3}>
                <Grid item xs={12} md={12}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', p: 2 }}>
                        <Typography variant='h5'>Map Attribute</Typography>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            {onUpdateRobotMapId && <Button
                                variant='contained'
                                color='primary'
                                onClick={() => onUpdateRobotMapId(selectedMapId)}
                                disabled={selectedMapId === currentRobot.robotMapId}>
                                APPLY TO ROBOT
                            </Button>
                            }
                            <Button
                                variant='contained'
                                color='primary'
                                onClick={onUpdate}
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
                    <Card sx={{ p: 3, bgcolor: 'rgba(255,255,255,0.5)' }}>
                        <Box
                            rowGap={3}
                            columnGap={2}
                            display="grid"
                            gridTemplateColumns={{
                                xs: 'repeat(1, 1fr)',
                                sm: 'repeat(2, 1fr)',
                            }}>
                            {mapList &&
                                <FormControl size='small' fullWidth>
                                    <InputLabel id="mapId">Site</InputLabel>
                                    <Select
                                        labelId="mapId"
                                        id="mapId"
                                        value={selectedMapId}
                                        label="Map ID"
                                        onChange={e => onChange(() => setSelectedMapId(e.target.value))}>
                                        {mapList.map((map) => (
                                            <MenuItem key={map.mapId} value={map.mapId}>
                                                {`${map.branch}${map.building}  ${map.floor}`}
                                            </MenuItem>
                                        ))
                                        }
                                    </Select>
                                </FormControl>
                            }

                            <TextField
                                label={'Map ID'}
                                value={mapId}
                                disabled
                                size="small"
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 3, justifyContent: 'space-between' }}>
                                <TextField
                                    label={'Version'}
                                    onChange={e => onChange(() => setVersion(e.target.value))}
                                    value={version}
                                    size="small"
                                />
                                <TextField
                                    label={'Width'}
                                    onChange={e => onChange(() => setWidth(e.target.value))}
                                    value={width}
                                    size="small"
                                />
                                <TextField
                                    label={'Height'}
                                    onChange={e => onChange(() => setHeight(e.target.value))}
                                    value={height}
                                    size="small"
                                />
                            </Box>
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 3, justifyContent: 'space-between' }}>
                                <TextField
                                    label={'Origin X'}
                                    onChange={e => onChange(() => setOriginX(e.target.value))}
                                    value={originX}
                                    size="small"
                                />
                                <TextField
                                    label={'Origin Y'}
                                    onChange={e => onChange(() => setOriginY(e.target.value))}
                                    value={originY}
                                    size="small"
                                />
                                <TextField
                                    label={'Resolution'}
                                    onChange={e => onChange(() => setResolution(e.target.value))}
                                    value={resolution}
                                    size="small"
                                />
                            </Box>
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 3, justifyContent: 'space-between' }}>
                                <TextField
                                    label={'Zoom'}
                                    onChange={e => onChange(() => setUiInitialZoom(e.target.value))}
                                    value={uiInitialZoom}
                                    size="small"
                                />
                                <TextField
                                    label={'Pan X'}
                                    onChange={e => onChange(() => setUiInitialPanX(e.target.value))}
                                    value={uiInitialPanX}
                                    size="small"
                                />
                                <TextField
                                    label={'Pan Y'}
                                    onChange={e => onChange(() => setUiInitialPanY(e.target.value))}
                                    value={uiInitialPanY}
                                    size="small"
                                />
                            </Box>
                            <Box sx={{ display: 'flex', gap: 3, justifyContent: 'space-between' }}>
                                <Box flexGrow={1}>
                                    <TextField
                                        label={'Icon Scale'}
                                        onChange={e => onChange(() => setUiIconScale(e.target.value))}
                                        value={uiIconScale}
                                        size="small"
                                    />
                                </Box>
                                <Box flexGrow={1}>
                                    <FormControl size='small' fullWidth>
                                        <InputLabel id="flipy">Flip Y</InputLabel>
                                        <Select
                                            labelId="flipy"
                                            id="flipy"
                                            value={uiFlipY}
                                            label="Flip Y"
                                            onChange={e => onChange(() => setUiFlipY(e.target.value))}>
                                            <MenuItem value={true}>T</MenuItem>
                                            <MenuItem value={false}>F</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Box>
                                <Box flexGrow={1}>
                                    <Tooltip title="Swap XY">
                                        <FormControl size='small' fullWidth>
                                            <InputLabel id="swap">Swap XY</InputLabel>
                                            <Select
                                                labelId="swap"
                                                id="swap"
                                                value={uiSwapXY}
                                                label="Swap XY"
                                                onChange={e => onChange(() => setUiSwapXY(e.target.value))}>
                                                <MenuItem value={true}>T</MenuItem>
                                                <MenuItem value={false}>F</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </Tooltip>
                                </Box>
                            </Box>
                            <TextField
                                label={'Filename'}
                                onChange={e => onChange(() => setFilename(e.target.value))}
                                value={filename}
                                size="small"
                            />
                            <Box>
                                {filename && <img src={`http://localhost:8444/map/${filename}`} style={{ width: '100%' }} alt='map' />}
                            </Box>
                        </Box>
                    </Card>
                </Grid>
            </Grid>
            <Grid item xs={12} md={12}>
                <Box sx={{ py: 1 }}>
                    <Button
                        fullWidth
                        variant='contained'
                        color="error"
                        onClick={() => onDelete()}>
                        <DeleteForeverIcon />DELETE
                    </Button>
                </Box>
            </Grid>
        </Box>
    );
}
