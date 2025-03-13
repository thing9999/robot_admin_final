import { useState } from 'react';
// mui 
import BlurOffIcon from '@mui/icons-material/BlurOff';
import BlurOnIcon from '@mui/icons-material/BlurOn';
import { Box, IconButton, Stack } from '@mui/material';
// redux
import { useSelector } from 'react-redux';
// component
import FlowControlWrapper from '../connect/FlowControlWrapper';
import HealthChecker from '../diagnosis/HealthChecker';
import { ROBOT_APP_MENU_ITEMS } from './robotapp/RobotAppItem';
import RobotAppUIAlert from './robotapp/RobotAppUIAlert';
import RobotAppUIBackground from './robotapp/RobotAppUIBackground.js';
import RobotAppUIDrawer from './robotapp/RobotAppUIDrawer';
import RobotAppUISpeedDial from './robotapp/RobotAppUISpeedDial';
import NativeWebsocketClient from '../connect/NativeWebsocketClient';
import SoundPlayer from '../sound/SoundPlayer';
import SettingUI from '../ui/setting/SettingUI';
import MqttClientRobotWebApp from '../connect/MqttClientRobotWebApp';

let idx = 0;
export const ROBOT_APP_FOOTER_ITEMS = [
	<HealthChecker key={++idx} textColor={'black'} />,
	<SoundPlayer key={++idx} />,
	<NativeWebsocketClient key={++idx} />,
	<FlowControlWrapper key={++idx} />,
	<MqttClientRobotWebApp key={++idx} />,
]

const USE_SPEED_DIAL = false;

function UIRobotApp({
	menuItems = ROBOT_APP_MENU_ITEMS,
	footerItems = ROBOT_APP_FOOTER_ITEMS,
}) {
	const { currentRobot } = useSelector(state => state.robot);
	const { enableBackgroundAnimation } = useSelector(state => state.media);

	const [disableBackground, setDisableBackground] = useState(!enableBackgroundAnimation);
	const [bgEnabled, setBgEnabled] = useState(false);

	DEBUG_INFO && console.log(`😏...`);	// re-rendered when ROS message is received

	return (<>
		<RobotAppUIBackground
			disableBackground={disableBackground}
			onEnabled={m => setBgEnabled(m)}>

			<RobotAppUIAlert />

			{currentRobot && (!USE_SPEED_DIAL ?
				<RobotAppUIDrawer menuItems={menuItems} />
				:
				<RobotAppUISpeedDial
					onStart={started => setDisableBackground(started)}
				/>)
			}

			{/* Background Services */}
			<Box sx={STYLE_FOOTER}>
				<Box sx={{ display: 'flex', width: '100%', justifyContent: 'space-between' }}>
					<Stack direction={"row"}>

						{footerItems}

						<IconButton
							color={bgEnabled ? 'primary' : 'error'}
							variant={bgEnabled ? 'outlined' : 'contained'}
							onClick={() => setDisableBackground(!disableBackground)}
						>
							{bgEnabled ? <BlurOnIcon /> : <BlurOffIcon />}
						</IconButton>
					</Stack>
					<SettingUI isRobot={true} minimize={true} sx={{ mx: 2 }} />
				</Box>
			</Box>
		</RobotAppUIBackground >
	</>);
}

export default UIRobotApp;

const STYLE_FOOTER = {
	position: "fixed",
	background: `rgba(154, 219, 24, 0.4)`,
	width: "100%",
	height: "2.5em",
	bottom: 0,
	zIndex: 3
}

const DEBUG_INFO = false;