// mui 
import { Alert, Box, Divider, Typography } from '@mui/material';
// redux
import { useSelector } from 'react-redux';
// component
import { APP_TITLE } from '../config-app';

function RobotAppUIHeader({ title = '로봇앱', children, textColor = 'white' }) {
	const { currentRobot } = useSelector(state => state.robot);

	return (<>
		<Box sx={STYLE_MAIN}>
			<Typography
				variant="h3"
				sx={{ textAlign: 'center', mt: 2, fontFamily: "'Protest Guerrilla', sans-serif", color: 'rgba(42, 50, 61, 0.7)' }}>
				{`${APP_TITLE}`}
			</Typography>
			<Typography
				variant="body2"
				sx={{ textAlign: 'center', my: 1 }}>
				{title}
			</Typography>
		</Box>
		<Box sx={{ px: 1, pt: 2, justifyContent: 'center' }}>
			<Typography
				variant="h1"
				sx={{ textAlign: 'left', mt: 1, fontFamily: "'Protest Guerrilla', sans-serif", color: 'rgba(42, 50, 61, 0.7)' }}>
				{`${APP_TITLE}`}
			</Typography>
			<Divider textAlign='left' sx={{ my: 1 }} >
				{currentRobot ?
					<Box sx={{ display: 'flex', alignItems: 'center' }}>
						<Typography variant='caption' color={textColor}>{`${currentRobot.displayName} [${currentRobot.robotId}]  @${currentRobot.robotMap.branch}${currentRobot.robotMap.building}${currentRobot.robotMap.floor}`}</Typography>
						{children}
					</Box>
					:
					<Alert severity='error'>No robot is available... will be reloaded after 10 seconds</Alert>
				}
			</Divider>
		</Box>
	</>);
}

export default RobotAppUIHeader;

const STYLE_MAIN = {
	backgroundImage: `url(${`/assets/images/home/intro.jpg`})`,
	backgroundSize: 'cover',
	position: 'fixed',
	zIndex: -1,
	right: '1%',
	top: '3%',
	width: '20%',
	height: '20%',
	borderRadius: 2,
	transition: 'opacity 0.5s ease, height 0.5s ease'
}