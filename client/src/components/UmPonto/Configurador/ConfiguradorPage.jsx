import { useCallback, useEffect, useMemo, useRef, useState, useId } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { animate } from 'framer-motion';

import Box3D from './Box3D';
import Dieline, { CUT, CREASE } from './Dieline';
import { DEFAULT_DIMS, LIMITS, stageScale } from './geometry';
import { TopBar, CloseDot } from '../Chrome';
import { useCloseWindow, fromHere, PEDIDO_PATH } from '../windowNav';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { useMediaQuery, MQ } from '../../../hooks/useMediaQuery';

const MODEL = 'Caixa 8 · Abas invertidas';
const MATS = ['Cartolina', 'Kraft', 'Micro canelado'];
const PRINTS = ['Por fora', 'Fora e dentro', 'Sem impressão'];
const FINS = ['Mate', 'Brilho', 'Soft-touch', 'Ouro a quente'];
const QTYS = [250, 500, 1000, 2500, 5000];
const ACCEPT = ['.pdf', '.ai', '.zip'];

const fmt = (n) => Number(n).toLocaleString('pt-PT');
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * Configurador — Configurador.dc.html, só com a caixa 8 (abas invertidas).
 * Palco 3D/2D à esquerda, inspetor à direita. "Pedir orçamento" leva à
 * página do pedido já com a caixa preenchida; ao voltar (ponto vermelho do
 * pedido ou "Alterar no configurador") a caixa aparece igual. Nunca mostra preços.
 */
export default function ConfiguradorPage({ montrasPath }) {
    useDocumentMeta({
        title: 'Configurador de caixas',
        description: 'Configure a caixa de abas invertidas: medidas, cartão, impressão, acabamento e quantidade. Recebe o orçamento por email.',
        path: '/configurador',
    });
    const location = useLocation();
    const navigate = useNavigate();
    const close = useCloseWindow('/');
    const saved = location.state?.config || null;
    const reduced = useMediaQuery(MQ.reducedMotion);
    const compact = useMediaQuery(MQ.compact);

    const [dims, setDims] = useState(() => saved?.dims || DEFAULT_DIMS);
    const [draft, setDraft] = useState(() => {
        const d = saved?.dims || DEFAULT_DIMS;
        return { A: String(d.A), B: String(d.B), H: String(d.H) };
    });
    const [mat, setMat] = useState(saved?.mat ?? 0);
    const [pr, setPr] = useState(saved?.pr ?? 0);
    const [fin, setFin] = useState(saved?.fin ?? 0);
    const [q, setQ] = useState(saved?.q ?? 2);
    const [customQty, setCustomQty] = useState(saved?.customQty ?? '');
    const [file, setFile] = useState('');
    const [fileError, setFileError] = useState('');
    const [dragOver, setDragOver] = useState(false);
    const [view, setView] = useState('3d');
    const [t, setT] = useState(1);
    const [rot, setRot] = useState(-38);
    const [tilt, setTilt] = useState(-22);
    const ids = { A: useId(), B: useId(), H: useId(), file: useId(), qty: useId() };

    // ── Animações (abrir/fechar e rodar) ─────────────────────────────────
    const tAnim = useRef(null);
    const rotAnim = useRef(null);
    const tRef = useRef(t);
    const rotRef = useRef(rot);
    useEffect(() => { tRef.current = t; rotRef.current = rot; }, [t, rot]);
    useEffect(() => () => { tAnim.current?.stop(); rotAnim.current?.stop(); }, []);

    const animateT = useCallback((to) => {
        tAnim.current?.stop();
        if (reduced) { setT(to); return; }
        tAnim.current = animate(tRef.current, to, { duration: 1.3 * Math.abs(to - tRef.current) + 0.1, ease: 'linear', onUpdate: setT });
    }, [reduced]);

    const rotateBy = useCallback((delta) => {
        rotAnim.current?.stop();
        const to = rotRef.current + delta;
        if (reduced) { setRot(to); return; }
        rotAnim.current = animate(rotRef.current, to, { duration: 0.7, ease: [0.2, 0.8, 0.2, 1], onUpdate: setRot });
    }, [reduced]);

    // ── Arrastar para rodar ──────────────────────────────────────────────
    const drag = useRef(null);
    const onPointerDown = (e) => {
        if (view !== '3d' || e.button !== 0) return;
        rotAnim.current?.stop();
        drag.current = { x: e.clientX, y: e.clientY, rot: rotRef.current, tilt };
        e.currentTarget.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e) => {
        const s = drag.current;
        if (!s) return;
        setRot(s.rot + (e.clientX - s.x) * 0.45);
        setTilt(clamp(s.tilt - (e.clientY - s.y) * 0.3, -65, 8));
    };
    const endDrag = () => { drag.current = null; };

    // ── Medidas ──────────────────────────────────────────────────────────
    const dimError = (key, raw) => {
        const v = Number(raw);
        const { min, max } = LIMITS[key];
        if (raw === '' || !Number.isFinite(v)) return 'Escreva um número em milímetros.';
        if (v < min) return `O mínimo é ${min} mm.`;
        if (v > max) return `O máximo é ${max} mm.`;
        return '';
    };
    const onDim = (key) => (e) => {
        const raw = e.target.value;
        setDraft((d) => ({ ...d, [key]: raw }));
        if (!dimError(key, raw)) setDims((d) => ({ ...d, [key]: Math.round(Number(raw)) }));
    };
    const onDimBlur = (key) => () => {
        if (dimError(key, draft[key])) setDraft((d) => ({ ...d, [key]: String(dims[key]) }));
    };
    const errors = ['A', 'B', 'H'].map((key) => ({ key, msg: dimError(key, draft[key]) })).filter((x) => x.msg);

    // ── Arte final ───────────────────────────────────────────────────────
    const takeFile = (f) => {
        if (!f) return;
        const ok = ACCEPT.some((ext) => f.name.toLowerCase().endsWith(ext));
        if (!ok) { setFileError('Use um ficheiro PDF, AI ou ZIP.'); return; }
        setFileError('');
        setFile(f.name);
    };

    const qty = q === 'outra' ? (parseInt(customQty, 10) > 0 ? parseInt(customQty, 10) : null) : QTYS[q];
    const qtyText = qty ? `${fmt(qty)} unidades` : 'Quantidade a indicar';
    const dimsText = `${dims.A} × ${dims.B} × ${dims.H} mm`;
    const k = useMemo(() => stageScale(dims, compact ? { w: 300, h: 330 } : { w: 560, h: 560 }), [dims, compact]);

    const pick = (on) => (on ? 'is-on' : undefined);
    const stateLabel = t <= 0.001 ? 'Fechada' : t >= 0.999 ? 'Aberta' : `${Math.round(t * 100)}% aberta`;

    /** Vai para a página do pedido com a caixa preenchida (e guarda-a para voltar). */
    const goPedido = () => {
        const config = { dims, mat, pr, fin, q, customQty };
        const here = fromHere(location, { config });
        navigate(PEDIDO_PATH, {
            state: {
                ...here,
                pedido: {
                    tipo: 'embalagens',
                    modelo: 'caixa-8',
                    values: {
                        medidas: { A: String(dims.A), B: String(dims.B), H: String(dims.H) },
                        material: MATS[mat],
                        impressao: PRINTS[pr],
                        acabamento: FINS[fin],
                        quantidade: q === 'outra' ? 'outra' : QTYS[q],
                        qtyCustom: customQty,
                    },
                    file,
                    back: here.from.state,
                },
            },
        });
    };

    return (
        <div className="up-page up-cfg">
            <TopBar variant="configurador" montrasPath={montrasPath} />

            <div className="cfg-wrap">
                <div className="up-win cfg-win">
                    <div className="cfg-bar">
                        <CloseDot onClick={close} label="Fechar o configurador" />
                        <h1 className="cfg-bar-title">Configurador de caixas</h1>
                        <span className="up-flex" />
                        <div role="group" aria-label="Vista" className="up-seg up-seg--btn">
                            <button type="button" className={pick(view === '3d')} aria-pressed={view === '3d'} onClick={() => setView('3d')}>3D</button>
                            <button type="button" className={pick(view === '2d')} aria-pressed={view === '2d'} onClick={() => setView('2d')}>2D</button>
                        </div>
                        <div className={`cfg-open ${view !== '3d' ? 'is-off' : ''}`}>
                            <button type="button" className="cfg-open-end" onClick={() => animateT(0)} disabled={view !== '3d'}>Fechada</button>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                step="1"
                                value={Math.round(t * 100)}
                                onChange={(e) => { tAnim.current?.stop(); setT(Number(e.target.value) / 100); }}
                                aria-label="Abrir e fechar a caixa"
                                aria-valuetext={stateLabel}
                                disabled={view !== '3d'}
                                style={{ '--p': `${t * 100}%` }}
                            />
                            <button type="button" className="cfg-open-end" onClick={() => animateT(1)} disabled={view !== '3d'}>Aberta</button>
                        </div>
                        <button type="button" className="cfg-icon-btn" onClick={() => rotateBy(-45)} aria-label="Rodar para a esquerda" disabled={view !== '3d'}>&#8630;</button>
                        <button type="button" className="cfg-icon-btn" onClick={() => rotateBy(45)} aria-label="Rodar para a direita" disabled={view !== '3d'}>&#8631;</button>
                    </div>

                    <div className="cfg-body">
                        {/* Palco */}
                        <div
                            className={`cfg-stage ${view === '3d' ? 'is-3d' : 'is-2d'}`}
                            onPointerDown={onPointerDown}
                            onPointerMove={onPointerMove}
                            onPointerUp={endDrag}
                            onPointerCancel={endDrag}
                        >
                            <div className="cfg-stage-label">{MODEL} · {dimsText}</div>
                            {view === '3d' ? (
                                <div className="cfg-3d" role="img" aria-label={`${MODEL}, ${dimsText}, ${stateLabel.toLowerCase()}. Arraste para rodar.`}>
                                    <Box3D A={dims.A} B={dims.B} H={dims.H} k={k} t={t} rot={rot} tilt={tilt} mat={mat} print={pr} finish={fin} />
                                </div>
                            ) : (
                                <div className="cfg-2d">
                                    <Dieline A={dims.A} B={dims.B} H={dims.H} className="cfg-dieline" title={`Planificação da ${MODEL}, ${dimsText}`} />
                                    <div className="cfg-legend" aria-hidden="true">
                                        <span><i style={{ background: CUT }} />Corte</span>
                                        <span><i style={{ background: CREASE }} />Vinco</span>
                                    </div>
                                </div>
                            )}
                            <div className="cfg-chips">
                                <span>{MATS[mat]}</span>
                                <span>{PRINTS[pr]}</span>
                                <span>{FINS[fin]}</span>
                                <span>{qtyText}</span>
                            </div>
                        </div>

                        {/* Inspetor */}
                        <div className="cfg-insp">
                            <div className="cfg-insp-body">
                                <div>
                                    <p className="cfg-lab">Modelo</p>
                                    <div className="cfg-model">
                                        <Dieline A={dims.A} B={dims.B} H={dims.H} mini className="cfg-model-thumb" />
                                        <div><b>{MODEL}</b><span>Fecho em cima e em baixo</span></div>
                                    </div>
                                </div>

                                <div>
                                    <p className="cfg-lab">Medidas interiores (mm)</p>
                                    <div className="cfg-dims">
                                        {['A', 'B', 'H'].map((key) => (
                                            <label key={key} htmlFor={ids[key]}>
                                                <span><b>{key}</b> {LIMITS[key].label}</span>
                                                <input
                                                    id={ids[key]}
                                                    className={`cfg-fld ${errors.some((x) => x.key === key) ? 'is-bad' : ''}`}
                                                    type="number"
                                                    inputMode="numeric"
                                                    min={LIMITS[key].min}
                                                    max={LIMITS[key].max}
                                                    value={draft[key]}
                                                    onChange={onDim(key)}
                                                    onBlur={onDimBlur(key)}
                                                    aria-invalid={errors.some((x) => x.key === key) ? 'true' : undefined}
                                                />
                                            </label>
                                        ))}
                                    </div>
                                    <p className="cfg-hint" aria-live="polite">
                                        {errors.length
                                            ? errors.map((x) => `${x.key}: ${x.msg}`).join(' ')
                                            : 'Mínimos: A 20, B 20 e H 45 mm.'}
                                    </p>
                                </div>

                                <Segmented label="Cartão" options={MATS} value={mat} onChange={setMat} />
                                <Segmented label="Impressão" options={PRINTS} value={pr} onChange={setPr} />

                                <div>
                                    <p className="cfg-lab">Acabamento</p>
                                    <div className="cfg-chipset" role="group" aria-label="Acabamento">
                                        {FINS.map((name, i) => (
                                            <button key={name} type="button" className={pick(i === fin)} aria-pressed={i === fin} onClick={() => setFin(i)}>{name}</button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <p className="cfg-lab">Quantidade</p>
                                    <div className="cfg-chipset" role="group" aria-label="Quantidade">
                                        {QTYS.map((n, i) => (
                                            <button key={n} type="button" className={pick(i === q)} aria-pressed={i === q} onClick={() => setQ(i)}>{fmt(n)}</button>
                                        ))}
                                        <button type="button" className={pick(q === 'outra')} aria-pressed={q === 'outra'} onClick={() => setQ('outra')}>Outra</button>
                                    </div>
                                    {q === 'outra' && (
                                        <label htmlFor={ids.qty} className="cfg-qty">
                                            <input id={ids.qty} className="cfg-fld" type="number" inputMode="numeric" min="1" value={customQty} onChange={(e) => setCustomQty(e.target.value)} autoFocus />
                                            unidades
                                        </label>
                                    )}
                                </div>

                                <div>
                                    <p className="cfg-lab">Arte final</p>
                                    <input id={ids.file} className="cfg-file" type="file" accept={ACCEPT.join(',')} onChange={(e) => takeFile(e.target.files?.[0])} />
                                    <label
                                        htmlFor={ids.file}
                                        className={`cfg-drop ${dragOver ? 'is-over' : ''}`}
                                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                                        onDragLeave={() => setDragOver(false)}
                                        onDrop={(e) => { e.preventDefault(); setDragOver(false); takeFile(e.dataTransfer.files?.[0]); }}
                                    >
                                        <b>{file || 'Largue aqui a arte ou clique'}</b>
                                        <span>{fileError || 'PDF, AI ou ZIP. Pode enviar depois.'}</span>
                                    </label>
                                </div>
                            </div>

                            <div className="cfg-insp-foot">
                                <div className="cfg-noprice">Sem preços online. Recebe o orçamento por email.</div>
                                <button type="button" className="cfg-cta" onClick={goPedido}>Pedir orçamento</button>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

function Segmented({ label, options, value, onChange }) {
    return (
        <div>
            <p className="cfg-lab">{label}</p>
            <div className="up-seg up-seg--btn up-seg--fill" role="group" aria-label={label}>
                {options.map((name, i) => (
                    <button key={name} type="button" className={i === value ? 'is-on' : undefined} aria-pressed={i === value} onClick={() => onChange(i)}>{name}</button>
                ))}
            </div>
        </div>
    );
}
