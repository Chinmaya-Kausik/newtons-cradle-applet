# Musical Newton's Cradle

An interactive physics simulation of Newton's cradle with musical scale integration and real-time visualization.

## Features

- **Interactive Physics**: Drag balls to set initial positions and watch realistic pendulum motion
- **Musical Scales**: Choose from various musical scales (C Major, C Minor, Pentatonic, Chromatic, Blues, Dorian)
- **Sound Generation**: Each collision triggers musical notes based on the selected scale
- **Real-time Visualization**: Live sinusoidal plot showing angular position vs time for each ball
- **Configurable**: Adjust the number of balls (2-10) and watch the harmonic patterns change

## How to Use

1. **Setup**: 
   - Drag any ball to set its initial angle
   - Use the slider to change the number of balls (2-10)
   - Select a musical scale from the dropdown

2. **Controls**:
   - **Go**: Start the simulation
   - **Pause/Resume**: Pause or resume the animation
   - **Reset**: Stop and return all balls to equilibrium

3. **Visualization**:
   - Left panel: Newton's cradle with realistic ball physics
   - Right panel: Real-time graph showing angle vs time for each ball
   - Legend shows which color corresponds to which ball

## Running the Application

Open `index.html` in a modern web browser, or serve it using a local web server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000` in your browser.

## Physics Implementation

- Uses small angle approximation for pendulum motion: θ'' + (g/L)θ = 0
- Implements elastic collision detection and momentum conservation
- Real-time physics simulation at 60fps
- Proper damping for realistic motion

## Technologies Used

- HTML5 Canvas for rendering
- Tone.js for audio synthesis
- Pure JavaScript for physics simulation
- CSS3 for modern styling

## Browser Compatibility

Works in all modern browsers that support:
- HTML5 Canvas
- Web Audio API
- ES6+ JavaScript features