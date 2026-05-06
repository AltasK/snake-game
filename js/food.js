class Food {
    constructor(canvasWidth, canvasHeight, gridSize) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.gridSize = gridSize;
        this.position = { x: 0, y: 0 };
        this.colorHue = 0;
        this.pulseScale = 1;
        this.pulseDirection = 1;
        this.spawn();
    }

    spawn(snakeBody = []) {
        let validPosition = false;
        while (!validPosition) {
            this.position.x = Math.floor(Math.random() * (this.canvasWidth / this.gridSize)) * this.gridSize;
            this.position.y = Math.floor(Math.random() * (this.canvasHeight / this.gridSize)) * this.gridSize;
            validPosition = !snakeBody.some(
                segment => segment.x === this.position.x && segment.y === this.position.y
            );
        }
        this.colorHue = Math.random() * 360;
    }

    updatePulse() {
        this.pulseScale += 0.02 * this.pulseDirection;
        if (this.pulseScale >= 1.15) this.pulseDirection = -1;
        if (this.pulseScale <= 0.85) this.pulseDirection = 1;
    }

    draw(ctx) {
        this.updatePulse();
        this.colorHue = (this.colorHue + 0.5) % 360;

        ctx.save();
        ctx.translate(this.position.x + this.gridSize / 2, this.position.y + this.gridSize / 2);
        ctx.scale(this.pulseScale, this.pulseScale);

        ctx.fillStyle = `hsl(${this.colorHue}, 100%, 60%)`;
        ctx.shadowColor = `hsl(${this.colorHue}, 100%, 60%)`;
        ctx.shadowBlur = 15;

        ctx.beginPath();
        ctx.arc(0, 0, this.gridSize / 2 - 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.restore();
    }

    checkCollision(head) {
        return head.x === this.position.x && head.y === this.position.y;
    }
}

export default Food;
