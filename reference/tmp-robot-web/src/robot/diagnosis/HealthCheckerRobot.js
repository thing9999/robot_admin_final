import { useEffect, useState } from "react";
// mui
import { Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';

const ROS_ITEM_KEYWORD = 'ROS2';

export default function HealthCheckerRobot({ heartbeat, callback }) {
    const [rows, setRows] = useState(undefined);

    useEffect(() => {
        const parseHeartbeat = (heartbeat) => {
            const data = heartbeat;

            const r = [];
            Object.keys(data).forEach(key => {
                const item = data[key];
                if (key !== 'timestamp') {
                    const row = createRow(key, item);
                    r.push(row);

                    if (key === ROS_ITEM_KEYWORD && data[key].enabled === true) {
                        callback(data[key]);
                    }
                }
            })

            setRows(r);
        }

        heartbeat && parseHeartbeat(heartbeat);
    }, [heartbeat, callback]);

    const createRow = (title, item) => {
        let enabled, status, error, extra = '';
        let errorOnExtra = false;

        Object.keys(item).forEach(key => {
            if (key === 'enabled') {
                enabled = item[key] === true ? 'enabled' : 'disabled';
            } else if (key === 'status') {
                status = item[key];
            } else if (key === 'error') {
                error = item[key];
            } else {
                if (item[key] === false) {
                    errorOnExtra = true;
                }
                extra += `${key}: ${item[key]}\n`;
            }
        });

        if (title === ROS_ITEM_KEYWORD) {
            extra = 'See below';
        }

        return { title, enabled, status, error, extra, errorOnExtra };
    }

    return (
        <TableContainer component={Paper}>
            <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                <TableHead>
                    <TableRow>
                        <TableCell>Title</TableCell>
                        <TableCell align="center">Enabled</TableCell>
                        <TableCell align="center">Status</TableCell>
                        <TableCell align="center">Error</TableCell>
                        <TableCell align="center">Extra</TableCell>
                        <TableCell align="center">Remark</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows ? rows.map((row) => (
                        <TableRow
                            key={row.title}
                            sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                            <TableCell component="th" scope="row">
                                {row.title}
                            </TableCell>
                            <TableCell align="center">
                                <Chip
                                    label={row.enabled}
                                    color={row.enabled === 'enabled' ? 'success' : 'error'}
                                />
                            </TableCell>
                            <TableCell align="center">{`${row.status}`}</TableCell>
                            <TableCell align="center">{`${row.error}`}</TableCell>
                            <TableCell align="right">
                                <pre style={{ fontSize: '0.8em' }}>{`${row.extra}`}</pre>
                            </TableCell>
                            <TableCell align="center">
                                {`${row.errorOnExtra}`}
                            </TableCell>
                        </TableRow>
                    ))
                        :
                        <TableRow>
                            <TableCell>Title</TableCell>
                            <TableCell align="center">Enabled</TableCell>
                            <TableCell align="center">Status</TableCell>
                            <TableCell align="center">Error</TableCell>
                            <TableCell align="center">Extra</TableCell>
                            <TableCell align="center">Remark</TableCell>
                        </TableRow>
                    }
                </TableBody>
            </Table>
        </TableContainer>
    )
}
