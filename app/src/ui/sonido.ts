import { almacen } from '../dominio/almacen.ts';

/* Sonidos sintetizados, sin archivos. Notas de la escala pentatónica de La menor,
   con un timbre suave de zampoña: onda triangular y un soplo de aire al inicio. */
const [LA3, DO4, LA4, DO5, RE5, MI5, SOL5, LA5, DO6] = [220, 261.6, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5];

type Nota = { f: number; en: number; dura: number; vol?: number };
const SONIDOS = {
  toque: [{ f: LA5, en: 0, dura: 0.07, vol: 0.05 }],
  acierto: [{ f: LA4, en: 0, dura: 0.16 }, { f: DO5, en: 0.09, dura: 0.16 }, { f: MI5, en: 0.18, dura: 0.34 }],
  fallo: [{ f: DO4, en: 0, dura: 0.2, vol: 0.1 }, { f: LA3, en: 0.15, dura: 0.32, vol: 0.1 }],
  hallazgo: [{ f: MI5, en: 0, dura: 0.14 }, { f: LA5, en: 0.11, dura: 0.36 }],
  nivel: [LA4, DO5, RE5, MI5, SOL5].map((f, i) => ({ f, en: i * 0.11, dura: 0.18 })).concat([{ f: LA5, en: 0.6, dura: 0.7 }, { f: DO6, en: 0.6, dura: 0.7 }]),
} satisfies Record<string, Nota[]>;
const VIBRACION: Partial<Record<keyof typeof SONIDOS, number | number[]>> = { acierto: 25, fallo: [35, 50, 35], hallazgo: 25, nivel: [25, 60, 25, 60, 70] };

let ac: AudioContext | undefined;
let soplo: AudioBuffer | undefined;

function tocar(ctx: AudioContext, { f, en, dura, vol = 0.13 }: Nota) {
  const t = ctx.currentTime + 0.01 + en;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  g.connect(ctx.destination);
  const o = ctx.createOscillator();
  o.type = 'triangle';
  o.frequency.value = f;
  o.connect(g);
  o.start(t);
  o.stop(t + dura + 0.02);

  if (!soplo) {
    soplo = ctx.createBuffer(1, ctx.sampleRate / 10, ctx.sampleRate);
    const d = soplo.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  }
  const aire = ctx.createBufferSource();
  aire.buffer = soplo;
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.frequency.value = 2 * f;
  const ga = ctx.createGain();
  ga.gain.value = vol * 0.5;
  aire.connect(filtro).connect(ga).connect(ctx.destination);
  aire.start(t);
}

/** Suena y vibra solo si el usuario no lo silenció. Nunca interrumpe la lección si falla. */
export function sonar(cual: keyof typeof SONIDOS) {
  if (!almacen.leer().sonido) return;
  try {
    ac ??= new AudioContext();
    if (ac.state === 'suspended') void ac.resume();
    for (const n of SONIDOS[cual]) tocar(ac, n);
    const v = VIBRACION[cual];
    if (v !== undefined) navigator.vibrate?.(v);
  } catch { /* Sin audio disponible. */ }
}

export function alternarSonido() {
  almacen.cambiar((e) => ({ ...e, sonido: !e.sonido }));
  sonar('acierto');
}
