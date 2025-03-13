import React, { useEffect, useState } from "react";
// mui
import { Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from '@mui/material';

export default function HealthCheckerRos({ rosItem }) {
    const [rosRows, setRosRows] = useState(undefined);

    useEffect(() => {
        const createRosRow = (title, item) => {
            let status, error, extra = '';

            Object.keys(item).forEach(key => {
                switch (key) {
                    case 'status':
                        status = item[key];
                        break;
                    case 'error':
                        error = item[key];
                        break;
                    case 'name':
                        break;
                    default:
                        extra += `${key}: ${item[key]}\n`
                        break;
                }
            });

            return { title, status, error, extra };
        }

        const parseHeartbeatRos = (data) => {
            const r = [];
            Object.keys(data).forEach(key => {
                if (key !== 'enabled') {
                    const item = data[key];
                    const row = createRosRow(key, item);
                    r.push(row);
                }
            })

            setRosRows(r);
        }

        rosItem && parseHeartbeatRos(rosItem);
    }, [rosItem]);

    return (
        <TableContainer component={Paper}>
            <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                <TableHead>
                    <TableRow>
                        <TableCell>Title</TableCell>
                        <TableCell align="center">Status</TableCell>
                        <TableCell align="center">Info</TableCell>
                        <TableCell align="center">Error</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rosRows && rosRows.map((row) => (
                        <TableRow
                            key={row.title}
                            sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                            <TableCell component="th" scope="row">
                                {row.title}
                            </TableCell>
                            <TableCell align="center">{row.status}</TableCell>
                            <TableCell align="right">
                                <pre style={{ fontSize: '0.8em' }}>{row.extra}</pre>
                            </TableCell>
                            <TableCell align="center">
                                {row.error &&
                                    <Tooltip title={row.error}>
                                        <Chip label={`ERROR`} />
                                    </Tooltip>
                                }
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    )
}
