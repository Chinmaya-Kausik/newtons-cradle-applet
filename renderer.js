class Renderer {
    constructor(canvas, cradle) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.cradle = cradle;
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        const container = this.canvas.parentElement;
        const rect = container.getBoundingClientRect();
        this.canvas.width = rect.width - 40;
        this.canvas.height = rect.height - 40;
        
        if (this.cradle) {
            this.cradle.canvasWidth = this.canvas.width;
            this.cradle.canvasHeight = this.canvas.height;
            this.cradle.initializeBalls();
        }
    }
    
    render() {
        this.clear();
        this.drawFrame();
        this.drawStrings();
        this.drawBalls();
    }
    
    clear() {
        this.ctx.fillStyle = '#f8f9fa';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    drawFrame() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        
        ctx.beginPath();
        ctx.moveTo(width * 0.15, 80);
        ctx.lineTo(width * 0.85, 80);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(width * 0.15, 60);
        ctx.lineTo(width * 0.15, 100);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(width * 0.85, 60);
        ctx.lineTo(width * 0.85, 100);
        ctx.stroke();
        
        const gradient = ctx.createLinearGradient(0, 60, 0, 100);
        gradient.addColorStop(0, 'rgba(0,0,0,0.1)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(width * 0.15, 80, width * 0.7, 20);
    }
    
    drawStrings() {
        const ctx = this.ctx;
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 1;
        
        for (let ball of this.cradle.balls) {
            ctx.beginPath();
            ctx.moveTo(ball.pivotX, ball.pivotY);
            ctx.lineTo(ball.x, ball.y);
            ctx.stroke();
        }
    }
    
    drawBalls() {
        const ctx = this.ctx;
        
        for (let ball of this.cradle.balls) {
            ctx.save();
            
            ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetX = 2;
            ctx.shadowOffsetY = 4;
            
            const gradient = ctx.createRadialGradient(
                ball.x - ball.radius * 0.3,
                ball.y - ball.radius * 0.3,
                0,
                ball.x,
                ball.y,
                ball.radius
            );
            
            const baseColor = ball.color;
            const hsl = baseColor.match(/\d+/g);
            
            // Highlight dragged balls
            if (ball.isDragging) {
                const lightColor = `hsl(${hsl[0]}, ${hsl[1]}%, 85%)`;
                const darkColor = `hsl(${hsl[0]}, ${hsl[1]}%, 45%)`;
                gradient.addColorStop(0, lightColor);
                gradient.addColorStop(0.7, `hsl(${hsl[0]}, ${hsl[1]}%, 65%)`);
                gradient.addColorStop(1, darkColor);
            } else {
                const lightColor = `hsl(${hsl[0]}, ${hsl[1]}%, 70%)`;
                const darkColor = `hsl(${hsl[0]}, ${hsl[1]}%, 30%)`;
                gradient.addColorStop(0, lightColor);
                gradient.addColorStop(0.7, baseColor);
                gradient.addColorStop(1, darkColor);
            }
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
            
            // Add extra outline for dragged balls
            if (ball.isDragging) {
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(ball.x, ball.y, ball.radius + 2, 0, Math.PI * 2);
                ctx.stroke();
            }
            
            const darkColor = `hsl(${hsl[0]}, ${hsl[1]}%, 30%)`;
            ctx.strokeStyle = darkColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
            ctx.stroke();
            
            const highlightGradient = ctx.createRadialGradient(
                ball.x - ball.radius * 0.3,
                ball.y - ball.radius * 0.3,
                0,
                ball.x - ball.radius * 0.3,
                ball.y - ball.radius * 0.3,
                ball.radius * 0.5
            );
            highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
            highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            
            ctx.fillStyle = highlightGradient;
            ctx.beginPath();
            ctx.arc(
                ball.x - ball.radius * 0.3,
                ball.y - ball.radius * 0.3,
                ball.radius * 0.4,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }
    }
}