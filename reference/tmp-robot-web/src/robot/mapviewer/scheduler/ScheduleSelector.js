import { useEffect, useState } from "react";
// mui
import { Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Divider, MenuItem, Select, Stack, TextField, Typography } from '@mui/material';
// redux 
import { createSchedule, deleteSchedule, updateSchedule } from "../../redux/slices/site";
import { useDispatch, useSelector } from 'react-redux';
import uuidv4 from "../../util/uuidv4";

const ScheduleSelector = ({ scheduleToSave, userId, onLoadSchedule }) => {
    const { scheduleList, currentMap } = useSelector(state => state.site);

    const dispatch = useDispatch();

    const [selectedScheduleId, setSelectedScheduleId] = useState('new');
    const [selectedSchedule, setSelectedSchedule] = useState(undefined);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState('');

    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [isAddNew, setIsAddNew] = useState(false);

    useEffect(() => {
        if (scheduleList) {
            if (selectedScheduleId !== 'new') {
                const schedule = scheduleList.filter(s => s.scheduleId === selectedScheduleId)[0];
                if (schedule) {
                    setSelectedSchedule(schedule);
                    setTitle(schedule.title || '');
                    setDescription(schedule.description || '');
                    setType(schedule.type || '');
                    onLoadSchedule(schedule);
                }
            } else {
                if (scheduleList.length > 0) {
                    setSelectedScheduleId(scheduleList[0].scheduleId);
                }
            }
        }

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedScheduleId, scheduleList, dispatch]); // onLoadSchedule

    const listSchedules = () => {
        const r = [];
        r.push(<MenuItem sx={{ color: 'green' }} key={'new'} value={'new'}>{`Create New Schedule`}</MenuItem>);
        if (scheduleList) {
            for (let i = 0; i < scheduleList.length; i++) {
                const schedule = scheduleList[i];
                r.push(<MenuItem key={schedule.scheduleId} value={schedule.scheduleId}>{`${schedule.title}`}</MenuItem>);
            }
        };
        return r;
    }

    useEffect(() => {
        const createNew = (data) => {
            const content = {
                title: title,
                type: type,
                description: description,
                createdById: userId,
                ownerMapId: currentMap.mapId,
                data
            }
            console.log(`createNew schedult to server`, content);
            dispatch(createSchedule(content, currentMap.mapId));
        }

        if (scheduleToSave) {
            if (isAddNew) {
                createNew(scheduleToSave);
            }
        }

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [scheduleToSave, dispatch]); // title, type, description, version, isAddNew

    useEffect(() => {
        if (selectedScheduleId === 'new') {
            setIsAddNew(true);
            setTitle(`${uuidv4('schedule-xxxxxx')}`);
            setDescription('Schedule');
            setType('VDA5050');
        } else {
            setIsAddNew(false);
        }
    }, [selectedScheduleId])


    const onUpdate = () => {
        if (selectedSchedule) {
            const updates = {
                scheduleId: selectedScheduleId,
                title: title,
                type: type,
                description: description,
            }
            dispatch(updateSchedule(updates, currentMap.mapId));
        }
    }

    const onDelete = () => {
        if (selectedScheduleId) {
            dispatch(deleteSchedule(selectedScheduleId, currentMap.mapId));
            setSelectedScheduleId('new');
        }
    }

    return (<>
        {selectedSchedule && <Typography variant="caption" sx={{ bgcolor: '#c4edf2', p: 1, borderRadius: 10 }}>{`Current Schedule: ${selectedSchedule.title}`}</Typography>}

        <Select
            labelId="schedule"
            id="schedule"
            value={selectedScheduleId}
            size="small"
            fullWidth
            onChange={e => setSelectedScheduleId(e.target.value)}
        >
            {listSchedules()}
        </Select>


        <Divider sx={{ my: 1 }} />

        <Box sx={{
            borderRadius: 1,
            background: isAddNew ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.8)',
            alignItems: "center",
        }}>
            <Box sx={{ justifyContent: 'space-between', display: 'flex', p: 1, gap: 1 }}>
                <TextField
                    label="Title"
                    onChange={e => setTitle(e.target.value)}
                    value={title}
                    size="small"
                />
                <TextField
                    label="Type"
                    onChange={e => setType(e.target.value)}
                    value={type}
                    size="small"
                />
            </Box>
            <Box sx={{ justifyContent: 'space-between', display: 'flex', p: 1, gap: 1 }}>
                <TextField
                    label="Description"
                    onChange={e => setDescription(e.target.value)}
                    value={description}
                    size="small"
                />
            </Box>

            <Box sx={{ justifyContent: 'space-between', display: 'flex', p: 1, }}>
                <Stack direction={'column'} spacing={1}>
                    <Stack direction={'row'} spacing={1}>
                        {!isAddNew && <>
                            <Button
                                color="warning"
                                variant='contained'
                                onClick={() => onUpdate()}>
                                Update
                            </Button>
                            <Button
                                color="error"
                                variant='contained'
                                onClick={() => setOpenDeleteDialog(true)}>
                                Delete
                            </Button>
                        </>}
                    </Stack>
                </Stack>
            </Box>
        </Box>

        <Dialog
            open={openDeleteDialog}
            onClose={() => setOpenDeleteDialog(false)}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
        >
            <DialogTitle id="alert-dialog-title">
                {"Delete Schedule"}
            </DialogTitle>
            <DialogContent>
                <DialogContentText id="alert-dialog-description">
                    {`Schedule #${selectedScheduleId} ${selectedSchedule?.title} 를 정말 삭제하시겠습니까?`}
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={() => { onDelete(); setOpenDeleteDialog(false); }}>네</Button>
                <Button onClick={() => { setOpenDeleteDialog(false); }}>아니오</Button>
            </DialogActions>
        </Dialog>
    </>)
}

export { ScheduleSelector };
