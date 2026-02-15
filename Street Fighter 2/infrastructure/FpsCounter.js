export class FPSCounter {
    constructor() {
        this.fps = 0;
    }

    update(secondsPassed) {
        this.fps = Math.round(1/secondsPassed);
        
    }

    draw(renderer){
        renderer.font ="bold 12px Arial";
        renderer.fillStyle  = "black";
        renderer.textAlign="center";
        renderer.fillText(`FPS: ${this.fps}`, renderer.canvas.width-40,210);
    }
}