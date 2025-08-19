class GraphRenderer {
    constructor(canvas, cradle) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.cradle = cradle;
        
        this.timeWindow = 10;
        this.timeStep = 0;
        this.pixelsPerSecond = 50;
        
        this.padding = {
            top: 30,
            right: 40,
            bottom: 40,
            left: 50
        };
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        const container = this.canvas.parentElement;
        const rect = container.getBoundingClientRect();
        this.canvas.width = rect.width - 40;
        this.canvas.height = rect.height - 80;
    }
    
    render(dt) {
        if (this.cradle.isRunning && !this.cradle.isPaused) {
            this.timeStep += dt;
        }
        
        this.clear();
        this.drawAxes();
        this.drawGrid();
        this.drawCurves();
        this.drawMovingDots();
        this.drawLabels();
    }
    
    clear() {
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    drawAxes() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.moveTo(this.padding.left, this.padding.top);
        ctx.lineTo(this.padding.left, height - this.padding.bottom);
        ctx.lineTo(width - this.padding.right, height - this.padding.bottom);
        ctx.stroke();
    }
    
    drawGrid() {
        const ctx = this.ctx;
        const width = this.canvas.width - this.padding.left - this.padding.right;
        const height = this.canvas.height - this.padding.top - this.padding.bottom;
        
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 0.5;
        
        for (let i = 0; i <= 10; i++) {
            const x = this.padding.left + (i * width / 10);
            ctx.beginPath();
            ctx.moveTo(x, this.padding.top);
            ctx.lineTo(x, this.canvas.height - this.padding.bottom);
            ctx.stroke();
        }
        
        for (let i = 0; i <= 4; i++) {
            const y = this.padding.top + (i * height / 4);
            ctx.beginPath();
            ctx.moveTo(this.padding.left, y);
            ctx.lineTo(this.canvas.width - this.padding.right, y);
            ctx.stroke();
        }
    }
    
    drawCurves() {
        const ctx = this.ctx;
        const width = this.canvas.width - this.padding.left - this.padding.right;
        const height = this.canvas.height - this.padding.top - this.padding.bottom;
        const centerY = this.padding.top + height / 2;
        
        for (let ball of this.cradle.balls) {
            if (ball.angleHistory.length < 2) continue;
            
            ctx.strokeStyle = ball.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            
            const startIndex = Math.max(0, ball.angleHistory.length - 300);
            
            for (let i = startIndex; i < ball.angleHistory.length; i++) {
                const timeOffset = (i - startIndex) / 60;
                const x = this.padding.left + (timeOffset * this.pixelsPerSecond);
                
                // Plot angle θ(t) directly - this is the pure sinusoidal quantity
                const angle = ball.angleHistory[i];
                
                // Scale for better visualization: use full height for π/4 radians (45 degrees)
                const maxAngle = Math.PI / 4; // π/4 radians = 45 degrees
                const y = centerY - (angle * height / (2 * maxAngle));
                
                if (i === startIndex) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }
            
            ctx.stroke();
        }
    }
    
    drawMovingDots() {
        const ctx = this.ctx;
        const width = this.canvas.width - this.padding.left - this.padding.right;
        const height = this.canvas.height - this.padding.top - this.padding.bottom;
        const centerY = this.padding.top + height / 2;
        
        for (let ball of this.cradle.balls) {
            const x = this.padding.left + width * 0.9;
            // Plot current angle position on the sinusoidal curve
        const maxAngle = Math.PI / 4;
        const y = centerY - (ball.angle * height / (2 * maxAngle));
            
            ctx.fillStyle = ball.color;
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }
    
    drawLabels() {
        const ctx = this.ctx;
        
        ctx.fillStyle = '#666';
        ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
        
        ctx.save();
        ctx.translate(15, this.canvas.height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.fillText('Angle θ(t) (radians)', 0, 0);
        ctx.restore();
        
        ctx.textAlign = 'center';
        ctx.fillText('Time (seconds)', this.canvas.width / 2, this.canvas.height - 10);
        
        const height = this.canvas.height - this.padding.top - this.padding.bottom;
        const centerY = this.padding.top + height / 2;
        
        ctx.textAlign = 'right';
        ctx.fillText('+π/4', this.padding.left - 5, this.padding.top + height * 0.25);
        ctx.fillText('0', this.padding.left - 5, centerY);
        ctx.fillText('-π/4', this.padding.left - 5, this.padding.top + height * 0.75);
        
        for (let i = 0; i <= 5; i++) {
            const x = this.padding.left + (i * 2 * this.pixelsPerSecond);
            ctx.textAlign = 'center';
            ctx.fillText(`${i * 2}`, x, this.canvas.height - this.padding.bottom + 20);
        }
    }
    
    updateLegend() {
        const legendDiv = document.getElementById('legend');
        legendDiv.innerHTML = '';
        
        for (let ball of this.cradle.balls) {
            const item = document.createElement('div');
            item.className = 'legend-item';
            
            const color = document.createElement('div');
            color.className = 'legend-color';
            color.style.backgroundColor = ball.color;
            
            const label = document.createElement('span');
            label.textContent = `Ball ${ball.index + 1}`;
            
            item.appendChild(color);
            item.appendChild(label);
            legendDiv.appendChild(item);
        }
    }
}