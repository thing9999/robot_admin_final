import { useState } from 'react';
// @mui
import AddCircleIcon from '@mui/icons-material/AddCircle';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Badge,
    Box,
    IconButton,
    Typography
} from '@mui/material';
// redux
import SchedulerActionEditor from './SchedulerActionEditor';
// comopnent
import { ROLE } from '../core/config-fabric-vda';

// ----------------------------------------------------------------------

// const createActionId = (node, counter) => {
//     return `action_${node.nodeId}_${node.sequenceId}_${counter}`;
// }

export default function SchedulerAction({
    node,
    edge,
    ...props
}) {
    const [parentCreateAction, setParentCreateAction] = useState(undefined);

    const onCreateAction = (action) => {
        DEBUG && console.log('onCreateAction', action, 'parent:', parentCreateAction);
        props.onCreateAction({ role: parentCreateAction.role, id: parentCreateAction.id, sequenceId: parentCreateAction.sequenceId, action });
        setParentCreateAction(undefined);
    }

    const onUpdateAction = (action, parent) => {
        DEBUG && console.log('onUpAction', action, 'parent:', parent);
        props.onUpdateAction({ role: parent.role, id: parent.id, sequenceId: parent.sequenceId, action });
    }

    const onDeleteAction = (action, parent) => {
        DEBUG && console.log('onDeleteAction', action, 'parent:', parent);
        props.onDeleteAction({ role: parent.role, id: parent.id, sequenceId: parent.sequenceId, action });
    }

    return (<>
        <Box sx={{ border: '2px solid green', borderRadius: 2 }}>
            <Accordion sx={{ '&.Mui-expanded': { backgroundColor: 'rgba(255,255,255,0.5)' } }}>
                <AccordionSummary
                    expandIcon={<ArrowDropDownIcon />}
                    aria-controls="panel1-content"
                    id="panel1-header"
                >
                    <Badge badgeContent={node.actions?.length} color="info">
                        <Typography>{`Node Action`}</Typography>
                    </Badge>
                </AccordionSummary>
                <AccordionDetails>
                    <Box sx={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 1 }}>
                        {node.actions?.map((action, idx) =>
                            <SchedulerActionEditor
                                key={idx}
                                action={action}
                                parent={{ role: ROLE.NODE, id: node.nodeId, sequenceId: node.sequenceId }}
                                onUpdate={onUpdateAction}
                                onDelete={onDeleteAction}
                            />
                        )}

                        <Box sx={{ flexShrink: 1 }}>
                            <IconButton
                                color='primary'
                                variant='contained'
                                onClick={() => {
                                    console.log({ role: ROLE.NODE, id: node.nodeId, sequenceId: node.sequenceId });
                                    setParentCreateAction({ role: ROLE.NODE, id: node.nodeId, sequenceId: node.sequenceId })
                                }}>
                                <AddCircleIcon />
                            </IconButton>
                        </Box>
                    </Box>
                </AccordionDetails>
            </Accordion>
            {edge &&
                <Accordion sx={{ '&.Mui-expanded': { backgroundColor: 'rgba(255,255,255,0.5)' } }}>
                    <AccordionSummary
                        expandIcon={<ArrowDropDownIcon />}
                        aria-controls="panel2-content"
                        id="panel2-header"
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Badge badgeContent={edge?.actions?.length} color="info">
                                <Typography>{`Edge Action `}</Typography>
                            </Badge>
                            <Typography sx={{ ml: 2 }} variant='caption'>{`[id:${edge.edgeId} seq:${edge.sequenceId}]`}</Typography>
                        </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Box sx={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 1 }}>
                            {edge?.actions?.map((action, idx) =>
                                <SchedulerActionEditor
                                    key={idx}
                                    action={action}
                                    parent={{ role: ROLE.EDGE, id: edge.edgeId, sequenceId: edge.sequenceId }}
                                    onUpdate={onUpdateAction}
                                    onDelete={onDeleteAction}
                                />
                            )}

                            <Box sx={{ flexShrink: 1 }}>
                                <IconButton
                                    color='primary'
                                    variant='contained'
                                    onClick={() => setParentCreateAction({ role: ROLE.EDGE, id: edge.edgeId, sequenceId: edge.sequenceId })}>
                                    <AddCircleIcon />
                                </IconButton>
                            </Box>
                        </Box>
                    </AccordionDetails>
                </Accordion>
            }
        </Box>

        {parentCreateAction &&
            <SchedulerActionEditor
                isNew={true}
                onCreate={onCreateAction}
                onCancel={() => setParentCreateAction(undefined)}
                parent={parentCreateAction}
            />}
    </>);
}

const DEBUG = true;