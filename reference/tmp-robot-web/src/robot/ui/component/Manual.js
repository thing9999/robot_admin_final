import { Alert, Box, Button, Chip, Divider, Typography } from "@mui/material"
import { useEffect, useRef, useState } from "react"
import { ZINDEX } from "../../config-app";

export const ManualManipulation = ({ enableFollowTarget, onClose, ...props }) => {
    const timerRef = useRef();

    const [counter, setCounter] = useState(5);
    const [closed, setClosed] = useState(false);

    useEffect(() => {
        timerRef.current = setInterval(() => setCounter(p => p - 1), 1000);
        return () => clearInterval(timerRef.current)
    }, []);

    useEffect(() => {
        counter === 0 && setClosed(true)
    }, [counter]);

    return (
        <Box sx={{ display: closed ? 'none' : 'block', position: 'absolute', zIndex: ZINDEX.URDF_LOG, bottom: '20%', left: '5%', ...props.sx }}>
            <Alert variant="filled" severity="info">
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant='h6'>{`조작법`}</Typography>
                    <Typography variant='caption' sx={{ marginLeft: '3em' }} >{`🅰C 🎮L1/R1`}</Typography>
                </Box>
                {enableFollowTarget ?
                    <>
                        <Chip sx={{ my: '1em' }} variant='filled' color='primary' label="큐브 모드" />
                        <Typography variant='body2'>{`🅰↑←↓→(WASX):Move 🅰Q:Up 🅰Z:Down 🅰F:Fire`}</Typography>
                        <Typography variant='body2'>{`🅰I:초기자세 🅰G:그리퍼 열기 🅰H:닫기 🅰R:제어 모드`}</Typography>
                        <Typography variant='body2'>{`🖱️L:View 🖱️R:Panning 🖱️Scroll:Zoom`}</Typography>
                        <Typography variant='body2'>{`🎮L:↑←↓→:Move 🎮R:Up/Down 🎮L1:Fire`}</Typography>
                        <Typography variant='body2'>{`🎮Y:초기자세 🎮X:그리퍼 열기 🎮B:닫기 🎮A:제어 모드`}</Typography>
                        <Typography variant='body2'>{`🎮R2+L:카메라 🎮L2+R:Focusing`}</Typography>
                    </>
                    :
                    <>
                        <Chip sx={{ my: '1em' }} variant='filled' color='primary' label="슬라이더 모드" />
                        <Typography variant='body2'>{`🅰↑↓(WZ):Select 🅰←→(AD):Adjust `}</Typography>
                        <Typography variant='body2'>{`🖱️L:View 🖱️R:Panning 🖱️Scroll:Zoom`}</Typography>
                        <Typography variant='body2'>{`🎮L/R:Navigate 🎮↑←↓→:Slider`}</Typography>
                    </>
                }

                {counter > 0 && <>
                    <Divider />
                    <Box sx={{ display: 'flex', flex: 'start', mt: 2 }}>
                        <Typography variant='body2' color="red`">{`${counter}초 후에 닫힙니다.`}</Typography>
                        <Button variant="contained" color="warning" sx={{ mx: 1 }} onClick={() => { clearInterval(timerRef.current); setCounter(-1); }}>계속 열어두기</Button>
                    </Box>
                </>}
            </Alert>
        </Box>
    )
}

export const ManualMapViewer = () => {
    const timerRef = useRef();

    const [counter, setCounter] = useState(5);
    const [closed, setClosed] = useState(false);

    useEffect(() => {
        timerRef.current = setInterval(() => setCounter(p => p - 1), 1000);
        return () => clearInterval(timerRef.current)
    }, []);

    useEffect(() => {
        counter === 0 && setClosed(true)
    }, [counter]);

    return (
        <Box sx={{ display: closed ? 'none' : 'block', position: 'absolute', zIndex: ZINDEX.URDF_LOG, bottom: '10%', right: '10%' }}>
            <Alert variant="filled" severity="info">
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant='h6'>{`조작법`}</Typography>
                    {/* <Typography variant='caption' onClosesx={{ marginLeft: '3em' }} >{`🅰C 🎮L1/R1`}</Typography> */}
                </Box>
                <Chip sx={{ my: '1em' }} variant='filled' color='primary' label="ACS-Hybrid" />
                {/* <Typography variant='body2'>{`🅰↑←↓→(WASX):Move 🅰Q:Up 🅰Z:Down 🅰F:Fire`}</Typography> */}
                <Typography variant='body2'>{`🖱️L:Select    🖱️M/🅰Alt:Panning`}</Typography>
                <Typography variant='body2'>{`🖱️Scroll:Zoom 🖱️R:Context Menu`}</Typography>

                {counter > 0 && <>
                    <Divider />
                    <Box sx={{ display: 'flex', flex: 'start', mt: 2 }}>
                        <Typography variant='body2' color="red`">{`${counter}초 후에 닫힙니다.`}</Typography>
                        <Button variant="contained" color="warning" sx={{ mx: 1 }} onClick={() => { clearInterval(timerRef.current); setCounter(-1); }}>계속 열어두기</Button>
                    </Box>
                </>}
            </Alert>
        </Box>
    )
}

export const ManualDrawTrajectory = () => {
    const timerRef = useRef();

    const [counter, setCounter] = useState(5);
    const [closed, setClosed] = useState(false);

    useEffect(() => {
        timerRef.current = setInterval(() => setCounter(p => p - 1), 1000);
        return () => clearInterval(timerRef.current)
    }, []);

    useEffect(() => {
        counter === 0 && setClosed(true)
    }, [counter]);

    return (
        <Box sx={{ display: closed ? 'none' : 'block' }}>
            <Alert variant="filled" severity="info">
                <Typography variant='body2'>{`Ctrl+🖱️L:노드 생성`}</Typography>
                <Typography variant='body2'>{`노드 선택 후 🖱️Scroll: Height 속성 값 조정`}</Typography>

                {counter > 0 && <>
                    <Divider />
                    <Box sx={{ display: 'flex', flex: 'start', mt: 2 }}>
                        <Typography variant='body2' color="red`">{`${counter}초 후에 닫힙니다.`}</Typography>
                        <Button variant="contained" color="warning" sx={{ mx: 1 }} onClick={() => { clearInterval(timerRef.current); setCounter(-1); }}>계속 열어두기</Button>
                    </Box>
                </>}
            </Alert>
        </Box>
    )
}