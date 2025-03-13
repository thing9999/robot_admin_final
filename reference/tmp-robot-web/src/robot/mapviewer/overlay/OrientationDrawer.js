import { useEffect, useRef, useState } from "react";
import { fabric } from 'fabric';
import Quaternion from "quaternion";
// mui
import ExploreIcon from '@mui/icons-material/Explore';
import ExploreOffIcon from '@mui/icons-material/ExploreOff';
import { Box, Collapse, IconButton, Typography } from "@mui/material";
// redux
import { useDispatch } from "react-redux";
import { setAlertMessage } from "../../redux/slices/robot";
// component
import { quaternionToYaw, yawToQuaternion } from '../../util/mathUtil';
import FabricMatrix from "../core/FabricMaxtrix";

// ----------------------------------------------------------------------

export default function OrientationDrawer({ node, onQuaternion, showOnStart = false }) {
    const [showDetail, setShowDetail] = useState(showOnStart);
    const [quaternion, setQuaternion] = useState(undefined);
    const [theta, setTheta] = useState(0);

    const dispatch = useDispatch();

    const canvasRef = useRef();
    const fabricCanvasRef = useRef();
    const isDrawingRef = useRef(false);
    const startXRef = useRef(0);
    const startYRef = useRef(0);
    const centerXRef = useRef(0);
    const centerYRef = useRef(0);
    const radiusRef = useRef(50);

    const nodeRef = useRef();

    useEffect(() => {
        const canvas = new fabric.Canvas(canvasRef.current);
        fabricCanvasRef.current = canvas;

        const updateSize = () => {
            const parent = canvasRef.current.parentNode;
            canvas.setWidth(parent.clientWidth);
            canvas.setHeight(parent.clientHeight);
            centerXRef.current = canvas.getWidth() / 2;
            centerYRef.current = canvas.getHeight() / 2;
            canvas.clear();

            const circle = new fabric.Circle({
                left: centerXRef.current - radiusRef.current,
                top: centerYRef.current - radiusRef.current,
                radius: radiusRef.current,
                fill: 'transparent',
                stroke: 'black',
                strokeWidth: 2,
                selectable: false,
            });

            const directions = [
                { text: 'N', left: centerXRef.current - 10, top: centerYRef.current - 70 },
                { text: 'E', left: centerXRef.current + 60, top: centerYRef.current - 10 },
                { text: 'S', left: centerXRef.current - 10, top: centerYRef.current + 50 },
                { text: 'W', left: centerXRef.current - 70, top: centerYRef.current - 10 },
            ];

            directions.forEach(dir => {
                const text = new fabric.Text(dir.text, {
                    left: dir.left,
                    top: dir.top,
                    fontSize: 20,
                    selectable: false,
                });
                canvas.add(text);
            })

            canvas.add(circle);
        }

        updateSize();

        const handleMouseDown = (event) => {
            isDrawingRef.current = true;
            startXRef.current = centerXRef.current;
            startYRef.current = centerYRef.current;
        }

        const handleMouseMove = (event) => {
            if (!isDrawingRef.current) return;

            const pointer = canvas.getPointer(event.e);
            const x = pointer.x;
            const y = pointer.y;

            const objects = canvas.getObjects();
            objects.forEach(obj => {
                if (obj.name === 'direction') {
                    canvas.remove(obj);
                }
            });

            const line = new fabric.Line([startXRef.current, startYRef.current, x, y], {
                stroke: 'red',
                strokeWidth: 2,
                selectable: false,
            });
            line.name = 'direction';

            canvas.add(line);
        }

        const handleMouseUp = (event) => {
            isDrawingRef.current = false;
            const pointer = canvas.getPointer(event.e);
            const x = pointer.x;
            const y = pointer.y;

            const dx = x - startXRef.current;
            const dy = y - startYRef.current;
            // const distance = Math.sqrt(dx * dx + dy * dy);

            const length = Math.sqrt(dx * dx + dy * dy);
            const endX = x;
            const endY = y;

            if (length === 0) {
                console.error('length is 0');
                return;
            }

            // robot map has different coordinates

            const matrix = FabricMatrix.getInstance();
            const startPoint = matrix.translatePoseUserToRobot(startXRef.current, startYRef.current);
            const endPoint = matrix.translatePoseUserToRobot(endX, endY);

            DEBUG_INFO && console.log(`startXY ${startXRef.current} ${startYRef.current}, endXY ${endX} ${endY}`);
            DEBUG_INFO && console.log(`startPP ${startPoint.x} ${startPoint.y}, endPP ${endPoint.x} ${endPoint.y}`)

            // for some reason, ROS coordinates is 180 degree lifted, therefore atan2(-1, -1) is applied as follows. See https://quaternions.online/ for quaternion-euler
            const angleRobot = Math.atan2(endPoint.y - startPoint.y, endPoint.x - startPoint.x); // original should-be
            // const angleRobot = Math.atan2(startPoint.y - endPoint.y, startPoint.x - endPoint.x);
            DEBUG_INFO && console.log(`orientation atan2(${endPoint.y.toFixed(2)}-${startPoint.y.toFixed(2)}, ${endPoint.x.toFixed(2)}-${startPoint.x.toFixed(2)}) = ${angleRobot.toFixed(3)} radian = ${(angleRobot * 180 / Math.PI).toFixed(0)} degree`);

            const quat = Quaternion.fromAxisAngle([0, 0, 1], angleRobot);

            DEBUG_INFO && console.log(`Quaternion`, quat);
            setQuaternion(quat);
        }

        canvas.on('mouse:down', handleMouseDown);
        canvas.on('mouse:move', handleMouseMove);
        canvas.on('mouse:up', handleMouseUp);

        return () => {
            canvas.off('mouse:down', handleMouseDown);
            canvas.off('mouse:move', handleMouseMove);
            canvas.off('mouse:up', handleMouseUp);
        }
    }, []);

    useEffect(() => {
        try {
            if (quaternion) {
                if (!node) {
                    onQuaternion(quaternion);
                    return;
                }
                let theta = quaternionToYaw(quaternion);
                theta = parseFloat(theta.toFixed(2));
                DEBUG_INFO && console.log(`quaternion to theta(yaw)`, quaternion, theta);
                setTheta(theta);
                const descriptor = Object.getOwnPropertyDescriptor(nodeRef.current.nodePosition, 'theta');
                if (!descriptor || descriptor.writable) {
                    nodeRef.current.nodePosition.theta = theta;
                } else {
                    DEBUG && console.error('theta is read-only at the moment. maybe running mission?');
                    dispatch(setAlertMessage(`Cannot edit value during mission`));
                }
            }
        } catch (err) {
            console.error(err);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [quaternion, dispatch]);

    useEffect(() => {
        nodeRef.current = node;
        if (node) {
            const theta = node.nodePosition.theta;
            const q = yawToQuaternion(theta);
            DEBUG && console.log(`theta(yaw) ${theta} to quaternion`, q);

            const length = radiusRef.current;
            const radians = theta;
            const endX = centerXRef.current + length * Math.cos(radians);
            const endY = centerYRef.current + length * Math.sin(radians);
            const line = new fabric.Line([centerXRef.current, centerYRef.current, endX, endY], {
                stroke: 'red',
                strokeWidth: 2,
                selectable: false,
            });
            line.name = 'direction';

            DEBUG_INFO && console.log(`of course2`, fabricCanvasRef.current)

            fabricCanvasRef.current.add(line);

            setQuaternion(q);
        }
    }, [node]);

    return (<>
        <IconButton
            color={showDetail ? "info" : "warning"}
            onClick={() => setShowDetail(!showDetail)}>
            {!showDetail ? <ExploreIcon /> : <ExploreOffIcon />}
            <Typography variant="caption" sx={{ ml: 1 }}>{theta}</Typography>
        </IconButton>

        <Collapse in={showDetail}>
            <Box sx={{
                bgcolor: 'white',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                width: '100%',
                borderRadius: 2,
                p: 0.5,
                my: 0.5
            }}>
                <Box sx={{ display: 'flex' }}>
                    <Typography variant="body2">{`Quaternion z: ${quaternion?.z?.toFixed(3)} w: ${quaternion?.w?.toFixed(3)}  θ: ${theta}`}</Typography>
                </Box>
                <canvas ref={canvasRef} style={{ width: '100%' }} />
            </Box>
        </Collapse>
    </>);
}

const DEBUG = false;
const DEBUG_INFO = false;