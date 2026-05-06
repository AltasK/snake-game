class SoundManager {
    constructor() {
        this.audioContext = null;
        this.isMuted = false;
        this.bgmOscillator = null;
        this.bgmGain = null;
        this.bgmInterval = null;
        this.currentBGMIndex = parseInt(localStorage.getItem('snakeBGMIndex')) || 0;
        this.initialized = false;

        this.bgmTracks = [
            { name: '轻松旋律', notes: [262, 294, 330, 349, 392, 349, 330, 294], tempo: 300 },
            { name: '欢快节奏', notes: [392, 440, 494, 523, 494, 440, 392, 349], tempo: 200 },
            { name: '宁静夜晚', notes: [220, 262, 294, 330, 294, 262, 220, 196], tempo: 400 },
            { name: '动感节拍', notes: [330, 392, 440, 523, 440, 392, 330, 294], tempo: 150 },
            { name: '梦幻之音', notes: [262, 330, 392, 523, 392, 330, 262, 220], tempo: 350 }
        ];
        this.bgmNoteIndex = 0;
    }

    init() {
        if (this.initialized) return;
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API not supported');
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.bgmGain) {
            this.bgmGain.gain.value = this.isMuted ? 0 : 0.2;
        }
        return this.isMuted;
    }

    playEat() {
        if (!this.audioContext || this.isMuted) return;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        osc.frequency.setValueAtTime(600, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, this.audioContext.currentTime + 0.1);
        gain.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15);
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.15);
    }

    playGameOver() {
        if (!this.audioContext || this.isMuted) return;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(400, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.5);
        gain.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.5);
    }

    playLevelUp() {
        if (!this.audioContext || this.isMuted) return;
        const notes = [523, 659, 784];
        notes.forEach((freq, i) => {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            osc.connect(gain);
            gain.connect(this.audioContext.destination);
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.15, this.audioContext.currentTime + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + i * 0.1 + 0.15);
            osc.start(this.audioContext.currentTime + i * 0.1);
            osc.stop(this.audioContext.currentTime + i * 0.1 + 0.15);
        });
    }

    playBGMLoop() {
        if (!this.audioContext) return;
        this.stopBGM();

        const track = this.bgmTracks[this.currentBGMIndex];
        this.bgmGain = this.audioContext.createGain();
        this.bgmGain.gain.value = this.isMuted ? 0 : 0.2;
        this.bgmGain.connect(this.audioContext.destination);

        this.bgmNoteIndex = 0;
        this.playNextNote(track);
    }

    playNextNote(track) {
        if (!this.audioContext || this.bgmGain === null) return;

        const freq = track.notes[this.bgmNoteIndex % track.notes.length];
        const osc = this.audioContext.createOscillator();
        const noteGain = this.audioContext.createGain();

        osc.type = 'sine';
        osc.frequency.value = freq;

        noteGain.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        noteGain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + track.tempo / 1000);

        osc.connect(noteGain);
        noteGain.connect(this.bgmGain);

        osc.start();
        osc.stop(this.audioContext.currentTime + track.tempo / 1000);

        this.bgmNoteIndex++;
        this.bgmInterval = setTimeout(() => this.playNextNote(track), track.tempo);
    }

    stopBGM() {
        if (this.bgmInterval) {
            clearTimeout(this.bgmInterval);
            this.bgmInterval = null;
        }
        if (this.bgmGain) {
            this.bgmGain.disconnect();
            this.bgmGain = null;
        }
    }

    setBGMIndex(index) {
        this.currentBGMIndex = index;
        localStorage.setItem('snakeBGMIndex', index);
        if (this.bgmInterval) {
            this.playBGMLoop();
        }
    }

    getBGMTracks() {
        return this.bgmTracks;
    }

    getCurrentBGMIndex() {
        return this.currentBGMIndex;
    }
}

export default SoundManager;
