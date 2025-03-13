import { Fragment, useEffect, useState } from 'react';
// @mui
import AddCircleIcon from '@mui/icons-material/AddCircle';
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
    Modal,
    Select,
    TextField,
    Typography
} from '@mui/material';
// redux
import { useSelector } from 'react-redux';
// component
import CloseButton from '../../ui/component/CloseButton';
import uuidv4 from '../../util/uuidv4';
import { ROLE } from '../core/config-fabric-vda';
import { VDA_ACTION } from '../../protocol/vda5050/config-vda';

// ----------------------------------------------------------------------

const BlockingType = {
    NONE: "NONE",
    SOFT: "SOFT",
    HARD: "HARD"
}

export default function SchedulerActionEditor({
    parent,
    action,
    isNew = false,
    onCreate,
    onUpdate,
    onDelete,
    onCancel,
}) {
    const { actionList } = useSelector(state => state.site);

    const [actionId, setActionId] = useState('action-id');
    const [actionType, setActionType] = useState(actionList ? actionList[0].actionType : VDA_ACTION.NAVIGATE);
    const [blockingType, setBlockingType] = useState(BlockingType.NONE);
    const [params, setParams] = useState([]);
    const [selectedAction, setSelectedAction] = useState(undefined);
    const [showActionEditor, setShowActionEditor] = useState(isNew || false);

    useEffect(() => {
        if (action) {
            setSelectedAction(action);
        } else {
            setSelectedAction({
                actionId: `${uuidv4('action-xxxxxx')}`,
                actionType: actionList ? actionList[0].actionType : VDA_ACTION.NAVIGATE,
                blockingType: BlockingType.NONE,
            })
        }
    }, [action, actionList, isNew]);

    useEffect(() => {
        if (selectedAction) {
            const m = selectedAction;
            if (m.actionId) {
                setActionId(m.actionId);
            }
            setActionType(m.actionType);
            setBlockingType(m.blockingType);

            let actionParameters;
            if (m.actionParameters) {
                actionParameters = Array.isArray(m.actionParameters) ? m.actionParameters : JSON.parse(m.actionParameters);
            }
            if (!actionParameters || actionParameters.length < 1) {
                actionParameters = [{ key: '', value: '' }]
            }
            setParams(actionParameters);
        }
    }, [selectedAction]);

    const getAction = () => {
        const trimParams = params.filter(p => p.key !== '' && p.value !== '');
        const action = {
            actionId,
            actionType,
            blockingType,
            actionParameters: JSON.stringify(trimParams)
        }
        return action;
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

    useEffect(() => {
        if (isNew) {
            setShowActionEditor(true);
        }
    }, [isNew]);

    const onClose = () => {
        setShowActionEditor(false);
        onCancel && onCancel();
    }

    return (<>
        <Chip
            label={`[${actionId}] ${actionType}`}
            onClick={() => setShowActionEditor(p => !p)} />

        <Modal
            open={showActionEditor}
            onClose={onClose}
            aria-labelledby={`Settings`}
            aria-describedby={`settings`}
        >
            <Box sx={{ p: 2, m: 2, my: 3, bgcolor: 'white', borderRadius: 2 }}>
                <Typography
                    variant="h5"
                    color={"#4287f5"}
                    sx={{ textAlign: 'center', fontFamily: "'Public+Sans', sans-serif" }}
                >
                    Action Editor
                </Typography>

                {parent && <Typography variant='body2'>{`Action of ${parent.role === ROLE.EDGE ? 'Edge ' : 'Node '}-${parent.id}  [SequenceID: ${parent.sequenceId}]`}</Typography>}

                <Box sx={{ p: 2, border: '3px solid #4287f5', m: 2, borderRadius: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ p: 2, display: 'flex', flexDirection: 'row', gap: 2, flexWrap: 'wrap' }}>
                        <TextField
                            label={`Action ID`}
                            value={actionId}
                            onChange={(e) => setActionId(e.target.value)}
                            disabled={!isNew}
                            size="small"
                        />

                        {actionList &&
                            <FormControl sx={{ minWidth: "20rem", width: "auto" }} size="small">
                                <InputLabel id="select01-label">Action Type</InputLabel>
                                <Select
                                    labelId="select01-label"
                                    id="select01"
                                    value={actionType}
                                    size="small"
                                    onChange={e => setSelectedAction(actionList.filter(m => m.actionType === e.target.value)[0])}
                                >
                                    {actionList.map(m => <MenuItem key={m.id} value={m.actionType}>{`${m.actionType}`}</MenuItem>)}
                                </Select>
                            </FormControl>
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
                    </Box >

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
                        {isNew ?
                            <Button
                                color="primary"
                                variant='contained'
                                onClick={() => onCreate(getAction())}>
                                CREATE
                            </Button> :
                            <>
                                <Button
                                    color="primary"
                                    variant='contained'
                                    onClick={() => {
                                        onUpdate(getAction(), parent);
                                        setShowActionEditor(false);
                                    }}>
                                    UPDATE
                                </Button>
                                <Button
                                    color="error"
                                    variant='contained'
                                    onClick={() => {
                                        onDelete(getAction(), parent);
                                        setShowActionEditor(false);
                                    }}>
                                    DELETE
                                </Button>
                            </>
                        }
                    </Box>
                </Box >
                <CloseButton onClose={onClose} />
            </Box >
        </Modal>
    </>);
}
