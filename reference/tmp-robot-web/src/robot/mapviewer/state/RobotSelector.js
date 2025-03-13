import { useEffect, useState } from 'react';
// mui
import { MenuItem, Select } from '@mui/material';
// redux 
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedRobotId } from "../../redux/slices/mapviewer";

const RobotSelector = ({ snapshots }) => {
    const { selectedRobotId } = useSelector(state => state.mapviewer);

    const dispatch = useDispatch();

    const [robotId, setRobotId] = useState('empty');

    const listSnapshots = () => {
        const r = [];
        r.push(<MenuItem disabled sx={{ color: 'green' }} key={'empty'} value={'empty'}>{`Select robot to see its status`}</MenuItem>);
        if (snapshots) {
            for (let i = 0; i < snapshots.length; i++) {
                const snapshot = snapshots[i];
                r.push(<MenuItem key={snapshot.robotId} value={snapshot.robotId}>{`${snapshot.robotId}`}</MenuItem>);
            }
        };
        return r;
    }

    const onChange = (e) => {
        if (e.target.value !== 'empty') {
            dispatch(setSelectedRobotId(e.target.value));
        }
    }

    useEffect(() => {
        setRobotId(selectedRobotId || 'empty');
    }, [selectedRobotId]);

    return (<>
        <Select
            labelId="schedule"
            id="schedule"
            value={robotId || 'empty'}
            size="small"
            fullWidth
            onChange={onChange}
        >
            {listSnapshots()}
        </Select>
    </>)
}

export { RobotSelector };
