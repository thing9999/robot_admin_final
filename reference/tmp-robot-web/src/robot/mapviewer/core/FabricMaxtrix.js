import { fabric } from "fabric";

export default class FabricMatrix {
    setMap(map) {
        this.map = map;

        if (!this.map.version) {
            console.log('🆘 currentMap.version required. old matrix deprecated!');
        }
    }

    static getInstance() {
        if (!FabricMatrix.instance) {
            FabricMatrix.instance = new FabricMatrix();
        }
        return FabricMatrix.instance;
    }

    translatePoseUserToRobot = (x, y, fractionDigits = -1) => {
        const user = new fabric.Point(x, y);

        const robot = {
            x: (user.x * this.map.resolution) + this.map.originX,
            y: (this.map.height - user.y) * this.map.resolution + this.map.originY
        }
        if (fractionDigits > 0) {
            robot.x = parseFloat(robot.x.toFixed(fractionDigits));
            robot.y = parseFloat(robot.y.toFixed(fractionDigits));
        }

        if (DEBUG_INFO) {
            this.log = `(x:${Math.floor(user.x)} y:${Math.floor(user.y)}) ==> slam(x:${robot.x} y:${robot.y})`;
            console.log(this.log);
        }

        return robot;
    }

    translatePoseRobotToUser = (x, y) => {
        try {
            let ux = (x - this.map.originX) / this.map.resolution;
            let uy = this.map.height - (y - this.map.originY) / this.map.resolution;
            const user = new fabric.Point(ux, uy);
            const log = `(x:${Math.floor(x)} y:${Math.floor(y)}) ==> user(x:${Math.floor(user.x)} y:${Math.floor(user.y)}) ------ ox: ${this.map.originX} oy: ${this.map.originY} h: ${this.map.height}`;
            DEBUG_INFO && console.log(log);
            return user;
        } catch (err) {
            console.error(err);
            console.log(`[ERROR] map:`, this.map);
        }
    }

    getLog = (x, y, fractionDigits) => {
        this.translatePoseUserToRobot(x, y, fractionDigits);
        return this.log;
    }

    getScale = () => {
        return this.map.uiIconScale;
    }
}

// eslint-disable-next-line no-unused-vars
const DEBUG = true;
const DEBUG_INFO = false;