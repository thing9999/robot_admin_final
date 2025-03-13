import { useEffect, useState } from 'react';
// mui 
import { Backdrop, Box, SpeedDial, SpeedDialAction, SpeedDialIcon } from '@mui/material';
// component
import { ZINDEX } from '../../config-app';
import RobotAppItem, { ROBOT_APP_MENU_ITEMS } from './RobotAppItem';

// const actions = [
// 	{ icon: <HomeIcon />, name: 'Home' },
// 	{ icon: <MapIcon />, name: 'Navigation' },
// 	{ icon: <PrecisionManufacturingIcon />, name: 'Manipulation' },
// 	{ icon: <PsychologyIcon />, name: 'LangChain' },
// 	{ icon: <InsightsIcon />, name: 'Plugin:Vizanti' },
// ];

const DEFAULT_PROGRAM = localStorage.getItem('brohmsRobotAppStartFeature') === null ? undefined : localStorage.getItem('brohmsRobotAppStartFeature'); //LangChain

export default function RobotAppUISpeedDial({ onStart }) {
	const [open, setOpen] = useState(false);
	const [program, setProgram] = useState(undefined); // MUST be assigned once RobotAppUI is loaded, use setTimeout!

	const handleOpen = () => setOpen(true);

	const handleClose = () => setOpen(false);

	const handleClick = (name) => {
		setProgram(p => { return p === name ? undefined : name });
	}

	useEffect(() => {
		DEFAULT_PROGRAM && setTimeout(() => setProgram(DEFAULT_PROGRAM), 1000)
	}, []);

	useEffect(() => {
		if (program === 'Home') {
			onStart(false);
		} else if (program) {
			onStart(true);
		} else {
			onStart(false);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [program])

	return (<>

		<Box sx={{ border: '1px solid red' }}>
			<RobotAppItem program={program} />
		</Box>
		{/* {program === 'Navigation' && <MapViewerApp title={`BrohmsNET Robot App`} />}

		{program === 'Manipulation' && <RobotArmController defaultFullscreen={true} />}

		{program === 'LangChain' && <LangChainApp onClose={() => setProgram('Home')} />}

		{program === 'Vizanti' && <PluginVizanti />} */}

		<Box sx={{
			position: 'absolute',
			right: 50,
			bottom: 50,
			zIndex: ZINDEX.WEBRTC_TOGGLE_BUTTON + 1, height: 330, transform: 'translateZ(0px)', flexGrow: 1
		}}>
			<Backdrop open={open} />
			<SpeedDial
				ariaLabel="Speed Dial"
				sx={{ position: 'absolute', bottom: 16, right: 16 }}
				icon={<SpeedDialIcon />}
				onKeyDown={e => e.preventDefault()}
				onClose={handleClose}
				onOpen={handleOpen}
				open={open}
			>
				{ROBOT_APP_MENU_ITEMS.map((action) => (
					<SpeedDialAction
						key={action.name}
						icon={action.icon}
						tooltipTitle={action.name}
						tooltipOpen
						onClick={() => handleClick(action.name)}
					/>
				))}
			</SpeedDial>
		</Box>
	</>);
}