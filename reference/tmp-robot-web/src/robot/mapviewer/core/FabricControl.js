import { fabric } from "fabric";
import Quaternion from "quaternion";
import { setContextMenuCoord, setMapViewLog, setSelectedMultiPose, setSelectedNodeFab, setSelectedRobotId, setUpdatedNodeFab } from '../../redux/slices/mapviewer';
import { DEFAULT_ICON_RADIUS, DEFAULT_STROKE_WIDTH, NODE_COORD_FRACTION_DIGIT, ROLE } from "./config-fabric-vda";
import DrawRoute from "../draw/DrawRoute";
import FabricMatrix from "./FabricMaxtrix";

const USE_IMAGE_PROCESSING_BACKGROUND = false;
const ENABLE_MOUSE_OVER = false;

export default class FabricControl {
    constructor({
        canvas,
        parentDiv,
        dispatch,
        map
    }) {
        this.canvas = canvas;
        this.parentDiv = parentDiv;
        this.dispatch = dispatch;
        this.currentMap = map;

        this.matrix = FabricMatrix.getInstance();
        this.scale = FabricMatrix.getInstance().getScale();
    }

    initFabric = (mapBaseUrl) => {
        this.canvas.width = this.parentDiv.clientWidth;
        this.canvas.height = this.parentDiv.clientHeight;

        this.fab = new fabric.Canvas(this.canvas, {
            width: this.canvas.width,
            height: this.canvas.height,
            fireRightClick: true,
            fireMiddleClick: true,
            stopContextMenu: true,
            preserveObjectStacking: true,
            // backgroundColor: '(255,255,255,0.5)',
            backgroundColor: '#6994c7',
            // renderOnAddRemove: false
        });

        this.fab.absolutePan(new fabric.Point(this.currentMap.uiInitialPanX || 0, this.currentMap.uiInitialPanY || 0));

        this.fab.setZoom(this.currentMap.uiInitialZoom || 0.8);

        this.fab.on('mouse:down', (opt) => {
            DEBUG_INFO && console.log(`[FabricControl] mouse:down target=${opt.target}`, DEBUG_INFO ? opt : '');

            opt.e.preventDefault();
            opt.e.stopPropagation();

            this.dispatch(setContextMenuCoord(undefined));
            this.removeTemp();

            const event = opt.e;
            const tpos = this.fab.getPointer(event);
            const utor = this.matrix.getLog(tpos.x, tpos.y, 5);
            this.dispatch(setMapViewLog(`${utor}`));

            if (event.shiftKey === true) {
                this.angleStartPoint = this.fab.getPointer(opt.e);
                this.fab.selection = false;
                this.angleObject = opt.target;
            } else if (event.altKey === true || opt.button === 2) {
                this.isDragging = true;
                this.selection = false;
                this.lastPosX = event.clientX;
                this.lastPosY = event.clientY;
            } else if ((opt.button === 3 && opt.target === null)
                || (opt.button === 1 && event.ctrlKey === true)) {
                const canvasRect = this.fab.getElement().getBoundingClientRect();
                const pos = this.fab.getPointer(event);
                const radius = DEFAULT_ICON_RADIUS * this.scale;
                const circle = new fabric.Circle({
                    originX: 'center',
                    originY: 'center',
                    left: pos.x,
                    top: pos.y,
                    radius,
                    fill: 'red',
                    stroke: 'yellow',
                    strokeWidth: 2,
                    selectable: false,
                });
                circle.name = 'temp';
                this.fab.add(circle);
                this.fab.renderAll();
                this.dispatch(setContextMenuCoord({
                    top: event.clientY - canvasRect.top,
                    left: event.clientX - canvasRect.left,
                    mapX: tpos.x,
                    mapY: tpos.y
                }));
            }
        });

        this.fab.on('mouse:wheel', (opt) => {
            let delta = opt.e.deltaY;
            let zoom = this.fab.getZoom();
            zoom *= 0.999 ** delta;
            if (zoom > 20) {
                zoom = 20;
            }
            if (zoom < 0.01) {
                zoom = 0.01;
            }
            this.fab.zoomToPoint({ x: opt.e.offsetX, y: opt.e.offsetY }, zoom);
            opt.e.preventDefault();
            opt.e.stopPropagation();
        });

        this.fab.on('mouse:move', (opt) => {
            if (this.isDragging) {
                const e = opt.e;
                let delta = new fabric.Point(e.movementX, e.movementY);
                this.fab.relativePan(delta);
            }

            if (this.angleStartPoint) {
                this.fab.remove(this.directionArrow);

                const currentPoint = this.fab.getPointer(opt.e);

                const angle = Math.atan2(currentPoint.y - this.angleStartPoint.y, currentPoint.x - this.angleStartPoint.x);

                const endPointX = this.angleStartPoint.x + Math.cos(angle) * 100;
                const endPointY = this.angleStartPoint.y + Math.sin(angle) * 100;
                this.directionArrow = new fabric.Line([this.angleStartPoint.x, this.angleStartPoint.y, endPointX, endPointY], {
                    strokeWidth: DEFAULT_STROKE_WIDTH * this.scale,
                    fill: '#fff',
                    stroke: '#f25449'
                });

                this.fab.add(this.directionArrow);
            }
        });

        this.fab.on('mouse:up', (opt) => {
            this.isDragging = false;
            this.selection = true;

            if (this.isMoving) {
                const p = opt.target;
                this.isMoving = false;
                if (p.node) {
                    const f = this.matrix.translatePoseUserToRobot(p.left, p.top);
                    const coordinate = {
                        top: p.top?.toFixed(NODE_COORD_FRACTION_DIGIT),
                        left: p.left?.toFixed(NODE_COORD_FRACTION_DIGIT),
                        x: f.x?.toFixed(NODE_COORD_FRACTION_DIGIT),
                        y: f.y?.toFixed(NODE_COORD_FRACTION_DIGIT)
                    };
                    this.dispatch(setUpdatedNodeFab({
                        node: p.node,
                        coordinate
                    }));
                }
                return;
            }

            if (this.angleStartPoint && this.directionArrow) {
                const startPoint = this.matrix.translatePoseUserToRobot(this.angleStartPoint.x, this.angleStartPoint.y);
                const evt = this.fab.getPointer(opt.e);
                const endPoint = this.matrix.translatePoseUserToRobot(evt.x, evt.y);

                // for some reason, ROS coordinates is 180 degree lifted, therefore atan2(-1, -1) is applied as follows. See https://quaternions.online/ for quaternion-euler
                // const angleRobot = Math.atan2(endPoint.y - startPoint.y, endPoint.x - startPoint.x); // original should-be
                const angleRobot = Math.atan2(startPoint.y - endPoint.y, startPoint.x - endPoint.x);
                DEBUG && console.log(`orientation atan2(${endPoint.y.toFixed(2)}-${startPoint.y.toFixed(2)}, ${endPoint.x.toFixed(2)}-${startPoint.x.toFixed(2)}) = ${angleRobot.toFixed(3)} radian = ${(angleRobot * 180 / Math.PI).toFixed(0)} degree`);

                const quaternion = Quaternion.fromAxisAngle([0, 0, 1], angleRobot);

                const pose = {
                    position: {
                        x: startPoint.x,
                        y: startPoint.y,
                        z: 0
                    },
                    orientation: quaternion
                }

                DEBUG && console.log(`orientation angle ${angleRobot.toFixed(2)} pose z: ${pose.orientation.z && pose.orientation.z.toFixed(5)} w: ${pose.orientation.w && pose.orientation.w.toFixed(5)}`);

                const angleUI = Math.atan2(this.directionArrow.y2 - this.angleStartPoint.y, this.directionArrow.x2 - this.angleStartPoint.x); // angle on UI arrow
                this.route.addRoute(this.angleStartPoint, pose, this.angleObject, angleUI);
                this.dispatch(setSelectedMultiPose(this._toPoses()));
            }

            this.angleStartPoint = null;
            this.fab.selection = true;
            this.fab.remove(this.directionArrow);

            opt.e.preventDefault();
            opt.e.stopPropagation();
        });

        this.fab.on('object:moving', (e) => {
            const p = e.target;
            this.isMoving = true;

            const centerXY = p.getCenterPoint();
            if (p.role === ROLE.NODE) {
                p.lineIn && p.lineIn.set({ 'x2': centerXY.x, 'y2': centerXY.y });
                p.lineOut && p.lineOut.set({ 'x1': centerXY.x, 'y1': centerXY.y });
                p.set('fill', '#fff');
            }
        });

        this.fab.on('selection:created', this._select);

        this.fab.on('selection:updated', (opt) => {
            this._deselect(opt);
            this._select(opt);
        });

        this.fab.on('selection:cleared', this._deselect);

        this.fab.on('mouse:over', (opt) => {
            try {
                if (ENABLE_MOUSE_OVER && opt.target !== null && opt.target.role === ROLE.ROBOT) {
                    DEBUG && console.log(`[FabricControl] mouse:over ${opt.target}`, opt);
                    this._setActive(opt.target, true);
                }
            } catch (err) {
                console.error(err);
            }
        });

        this.fab.on('mouse:out', (opt) => {
            try {
                if (ENABLE_MOUSE_OVER && opt.target !== null && opt.target.role === ROLE.ROBOT) {
                    DEBUG && console.log(`[FabricControl] mouse:out ${opt.target}`, opt);
                    this._setActive(opt.target, false);
                }
            } catch (err) {
                console.error(err);
            }
        });

        fabric.Image.fromURL(mapBaseUrl, image => {
            DEBUG_INFO && console.log(`fabric.Image.fromURL ${mapBaseUrl}`, image)
            const img = this._processImage(image);

            this.fab.setBackgroundImage(img, () => {
                this.fab.renderAll();
            });
        }, { crossOrigin: 'anonymous' });

        // this.textInCanvas = new fabric.Text(`${ mapBaseUrl } / ${ mapFilename }\n Mouse Drag with Alt:panning  Ctrl:route  Ctrl + Shfit: new route`,
        //     { fontFamily: 'Noto Sans', fontSize: 20 });
        // this.fab.add(this.textInCanvas);

        this.route = new DrawRoute(this.fab, this.scale);

        this.fab.holder = this;
        return this.fab;
    };

    selectRobot = (targetId) => {
        DEBUG_INFO && console.log(`[FabricControl] select(${targetId})`);
        if (targetId) {
            this.fab.getObjects().forEach(obj => {
                if (obj.robotId) {
                    if (obj.robotId === targetId) {
                        DEBUG_INFO && console.log(`[FabricControl] select ${targetId} for obj: `, obj);
                        this._setActive(obj, true);
                        this.prevActiveObject = obj;
                    } else {
                        DEBUG_INFO && console.log(`[FabricControl] deselect ${targetId} for obj: `, obj);
                        this._setActive(obj, false);
                    }
                }
            });
        } else {
            if (this.prevActiveObject) {
                DEBUG_INFO && console.log(`deselect prev ${targetId} for obj: `);
                this._setActive(this.prevActiveObject, false);
            }
        }
    }

    _setActive = (target, isActive) => {
        const overRect = target.getObjects().find(obj => obj.name === 'actived');
        if (isActive && !overRect) {
            const strokeWidth = 5;
            let rect = new fabric.Rect({
                left: -target.width / 2 - strokeWidth,
                top: -target.height / 2 - strokeWidth,
                stroke: 'blue',
                strokeWidth,
                rx: 20,
                ry: 20,
                fill: 'transparent',
                width: target.width + strokeWidth,
                height: target.height + strokeWidth,
                name: 'actived'
            });
            target.add(rect);
        } else if (!isActive && overRect) {
            target.remove(overRect);
        }
        this.fab.renderAll();
    }

    _select = (opt) => {
        try {
            DEBUG_INFO && console.log(`SHIFT KEY: ${opt.e.shiftKey} CTRL KEY: ${opt.e.ctrlKey}`);

            if (opt.selected.length > 1) {
                this.fab.discardActiveObject();
                return;
            }

            const selected = opt.selected[0];

            DEBUG_INFO && console.log(`selected ${selected.role}:`, selected);

            this._setActive(selected, true);

            switch (selected.role) {
                case ROLE.NODE:
                    this.dispatch(setSelectedNodeFab(selected));
                    break;
                case ROLE.ROBOT:
                    this.dispatch(setSelectedRobotId(selected.robotId));
                    break;
                // case ROLE.POI:
                //     this.resetRoute();
                //     this.dispatch(setSelectedPoi(selected));
                //     this.poiShouldNotMove = selected;
                //     break;
                // case ROLE.POSE:
                //     this.dispatch(setSelectedPose(selected));
                //     break;
                // case ROLE.OTHER:
                //     break;
                default:
                    console.error(`unknown role ${selected.role}`);
                    break;
            }
        } catch (err) {
            console.error(err);
        }
    }

    _setEdge = (edge, isActive) => {
        if (edge instanceof fabric.Group) {
            edge.forEachObject(obj => {
                obj.set({ stroke: isActive ? 'red' : 'blue' });
            })
        } else {
            console.error(`not supported edge type`, typeof edge, edge);
        }
    }

    _deselect = (opt) => {
        try {
            opt.deselected?.forEach(deselected => {
                DEBUG_INFO && console.log(`deselected ${deselected.role}:`, deselected);

                this._setActive(deselected, false);

                switch (deselected.role) {
                    case ROLE.NODE:
                        this.dispatch(setSelectedNodeFab(undefined));
                        break;
                    case ROLE.ROBOT:
                        this.dispatch(setSelectedRobotId(undefined));
                        break;
                    default:
                        break;
                }
            });
        } catch (err) {
            console.error(err);
        }
    }

    removeTemp = () => {
        this.fab.getObjects().forEach(obj => {
            if (obj.name === 'temp') {
                this.fab.remove(obj);
            }
        });
    }

    resetRoute = () => {
        DEBUG && console.log(`resetRoute`);
        this.route.reset();
        this.dispatch(setSelectedMultiPose(undefined));
        this.angleStartPoint = null;
        this.fab.selection = true;
        this.fab.remove(this.directionArrow);
        this.fab.renderAll();
    }

    resizeFab = () => {
        try {
            if (this.fab) {
                this.fab.setWidth(this.parentDiv.clientWidth);
                this.fab.setHeight(this.parentDiv.clientHeight);
                this.fab.renderAll();
            }
        } catch (err) {
            // console.error('resize failed');
        }
    }

    _toPoses = (fractionDigits = 7) => {
        const routes = this.route.getRoutes();
        const r = [];
        routes.forEach((upos) => {
            r.push(this.matrix.translatePoseUserToRobot(upos.x, upos.y, fractionDigits));
        });
        return r;
    }

    destroy = () => {
        this.fab?.canvas?.clear();
    }

    // code from chatGPT
    _processImage(fabricImage) {
        if (!USE_IMAGE_PROCESSING_BACKGROUND) {
            return fabricImage;
        }

        const offCanvas = document.createElement('canvas');
        const offCtx = offCanvas.getContext('2d');

        offCanvas.width = fabricImage.width;
        offCanvas.height = fabricImage.height;

        offCtx.drawImage(fabricImage.getElement(), 0, 0);

        const imageData = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height);
        const data = imageData.data;

        // Process the image data
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            // eslint-disable-next-line no-unused-vars
            const a = data[i + 3];

            // Example: Thicken black lines
            if (r < 50 && g < 50 && b < 50) {
                data[i] = 0; // Red
                data[i + 1] = 0; // Green
                data[i + 2] = 0; // Blue
                data[i + 3] = 255; // Alpha
            }

            // Example: Remove small black/white dots
            if ((r < 50 && g < 50 && b < 50) || (r > 200 && g > 200 && b > 200)) {
                // Check surrounding pixels to determine if it's a small dot
                // (This is a simple example, you might need a more sophisticated algorithm)
                const surroundingPixels = [
                    data[i - 4], data[i + 4], // Left and right
                    data[i - offCanvas.width * 4], data[i + offCanvas.width * 4] // Top and bottom
                ];

                const isSmallDot = surroundingPixels.every(p => p > 200 || p < 50);
                if (isSmallDot) {
                    data[i] = 255; // Red
                    data[i + 1] = 255; // Green
                    data[i + 2] = 255; // Blue
                    data[i + 3] = 255; // Alpha
                }
            }

            // Example: Change gray to shiny color
            if (r > 100 && r < 200 && g > 100 && g < 200 && b > 100 && b < 200) {
                data[i] = 255; // Red
                data[i + 1] = 215; // Green
                data[i + 2] = 0; // Blue
                data[i + 3] = 255; // Alpha
            }
        }

        // Put the processed image data back onto the off-screen canvas
        offCtx.putImageData(imageData, 0, 0);
        // Create a new Fabric.js image from the processed canvas
        const processedImage = new fabric.Image(offCanvas);

        return processedImage;
    }
}

const DEBUG = true;
const DEBUG_INFO = false;