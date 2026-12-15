import { useState, useId } from 'react';
import { motion } from 'framer-motion';

import { CMark } from '../Chrome';
import { CONTACT } from '../../../data/contact';
import { useFocusTrap } from '../../../hooks/useFocusTrap';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Folha "Pedir orçamento" — desce da barra da janela, como no macOS.
 *
 * Ainda não há serviço de email: "Enviar pedido" valida o formulário e abre
 * o programa de email do visitante (mailto:) com o pedido todo escrito.
 * Para enviar a partir do site, com a arte em anexo, é preciso um serviço de
 * envio (Resend, Formspree, ...) — decisão em aberto.
 */
export default function QuoteSheet({ summary, lines, initialNotes = '', onClose }) {
    const [sent, setSent] = useState(false);
    const [form, setForm] = useState({ nome: '', empresa: '', email: '', tel: '', notas: initialNotes });
    const [errors, setErrors] = useState({});
    const ref = useFocusTrap(true, onClose, { modal: true });
    const titleId = useId();
    const ids = { nome: useId(), empresa: useId(), email: useId(), tel: useId(), notas: useId() };

    const set = (key) => (e) => {
        setForm((f) => ({ ...f, [key]: e.target.value }));
        if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
    };

    const send = (e) => {
        e.preventDefault();
        const next = {};
        if (!form.nome.trim()) next.nome = 'Diga-nos o seu nome.';
        if (!EMAIL_RE.test(form.email.trim())) next.email = 'Precisamos de um email válido para enviar o orçamento.';
        setErrors(next);
        if (Object.keys(next).length) {
            document.getElementById(ids[Object.keys(next)[0]])?.focus();
            return;
        }

        const body = [
            'Pedido de orçamento · Caixa 8 (abas invertidas)',
            '',
            ...lines,
            '',
            `Nome: ${form.nome.trim()}`,
            `Empresa: ${form.empresa.trim() || '-'}`,
            `Email: ${form.email.trim()}`,
            `Telefone: ${form.tel.trim() || '-'}`,
            '',
            'Notas:',
            form.notas.trim() || '-',
        ].join('\n');
        const href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Pedido de orçamento · Caixa 8')}&body=${encodeURIComponent(body)}`;
        try { window.location.href = href; } catch { /* sem programa de email: o estado "enviado" explica */ }
        setSent(true);
    };

    return (
        <motion.div
            className="cfg-sheet-veil"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <motion.div
                ref={ref}
                className="cfg-sheet"
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                initial={{ y: '-100%' }}
                animate={{ y: 0 }}
                exit={{ y: '-100%' }}
                transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
            >
                {!sent ? (
                    <form onSubmit={send} noValidate>
                        <h2 id={titleId} className="cfg-sheet-title">Pedir orçamento</h2>
                        <p className="cfg-sheet-sub">Confirme a caixa e diga-nos para onde enviamos o orçamento.</p>
                        <div className="cfg-sheet-summary">{summary}</div>
                        <div className="cfg-sheet-grid">
                            <Field id={ids.nome} label="Nome" value={form.nome} onChange={set('nome')} error={errors.nome} autoComplete="name" autoFocus />
                            <Field id={ids.empresa} label="Empresa" value={form.empresa} onChange={set('empresa')} autoComplete="organization" />
                            <Field id={ids.email} label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
                            <Field id={ids.tel} label="Telefone (opcional)" type="tel" value={form.tel} onChange={set('tel')} autoComplete="tel" />
                        </div>
                        <label htmlFor={ids.notas} className="cfg-sheet-label cfg-sheet-notes">
                            Notas
                            <textarea id={ids.notas} className="cfg-fld cfg-fld--area" value={form.notas} onChange={set('notas')} />
                        </label>
                        <div className="cfg-sheet-actions">
                            <button type="button" className="cfg-sheet-btn cfg-sheet-btn--grey" onClick={onClose}>Cancelar</button>
                            <button type="submit" className="cfg-sheet-btn cfg-sheet-btn--red">Enviar pedido</button>
                        </div>
                    </form>
                ) : (
                    <div className="cfg-sent">
                        <CMark size={56} stroke={9} />
                        <h2 id={titleId} className="cfg-sent-title">Pedido enviado</h2>
                        <p className="cfg-sent-text">Recebemos a sua caixa. Vamos rever os detalhes e enviar o orçamento para {form.email.trim()}.</p>
                        <p className="cfg-sent-note">Confirme o envio no seu programa de email. Se não abriu, escreva para <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</p>
                        <button type="button" className="cfg-sheet-btn cfg-sheet-btn--ink" onClick={onClose} autoFocus>Fechar</button>
                    </div>
                )}
            </motion.div>
        </motion.div>
    );
}

function Field({ id, label, error, ...input }) {
    return (
        <label htmlFor={id} className="cfg-sheet-label">
            {label}
            <input id={id} className={`cfg-fld ${error ? 'is-bad' : ''}`} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? `${id}-e` : undefined} {...input} />
            {error && <span id={`${id}-e`} className="cfg-err">{error}</span>}
        </label>
    );
}
