import { fabric } from "fabric";
import Queue from "../../util/Queue";

const DEFAULT_ICON_RADIUS = 12;

export default class DrawRoute {
    constructor(fab, scale = 1) {
        this.fab = fab;
        this.scale = scale;
        this.radius = DEFAULT_ICON_RADIUS * scale;

        this.queue = new Queue();
        this.lines = [];

        // this.fab.on('object:moving', (e) => {
        //     console.log('object:moving', e);

        //     const p = e.target;
        //     // TODO pose
        //     console.log(p.pose);

        //     p.lineIn && p.lineIn.set({ 'x2': p.left + p.width / 2, 'y2': p.top + p.height / 2 });
        //     p.lineOut && p.lineOut.set({ 'x1': p.left + p.width / 2, 'y1': p.top + p.height / 2 });

        //     p.set('fill', '#fff');

        //     this.fab.renderAll();
        // });
    }

    addRoute = (point, pose, obj, angle) => {
        if (obj) {
            obj.radius = obj.width ? obj.width / 2 : this.radius;
            console.log(obj);
        }

        let target;

        if (this.queue.size() < 1) {
            target = this.createCircle(obj, point.x, point.y, angle);
        } else {
            const radius = this.previousTarget.radius;
            const line = this.createLine([
                this.previousTarget.left + radius,
                this.previousTarget.top + radius,
                point.x,
                point.y
            ]);
            this.previousTarget.lineOut = line;

            target = this.createCircle(obj, point.x, point.y, angle, line,);
            this.lines.push(line);
            this.fab.add(line);
        }
        target.pose = pose;

        this.previousTarget = target;
        this.queue.enqueue(target);
        obj === null && this.fab.add(target);
    }

    reset = () => {
        while (this.queue.size() > 0) {
            const c = this.queue.dequeue();
            this.fab.remove(c);
        }
        this.lines.forEach(line => {
            this.fab.remove(line);
        })
        this.queue.clear();
    }

    getRoutes = () => {
        return this.queue.getArrayXY();
    }

    createCircle = (obj, mx, my, angleRadian = 0, lineIn = undefined, lineOut = undefined) => {
        console.log(`[DrawRoute] createCircle ${mx} ${my} ${angleRadian}`);

        let c = obj;
        if (obj === null) {
            const cx = mx - this.radius;
            const cy = my - this.radius;

            const circle = new fabric.Circle({
                left: cx,
                top: cy,
                strokeWidth: 5 * this.scale,
                radius: this.radius,
                fill: '#fff',
                stroke: '#665'
            });

            const direction = new fabric.Line([
                mx + 1,
                my,
                mx + this.radius * Math.cos(angleRadian),
                my + this.radius * Math.sin(angleRadian)],
                {
                    stroke: 'black',
                    strokeWidth: 2 * this.scale,
                });

            const circleOrigin = new fabric.Circle({
                left: mx,
                top: my,
                strokeWidth: 1 * this.scale,
                radius: 1,
                fill: 'blue',
                stroke: '#665'
            });

            c = new fabric.Group([circle, direction, circleOrigin]);

            c.hasControls = c.hasBorders = false;
            c.role = 'pose';
            c.radius = this.radius;
            c.x = mx - this.radius;
            c.y = my - this.radius;
        }

        c.index = this.lastCircleXY++;

        if (lineIn) {
            c.lineIn = lineIn;
        }
        if (lineOut) {
            c.lineOut = lineOut;
        }

        return c;
    }

    createLine = (coord) => {
        return new fabric.Line(coord, {
            fill: 'red',
            stroke: 'red',
            strokeWidth: 5 * this.scale,
            selectable: true,
            evented: false,
        });
    }
}
