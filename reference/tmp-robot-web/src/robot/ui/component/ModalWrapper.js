import { cloneElement, useState } from 'react';
// mui
import { Box, FormControlLabel, FormGroup, IconButton, Modal, Switch, Tooltip } from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import CloseButton from './CloseButton';

export function ModalWrapper({
    children,
    alwaysOn = false,
    minimize = true,
    icon = <SettingsIcon />,
    color = 'secondary',
    title = 'Setting',
    useCloseButton = true,
    defaultShow = false,
    ...props
}) {
    const [showSetting, setShowSetting] = useState(defaultShow);

    const childrenWithCloseButton = cloneElement(children, {
        children: (
            <>
                {children.props.children}
                {useCloseButton && <CloseButton onClose={() => setShowSetting(false)} />}
            </>
        )
    })

    return (<>
        {minimize ?
            <Tooltip title={title}>
                <IconButton
                    onClick={() => setShowSetting(!showSetting)}
                    color={color}
                    variant={'outlined'}>
                    {icon}
                </IconButton>
            </Tooltip>
            :
            <FormGroup sx={{ mx: 2 }}>
                <FormControlLabel control={<Switch checked={showSetting} onChange={() => setShowSetting(!showSetting)} />} label={`${title}`} />
            </FormGroup>
        }

        <Modal
            open={showSetting}
            onClose={() => setShowSetting(false)}
            aria-labelledby={`Settings`}
            aria-describedby={`settings`}
        >
            <Box sx={{ display: 'flex', justifyContent: 'center', ...props.sx }}>
                {childrenWithCloseButton}
            </Box>
        </Modal>
    </>)
}
