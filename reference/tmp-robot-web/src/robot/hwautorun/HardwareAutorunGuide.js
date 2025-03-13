// mui
import LiveHelpIcon from '@mui/icons-material/LiveHelp';
import { Box, Divider, TextField, Typography } from '@mui/material';
// component
import { ModalWrapper } from "../ui/component/ModalWrapper";

const TEST_DATA = [
    {
        "title": "Step01",
        "command": "cd ~/mantis_ws/src/mantis_driver/interface/txr_gbot_interface/scripts && ./run_ecat.sh",
        "timeout": 10000,
        "pass": "Internal Position",
        "error": [
            {
                "key": "Set Mode Change",
                "reason": "Emergency stop"
            },
            {
                "key": "timeout",
                "reason": "Motor is not on"
            },
            {
                "key": "ecat process not attached",
                "reason": "Previous initialization is not completed"
            },
            {
                "key": "Ecat sync error",
                "reason": "Step-1 failed"
            }
        ]
    },
    {
        "title": "Step02",
        "command": "source ~/.txr_envs && cd ~/mantis_ws/src/mantis_driver/interface/txr_gbot_interface/scripts && ./run_ros.sh",
        "timeout": 3000,
        "pass": "servo on",
        "error": [
            {
                "key": "There is no status packet",
                "reason": "Emergency stop or previous initialization is not completed"
            },
            {
                "key": "Incorrect status packet",
                "reason": "Emergency stop or previous initialization is not completed"
            },
            {
                "key": "ecat process not attached",
                "reason": "Previous initialization is not completed"
            },
            {
                "key": "Ecat sync error",
                "reason": "Step-1 failed"
            }
        ]
    },
    {
        "title": "Step03",
        "command": "ros2 launch romo_controller txr.simple_control.launch.py",
        "timeout": 0,
        "pass": "on configure",
        "error": [
            {
                "key": "on_cleanup",
                "reason": "Emergency stop or Unexpectedly killed"
            }
        ]
    }
]

const GUIDE = `Create a hwautorun.json file like the following example in the robot app settings/ folder and run the robot app.`

export default function HardwareAutorunGuide() {

    return (<>
        <ModalWrapper
            icon={<LiveHelpIcon />}
            title='Autorun Guide'
            color='info'
        >
            <Box sx={{
                display: 'flex', flexDirection: 'column', gap: 2,
                bgcolor: 'white', width: '100%', p: 2, m: 2, borderRadius: 2
            }}>
                <Typography variant='h4'>H/W Autorun</Typography>
                <Divider />
                <Typography variant='body2'>{GUIDE}</Typography>
                <TextField
                    multiline
                    disabled={true}
                    rows={15}
                    fullWidth
                    label="An example of hwautorun.json"
                    value={JSON.stringify(TEST_DATA, null, 2)}
                    size="small"
                />
            </Box>
        </ModalWrapper>
    </>);
}
