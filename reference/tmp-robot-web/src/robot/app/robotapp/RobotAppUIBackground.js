/* eslint-disable no-unused-vars */
import { Box } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
// redux
import { useSelector } from 'react-redux';
// component
import * as THREE from 'three';
// vanta
import FOG from 'vanta/dist/vanta.fog.min';
// import HALO from 'vanta/dist/vanta.halo.min';
// import RINGS from 'vanta/dist/vanta.rings.min';
// import NET from 'vanta/dist/vanta.net.min';			// 🚨 parameter 'vertexColors' has value of undefined.
// import CLOUDS from 'vanta/dist/vanta.clouds.min';	// 🚨 Performance issue

const Param = {
	FOG: {
		mouseControls: true,
		touchControls: true,
		gyroControls: false,
		minHeight: 200.00,
		minWidth: 200.00,
		highlightColor: 0xcae1fc,
		midtoneColor: 0x6385f0,
		lowlightColor: 0xd9eaff,
		baseColor: 0xbfdcff,
		blurFactor: 0.50,
		zoom: 1.30
	},
	HALO: {
		mouseControls: true,
		touchControls: true,
		gyroControls: false,
		minHeight: 200.00,
		minWidth: 200.00,
		baseColor: 0xc04819,
		backgroundColor: 0xd8dcfc,
		amplitudeFactor: 0.80,
		xOffset: 0.05,
		yOffset: 0.02,
		size: 1.20
	},
	RINGS: {
		mouseControls: true,
		touchControls: true,
		gyroControls: false,
		minHeight: 200.00,
		minWidth: 200.00,
		scale: 1.00,
		scaleMobile: 1.00,
		backgroundColor: 0xdfe8ff,
		color: 0xb0e3f2,
		backgroundAlpha: 0.26
	},
	NET: {
		mouseControls: true,
		touchControls: true,
		gyroControls: false,
		minHeight: 200.00,
		minWidth: 200.00,
		scale: 1.00,
		scaleMobile: 1.00,
		color: 0x39397f,
		backgroundColor: 0xe9dfff,
		points: 5.00,
		maxDistance: 25.00,
		spacing: 17.00,
		showDots: false
	},
	CLOUD: {
		mouseControls: true,
		touchControls: true,
		gyroControls: false,
		minHeight: 200.00,
		minWidth: 200.00,
		scale: 1.00,
		scaleMobile: 1.00,
		backgroundColor: 0xf0f0f0
	}
}

export default function RobotAppUIBackground({
	disableBackground,
	onEnabled,
	children,
	...props
}) {
	const { enableBackgroundAnimation } = useSelector(state => state.media);

	const [enabled, setEnabled] = useState(false);

	const vantaRef = useRef();
	const vantaEffectRef = useRef();

	useEffect(() => {
		onEnabled(enabled);
	}, [enabled, onEnabled]);

	useEffect(() => {
		if (enableBackgroundAnimation && !disableBackground) {
			DEBUG && console.log(`-----background animaion started-----`);
			setTimeout(() => {
				vantaEffectRef.current = FOG({ ...Param.FOG, el: vantaRef.current, THREE: THREE });
				// vantaEffectRef.current = HALO({ ...Param.HALO, el: vantaRef.current, THREE: THREE });
				// vantaEffectRef.current = RINGS({ ...Param.RINGS, el: vantaRef.current, THREE: THREE });
				// vantaEffectRef.current = NET({ ...Param.NET, el: vantaRef.current, THREE: THREE }); // 🚨 parameter 'vertexColors' has value of undefined. 
				// vantaEffectRef.current = CLOUDS({ ...Param.CLOUD, el: vantaRef.current, THREE:THREE }); // 🚨 Performance issue
				setEnabled(true);
			}, 500);	// 🚨 WARNING - some UI do not rendered properly without giving delay
		} else {
			if (vantaEffectRef.current) {
				vantaEffectRef.current.destroy();
				setEnabled(false);
				DEBUG && console.log(`-----background animaion destroyed-----`);
			}
		}

		return () => {
			if (vantaEffectRef.current) {
				vantaEffectRef.current.destroy();
				DEBUG && console.log(`-----background animaion destroyed as component closed-----`);
			}
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [enableBackgroundAnimation, disableBackground]); //onEnabled

	return (
		<Box ref={vantaRef} sx={{
			display: 'flex',
			flexDirection: 'column',
			width: '100vw',
			height: '100vh',
			bgcolor: 'white',
			...props.sx
		}}>
			{children}
		</Box>);
}

const DEBUG = false;