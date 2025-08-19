// Simple, clean physics based on sinusoidal functions and sorting
class SinusoidalMotion {
    constructor(amplitude = 0, phase = 0, startTime = 0) {
        this.amplitude = amplitude;
        this.phase = phase;
        this.startTime = startTime;
    }
    
    getAngle(currentTime, omega) {
        if (this.amplitude === 0) return 0;
        const t = currentTime - this.startTime;
        return this.amplitude * Math.cos(omega * t + this.phase);
    }
    
    getVelocity(currentTime, omega) {
        if (this.amplitude === 0) return 0;
        const t = currentTime - this.startTime;
        return -this.amplitude * omega * Math.sin(omega * t + this.phase);
    }
}

class Ball {
    constructor(index, x, y, radius, stringLength) {
        this.index = index;
        this.originalIndex = index; // For color
        this.radius = radius;
        this.stringLength = stringLength;
        this.pivotX = x;
        this.pivotY = y - stringLength;
        
        // Current state
        this.angle = 0;
        this.x = x;
        this.y = y;
        this.isDragging = false;
        
        this.color = this.generateColor(index);
        this.angleHistory = [];
        this.maxHistoryLength = 500;
    }
    
    generateColor(index) {
        const hue = (index * 360 / 10) % 360;
        return `hsl(${hue}, 70%, 50%)`;
    }
    
    updatePosition(angle) {
        this.angle = angle;
        this.x = this.pivotX + this.stringLength * Math.sin(angle);
        this.y = this.pivotY + this.stringLength * Math.cos(angle);
        
        this.angleHistory.push(angle);
        if (this.angleHistory.length > this.maxHistoryLength) {
            this.angleHistory.shift();
        }
    }
    
    setAngleFromPosition(x, y) {
        const dx = x - this.pivotX;
        const dy = y - this.pivotY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            const normalizedX = dx / distance;
            const normalizedY = dy / distance;
            
            this.x = this.pivotX + normalizedX * this.stringLength;
            this.y = this.pivotY + normalizedY * this.stringLength;
            this.angle = Math.atan2(this.x - this.pivotX, this.y - this.pivotY);
        }
    }
    
    startDragging() {
        this.isDragging = true;
    }
    
    stopDragging() {
        this.isDragging = false;
    }
    
    isColliding(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < (this.radius + other.radius);
    }
    
    reset() {
        this.angle = 0;
        this.isDragging = false;
        this.x = this.pivotX;
        this.y = this.pivotY + this.stringLength;
        this.angleHistory = [];
    }
}

class NewtonsCradle {
    constructor(numBalls, canvasWidth, canvasHeight) {
        this.numBalls = numBalls;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.balls = [];
        this.sinusoids = []; // Array of SinusoidalMotion objects - NEVER CHANGE
        
        this.stringLength = 200;
        this.ballRadius = 20;
        this.gravity = 500;
        this.omega = Math.sqrt(this.gravity / this.stringLength);
        
        this.isRunning = false;
        this.isPaused = false;
        this.currentTime = 0;
        
        this.collisionCallbacks = [];
        this.lastAngles = []; // For collision detection
        
        this.initializeBalls();
    }
    
    initializeBalls() {
        this.balls = [];
        this.sinusoids = [];
        this.lastAngles = [];
        
        const spacing = this.ballRadius * 2;
        const totalWidth = spacing * (this.numBalls - 1);
        const startX = this.canvasWidth / 2 - totalWidth / 2;
        const pivotY = 100;
        
        // Create sinusoidal motions (one per ball) - these NEVER change once created
        for (let i = 0; i < this.numBalls; i++) {
            this.sinusoids.push(new SinusoidalMotion());
            this.lastAngles.push(0);
        }
        
        // Create balls at their physical positions
        for (let i = 0; i < this.numBalls; i++) {
            const x = startX + i * spacing;
            const y = pivotY + this.stringLength;
            const ball = new Ball(i, x, y, this.ballRadius, this.stringLength);
            this.balls.push(ball);
        }
    }
    
    update(dt) {
        if (!this.isRunning || this.isPaused) return;
        
        this.currentTime += dt;
        
        // Step 1: Compute all current angles from sinusoids
        const currentAngles = [];
        for (let i = 0; i < this.numBalls; i++) {
            const angle = this.sinusoids[i].getAngle(this.currentTime, this.omega);
            currentAngles.push(angle);
        }
        
        // Step 2: Check for collisions (when angles match)
        this.checkCollisions(currentAngles);
        
        // Step 3: Sort angles to maintain physical ordering
        const sortedAngles = [...currentAngles].sort((a, b) => a - b);
        
        // Step 4: Assign positions - leftmost ball gets leftmost angle, etc.
        for (let i = 0; i < this.numBalls; i++) {
            if (!this.balls[i].isDragging) {
                this.balls[i].updatePosition(sortedAngles[i]);
            }
        }
        
        this.lastAngles = currentAngles;
    }
    
    checkCollisions(currentAngles) {
        // Check when any two angles match (collision condition)
        for (let i = 0; i < currentAngles.length; i++) {
            for (let j = i + 1; j < currentAngles.length; j++) {
                const angleDiff = Math.abs(currentAngles[i] - currentAngles[j]);
                const lastAngleDiff = Math.abs(this.lastAngles[i] - this.lastAngles[j]);
                
                // Collision occurs when angles cross (were different, now same)
                if (angleDiff < 0.005 && lastAngleDiff > 0.005) {
                    const velocity1 = this.sinusoids[i].getVelocity(this.currentTime, this.omega);
                    const velocity2 = this.sinusoids[j].getVelocity(this.currentTime, this.omega);
                    const relativeVelocity = Math.abs(velocity1 - velocity2);
                    
                    if (relativeVelocity > 0.01) {
                        // Trigger sound for collision
                        this.triggerCollisionCallbacks(i, j, relativeVelocity);
                    }
                }
            }
        }
    }
    
    setSinusoidMotion(index, amplitude, phase) {
        if (index >= 0 && index < this.sinusoids.length) {
            this.sinusoids[index].amplitude = amplitude;
            this.sinusoids[index].phase = phase;
            this.sinusoids[index].startTime = this.currentTime;
        }
    }
    
    setSinusoidFromAngleAndVelocity(index, angle, velocity) {
        if (index >= 0 && index < this.sinusoids.length) {
            // Calculate amplitude from energy: A = sqrt(θ² + (v/ω)²)
            const amplitude = Math.sqrt(angle * angle + (velocity / this.omega) * (velocity / this.omega));
            
            if (amplitude < 0.001) {
                this.sinusoids[index].amplitude = 0;
                this.sinusoids[index].phase = 0;
                return;
            }
            
            // Calculate phase: φ = atan2(-v/(Aω), θ/A)
            const phase = Math.atan2(-velocity / (amplitude * this.omega), angle / amplitude);
            
            this.sinusoids[index].amplitude = amplitude;
            this.sinusoids[index].phase = phase;
            this.sinusoids[index].startTime = this.currentTime;
        }
    }
    
    triggerCollisionCallbacks(index1, index2, velocity) {
        for (let callback of this.collisionCallbacks) {
            callback(index1, index2, velocity);
        }
    }
    
    onCollision(callback) {
        this.collisionCallbacks.push(callback);
    }
    
    start() {
        this.isRunning = true;
        this.isPaused = false;
        this.currentTime = 0;
        
        // Set start times for all sinusoids
        for (let sinusoid of this.sinusoids) {
            if (sinusoid.amplitude > 0) {
                sinusoid.startTime = this.currentTime;
            }
        }
    }
    
    pause() {
        this.isPaused = true;
    }
    
    resume() {
        this.isPaused = false;
    }
    
    stop() {
        this.isRunning = false;
        this.isPaused = false;
    }
    
    reset() {
        this.stop();
        this.currentTime = 0;
        this.lastAngles = [];
        
        for (let i = 0; i < this.numBalls; i++) {
            this.balls[i].reset();
            this.sinusoids[i].amplitude = 0;
            this.sinusoids[i].phase = 0;
            this.lastAngles.push(0);
        }
    }
    
    getBallAt(x, y) {
        for (let ball of this.balls) {
            const dx = x - ball.x;
            const dy = y - ball.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance <= ball.radius) {
                return ball;
            }
        }
        return null;
    }
    
    setNumberOfBalls(num) {
        this.numBalls = num;
        this.reset();
        this.initializeBalls();
    }
    
    // Handle dragging
    handleDraggedBall(draggedBall) {
        if (draggedBall && !draggedBall.isDragging) {
            // When user releases, set up sinusoidal motion
            if (Math.abs(draggedBall.angle) > 0.001) {
                this.setSinusoidMotion(
                    draggedBall.index,
                    Math.abs(draggedBall.angle),
                    draggedBall.angle >= 0 ? 0 : Math.PI
                );
            }
        }
    }
    
    // Set initial conditions for all balls
    setInitialConditions(angles, velocities) {
        // Set sinusoids directly from input arrays (for manual velocity input)
        for (let i = 0; i < this.numBalls; i++) {
            if (i < angles.length) {
                this.setSinusoidFromAngleAndVelocity(i, angles[i], velocities[i]);
            } else {
                this.setSinusoidFromAngleAndVelocity(i, 0, 0);
            }
        }
    }
    
    // Set initial conditions with sorting (for random generation)
    setInitialConditionsSorted(angles, velocities) {
        // Sort angles while keeping track of original indices
        const angleData = angles.map((angle, index) => ({ angle, velocity: velocities[index], index }));
        angleData.sort((a, b) => a.angle - b.angle);
        
        // Assign sorted angles to ball positions (leftmost gets smallest angle)
        for (let i = 0; i < this.numBalls; i++) {
            if (i < angleData.length) {
                const data = angleData[i];
                this.setSinusoidFromAngleAndVelocity(i, data.angle, data.velocity);
            } else {
                this.setSinusoidFromAngleAndVelocity(i, 0, 0);
            }
        }
    }
    
    // Generate random configuration
    generateRandomConfiguration(maxAmplitude = 0.26) {
        const angles = [];
        const velocities = [];
        
        for (let i = 0; i < this.numBalls; i++) {
            // Random angle within specified max amplitude
            const angle = (Math.random() - 0.5) * 2 * maxAmplitude;
            
            // Random velocity proportional to max amplitude (moderate velocities)
            const maxVelocity = maxAmplitude * this.omega; // Scale velocity with amplitude
            const velocity = (Math.random() - 0.5) * 2 * maxVelocity;
            
            angles.push(angle);
            velocities.push(velocity);
        }
        
        this.setInitialConditionsSorted(angles, velocities);
    }
}