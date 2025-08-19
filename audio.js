class AudioSystem {
    constructor() {
        this.sampler = null;
        this.reverb = null;
        this.compressor = null;
        this.isInitialized = false;
        this.isLoading = false;
        
        this.scales = {
            major: [0, 2, 4, 5, 7, 9, 11, 12],
            minor: [0, 2, 3, 5, 7, 8, 10, 12],
            pentatonic: [0, 2, 4, 7, 9],
            chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
            blues: [0, 3, 5, 6, 7, 10],
            dorian: [0, 2, 3, 5, 7, 9, 10, 12]
        };
        
        this.currentScale = 'major';
        this.ballNotes = []; // Will store note names like "C4", "D4", etc.
        this.lastCollisionTime = {};
        
        // Piano sample URLs using a reliable CDN
        this.pianoSamples = {
            'A0': 'https://tonejs.github.io/audio/salamander/A0.mp3',
            'C1': 'https://tonejs.github.io/audio/salamander/C1.mp3',
            'D#1': 'https://tonejs.github.io/audio/salamander/Ds1.mp3',
            'F#1': 'https://tonejs.github.io/audio/salamander/Fs1.mp3',
            'A1': 'https://tonejs.github.io/audio/salamander/A1.mp3',
            'C2': 'https://tonejs.github.io/audio/salamander/C2.mp3',
            'D#2': 'https://tonejs.github.io/audio/salamander/Ds2.mp3',
            'F#2': 'https://tonejs.github.io/audio/salamander/Fs2.mp3',
            'A2': 'https://tonejs.github.io/audio/salamander/A2.mp3',
            'C3': 'https://tonejs.github.io/audio/salamander/C3.mp3',
            'D#3': 'https://tonejs.github.io/audio/salamander/Ds3.mp3',
            'F#3': 'https://tonejs.github.io/audio/salamander/Fs3.mp3',
            'A3': 'https://tonejs.github.io/audio/salamander/A3.mp3',
            'C4': 'https://tonejs.github.io/audio/salamander/C4.mp3',
            'D#4': 'https://tonejs.github.io/audio/salamander/Ds4.mp3',
            'F#4': 'https://tonejs.github.io/audio/salamander/Fs4.mp3',
            'A4': 'https://tonejs.github.io/audio/salamander/A4.mp3',
            'C5': 'https://tonejs.github.io/audio/salamander/C5.mp3',
            'D#5': 'https://tonejs.github.io/audio/salamander/Ds5.mp3',
            'F#5': 'https://tonejs.github.io/audio/salamander/Fs5.mp3',
            'A5': 'https://tonejs.github.io/audio/salamander/A5.mp3',
            'C6': 'https://tonejs.github.io/audio/salamander/C6.mp3',
            'D#6': 'https://tonejs.github.io/audio/salamander/Ds6.mp3',
            'F#6': 'https://tonejs.github.io/audio/salamander/Fs6.mp3',
            'A6': 'https://tonejs.github.io/audio/salamander/A6.mp3',
            'C7': 'https://tonejs.github.io/audio/salamander/C7.mp3',
            'D#7': 'https://tonejs.github.io/audio/salamander/Ds7.mp3',
            'F#7': 'https://tonejs.github.io/audio/salamander/Fs7.mp3',
            'A7': 'https://tonejs.github.io/audio/salamander/A7.mp3',
            'C8': 'https://tonejs.github.io/audio/salamander/C8.mp3'
        };
    }
    
    async initialize() {
        if (this.isInitialized || this.isLoading) return;
        
        this.isLoading = true;
        
        try {
            await Tone.start();
            
            // Create piano sampler with real piano samples
            this.sampler = new Tone.Sampler({
                urls: this.pianoSamples,
                release: 1,
                baseUrl: ""
            });
            
            // Add beautiful reverb for concert hall sound
            this.reverb = new Tone.Reverb({
                decay: 2.5,
                wet: 0.3,
                preDelay: 0.08
            });
            
            // Add gentle compression for consistent dynamics
            this.compressor = new Tone.Compressor({
                threshold: -18,
                ratio: 2.5,
                attack: 0.003,
                release: 0.1
            });
            
            // Connect the audio chain: Sampler → Reverb → Compressor → Output
            this.sampler.chain(this.reverb, this.compressor, Tone.Destination);
            
            // Wait for samples to load
            await new Promise((resolve) => {
                const checkLoaded = () => {
                    if (this.sampler.loaded) {
                        resolve();
                    } else {
                        setTimeout(checkLoaded, 100);
                    }
                };
                checkLoaded();
            });
            
            this.isInitialized = true;
        } catch (error) {
            console.error('Failed to initialize audio:', error);
            // Fallback to basic synthesis if samples fail to load
            this.sampler = new Tone.PolySynth(Tone.Synth).toDestination();
            this.isInitialized = true;
        } finally {
            this.isLoading = false;
        }
    }
    
    setScale(scaleName) {
        if (this.scales[scaleName]) {
            this.currentScale = scaleName;
            this.updateBallNotes();
        }
    }
    
    updateBallNotes(numBalls = 5) {
        this.ballNotes = [];
        const scale = this.scales[this.currentScale];
        
        // Note names for each semitone from C
        const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        
        // Start from C4 (middle C)
        const baseOctave = 4;
        const baseSemitone = 0; // C
        
        for (let i = 0; i < numBalls; i++) {
            const noteIndex = i % scale.length;
            const octaveShift = Math.floor(i / scale.length);
            const semitones = scale[noteIndex] + (octaveShift * 12);
            
            const totalSemitones = baseSemitone + semitones;
            const octave = baseOctave + Math.floor(totalSemitones / 12);
            const noteInOctave = totalSemitones % 12;
            const noteName = noteNames[noteInOctave];
            
            this.ballNotes.push(`${noteName}${octave}`);
        }
        
        // Clear collision timing cache when notes change
        this.lastCollisionTime = {};
    }
    
    playCollision(ballIndex, velocity) {
        if (!this.isInitialized || !this.sampler || ballIndex >= this.ballNotes.length) return;
        
        const now = Tone.now();
        const ballKey = `ball_${ballIndex}`;
        
        // Prevent rapid repeated sounds (debouncing)
        if (this.lastCollisionTime[ballKey] && (now - this.lastCollisionTime[ballKey]) < 0.15) {
            return;
        }
        this.lastCollisionTime[ballKey] = now;
        
        const noteName = this.ballNotes[ballIndex];
        
        // Map velocity to volume more musically
        const normalizedVelocity = Math.min(velocity / 4, 1);
        const volume = -12 + (normalizedVelocity * 8); // Range from -12dB to -4dB
        
        // Piano notes naturally decay, so we don't need to specify duration
        this.sampler.triggerAttack(noteName, now, volume);
    }
    
    playNote(ballIndex1, ballIndex2, velocity) {
        // Play both balls with slight timing offset for natural sound
        this.playCollision(ballIndex1, velocity);
        
        // Secondary ball with slight delay and reduced velocity
        setTimeout(() => {
            this.playCollision(ballIndex2, velocity * 0.8);
        }, 25);
    }
}