// mui
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Chip, Typography } from '@mui/material';
// component
import { SUPERVISOR } from '../../../common/config-global';
import CommandParser from '../../protocol/CommandParser';

export default function RobotStateUIACS({
    selectedRobotId,
    onTicket,
    expanded = false,
    robotState,
    extraInfo
}) {
    const status = robotState?.acs?.status;
    const isErrorStatus = ['DISCONNECTED', 'IDLE', 'ERROR'].filter(ec => ec === status).length > 0;
    const key = 'ACS';

    const sendCommand = (data) => {
        try {
            onTicket({
                to: selectedRobotId,
                type: SUPERVISOR.VDA_INSTANT_ACTIONS,
                ...data
            });
        } catch (err) {
            console.error(err);
        }
    }

    return (<>
        {robotState?.acs &&
            <Accordion
                sx={{ '&.Mui-expanded': { backgroundColor: 'rgba(255,255,255,0.5)' } }}
                defaultExpanded={expanded || false}
            >
                <AccordionSummary
                    expandIcon={<ArrowDropDownIcon />}
                    aria-controls={`${key}-content`}
                    id={`${key}-header`}>
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 1
                    }}>
                        <Typography variant='caption'>{key}</Typography>
                        {status &&
                            <Chip
                                label={`${status}`}
                                variant={`${isErrorStatus ? 'filled' : 'outlined'}`}
                                color={`${isErrorStatus ? 'error' : 'primary'}`}
                                sx={{ width: 'fit-content' }}
                            />
                        }
                        {extraInfo && <Typography variant='caption'>{extraInfo}</Typography>}
                    </Box>
                </AccordionSummary>
                <AccordionDetails>
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 0.5
                    }}>
                        <Typography variant='caption'>{`ACS ${robotState.acs.host}:${robotState.acs.port} 🤖${robotState.acs.robotId}`}</Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <Button variant='contained' onClick={() => sendCommand(new CommandParser().connect())}>Connect ACS</Button>
                            <Button variant='contained' onClick={() => sendCommand(new CommandParser().disconnect())}>Disconnect ACS</Button>
                        </Box>
                    </Box>
                </AccordionDetails>
            </Accordion >
        }
    </>);
}