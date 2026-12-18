import { memo } from 'react';

import { CMark } from '../Chrome';
import { flaps, THICKNESS } from './geometry';

/**
 * Caixa 8 em CSS 3D (preserve-3d + transforms encadeadas), sem bibliotecas.
 *
 * Cada painel é um <div> com duas faces — a de fora (impressa) e a de dentro
 * (o verso do cartão) — afastadas pela espessura do cartão. As abas são
 * filhas do painel a que estão presas, com a dobradiça na aresta comum, por
 * isso basta rodar cada uma em torno de X.
 *
 * `t` vai de 0 (fechada) a 1 (aberta). A ordem é a de uma caixa real: ao
 * fechar, primeiro as abas de pó, depois a tampa e, no fim, a lingueta.
 *
 * A luz é calculada a partir da orientação real de cada face, para os lados e
 * as abas escurecerem de forma coerente quando a caixa roda.
 */

// ── Matrizes 3×3 (as mesmas convenções que o CSS: y para baixo) ──────────
const rad = (d) => (d * Math.PI) / 180;
const Rx = (a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
const Ry = (a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
const mul = (P, Q) => P.map((row) => [0, 1, 2].map((j) => row[0] * Q[0][j] + row[1] * Q[1][j] + row[2] * Q[2][j]));
const LIGHT = (() => { const v = [-0.4, -0.5, 0.78]; const n = Math.hypot(...v); return v.map((x) => x / n); })();

/** Escurecimento (0–1) de uma face com a matriz M; `inside` para o verso. */
function shadeOf(M, inside) {
    const n = [M[0][2], M[1][2], M[2][2]].map((x) => (inside ? -x : x));
    const lambert = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    return Math.min(0.45, 0.2 * (1 - lambert) ** 1.2 + (inside ? 0.07 : 0));
}

const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - ((-2 * x + 2) ** 2) / 2);
const seg = (t, a, b) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const lerp = (a, b, p) => a + (b - a) * p;

// Cartolina, Kraft, Micro canelado: [fora, dentro]
const MATERIALS = [
    ['#FBFAF7', '#EFECE5'],
    ['#C9A27A', '#BC9670'],
    ['#F3F1EC', '#CDB38D'],
];
const PRINTED_INSIDE = '#2B2B2E';
const SHINE = 'linear-gradient(115deg, rgba(255,255,255,0) 28%, rgba(255,255,255,.55) 44%, rgba(255,255,255,0) 60%)';
const SOFT = 'linear-gradient(rgba(60,50,40,.05), rgba(60,50,40,.05))';

const DUST_TOP = 'polygon(0 100%, 3% 22%, 16% 0, 84% 0, 97% 22%, 100% 100%)';
const DUST_BOTTOM = 'polygon(0 0, 3% 78%, 16% 100%, 84% 100%, 97% 78%, 100% 0)';

function Box3D({ A, B, H, k, t, rot, tilt, mat, print, finish }) {
    const { T, D } = flaps({ A, B, H });
    const w = A * k, d = B * k, h = H * k;
    const tk = T * k, dk = D * k;
    const th = Math.max(1, THICKNESS[mat] * k);

    const outBase = MATERIALS[mat][0];
    const inBase = print === 1 ? PRINTED_INSIDE : MATERIALS[mat][1];
    const extras = [finish === 1 && SHINE, finish === 2 && SOFT].filter(Boolean);

    const bg = (base, shade, outside) => {
        const layers = [`linear-gradient(rgba(20,16,12,${shade.toFixed(3)}),rgba(20,16,12,${shade.toFixed(3)}))`];
        if (outside) layers.push(...extras);
        return `${layers.join(',')},${base}`;
    };

    // Ângulos de dobra (0 = plano, a continuar o painel; 90 = fechado)
    const lidTop = lerp(90, -12, seg(t, 0, 0.55));
    const lidBottom = lerp(90, -28, seg(t, 0, 0.55));
    const tongue = lerp(90, -6, seg(t, 0, 0.22));
    const dust = lerp(93, -16, seg(t, 0.45, 1));

    const S = mul(Rx(tilt), Ry(rot));
    const M = {
        front: S,
        back: mul(S, Ry(180)),
        right: mul(S, Ry(90)),
        left: mul(S, Ry(-90)),
    };

    const printed = print !== 2;
    const logo = printed && (
        <CMark
            size={Math.round(Math.min(w, h) * 0.5)}
            stroke={9}
            ink={mat === 1 ? '#2A2520' : '#1D1D1F'}
            dot={finish === 3 ? '#C9A24A' : '#D6322B'}
        />
    );

    // Aba presa à aresta de cima (`top`) ou de baixo do painel-pai.
    const hinge = (edge, pw, ph, cw, ch, angle) => ({
        left: (pw - cw) / 2,
        top: edge === 'top' ? -ch : ph,
        transformOrigin: edge === 'top' ? '50% 100%' : '50% 0',
        transform: `rotateX(${edge === 'top' ? angle : -angle}deg)`,
    });

    const look = { outBase, inBase, bg, th };
    const face = (Mx) => ({ M: Mx, look });

    // Comprimento da tampa ligeiramente menor que B, para a lingueta entrar
    // por dentro da frente em vez de coincidir com ela.
    const lid = d - 0.8 * k;
    const tongueRadius = `${Math.min(tk * 0.9, w * 0.18)}px`;

    const Mtl = mul(M.back, Rx(lidTop));
    const Mbl = mul(M.front, Rx(-lidBottom));

    const drop = Math.max(0, lid * Math.cos(rad(lidBottom))) + Math.max(0, tk * Math.cos(rad(lidBottom + tongue)));

    return (
        <div className="bx-scene" style={{ transform: `rotateX(${tilt}deg) rotateY(${rot}deg)` }}>
            <div
                className="bx-floor"
                style={{
                    width: (w + d) * 1.5,
                    height: (w + d) * 1.5,
                    left: -(w + d) * 0.75,
                    top: -(w + d) * 0.75,
                    transform: `translateY(${h / 2 + drop * 0.85 + 2}px) rotateX(90deg)`,
                }}
            />

            {/* Frente — com a tampa de baixo (invertida) */}
            <Panel w={w} h={h} style={{ left: -w / 2, top: -h / 2, transform: `translateZ(${d / 2}px)` }} {...face(M.front)} logo={logo}>
                <Panel w={w - 0.6 * k} h={lid} style={hinge('bottom', w, h, w - 0.6 * k, lid, lidBottom)} {...face(Mbl)}>
                    <Panel
                        w={w - 2 * k} h={tk}
                        style={hinge('bottom', w - 0.6 * k, lid, w - 2 * k, tk, tongue)}
                        {...face(mul(Mbl, Rx(-tongue)))}
                        radius={`0 0 ${tongueRadius} ${tongueRadius}`}
                    />
                </Panel>
            </Panel>

            {/* Trás — com a tampa de cima */}
            <Panel w={w} h={h} style={{ left: -w / 2, top: -h / 2, transform: `rotateY(180deg) translateZ(${d / 2}px)` }} {...face(M.back)}>
                <Panel w={w - 0.6 * k} h={lid} style={hinge('top', w, h, w - 0.6 * k, lid, lidTop)} {...face(Mtl)}>
                    <Panel
                        w={w - 2 * k} h={tk}
                        style={hinge('top', w - 0.6 * k, lid, w - 2 * k, tk, tongue)}
                        {...face(mul(Mtl, Rx(tongue)))}
                        radius={`${tongueRadius} ${tongueRadius} 0 0`}
                    />
                </Panel>
            </Panel>

            {/* Lados — com as abas de pó em cima e em baixo */}
            {[['right', 90], ['left', -90]].map(([side, ang]) => (
                <Panel key={side} w={d} h={h} style={{ left: -d / 2, top: -h / 2, transform: `rotateY(${ang}deg) translateZ(${w / 2}px)` }} {...face(M[side])}>
                    <Panel w={d} h={dk} style={hinge('top', d, h, d, dk, dust)} {...face(mul(M[side], Rx(dust)))} clip={DUST_TOP} />
                    <Panel w={d} h={dk} style={hinge('bottom', d, h, d, dk, dust)} {...face(mul(M[side], Rx(-dust)))} clip={DUST_BOTTOM} />
                </Panel>
            ))}

        </div>
    );
}

/** Um painel de cartão: face de fora, face de dentro e as abas presas a ele. */
function Panel({ w, h, style, M, look, children, logo, clip, radius }) {
    const shared = { clipPath: clip, borderRadius: radius };
    return (
        <div className="bx-p" style={{ width: w, height: h, ...style }}>
            <div className="bx-f bx-out" style={{ ...shared, background: look.bg(look.outBase, shadeOf(M, false), true) }}>
                {logo}
            </div>
            <div className="bx-f bx-in" style={{ ...shared, background: look.bg(look.inBase, shadeOf(M, true), false), transform: `translateZ(${-look.th}px) rotateY(180deg)` }} />
            {children}
        </div>
    );
}

export default memo(Box3D);
