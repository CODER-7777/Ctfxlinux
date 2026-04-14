export const playSuccessSound = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();

    const playNote = (freq: number, type: OscillatorType, startTime: number, duration: number, vol: number = 0.1) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      
      // Envelope
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(vol, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    const now = ctx.currentTime;
    
    // Cyberpunk/Retro success chime (Arpeggio)
    // Notes: C5, E5, G5, C6
    playNote(523.25, 'square', now, 0.15, 0.05);
    playNote(659.25, 'square', now + 0.1, 0.15, 0.05);
    playNote(783.99, 'square', now + 0.2, 0.15, 0.05);
    
    // Final sustained note with a slightly different waveform for impact
    playNote(1046.50, 'sawtooth', now + 0.3, 0.6, 0.08);
    
    // Add a low bass sweep for "system unlocked" feel
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(100, now);
    bassOsc.frequency.exponentialRampToValueAtTime(40, now + 0.5);
    
    bassGain.gain.setValueAtTime(0.1, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    
    bassOsc.connect(bassGain);
    bassGain.connect(ctx.destination);
    bassOsc.start(now);
    bassOsc.stop(now + 0.5);

  } catch (e) {
    console.error("Audio playback failed", e);
  }
};
