import { describe, expect, it } from 'vitest';
import { aplicar, AUTO, covarianzas, desvio, direccion, NUBE, punto, varianzaEn } from '../src/dominio/acp.ts';
import { avanzar, ESTADO_INICIAL, nuevaSesion, primerIntento, type Estado, type Intento } from '../src/dominio/progreso.ts';
import type { Reto } from '../src/dominio/esquema.ts';

describe('ACP', () => {
  it('el autovector logra la mayor varianza y no se desvía', () => {
    for (let t = 0; t < 180; t++) expect(varianzaEn(NUBE, t)).toBeLessThanOrEqual(AUTO.valores[0] + 1e-9);
    expect(varianzaEn(NUBE, AUTO.angulo)).toBeCloseTo(AUTO.valores[0], 10);
    expect(desvio(NUBE, AUTO.angulo)).toBeLessThan(1e-4);
  });
  it('la traza es la suma de autovalores', () => {
    const S = covarianzas(NUBE);
    expect(S[0][0] + S[1][1]).toBeCloseTo(AUTO.valores[0] + AUTO.valores[1], 10);
  });
  it('punto por punto y con la matriz dan lo mismo', () => {
    const a = direccion(71);
    const suma = NUBE.reduce((s, x) => s + punto(a, x) ** 2, 0) / (NUBE.length - 1);
    expect(suma).toBeCloseTo(punto(a, aplicar(covarianzas(NUBE), a)), 10);
  });
});

describe('progreso', () => {
  const i = (acierto: boolean, contexto: Intento['contexto']): Intento => ({ id: crypto.randomUUID(), reto: 'R', version: 1, contexto, respuesta: { tipo: 'numerico', texto: '1' }, acierto, segundos: 1, hora: '' });
  it('un repaso no altera el primer intento', () => {
    const e: Estado = { ...ESTADO_INICIAL, intentos: [i(false, 'leccion'), i(true, 'repaso')] };
    expect(primerIntento(e, 'R')?.acierto).toBe(false);
  });
  it('lo fallado vuelve al final y no cuenta como acierto al primero', () => {
    let s = nuevaSesion([{ id: 'A' }, { id: 'B' }] as Reto[]);
    s = avanzar(s, false);
    expect(s.cola).toEqual(['B', 'A']);
    s = avanzar(avanzar(s, true), true);
    expect(s).toMatchObject({ cola: [], alPrimero: 1 });
  });
});
