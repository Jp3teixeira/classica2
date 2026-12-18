import { memo, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

import { PEDIDO_PATH, openState } from './windowNav';

/**
 * Peças partilhadas do design "Um ponto": o "C" com o ponto, a barra de
 * menus, a Dock e o ponto vermelho das janelas.
 */

/** O "C" com o ponto vermelho (vetorial, para ficar nítido em qualquer tamanho). */
export function CMark({ size = 18, stroke = 10, ink = '#1D1D1F', dot = '#D6322B', className, style }) {
    return (
        <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" className={className} style={style}>
            <path d="M93 8H32Q8 8 8 32V68Q8 92 32 92H93" fill="none" stroke={ink} strokeWidth={stroke} />
            <circle cx="51" cy="50" r="27" fill={dot} />
        </svg>
    );
}

/** O único ponto vermelho de cada janela (substitui os três semáforos). Decorativo. */
export function WinDot() {
    return <span className="up-dot" aria-hidden="true" />;
}

/**
 * O ponto vermelho que fecha a janela (como no macOS). Ao passar o rato ou
 * com foco, mostra um "×" discreto para se perceber que fecha.
 */
export function CloseDot({ onClick, label = 'Fechar' }) {
    return (
        <button type="button" className="up-dot up-dot--close" onClick={onClick} aria-label={label} title={label}>
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                <path d="M4 4l4 4M8 4l-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
        </button>
    );
}

const DIAS = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'];
const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];

function useToday() {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const id = setInterval(() => setNow(new Date()), 60000);
        return () => clearInterval(id);
    }, []);
    return `${DIAS[now.getDay()]} ${now.getDate()} ${MESES[now.getMonth()]}`;
}

/**
 * Barra de menus translúcida. `variant`:
 *   home         → fixa no topo, com a data (Main)
 *   montras      → Montras
 *   configurador → Configurador
 *   pedido       → Pedir orçamento
 * O "Pedir orçamento" saiu daqui (pedido do João, 18 dez.): vive nas
 * montras, no configurador, na Dock e na página dedicada.
 */
export const TopBar = memo(function TopBar({ variant = 'home', montrasPath }) {
    const today = useToday();
    const location = useLocation();
    const navClass = ({ isActive }) => (isActive ? 'is-current' : undefined);

    return (
        <header className={`up-topbar up-topbar--${variant}`}>
            <Link to="/" className="up-topbar-brand" aria-label="Clássica, início">
                <CMark size={18} />
                Clássica
            </Link>
            <Link to={montrasPath} className={variant === 'montras' ? 'is-current' : undefined}>Montras</Link>
            <NavLink to="/configurador" state={openState(location, '/configurador')} className={navClass}>Configurador de caixas</NavLink>
            <Link to={{ pathname: '/', hash: '#contacto' }}>Contacto</Link>
            <span className="up-flex" />
            {variant === 'home' && <span className="up-topbar-date">{today}</span>}
        </header>
    );
});

const ICON = {
    grid: (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1D1D1F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="7" height="7" rx="1.5" /><rect x="14" y="4" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
    ),
    box: (stroke = '#1D1D1F', size = 22, width = 1.8) => (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 7l8-4 8 4-8 4-8-4z" /><path d="M4 7v10l8 4 8-4V7" /><path d="M12 11v10" />
        </svg>
    ),
    mail: (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1D1D1F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" />
        </svg>
    ),
};

/**
 * Dock flutuante. `variant="home"` é a da página inicial (o João tirou o
 * "Início"); `variant="montras"` é a do ficheiro das montras.
 */
export const UpDock = memo(function UpDock({ variant = 'home', montrasPath }) {
    const location = useLocation();
    const cfgState = openState(location, '/configurador');
    const pedidoState = openState(location, PEDIDO_PATH);
    if (variant === 'montras') {
        return (
            <nav className="up-dock up-dock--montras" aria-label="Dock">
                <Link to="/" className="up-dock-item">
                    <span className="up-dock-icon"><CMark size={24} /></span>Início
                </Link>
                <Link to={montrasPath} className="up-dock-item is-current" aria-current="page">
                    <span className="up-dock-icon">{ICON.grid}</span>Montras
                </Link>
                <Link to="/configurador" state={cfgState} className="up-dock-item">
                    <span className="up-dock-icon">{ICON.box()}</span>Caixas
                </Link>
                <span className="up-dock-sep" aria-hidden="true" />
                <Link to={PEDIDO_PATH} state={pedidoState} className="up-dock-cta up-dock-cta--plain">Pedir orçamento</Link>
            </nav>
        );
    }

    return (
        <nav className="up-dock" aria-label="Dock">
            <Link to={montrasPath} className="up-dock-item">
                <span className="up-dock-icon">{ICON.grid}</span>Montras
            </Link>
            <Link to="/configurador" state={cfgState} className="up-dock-item">
                <span className="up-dock-icon">{ICON.box()}</span>Caixas
            </Link>
            <a href="#contacto" className="up-dock-item">
                <span className="up-dock-icon">{ICON.mail}</span>Contacto
            </a>
            <span className="up-dock-sep" aria-hidden="true" />
            <Link to={PEDIDO_PATH} state={pedidoState} className="up-dock-cta">
                <span className="up-dock-cta-icon">{ICON.box('#fff', 20, 2)}</span>Pedir orçamento
            </Link>
        </nav>
    );
});
