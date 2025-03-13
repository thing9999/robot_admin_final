// mui
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Accordion, AccordionDetails, AccordionSummary, Box } from "@mui/material";
// component
import EditRobotInfo from "../../ui/sections/EditRobotInfo";
import HardwareAutorun from '../../hwautorun/HardwareAutorun';
import Tester from '../../plugin/Tester';

export default function RobotAppHome() {
    return (<Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>

        <Accordion defaultExpanded={false}>
            <AccordionSummary
                sx={{ backgroundColor: "#cce0ff" }}
                expandIcon={<ExpandMoreIcon />}
                aria-controls="panel1a-content"
                id="panel1a-header"
            >
                Autorun
            </AccordionSummary>
            <AccordionDetails sx={{ backgroundColor: "#adcaf7" }}>
                <HardwareAutorun />
            </AccordionDetails>
        </Accordion>

        <Accordion defaultExpanded={false}>
            <AccordionSummary
                sx={{ backgroundColor: "#cce0ff" }}
                expandIcon={<ExpandMoreIcon />}
                aria-controls="panel3a-content"
                id="panel3a-header"
            >
                Robot Info
            </AccordionSummary>
            <AccordionDetails>
                <EditRobotInfo defaultOpen={false} />
            </AccordionDetails>
        </Accordion>

        <Accordion defaultExpanded={true}>
            <AccordionSummary
                sx={{ backgroundColor: "#cce0ff" }}
                expandIcon={<ExpandMoreIcon />}
                aria-controls="panel2a-content"
                id="panel2a-header"
            >
                Tester
            </AccordionSummary>
            <AccordionDetails sx={{ backgroundColor: "#adcaf7" }}>
                <Tester />
            </AccordionDetails>
        </Accordion>
    </Box>);
}