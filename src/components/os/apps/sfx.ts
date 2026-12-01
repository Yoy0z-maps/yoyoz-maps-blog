import { useSettings } from "../store/settings";

let ctx: AudioContext | null = null;

/** Tiny synthesized sound effects for the games (respects system volume). */
export function sfx(kind: "move" | "capture" | "check" | "click" | "flag" | "boom" | "win") {
  const { volume, muted } = useSettings.getState();
  if (muted || volume === 0) return;
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    const now = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.value = volume * 0.35;
    out.connect(ctx.destination);

    const tone = (freq: number, start: number, dur: number, type: OscillatorType = "sine", peak = 1) => {
      const osc = ctx!.createOscillator();
      const g = ctx!.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + start);
      g.gain.setValueAtTime(0.0001, now + start);
      g.gain.exponentialRampToValueAtTime(peak, now + start + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      osc.connect(g).connect(out);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.02);
    };

    const noise = (dur: number, peak = 1) => {
      const buffer = ctx!.createBuffer(1, Math.floor(ctx!.sampleRate * dur), ctx!.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
      const src = ctx!.createBufferSource();
      const g = ctx!.createGain();
      g.gain.value = peak;
      src.buffer = buffer;
      src.connect(g).connect(out);
      src.start(now);
    };

    switch (kind) {
      case "move":
        tone(420, 0, 0.08, "triangle", 0.8);
        break;
      case "capture":
        tone(300, 0, 0.07, "triangle", 0.9);
        tone(220, 0.05, 0.1, "triangle", 0.7);
        break;
      case "check":
        tone(660, 0, 0.09, "square", 0.25);
        tone(880, 0.08, 0.12, "square", 0.2);
        break;
      case "click":
        tone(900, 0, 0.03, "triangle", 0.4);
        break;
      case "flag":
        tone(740, 0, 0.06, "sine", 0.6);
        break;
      case "boom":
        noise(0.6, 1.2);
        tone(70, 0, 0.5, "sine", 1);
        break;
      case "win":
        [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22, "triangle", 0.6));
        break;
    }
  } catch {
    /* audio unavailable */
  }
}
