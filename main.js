class App {
    constructor() {
        this.cradleCanvas = document.getElementById('cradleCanvas');
        this.graphCanvas = document.getElementById('graphCanvas');
        
        this.cradle = new NewtonsCradle(5, this.cradleCanvas.width, this.cradleCanvas.height);
        this.renderer = new Renderer(this.cradleCanvas, this.cradle);
        this.graphRenderer = new GraphRenderer(this.graphCanvas, this.cradle);
        this.audioSystem = new AudioSystem();
        
        this.draggedBall = null;
        this.lastTime = 0;
        this.animationId = null;
        
        this.initializeControls();
        this.initializeInteraction();
        this.initializeAudio();
        
        this.animate(0);
    }
    
    initializeControls() {
        const ballCountSlider = document.getElementById('ballCount');
        const ballCountDisplay = document.getElementById('ballCountDisplay');
        const scaleSelect = document.getElementById('scaleSelect');
        const goBtn = document.getElementById('goBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const resetBtn = document.getElementById('resetBtn');
        const randomBtn = document.getElementById('randomBtn');
        const velocityBtn = document.getElementById('velocityBtn');
        const statusText = document.getElementById('statusText');
        
        // Modal elements
        const velocityModal = document.getElementById('velocityModal');
        const applyVelocities = document.getElementById('applyVelocities');
        const cancelVelocities = document.getElementById('cancelVelocities');
        
        ballCountSlider.addEventListener('input', (e) => {
            const count = parseInt(e.target.value);
            ballCountDisplay.textContent = count;
            this.cradle.setNumberOfBalls(count);
            this.audioSystem.updateBallNotes(count);
            this.graphRenderer.updateLegend();
        });
        
        scaleSelect.addEventListener('change', (e) => {
            this.audioSystem.setScale(e.target.value);
            this.audioSystem.updateBallNotes(this.cradle.numBalls);
        });
        
        goBtn.addEventListener('click', async () => {
            await this.audioSystem.initialize();
            this.cradle.start();
            goBtn.disabled = true;
            pauseBtn.disabled = false;
            pauseBtn.textContent = 'Pause';
            statusText.textContent = 'Running';
            statusText.style.color = '#28a745';
        });
        
        pauseBtn.addEventListener('click', () => {
            if (this.cradle.isPaused) {
                this.cradle.resume();
                pauseBtn.textContent = 'Pause';
                statusText.textContent = 'Running';
                statusText.style.color = '#28a745';
            } else {
                this.cradle.pause();
                pauseBtn.textContent = 'Resume';
                statusText.textContent = 'Paused';
                statusText.style.color = '#ffc107';
            }
        });
        
        resetBtn.addEventListener('click', () => {
            this.cradle.reset();
            goBtn.disabled = false;
            pauseBtn.disabled = true;
            pauseBtn.textContent = 'Pause';
            statusText.textContent = 'Ready';
            statusText.style.color = '#667eea';
        });
        
        randomBtn.addEventListener('click', () => {
            const maxAmplitude = parseFloat(document.getElementById('maxAmplitude').value) || 0.26;
            this.cradle.reset();
            this.cradle.generateRandomConfiguration(maxAmplitude);
            statusText.textContent = 'Random configuration set';
            statusText.style.color = '#ff6b6b';
        });
        
        velocityBtn.addEventListener('click', () => {
            this.showVelocityModal();
        });
        
        applyVelocities.addEventListener('click', () => {
            this.applyVelocityInputs();
        });
        
        cancelVelocities.addEventListener('click', () => {
            this.hideVelocityModal();
        });
        
        // Close modal when clicking outside
        velocityModal.addEventListener('click', (e) => {
            if (e.target === velocityModal) {
                this.hideVelocityModal();
            }
        });
        
        this.audioSystem.updateBallNotes(5);
        this.graphRenderer.updateLegend();
    }
    
    initializeInteraction() {
        this.cradleCanvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.cradleCanvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.cradleCanvas.addEventListener('mouseup', () => this.handleMouseUp());
        this.cradleCanvas.addEventListener('mouseleave', () => this.handleMouseUp());
        
        this.cradleCanvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = this.cradleCanvas.getBoundingClientRect();
            const mouseEvent = new MouseEvent('mousedown', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            this.handleMouseDown(mouseEvent);
        });
        
        this.cradleCanvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = this.cradleCanvas.getBoundingClientRect();
            const mouseEvent = new MouseEvent('mousemove', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            this.handleMouseMove(mouseEvent);
        });
        
        this.cradleCanvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.handleMouseUp();
        });
    }
    
    handleMouseDown(e) {
        const rect = this.cradleCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        this.draggedBall = this.cradle.getBallAt(x, y);
        if (this.draggedBall) {
            this.draggedBall.startDragging();
            this.cradleCanvas.style.cursor = 'grabbing';
        }
    }
    
    handleMouseMove(e) {
        const rect = this.cradleCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        if (this.draggedBall) {
            this.draggedBall.setAngleFromPosition(x, y);
        } else {
            const ball = this.cradle.getBallAt(x, y);
            this.cradleCanvas.style.cursor = ball ? 'grab' : 'default';
        }
    }
    
    handleMouseUp() {
        if (this.draggedBall) {
            this.draggedBall.stopDragging();
            this.cradle.handleDraggedBall(this.draggedBall);
            this.draggedBall = null;
            this.cradleCanvas.style.cursor = 'default';
        }
    }
    
    async initializeAudio() {
        this.cradle.onCollision((index1, index2, velocity) => {
            this.audioSystem.playNote(index1, index2, velocity);
        });
    }
    
    animate(currentTime) {
        const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1);
        this.lastTime = currentTime;
        
        this.cradle.update(dt);
        this.renderer.render();
        this.graphRenderer.render(dt);
        
        this.animationId = requestAnimationFrame((t) => this.animate(t));
    }
    
    showVelocityModal() {
        const modal = document.getElementById('velocityModal');
        const inputsContainer = document.getElementById('velocityInputs');
        
        // Clear previous inputs
        inputsContainer.innerHTML = '';
        
        // Create input for each ball
        for (let i = 0; i < this.cradle.numBalls; i++) {
            const group = document.createElement('div');
            group.className = 'velocity-input-group';
            
            const label = document.createElement('label');
            label.textContent = `Ball ${i + 1}:`;
            
            const angleInput = document.createElement('input');
            angleInput.type = 'number';
            angleInput.step = '0.1';
            angleInput.placeholder = 'Angle (rad)';
            angleInput.value = '0';
            angleInput.id = `angle-${i}`;
            
            const velocityInput = document.createElement('input');
            velocityInput.type = 'number';
            velocityInput.step = '0.1';
            velocityInput.placeholder = 'Velocity (rad/s)';
            velocityInput.value = '0';
            velocityInput.id = `velocity-${i}`;
            
            group.appendChild(label);
            group.appendChild(angleInput);
            group.appendChild(velocityInput);
            inputsContainer.appendChild(group);
        }
        
        modal.style.display = 'block';
    }
    
    hideVelocityModal() {
        const modal = document.getElementById('velocityModal');
        modal.style.display = 'none';
    }
    
    applyVelocityInputs() {
        const angles = [];
        const velocities = [];
        
        for (let i = 0; i < this.cradle.numBalls; i++) {
            const angleInput = document.getElementById(`angle-${i}`);
            const velocityInput = document.getElementById(`velocity-${i}`);
            
            const angle = parseFloat(angleInput.value) || 0;
            const velocity = parseFloat(velocityInput.value) || 0;
            
            angles.push(angle);
            velocities.push(velocity);
        }
        
        this.cradle.reset();
        this.cradle.setInitialConditions(angles, velocities);
        
        const statusText = document.getElementById('statusText');
        statusText.textContent = 'Custom velocities set';
        statusText.style.color = '#17a2b8';
        
        this.hideVelocityModal();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
});