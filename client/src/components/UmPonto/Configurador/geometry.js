/**
 * Geometria da caixa 8 — caixa de abas invertidas ("reverse tuck end").
 *
 *   A  largura  (painéis da frente e de trás)
 *   B  profundidade (painéis laterais)
 *   H  altura
 *
 * Planificação, da esquerda para a direita:
 *   aba de cola · trás (A) · lado (B) · frente (A) · lado (B)
 *
 * Em cima, a tampa está presa ao painel de TRÁS e a lingueta entra pela
 * frente; em baixo, a tampa está presa ao painel da FRENTE (é isto que a
 * torna "invertida"). As abas de pó estão presas aos painéis laterais.
 * Tudo em milímetros.
 */

export const LIMITS = {
    A: { min: 20, max: 600, label: 'Largura' },
    B: { min: 20, max: 600, label: 'Profundidade' },
    H: { min: 45, max: 600, label: 'Altura' },
};

export const DEFAULT_DIMS = { A: 80, B: 80, H: 150 };

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Medidas das abas, derivadas de A, B e H. */
export function flaps({ A, B, H }) {
    return {
        G: clamp(Math.round(Math.min(A, B, H) * 0.14), 8, 15), // aba de cola
        T: clamp(Math.round(B * 0.22), 8, 20),               // lingueta
        D: clamp(Math.round(Math.min(A * 0.5, B * 0.55)), 8, 60), // aba de pó
    };
}

/** Escala (px por mm) para a caixa caber no palco, aberta ou fechada. */
export function stageScale({ A, B, H }, { w = 560, h = 600 } = {}) {
    const { T } = flaps({ A, B, H });
    return Math.min(h / (H + 1.7 * (B + T)), w / Math.hypot(A, B) / 1.25, 3.2);
}

/** Espessura do cartão (mm) por material. */
export const THICKNESS = { 0: 0.5, 1: 0.6, 2: 1.0 };
