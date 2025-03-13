/* eslint-disable no-unused-vars */
import { Fragment, useEffect, useState } from 'react';
// @mui
import AddCircleIcon from '@mui/icons-material/AddCircle';
import FormatShapesIcon from '@mui/icons-material/FormatShapes';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import {
    Box,
    Button,
    Chip,
    Divider,
    FormControl,
    Grid,
    IconButton,
    InputLabel,
    MenuItem,
    Popover,
    Select,
    TextField,
    Tooltip,
    Typography
} from '@mui/material';
// redux
// import { createAction, deleteAction, updateAction } from '../../redux/slices/site';
import { useDispatch, useSelector } from 'react-redux';
import { setTicket } from '../../redux/slices/robot';
// component
import { DESTINATION, SUPERVISOR } from '../../config-app';
import { VDA_SCHEME, VDA_ACTION } from '../../protocol/vda5050/config-vda';

// ----------------------------------------------------------------------

const BlockingType = {
    NONE: "NONE",
    SOFT: "SOFT",
    HARD: "HARD"
}

const CREATE_NEW = 'Create New';

export default function ActionTemplateEditor() {
    const { currentMap, actionList } = useSelector(state => state.site);

    const dispatch = useDispatch();

    const [id, setId] = useState(undefined);
    const [actionType, setActionType] = useState(actionList ? actionList[0]?.actionType : VDA_ACTION.NAVIGATE);
    const [blockingType, setBlockingType] = useState(BlockingType.NONE);
    const [params, setParams] = useState([{ key: '', value: '' }]);
    const [selectedAction, setSelectedAction] = useState(undefined);

    const [candidateActionType, setCandidateActionType] = useState('');

    const [anchorEl, setAnchorEl] = useState(null);

    const open = Boolean(anchorEl);

    const handleClose = () => {
        setAnchorEl(null);
    };

    useEffect(() => {
        if (actionList && actionList[0]) {
            setId(actionList[0].id);
        } else {
            setId(CREATE_NEW);
        }
    }, [actionList]);

    useEffect(() => {
        if (selectedAction) {
            const m = selectedAction;
            setId(m.id);
            setActionType(m.actionType);
            setBlockingType(m.blockingType);

            let actionParameters;
            if (m.actionParameters) {
                actionParameters = JSON.parse(m.actionParameters);
            }
            if (!actionParameters || actionParameters.length < 1) {
                actionParameters = [{ key: '', value: '' }]
            }
            setParams(actionParameters);
        }
    }, [selectedAction]);

    const onChangeId = (e) => {
        try {
            if (e.target.value !== CREATE_NEW) {
                setSelectedAction(actionList.filter(m => m.id === e.target.value)[0]);
            } else {
                setSelectedAction({
                    id: CREATE_NEW,
                    actionType: 'action',
                    blockingType: BlockingType.NONE,
                });
            }
        } catch (err) {
            console.error(err);
        }
    }

    const onCreate = () => {
        const trimParams = params.filter(p => p.key !== '' && p.value !== '');
        const action = {
            actionType: candidateActionType,
            blockingType,
            actionParameters: JSON.stringify(trimParams)
        }

        //     dispatch(createAction(action, currentMap.mapId));
    }

    const onSave = () => {
        const trimParams = params.filter(p => p.key !== '' && p.value !== '');
        const action = {
            id,
            actionType,
            blockingType,
            actionParameters: JSON.stringify(trimParams)
        }

        // dispatch(updateAction(action, currentMap.mapId));
    }

    const onDelete = () => {
        try {
            // dispatch(deleteAction(id));
            setSelectedAction(actionList[0]);
        } catch (err) {
            console.error(err);
        }
    }

    const onInstantAction = () => {
        try {
            const trimParams = params.filter(p => p.key !== '' && p.value !== '');
            const action = {
                actionType: actionType,
                blockingType,
                actionParameters: JSON.stringify(trimParams)
            }
            console.log(`onInstantAction`, action)
            dispatch(setTicket({
                to: DESTINATION.ROBOT,
                topic: SUPERVISOR.SET_VDA5050,
                data: {
                    schema: VDA_SCHEME.INSTANT_ACTIONS,
                    actions: [action],
                    fromWebApp: true
                }
            }));
        } catch (err) {
            console.error(err);
        }
    }

    const handleKeyChange = (index, event) => {
        const newParams = [...params];
        newParams[index].key = event.target.value;
        setParams(newParams);
    }

    const handleValueChange = (index, event) => {
        const newParams = [...params];
        newParams[index].value = event.target.value;
        setParams(newParams);
    }

    const handleAddRow = () => {
        setParams([...params, { key: '', value: '' }]);
    }

    const handleRemoveRow = (index) => {
        if (params.length > 1) {
            const newParams = params.filter((_, i) => i !== index);
            setParams(newParams);
        }
    }

    return (<>
        <Tooltip title="Action Template Editor">
            <IconButton
                color="secondary"
                onClick={(event) => setAnchorEl(event.currentTarget)}
                id="basic-button"
                aria-controls={open ? 'basic-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={open ? 'true' : undefined} >
                <FormatShapesIcon />
            </IconButton>
        </Tooltip >

        <Popover
            id={"basic-menu"}
            open={open}
            anchorEl={anchorEl}
            onClose={handleClose}
            anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left',
            }}
        >
            <Box sx={{
                p: 1,
                m: 1,
                // my: 3,
                width: { xs: '98%', md: '50%' },
                bgcolor: 'white',
                borderRadius: 2,
                position: 'relative',
            }}>
                <Typography
                    variant="h5"
                    color={"#4287f5"}
                    sx={{ textAlign: 'center', fontFamily: "'Public+Sans', sans-serif" }}
                >
                    Action Template Editor
                </Typography>
                <Box sx={{ p: 2, border: '3px solid #4287f5', m: 2, borderRadius: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography
                        variant="body"
                        color={"#4287f5"}
                        sx={{ textAlign: 'center', fontFamily: "'Public+Sans', sans-serif" }}
                    >
                        Selecte template or create new one
                    </Typography>
                    <FormControl sx={{ minWidth: "10rem", width: "auto" }} size="small">
                        <InputLabel id="select00-label">ID</InputLabel>
                        <Select
                            labelId="select00-label"
                            id="select00"
                            value={id}
                            size="small"
                            onChange={onChangeId}
                        >
                            <MenuItem key={CREATE_NEW} value={CREATE_NEW}>{CREATE_NEW}</MenuItem>
                            {actionList?.map(m => <MenuItem key={m.id} value={m.id}>{`${m.id} ${m.actionType}`}</MenuItem>)}
                        </Select>
                    </FormControl>
                    <Divider sx={{ my: 2 }} ><Chip label={'Template'} /></Divider>

                    <Box sx={{ p: 2, display: 'flex', flexDirection: 'row', gap: 2, flexWrap: 'wrap' }}>
                        {id !== CREATE_NEW ?
                            <FormControl sx={{ minWidth: "20rem", width: "auto" }} size="small">
                                <InputLabel id="select01-label">Action Type</InputLabel>
                                <Select
                                    labelId="select01-label"
                                    id="select01"
                                    value={actionType}
                                    size="small"
                                    onChange={e => setSelectedAction(actionList?.filter(m => m.actionType === e.target.value)[0])}
                                >
                                    {actionList?.map(m => <MenuItem key={m.id} value={m.actionType}>{`${m.actionType}`}</MenuItem>)}
                                </Select>
                            </FormControl>
                            :
                            <>
                                <TextField
                                    label={`New Action Type`}
                                    value={candidateActionType}
                                    onChange={e => setCandidateActionType(e.target.value)}
                                    size="small"
                                />
                            </>
                        }

                        <FormControl sx={{ minWidth: "10rem", width: "auto" }} size="small">
                            <InputLabel id="select02-label">Blocking Type</InputLabel>
                            <Select
                                labelId="select02-label"
                                id="select02"
                                value={blockingType}
                                size="small"
                                onChange={e => setBlockingType(e.target.value)}
                            >
                                {["NONE", "SOFT", "HARD"].map(m => <MenuItem key={m} value={m}>{`${m}`}</MenuItem>)}
                            </Select>
                        </FormControl>
                    </Box>

                    <Divider sx={{ my: 1 }} ><Chip label={`🧐 Action Parameters`} color='info' /></Divider>

                    <Grid container spacing={2}>
                        {params.map((param, index) => {
                            return <Fragment key={index}>
                                <Grid item xs={5}>
                                    <TextField
                                        label={`Key ${index + 1}`}
                                        value={param.key}
                                        onChange={e => handleKeyChange(index, e)}
                                        fullWidth
                                    />
                                </Grid>
                                <Grid item xs={5}>
                                    <TextField
                                        label={`Value ${index + 1}`}
                                        value={param.value}
                                        onChange={e => handleValueChange(index, e)}
                                        fullWidth
                                    />
                                </Grid>
                                <Grid item xs={2}>
                                    <IconButton
                                        color='primary'
                                        variant='contained'
                                        onClick={() => handleAddRow()} >
                                        <AddCircleIcon />
                                    </IconButton>
                                    <IconButton
                                        color='primary'
                                        variant='contained'
                                        onClick={() => handleRemoveRow(index)} >
                                        <RemoveCircleIcon />
                                    </IconButton>
                                </Grid>
                            </Fragment>
                        })}
                    </Grid>

                    <Divider sx={{ my: 2 }} />

                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', alignItems: 'center', px: 10 }}>
                        {id === CREATE_NEW ?
                            <Button
                                color="primary"
                                variant='contained'
                                onClick={onCreate}>
                                CREATE
                            </Button>
                            :
                            <>
                                <Button
                                    color="primary"
                                    variant='contained'
                                    onClick={onSave}>
                                    UPDATE
                                </Button>
                                <Button
                                    color="error"
                                    variant='contained'
                                    onClick={onDelete}>
                                    DELETE
                                </Button>
                            </>
                        }
                        <Button
                            color="primary"
                            variant='contained'
                            onClick={onInstantAction}>
                            INSTANT ACTION
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Popover>
    </>);
}