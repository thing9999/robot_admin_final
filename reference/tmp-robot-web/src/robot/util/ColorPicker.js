const COLORS = [
    'red', 'green', 'blue', 'orange', 'purple',
    'pink', 'brown', 'black', 'gray', 'cyan',
    'magenta', 'lime', 'navy', 'teal', 'maroon', 'olive'
];


export default class ColorPicker {
    constructor() {
        this.colors = COLORS;
        this.items = {};
    }

    _getRandomColor = () => {
        try {
            let selectedColors = Object.values(this.items);
            const availableColors = this.colors.filter(color => !selectedColors.includes(color));
            return availableColors[Math.floor(Math.random() * availableColors.length)];
        } catch (err) {
            console.error(err);
        }
    }

    assign = (id) => {
        let color = this._getRandomColor(id);
        if (!color) {
            const randomColor = Math.floor(Math.random() * 16777215).toString(16);
            const hex = `#${randomColor.padStart(6, '0')}`;
            COLORS.push(hex);
            color = hex;
        }

        this.items[id] = color;
        return color;
    }
}