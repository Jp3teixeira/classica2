import { memo } from 'react';

import { flaps } from './geometry';

export const CUT = '#3B63D6';
export const CREASE = '#E0443B';

/**
 * Planificação da caixa 8 (SVG gerado a partir de A, B e H).
 * Cortes a azul, vincos a vermelho — como na vista 2D do Pack.ly.
 *
 *   cola · trás (A) · lado (B) · frente (A) · lado (B)
 *   tampa de cima no painel de trás, tampa de baixo no da frente
 */
function Dieline({ A, B, H, mini = false, className, title }) {
    const { G, T, D } = flaps({ A, B, H });
    const r = Math.min(T * 0.9, A * 0.18);
    const xb = G, xs1 = G + A, xf = G + A + B, xs2 = G + 2 * A + B, xe = G + 2 * A + 2 * B;
    const y0 = B + T, y1 = y0 + H;
    const c = Math.min(G * 0.9, H * 0.2);
    const i1 = 0.03, i2 = 0.16; // forma das abas de pó (fração de B)

    const P = (x, y) => `${+x.toFixed(2)} ${+y.toFixed(2)}`;
    const dustUp = (xa, xz) => {
        const wd = xz - xa;
        return `L${P(xa + wd * i1, y0 - D * 0.78)} L${P(xa + wd * i2, y0 - D)} L${P(xz - wd * i2, y0 - D)} L${P(xz - wd * i1, y0 - D * 0.78)} L${P(xz, y0)}`;
    };
    const dustDown = (xz, xa) => { // de direita para a esquerda
        const wd = xz - xa;
        return `L${P(xz - wd * i1, y1 + D * 0.78)} L${P(xz - wd * i2, y1 + D)} L${P(xa + wd * i2, y1 + D)} L${P(xa + wd * i1, y1 + D * 0.78)} L${P(xa, y1)}`;
    };

    const cut = [
        `M${P(xb, y0)}`,
        // tampa de cima + lingueta (painel de trás)
        `L${P(xb, y0 - B)} L${P(xb + 1, y0 - B)} L${P(xb + 1, y0 - B - T + r)}`,
        `Q${P(xb + 1, y0 - B - T)} ${P(xb + 1 + r, y0 - B - T)}`,
        `L${P(xs1 - 1 - r, y0 - B - T)} Q${P(xs1 - 1, y0 - B - T)} ${P(xs1 - 1, y0 - B - T + r)}`,
        `L${P(xs1 - 1, y0 - B)} L${P(xs1, y0 - B)} L${P(xs1, y0)}`,
        dustUp(xs1, xf),
        `L${P(xs2, y0)}`,
        dustUp(xs2, xe),
        `L${P(xe, y1)}`,
        dustDown(xe, xs2),
        // tampa de baixo + lingueta (painel da frente)
        `L${P(xs2, y1 + B)} L${P(xs2 - 1, y1 + B)} L${P(xs2 - 1, y1 + B + T - r)}`,
        `Q${P(xs2 - 1, y1 + B + T)} ${P(xs2 - 1 - r, y1 + B + T)}`,
        `L${P(xf + 1 + r, y1 + B + T)} Q${P(xf + 1, y1 + B + T)} ${P(xf + 1, y1 + B + T - r)}`,
        `L${P(xf + 1, y1 + B)} L${P(xf, y1 + B)} L${P(xf, y1)}`,
        dustDown(xf, xs1),
        `L${P(xb, y1)}`,
        // aba de cola
        `L${P(0, y1 - c)} L${P(0, y0 + c)} Z`,
    ].join(' ');

    const crease = [
        ...[xb, xs1, xf, xs2].map((x) => `M${P(x, y0)} V${+y1.toFixed(2)}`),
        `M${P(xb, y0)} H${xs1}`, `M${P(xs1, y0)} H${xf}`, `M${P(xs2, y0)} H${xe}`,
        `M${P(xb + 1, y0 - B)} H${xs1 - 1}`,
        `M${P(xf, y1)} H${xs2}`, `M${P(xs1, y1)} H${xf}`, `M${P(xs2, y1)} H${xe}`,
        `M${P(xf + 1, y1 + B)} H${xs2 - 1}`,
    ].join(' ');

    const totalH = y1 + B + T;
    const pad = mini ? 2 : Math.max(14, totalH * 0.06);
    const fs = Math.max(4, Math.max(xe, totalH) * 0.026);
    const vb = mini
        ? `${-pad} ${-pad} ${xe + 2 * pad} ${totalH + 2 * pad}`
        : `${-pad} ${-pad} ${xe + 2 * pad + fs * 3} ${totalH + 2 * pad}`;

    // Cotas
    const aY = y0 - Math.max(6, D * 0.35);
    const bY = y1 + D + fs * 1.2;
    const hX = xe + fs * 0.9;
    const tick = fs * 0.35;

    return (
        <svg viewBox={vb} className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : 'true'}>
            <path d={cut} fill={mini ? '#fff' : '#FFFFFF'} stroke={CUT} strokeWidth={mini ? 1 : 1.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <path d={crease} fill="none" stroke={CREASE} strokeWidth={mini ? 0.8 : 1.2} vectorEffect="non-scaling-stroke" />
            {!mini && (
                <g className="dl-dims" fontSize={fs} fill="#4A4A4F" stroke="none">
                    <Dim x1={xf} y1={aY} x2={xs2} y2={aY} tick={tick} label={`A ${A}`} fs={fs} />
                    <Dim x1={xs2} y1={bY} x2={xe} y2={bY} tick={tick} label={`B ${B}`} fs={fs} />
                    <Dim x1={hX} y1={y0} x2={hX} y2={y1} tick={tick} label={`H ${H}`} fs={fs} vertical />
                </g>
            )}
        </svg>
    );
}

function Dim({ x1, y1, x2, y2, tick, label, fs, vertical }) {
    const stroke = { stroke: '#6E6E73', strokeWidth: 1, vectorEffect: 'non-scaling-stroke' };
    return (
        <g>
            <line x1={x1} y1={y1} x2={x2} y2={y2} {...stroke} />
            {vertical ? (
                <>
                    <line x1={x1 - tick} y1={y1} x2={x1 + tick} y2={y1} {...stroke} />
                    <line x1={x2 - tick} y1={y2} x2={x2 + tick} y2={y2} {...stroke} />
                    <text x={x1 + fs * 0.5} y={(y1 + y2) / 2} dominantBaseline="middle">{label}</text>
                </>
            ) : (
                <>
                    <line x1={x1} y1={y1 - tick} x2={x1} y2={y1 + tick} {...stroke} />
                    <line x1={x2} y1={y2 - tick} x2={x2} y2={y2 + tick} {...stroke} />
                    <text x={(x1 + x2) / 2} y={y1 - fs * 0.45} textAnchor="middle">{label}</text>
                </>
            )}
        </g>
    );
}

export default memo(Dieline);
