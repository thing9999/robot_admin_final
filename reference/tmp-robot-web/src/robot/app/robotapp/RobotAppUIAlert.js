import { useEffect, useState } from 'react';
// mui 
import { Alert, Box } from '@mui/material';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { setAlertMessage } from '../../redux/slices/robot';
// component
import { ZINDEX } from '../../config-app';

export default function RobotAppUIAlert() {
	const { currentRobot, alertMessage } = useSelector(state => state.robot);
	const { isNativeUrlNotLocalhost } = useSelector(state => state.app);

	const dispatch = useDispatch();

	const [alerts, setAlerts] = useState([]);

	useEffect(() => {
		if (!currentRobot) {
			dispatch(setAlertMessage(`Waiting for REST API server response......`));
		}
	}, [currentRobot, dispatch]);

	useEffect(() => {
		if (alertMessage) {
			try {
				setAlerts(p => [...p, alertMessage]);
				setTimeout(() => {
					try {
						setAlerts(p => p?.slice(1));
					} catch (err) {
						console.error(err)
					}
				}, 3000);
			} catch (err) {
				console.error(err);
			}
		}
	}, [alertMessage, dispatch]);

	return (<>
		{alerts &&
			<Box sx={{
				position: 'absolute',
				top: 1.4,
				left: 1.4,
				display: "flex",
				flexDirection: "column",
				gap: 1,
				zIndex: ZINDEX.ALERT,
				width: '90%',
			}}>
				{alerts.map((item, key) => {
					return <Alert
						key={key}
						severity="warning"
						onClose={() => setAlerts(p => p.filter(e => e !== item))}>
						{item}
					</Alert>
				})}
			</Box>
		}
		{isNativeUrlNotLocalhost &&
			<Box sx={{
				position: 'absolute',
				bottom: 5,
				right: 5,
				zIndex: 1,
			}}>
				<Alert severity="error">
					{`TEST MODE : robot app url is not local`}
				</Alert>
			</Box >
		}
	</>);
}