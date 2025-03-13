export default class Queue {
    constructor() {
        this.items = [];
    }

    enqueue(element) {
        this.items.push(element);
    }

    dequeue() {
        if (this.isEmpty()) {
            return null;
        }
        return this.items.shift();
    }

    enqueueAtFirst(element) {
        this.items.unshift(element);
    }

    clear() {
        this.items = [];
    }

    peek() {
        if (this.isEmpty()) {
            return null;
        }
        return this.items[0];
    }

    isEmpty() {
        return this.items.length === 0;
    }

    size() {
        return this.items.length;
    }

    print() {
        console.log(this.items);
    }

    toString() {
        let s = '';
        this.items.forEach(item => s += `<${item.type}|${item.task}|${item.value}>\n`);
        return s;
    }

    getArrayXY() {
        const r = [];
        this.items.forEach(item => {
            r.push({ x: item.left, y: item.top });
        });
        return r;
    }
}