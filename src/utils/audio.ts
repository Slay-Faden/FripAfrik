// Audio Synthesizer for FripAfrik Marketplace chimes
// Uses browser's native Web Audio API for asset-free responsive sounds

let isMutedGlobal = false;

export function setGlobalMute(mute: boolean) {
  isMutedGlobal = mute;
}

export function getGlobalMute(): boolean {
  return isMutedGlobal;
}

export function playMarketSound(type: 'click' | 'favorite' | 'success' | 'money' | 'pop') {
  if (isMutedGlobal) return;
  
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;
    
    if (type === 'click') {
      // Soft organic click sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(350, now);
      osc.frequency.exponentialRampToValueAtTime(1000, now + 0.05);
      
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      
      osc.start(now);
      osc.stop(now + 0.06);
    }
    
    else if (type === 'favorite') {
      // Warm heart-touching upward chime with 2 sweet tones
      const synthTone = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, start + duration);
        
        gain.gain.setValueAtTime(0.08, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        
        osc.start(start);
        osc.stop(start + duration);
      };
      
      synthTone(392, now, 0.15); // Sol4
      synthTone(523.25, now + 0.08, 0.2); // Do5
    }
    
    else if (type === 'success') {
      // Glorious major chord for success/review/order confirmation
      const playTone = (freq: number, delay: number, dur: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);
        
        gain.gain.setValueAtTime(0.06, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        
        osc.start(now + delay);
        osc.stop(now + delay + dur);
      };
      
      playTone(523.25, 0, 0.4);   // Do5
      playTone(659.25, 0.08, 0.4); // Mi5
      playTone(783.99, 0.16, 0.4); // Sol5
      playTone(1046.50, 0.24, 0.5); // Do6
    }
    
    else if (type === 'money') {
      // Golden metallic cha-ching register ring
      const runMetallic = () => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(987.77, now); // Si5
        osc1.frequency.setValueAtTime(1318.51, now + 0.07); // Mi6
        
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1567.98, now); // Sol6
        osc2.frequency.setValueAtTime(1975.53, now + 0.14); // Si6
        
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        
        osc1.start(now);
        osc2.start(now);
        
        osc1.stop(now + 0.4);
        osc2.stop(now + 0.4);
      };
      
      runMetallic();
    }
    
    else if (type === 'pop') {
      // Soft bubbly notification pop
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.12);
      
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      
      osc.start(now);
      osc.stop(now + 0.13);
    }
  } catch (err) {
    console.warn('AudioContext failed to initialize or was blocked by autoplay guidelines:', err);
  }
}
