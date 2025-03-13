import React, { useEffect, useState } from "react";
// mui
import { Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
// redux
import { useSelector } from 'react-redux';

export default function HealthCheckerNet() {
    const [rows, setRows] = useState(undefined);

    const { siganlingUrl, connectionId, groupId, isSignalConnected } = useSelector(state => state.signaling);

    const { localVideoType, enableLocalAudio } = useSelector(state => state.media);
    const { nativeStatus } = useSelector(state => state.flow);

    useEffect(() => {
        const createSignaling = () => {
            let extra = '';
            extra += `url: ${siganlingUrl}\n`;
            extra += `connectionId: ${connectionId}\n`;
            extra += `groupId: ${groupId}\n`;
            extra += `Local Video: ${localVideoType}\n`;
            extra += `Local Audio: ${enableLocalAudio ? 'enabled' : 'disabled'}\n`;

            const r = {
                title: 'Signaling',
                enabled: 'enabled',
                status: isSignalConnected ? 'connected' : 'disconnected',
                error: '',
                extra: extra
            }

            return r;
        }

        const parse = () => {
            const r = [];
            r.push(createSignaling());

            setRows(r);
        }

        parse();
    }, [siganlingUrl, connectionId, groupId, isSignalConnected, enableLocalAudio, localVideoType, nativeStatus]);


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
                    {rows && rows.map((row) => (
                        <TableRow
                            key={row.title}
                            sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                            <TableCell component="th" scope="row">
                                {row.title}
                            </TableCell>
                            <TableCell align="center">
                                <Chip
                                    label={row.enabled}
                                    color={row.enabled === 'enabled' ? 'success' : 'error'} />
                            </TableCell>
                            <TableCell align="center">
                                <Chip
                                    label={row.status}
                                    color={row.status === 'connected' ? 'success' : 'error'} />
                            </TableCell>
                            <TableCell align="center">{row.error}</TableCell>
                            <TableCell align="right">
                                <pre style={{ fontSize: '0.8em' }}>{row.extra}</pre>
                            </TableCell>
                            <TableCell align="center">
                                {row.errorOnExtra}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    )
}
