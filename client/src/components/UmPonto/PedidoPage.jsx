import { useMemo, useState, useId } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';

import SmartImage from '../SmartImage';
import { CMark, CloseDot, TopBar } from './Chrome';
import { useCloseWindow, fromHere } from './windowNav';
import { MONTRAS, montraOf, subLabel } from '../../data/montras';
import { findCategory, findSubcategory, findProduct, getProductImages } from '../../data/navigation';
import {
    PEDIDO_TIPOS, QTY_FIELD, prefillFromSub, isRequired, hasValue, valueText,
} from '../../data/pedido';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ACCEPT = ['.pdf', '.ai', '.zip', '.jpg', '.png'];
const fmt = (n) => Number(n).toLocaleString('pt-PT');

/** O trabalho das montras a partir do seu caminho (/livros/capa-dura/gps-peregrino). */
function resolveRef(path) {
    if (!path) return null;
    const [catSlug, subSlug, prodSlug] = path.split('/').filter(Boolean);
    const category = findCategory(catSlug);
    const sub = category && findSubcategory(category, subSlug);
    const product = sub && findProduct(sub, prodSlug);
    if (!product) return null;
    return { path, category, sub, product, img: getProductImages(product)[0]?.src };
}

/** Estado inicial: do URL (?tipo=&modelo=&ref=) e, vindo do configurador, da caixa. */
function initialState(params, state) {
    const ref = resolveRef(params.get('ref'));
    const fromSub = ref ? prefillFromSub(ref.sub.id) : {};
    const box = state?.pedido || null;
    const tipo = box?.tipo || ref?.category.id || params.get('tipo') || '';
    const def = PEDIDO_TIPOS[tipo];
    const modeloParam = params.get('modelo');
    const modelo = box?.modelo || fromSub.modelo
        || (def?.models.some((m) => m.id === modeloParam) ? modeloParam : '');
    return {
        ref,
        box,
        tipo: def ? tipo : '',
        modelo,
        values: { ...(fromSub.values || {}), ...(box?.values || {}) },
    };
}

/**
 * Pedir orçamento — página dedicada (pedido do João, 18 dez.).
 *
 *   1. tipo de produto (as montras)
 *   2. modelo, se houver mais do que um
 *   3. detalhes: campos próprios de cada tipo; a quantidade é sempre obrigatória
 *   4. contactos: nome, email, telefone (opcional), notas
 *
 * Vindo de uma montra ou do configurador, chega já preenchido. Para já é só
 * o design: "Enviar pedido" valida e mostra a confirmação, mas não envia
 * nada (falta o serviço de email).
 */
export default function PedidoPage({ montrasPath }) {
    useDocumentMeta({
        title: 'Pedir orçamento',
        description: 'Diga-nos o que quer imprimir e respondemos com o orçamento por email. Sem preços online.',
        path: '/pedir-orcamento',
    });
    const location = useLocation();
    const [params] = useSearchParams();
    const close = useCloseWindow('/');
    const init = useMemo(() => initialState(params, location.state), []); // eslint-disable-line react-hooks/exhaustive-deps

    const [tipo, setTipo] = useState(init.tipo);
    const [modelo, setModelo] = useState(init.modelo);
    const [values, setValues] = useState(init.values);
    const [ref, setRef] = useState(init.ref);
    const [contact, setContact] = useState({ nome: '', empresa: '', email: '', tel: '', notas: '' });
    const [file, setFile] = useState(init.box?.file || '');
    const [prazo, setPrazo] = useState('');
    const [errors, setErrors] = useState({});
    const [sent, setSent] = useState(false);
    const uid = useId();
    const fid = (key) => `${uid}-${key}`;

    const def = PEDIDO_TIPOS[tipo];
    const montra = montraOf(tipo);
    const model = def?.models.find((m) => m.id === modelo) || null;
    const all = { ...values, modelo };
    const fromBox = init.box && tipo === init.box.tipo && modelo === init.box.modelo;

    const qty = values[QTY_FIELD];
    const qtyNumber = qty === 'outra' ? parseInt(values.qtyCustom, 10) : qty;
    const qtyText = qtyNumber > 0 ? `${fmt(qtyNumber)} unidades` : '';

    const pickTipo = (id) => {
        if (id === tipo) return;
        setTipo(id);
        setModelo(PEDIDO_TIPOS[id].models.length === 1 ? PEDIDO_TIPOS[id].models[0].id : '');
        setValues({});
        if (ref && ref.category.id !== id) setRef(null);
        setErrors({});
    };
    const setValue = (key, v) => {
        setValues((old) => ({ ...old, [key]: v }));
        setErrors((er) => (er[key] ? { ...er, [key]: undefined } : er));
    };
    const setField = (key) => (e) => {
        setContact((c) => ({ ...c, [key]: e.target.value }));
        if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
    };

    const validate = () => {
        const next = {};
        if (!def) next.tipo = 'Escolha o tipo de produto.';
        if (def && def.models.length > 1 && !model) next.modelo = 'Escolha o modelo.';
        if (def) {
            def.fields.forEach((f) => {
                if (isRequired(f, all) && !hasValue(f, values[f.id])) next[f.id] = `Indique: ${f.label.replace(/ \(.*\)$/, '').toLowerCase()}.`;
            });
            if (!(qtyNumber > 0)) next[QTY_FIELD] = 'Indique a quantidade.';
        }
        if (!contact.nome.trim()) next.nome = 'Diga-nos o seu nome.';
        if (!EMAIL_RE.test(contact.email.trim())) next.email = 'Precisamos de um email válido para enviar o orçamento.';
        return next;
    };

    const send = (e) => {
        e.preventDefault();
        const next = validate();
        setErrors(next);
        const first = Object.keys(next)[0];
        if (first) {
            document.getElementById(fid(first))?.focus();
            document.getElementById(fid(first))?.scrollIntoView?.({ block: 'center' });
            return;
        }
        // Só design: aqui entrará o envio (Resend ou outro) quando houver conta.
        setSent(true);
    };

    // Linhas do resumo
    const summary = [];
    if (montra) summary.push(['Produto', montra.label]);
    if (model) summary.push(['Modelo', model.label]);
    def?.fields.forEach((f) => {
        const text = valueText(f, values[f.id]);
        if (text) summary.push([f.label.replace(/ \(.*\)$/, ''), text]);
    });
    if (qtyText) summary.push(['Quantidade', qtyText]);
    if (prazo) summary.push(['Prazo', new Date(`${prazo}T12:00`).toLocaleDateString('pt-PT')]);
    if (file) summary.push(['Arte', file]);

    const missing = Object.keys(validate()).length;
    const cfgBack = { pathname: '/configurador' };

    return (
        <div className="up-page up-ped">
            <TopBar variant="pedido" montrasPath={montrasPath} />

            <div className="up-montras-wrap">
                <div className="up-win ped-win">
                    <div className="up-montras-bar">
                        <CloseDot onClick={close} label="Fechar e voltar" />
                        <h1 className="up-montras-title">Pedir orçamento</h1>
                        <span className="up-flex" />
                        <span className="ped-bar-note">Sem preços online. Respondemos por email.</span>
                    </div>

                    {sent ? (
                        <div className="ped-sent" role="status">
                            <CMark size={64} stroke={9} />
                            <h2 className="ped-sent-title">Pedido enviado</h2>
                            <p className="ped-sent-text">Obrigado, {contact.nome.trim().split(' ')[0]}. Vamos ler o pedido e enviar o orçamento para <b>{contact.email.trim()}</b>.</p>
                            <div className="ped-sent-summary">{summary.map(([k, v]) => <div key={k}><span>{k}</span>{v}</div>)}</div>
                            <p className="ped-sent-note">Pré-visualização do design: o envio ainda não está ligado.</p>
                            <div className="ped-sent-actions">
                                <Link to={montrasPath} className="up-pill up-pill--line">Ver montras</Link>
                                <button type="button" className="up-pill up-pill--ink" onClick={close}>Fechar</button>
                            </div>
                        </div>
                    ) : (
                        <form className="ped-body" onSubmit={send} noValidate>
                            <div className="ped-form">
                                {/* 1. Produto */}
                                <section className="ped-sec" aria-labelledby={fid('h1')}>
                                    <h2 id={fid('h1')} className="ped-h"><span>1</span>O que quer imprimir?</h2>
                                    <div className="ped-types" role="radiogroup" aria-label="Tipo de produto" id={fid('tipo')} tabIndex={-1}>
                                        {MONTRAS.map((m) => {
                                            const on = m.id === tipo;
                                            return (
                                                <button key={m.id} type="button" role="radio" aria-checked={on} className={`ped-type ${on ? 'is-on' : ''}`} onClick={() => pickTipo(m.id)}>
                                                    <SmartImage src={m.cover} alt="" className="ped-type-img" sizes="160px" />
                                                    <span className="ped-type-name">{m.label}</span>
                                                    <span className="ped-type-sub">{m.blurb}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {errors.tipo && <p className="cfg-err">{errors.tipo}</p>}
                                </section>

                                {/* Referência vinda das montras */}
                                {ref && (
                                    <div className="ped-ref">
                                        <SmartImage src={ref.img} alt="" className="ped-ref-img" sizes="72px" />
                                        <div className="ped-ref-txt">
                                            <span>Referência das montras</span>
                                            <b>{ref.product.name}</b>
                                            <small>{montraOf(ref.category.id)?.label} · {subLabel(ref.sub)}</small>
                                        </div>
                                        <button type="button" className="ped-ref-x" onClick={() => setRef(null)} aria-label="Tirar a referência">×</button>
                                    </div>
                                )}

                                {/* 2. Modelo */}
                                {def && def.models.length > 1 && (
                                    <section className="ped-sec" aria-labelledby={fid('h2')}>
                                        <h2 id={fid('h2')} className="ped-h"><span>2</span>Modelo</h2>
                                        <div className="ped-models" role="radiogroup" aria-label="Modelo" id={fid('modelo')} tabIndex={-1}>
                                            {def.models.map((m) => {
                                                const on = m.id === modelo;
                                                return (
                                                    <button key={m.id} type="button" role="radio" aria-checked={on} className={`ped-model ${on ? 'is-on' : ''}`} onClick={() => { setModelo(m.id); setErrors((er) => ({ ...er, modelo: undefined })); }}>
                                                        <b>{m.label}</b>
                                                        {m.hint && <span>{m.hint}</span>}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {errors.modelo && <p className="cfg-err">{errors.modelo}</p>}
                                        {tipo === 'embalagens' && modelo === 'caixa-8' && (
                                            <p className="ped-hint">
                                                {fromBox ? 'Preenchido com a caixa que configurou. ' : 'Quer ver a caixa em 3D antes de pedir? '}
                                                <Link to={cfgBack} state={init.box?.back || fromHere(location)} className="ped-link">
                                                    {fromBox ? 'Alterar no configurador' : 'Abrir o configurador'}
                                                </Link>
                                            </p>
                                        )}
                                    </section>
                                )}

                                {/* 3. Detalhes */}
                                {def && (
                                    <section className="ped-sec" aria-labelledby={fid('h3')}>
                                        <h2 id={fid('h3')} className="ped-h"><span>{def.models.length > 1 ? 3 : 2}</span>Detalhes</h2>
                                        <div className="ped-fields">
                                            {def.fields.map((f) => (
                                                <FieldBlock key={`${tipo}-${f.id}`} field={f} id={fid(f.id)} value={values[f.id]} required={isRequired(f, all)} error={errors[f.id]} onChange={(v) => setValue(f.id, v)} />
                                            ))}

                                            <div className="ped-field">
                                                <p className="ped-lab" id={fid('qlab')}>Quantidade <i>obrigatório</i></p>
                                                <div className="cfg-chipset" role="group" aria-labelledby={fid('qlab')} id={fid(QTY_FIELD)} tabIndex={-1}>
                                                    {def.qtys.map((n) => (
                                                        <button key={n} type="button" className={qty === n ? 'is-on' : undefined} aria-pressed={qty === n} onClick={() => setValue(QTY_FIELD, n)}>{fmt(n)}</button>
                                                    ))}
                                                    <button type="button" className={qty === 'outra' ? 'is-on' : undefined} aria-pressed={qty === 'outra'} onClick={() => setValue(QTY_FIELD, 'outra')}>Outra</button>
                                                </div>
                                                {qty === 'outra' && (
                                                    <label className="cfg-qty">
                                                        <input className="cfg-fld" type="number" inputMode="numeric" min="1" value={values.qtyCustom || ''} onChange={(e) => setValue('qtyCustom', e.target.value)} aria-label="Quantidade" autoFocus />
                                                        unidades
                                                    </label>
                                                )}
                                                {errors[QTY_FIELD] && <p className="cfg-err">{errors[QTY_FIELD]}</p>}
                                            </div>

                                            <div className="ped-row">
                                                <label className="ped-field" htmlFor={fid('prazo')}>
                                                    <span className="ped-lab">Para quando? <i>opcional</i></span>
                                                    <input id={fid('prazo')} type="date" className="cfg-fld" value={prazo} onChange={(e) => setPrazo(e.target.value)} />
                                                </label>
                                                <div className="ped-field">
                                                    <span className="ped-lab">Arte final <i>opcional</i></span>
                                                    <input id={fid('file')} className="cfg-file" type="file" accept={ACCEPT.join(',')} onChange={(e) => setFile(e.target.files?.[0]?.name || '')} />
                                                    <label htmlFor={fid('file')} className="cfg-drop ped-drop">
                                                        <b>{file || 'Escolher ficheiro'}</b>
                                                        <span>PDF, AI, ZIP ou imagem. Pode enviar depois.</span>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    </section>
                                )}

                                {/* 4. Contactos */}
                                <section className="ped-sec" aria-labelledby={fid('h4')}>
                                    <h2 id={fid('h4')} className="ped-h"><span>{def ? (def.models.length > 1 ? 4 : 3) : 2}</span>Para onde enviamos o orçamento?</h2>
                                    <div className="cfg-sheet-grid">
                                        <Input id={fid('nome')} label="Nome" value={contact.nome} onChange={setField('nome')} error={errors.nome} autoComplete="name" />
                                        <Input id={fid('empresa')} label="Empresa" optional value={contact.empresa} onChange={setField('empresa')} autoComplete="organization" />
                                        <Input id={fid('email')} label="Email" type="email" value={contact.email} onChange={setField('email')} error={errors.email} autoComplete="email" />
                                        <Input id={fid('tel')} label="Telefone" optional type="tel" value={contact.tel} onChange={setField('tel')} autoComplete="tel" />
                                    </div>
                                    <label htmlFor={fid('notas')} className="cfg-sheet-label cfg-sheet-notes">
                                        Notas <i className="ped-opt">opcional</i>
                                        <textarea id={fid('notas')} className="cfg-fld cfg-fld--area ped-area" value={contact.notas} onChange={setField('notas')} placeholder="Papel, cores, ideias, o que for útil." />
                                    </label>
                                </section>
                            </div>

                            {/* Resumo */}
                            <aside className="ped-aside" aria-label="Resumo do pedido">
                                <div className="ped-aside-in">
                                    <p className="cfg-lab">Resumo</p>
                                    {summary.length ? (
                                        <dl className="ped-summary">
                                            {summary.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                                            {ref && <div><dt>Referência</dt><dd>{ref.product.name}</dd></div>}
                                        </dl>
                                    ) : (
                                        <p className="ped-empty">Escolha o que quer imprimir.</p>
                                    )}
                                    <button type="submit" className="cfg-cta">Enviar pedido</button>
                                    <p className="ped-left" aria-live="polite">{missing ? `Falta${missing > 1 ? 'm' : ''} ${missing} campo${missing > 1 ? 's' : ''} obrigatório${missing > 1 ? 's' : ''}.` : 'Tudo pronto para enviar.'}</p>
                                </div>
                            </aside>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

function FieldBlock({ field, id, value, required, error, onChange }) {
    const tag = <i>{required ? 'obrigatório' : 'opcional'}</i>;
    if (field.type === 'chips') {
        return (
            <div className="ped-field">
                <p className="ped-lab" id={`${id}-l`}>{field.label} {tag}</p>
                <div className="cfg-chipset" role="group" aria-labelledby={`${id}-l`} id={id} tabIndex={-1}>
                    {field.options.map((o) => (
                        <button key={o} type="button" className={value === o ? 'is-on' : undefined} aria-pressed={value === o} onClick={() => onChange(value === o && !required ? '' : o)}>{o}</button>
                    ))}
                </div>
                {error && <p className="cfg-err">{error}</p>}
            </div>
        );
    }
    if (field.type === 'dims') {
        const v = value || {};
        return (
            <div className="ped-field">
                <p className="ped-lab">{field.label} {tag}</p>
                <div className="cfg-dims ped-dims" style={{ gridTemplateColumns: `repeat(${field.keys.length}, minmax(0, 1fr))` }}>
                    {field.keys.map(([k, label], i) => (
                        <label key={k}>
                            <span>{label}</span>
                            <input
                                id={i === 0 ? id : undefined}
                                className={`cfg-fld ${error && !(Number(v[k]) > 0) ? 'is-bad' : ''}`}
                                type="number"
                                inputMode="numeric"
                                min="1"
                                value={v[k] ?? ''}
                                onChange={(e) => onChange({ ...v, [k]: e.target.value })}
                            />
                        </label>
                    ))}
                </div>
                {error && <p className="cfg-err">{error}</p>}
            </div>
        );
    }
    return (
        <label className="ped-field" htmlFor={id}>
            <span className="ped-lab">{field.label} {tag}</span>
            <span className={field.type === 'number' ? 'cfg-qty ped-num' : undefined}>
                <input
                    id={id}
                    className={`cfg-fld ${error ? 'is-bad' : ''}`}
                    type={field.type === 'number' ? 'number' : 'text'}
                    inputMode={field.type === 'number' ? 'numeric' : undefined}
                    min={field.type === 'number' ? 1 : undefined}
                    placeholder={field.placeholder}
                    value={value ?? ''}
                    onChange={(e) => onChange(e.target.value)}
                    aria-invalid={error ? 'true' : undefined}
                />
                {field.unit}
            </span>
            {error && <span className="cfg-err">{error}</span>}
        </label>
    );
}

function Input({ id, label, optional, error, ...input }) {
    return (
        <label htmlFor={id} className="cfg-sheet-label">
            {label} {optional && <i className="ped-opt">opcional</i>}
            <input id={id} className={`cfg-fld ${error ? 'is-bad' : ''}`} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? `${id}-e` : undefined} {...input} />
            {error && <span id={`${id}-e`} className="cfg-err">{error}</span>}
        </label>
    );
}
