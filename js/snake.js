class Snake {
    constructor(canvasWidth, canvasHeight, gridSize) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.gridSize = gridSize;
        this.reset();
    }

    reset() {
        const startX = Math.floor(this.canvasWidth / (2 * this.gridSize)) * this.gridSize;
        const startY = Math.floor(this.canvasHeight / (2 * this.gridSize)) * this.gridSize;
        this.body = [
            { x: startX, y: startY },
            { x: startX - this.gridSize, y: startY },
            { x: startX - 2 * this.gridSize, y: startY }
        ];
        this.direction = { x: this.gridSize, y: 0 };
        this.nextDirection = { x: this.gridSize, y: 0 };
        this.colorHue = 120;
    }

    changeDirection(newDirection) {
        const { x, y } = this.direction;
        const { x: nx, y: ny } = newDirection;
        
        if ((x === 0 && nx !== 0) || (y === 0 && ny !== 0)) {
            this.nextDirection = newDirection;
        }
    }

    move() {
        this.direction = { ...this.nextDirection };
        const head = {
            x: this.body[0].x + this.direction.x,
            y: this.body[0].y + this.direction.y
        };
        this.body.unshift(head);
    }

    grow() {
        this.colorHue = (this.colorHue + 30) % 360;
    }

    shrink() {
        this.body.pop();
    }

    checkSelfCollision() {
        const head = this.body[0];
        for (let i = 1; i < this.body.length; i++) {
            if (head.x === this.body[i].x && head.y === this.body[i].y) {
                return true;
            }
        }
        return false;
    }

    checkWallCollision() {
        const head = this.body[0];
        return (
            head.x < 0 ||
            head.x >= this.canvasWidth ||
            head.y < 0 ||
            head.y >= this.canvasHeight
        );
    }

    draw(ctx) {
        this.body.forEach((segment, index) => {
            const hue = (this.colorHue + index * 10) % 360;
            const saturation = 80;
            const lightness = index === 0 ? 60 : 50;
            
            ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
            ctx.shadowColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
            ctx.shadowBlur = 10;
            
            const padding = 1;
            ctx.beginPath();
            ctx.roundRect(
                segment.x + padding,
                segment.y + padding,
                this.gridSize - padding * 2,
                this.gridSize - padding * 2,
                4
            );
            ctx.fill();
            
            ctx.shadowBlur = 0;
        });
    }
}

export default Snake;
