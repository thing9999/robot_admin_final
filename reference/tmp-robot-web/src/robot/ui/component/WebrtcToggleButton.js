import PropTypes from 'prop-types';
// @mui
import { alpha, useTheme } from '@mui/material/styles';
import { Tooltip, Box } from '@mui/material';
// utils
import { bgBlur } from '../../util/cssStyles';
//
import { IconButtonAnimate } from '../../../components/animate';
import SvgColor from '../../../components/svg-color';
//
import BadgeDot from '../../../components/settings/drawer/BadgeDot';
import { ZINDEX } from '../../config-app';

// ----------------------------------------------------------------------

WebrtcToggleButton.propTypes = {
  open: PropTypes.bool,
  onToggle: PropTypes.func,
  notDefault: PropTypes.bool,
};

export default function WebrtcToggleButton({ notDefault, open, onToggle }) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        p: 0.5,
        right: { xs: 80, md: 24 },
        bottom: { xs: 24, md: 100 },
        zIndex: ZINDEX.WEBRTC_TOGGLE_BUTTON,
        position: 'fixed',
        borderRadius: '50%',
        boxShadow: `-12px 12px 32px -4px ${alpha(
          theme.palette.mode === 'light' ? theme.palette.grey[600] : theme.palette.common.black,
          0.36
        )}`,
        ...bgBlur({ color: theme.palette.background.default }),
      }}
    >
      {notDefault && !open && (
        <BadgeDot
          sx={{
            top: 8,
            right: 10,
          }}
        />
      )}

      <Tooltip title="로봇 연결">
        <IconButtonAnimate color="primary" onClick={onToggle} sx={{ p: 1.25 }}>
          <SvgColor src="/assets/icons/navbar/ic_robot.svg" />
        </IconButtonAnimate>
      </Tooltip>
    </Box>
  );
}
