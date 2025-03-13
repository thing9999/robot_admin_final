import { ROLE, WAYPOINT_TYPE } from "../core/config-fabric-vda";
import AbstractPrimitive from "./AbstractPrimitive";
import { fabric } from "fabric";

export default class Robot extends AbstractPrimitive {
    constructor(robotId, color, useAnimation = true) {
        super(robotId, 0.7);
        this.color = color;
        this.useAnimation = useAnimation;
        this.isDisabled = false;
    }

    createFabObj = async ({
        robotId,
        userMapXY,
        angleRadian = 0,
        useImage = true,
        color = 'black'
    }) => {

        let obj;
        if (useImage) {
            obj = await this._createIcon({ type: WAYPOINT_TYPE.ROBOT, title: robotId, titleColor: this.color, isTop: true, color });
        } else {
            obj = this._createPoly({ angleRadian, title: robotId, titleColor: this.color, color });
        }

        obj.role = ROLE.ROBOT;
        obj.robot = this;
        obj.robotId = robotId;
        obj.set({
            left: userMapXY.x,
            top: userMapXY.y,
            scaleX: this.scale,
            scaleY: this.scale,
            originX: 'center',
            originY: 'center',
            hasControls: false,
            hasBorders: false,
            selectable: true,
            evented: true,
        });

        this.fabObj = obj;

        return obj;
    }

    getFabObj = () => {
        return this.fabObj;
    }

    _animatePosition(userPos, degree, interval) {
        let isAnimating = false;
        let lastChangeTime = 0;
        const changeInterval = 16; //32;

        const x1 = this.fabObj.left;
        const y1 = this.fabObj.top;
        const a1 = this.fabObj.angle;
        const x2 = userPos.x;
        const y2 = userPos.y;
        const a2 = degree;

        if (Number.isNaN(x1) || Number.isNaN(y1) || Number.isNaN(x2) || Number.isNaN(y2)
            || Number.isNaN(a1) || Number.isNaN(a2)) {
            throw new Error(`NaN`);
        }

        this.fabObj.set({
            angle: degree
        });

        if (!isAnimating) {
            isAnimating = true;
            fabric.util.animate({
                startValue: [x1, y1],
                endValue: [x2, y2],
                duration: interval,
                onChange: ([x, y]) => {
                    this.fabObj.set({
                        top: y,
                        left: x,
                    });

                    const currentTime = performance.now();
                    if (currentTime - lastChangeTime >= changeInterval) {
                        this.fabObj.canvas.renderAll();
                        lastChangeTime = currentTime;
                    }
                },
                onComplete: () => {
                    isAnimating = false;
                }
            });
        } else {
            console.log(`animation in progress`);
        }
    }

    _setPosition = (userPos, degree) => {
        this.fabObj.set({
            left: userPos.x,
            top: userPos.y,
            scaleX: this.scale,
            scaleY: this.scale,
            originX: 'center',
            originY: 'center',
            hasControls: false,
            hasBorders: false,
            selectable: true,
            evented: true,
            angle: degree
        });
    }

    updateState = (userPos, degree = 0, interval = 1000) => {
        try {
            this._enableObject();

            const d = Number.isNaN(degree) ? 0 : degree;

            if (!this.prev) {
                this.prev = { userPos, degree };
            } else {
                if (this.prev.userPos.x === userPos.x && this.prev.userPos.y === userPos.y && this.prev.degree === degree) {
                    // console.log(`robot is not moving`);
                    return;
                } else {
                    this.prev = { userPos, degree };
                }
            }

            try {
                if (this.useAnimation) {
                    this._animatePosition(userPos, d, interval);
                } else {
                    this._setPosition(userPos, d);
                }
            } catch (err) {
                console.log(`animatePosition failed`, err);
                this._setPosition(userPos, d);
            }
        } catch (err) {
            console.error(err);
        }
    }

    setInfo = (infoMsg = undefined) => {
        if (infoMsg) {
            const c = this.fabObj.getCenterPoint();
            const disabledText = new fabric.Text(infoMsg, {
                left: c / 2,
                bottom: 0,
                fontSize: 16,
                fill: 'red',
                originX: 'center',
                originY: 'bottom',
                id: 'disabledText',
                opacity: 1.0,
                fontWeight: 'bold',
                fontFamily: 'Roboto',
                backgroundColor: 'rgba(255,255,255,0.6)'
            });

            this.fabObj.add(disabledText);
            this.fabObj.canvas.renderAll();
        } else {
            this._enableObject();
        }
    }

    setError = (errorMsg = undefined) => {
        if (errorMsg) {
            this._disableObject(errorMsg);
        } else {
            this._enableObject();
        }
    }

    _disableObject(title = `No Signal`) {
        if (!this.isDisabled) {
            this.isDisabled = true;
            this.fabObj.set({
                opacity: 0.5
            });
            const c = this.fabObj.getCenterPoint();
            const disabledText = new fabric.Text(title, {
                left: c / 2,
                top: c / 2,
                fontSize: 16,
                fill: 'red',
                originX: 'center',
                originY: 'bottom',
                id: 'disabledText',
                opacity: 1.0,
                fontWeight: 'bold',
                fontFamily: 'Roboto',
                backgroundColor: 'rgba(255,255,255,0.6)'
            });

            this.fabObj.add(disabledText);
            this.fabObj.canvas.renderAll();
        }
    }

    _enableObject() {
        if (this.isDisabled) {
            this.isDisabled = false;
            this.fabObj.set({
                opacity: 1
            });

            const disabledText = this.fabObj.getObjects().find(obj => obj.id === 'disabledText');
            if (disabledText) {
                this.fabObj.remove(disabledText);
            }
            this.fabObj.canvas.renderAll();
        }
    }
}
