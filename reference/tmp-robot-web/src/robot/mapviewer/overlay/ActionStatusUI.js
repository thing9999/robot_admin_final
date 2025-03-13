import { useEffect, useState } from 'react';
// mui
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Step from '@mui/material/Step';
// import StepContent from '@mui/material/StepContent';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import { Divider } from '@mui/material';


export default function ActionStatusUI({ actionStates }) {
    const [activeStep, setActiveStep] = useState(0);

    useEffect(() => {
        const index = actionStates.findIndex(action => action.actionStatus === 'RUNNING');
        setActiveStep(index);
    }, [actionStates]);

    return (
        <Box sx={{
            maxWidth: 400,
            width: '100%',
            bgcolor: 'rgba(255,255,255,0.90)',
            color: 'gray',
            border: '1px solid gray',
            borderRadius: 2,
            p: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
        }}>
            <Typography variant='body2'>Robot Actions</Typography>
            <Divider sx={{ my: 1 }} />
            <Stepper activeStep={activeStep} orientation="vertical">
                {actionStates.map((action, index) => (
                    <Step key={index}>
                        <StepLabel
                            optional={action.resultDescription ?
                                <Typography variant="caption">{action.resultDescription}</Typography>
                                : null}
                        >
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                pr: 5
                            }}>
                                <Typography variant="body1" fontSize={'0.9em'}>{action.actionType}</Typography>
                                <Typography variant="caption" fontSize={'0.8em'}>{action.actionStatus}</Typography>
                            </Box>
                        </StepLabel>
                        {/* <StepContent>
                            <Typography variant="body2" fontSize='0.7em'>{`[${action.actionId}] [${action.blockingType}]`}</Typography>
                        </StepContent> */}
                    </Step>
                ))}
            </Stepper>
            {
                activeStep === actionStates.length && (
                    <Paper square elevation={0} sx={{ p: 3, borderRadius: 2 }}>
                        <Typography>All Actions Completed!</Typography>
                    </Paper>
                )
            }
        </Box >
    );
}