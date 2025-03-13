import { fabric } from "fabric";
import { getNodeIcon } from "./IconManager";
import { DEFAULT_ICON_RADIUS, DEFAULT_STROKE_WIDTH } from "../core/config-fabric-vda";
import FabricMatrix from "../core/FabricMaxtrix";

const ENABLE_OUTLINE = false;

export default class AbstractPrimitive {
    constructor(name, scaleFactor = 1) {
        this.name = name;
        this.matrix = FabricMatrix.getInstance();
        this.scale = FabricMatrix.getInstance().getScale() * scaleFactor;
    }

    _createPoly = ({ angleRadian, color, title, titleColor = 'black' }) => {
        const radius = DEFAULT_ICON_RADIUS;
        const circle = new fabric.Circle({
            originX: 'center',
            originY: 'center',
            radius: radius,
            fill: color,
            strokeWidth: ENABLE_OUTLINE ? DEFAULT_STROKE_WIDTH / 2 : 0,
            stroke: '#665',
            selectable: false,
            evented: false,
        });

        const text = new fabric.Text(`${title}`, {
            fontSize: 12,
            originX: 'center',
            originY: 'center',
            fill: titleColor,
            selectable: false,
            evented: false,
        });


        if (ENABLE_OUTLINE) {
            const direction = new fabric.Line([
                0,
                0,
                radius * Math.cos(angleRadian) - DEFAULT_STROKE_WIDTH / 2,
                radius * Math.sin(angleRadian) - DEFAULT_STROKE_WIDTH / 2],
                {
                    strokeWidth: DEFAULT_STROKE_WIDTH / 2,
                    stroke: 'yellow',
                });

            const circleOrigin = new fabric.Circle({
                originX: 'center',
                originY: 'center',
                radius: radius / 1.5,
                fill: color,
            });
            return new fabric.Group([circle, direction, circleOrigin, text]);
        } else {
            return new fabric.Group([circle, text]);
        }
    }

    _createIcon = async ({ type, color, title, titleColor = 'black', isTop = false }) => {
        const objects = [];
        let imgObj = await this._fabricImageFromURL(type);
        objects.push(imgObj);
        if (title) {
            const text = new fabric.Text(`${title}`, {
                fontSize: 12,
                originX: 'center',
                originY: 'center',
                left: imgObj.width / 2,
                top: isTop ? 0 : imgObj.width / 2,
                fill: titleColor,
                selectable: false,
                evented: false,
                color
            });
            objects.push(text);
        }
        const obj = new fabric.Group(objects);
        obj.selectable = true;
        obj.isImage = true;
        return obj;
    }

    _fabricImageFromURL = async (type) => {
        return new Promise((resolve, reject) => {
            try {
                fabric.Image.fromURL(getNodeIcon(type), img => {
                    try {
                        img.set({
                            hasControls: false,
                            hasBorders: false,
                            selectable: false,
                            evented: false,
                        })
                        resolve(img);
                    } catch (err) {
                        console.error(err);
                        reject(type);
                    }
                });
            } catch (error) {
                reject(error);
            }
        });
    }
}
