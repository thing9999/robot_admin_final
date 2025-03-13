// mui
import EngineeringIcon from '@mui/icons-material/Engineering';
import HomeIcon from '@mui/icons-material/Home';
import InsightsIcon from '@mui/icons-material/Insights';
import MapIcon from '@mui/icons-material/Map';
// redux
import { useSelector } from 'react-redux';
// component
import HardwareAutorun from '../../hwautorun/HardwareAutorun';
import PluginVizanti from '../../plugin/PluginVizanti';
import RobotAppHome from './RobotAppHome';
import MapViewerApp from '../../mapviewer/MapViewerApp';
import { RobotAppItemWrapper } from './RobotAppItemWrapper';

export const ROBOT_APP_MENU_ITEMS = [
    {
        icon: <HomeIcon />,
        name: 'Home',
        component: <RobotAppHome />
    },
    {
        icon: <EngineeringIcon />,
        name: 'Hardware',
        component: <HardwareAutorun />
    },
    {
        icon: <MapIcon />,
        name: 'Navigation',
        component: <MapViewerApp />,
        sx: {
            p: 0,
            m: 0,
            width: '100%',
            height: "90vh",
            overflow: "hidden",
            border: 0
        }
    },
    {
        icon: <InsightsIcon />,
        name: 'Vizanti',
        component: <PluginVizanti />
    },
];

export default function RobotAppItem({ menuItems }) {
    const { currentMenu } = useSelector(state => state.app);

    const getItem = () => {
        let item = menuItems.filter(item => item.name === currentMenu)[0];
        if (!item && !currentMenu) {
            item = menuItems.filter(item => item.name === 'Home')[0];
        }
        return (
            <RobotAppItemWrapper sx={item?.sx} >
                {item?.component || <RobotAppHome />}
            </RobotAppItemWrapper>
        )
    }

    return (<>
        {getItem()}
    </>);
}