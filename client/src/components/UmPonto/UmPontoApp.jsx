import { useEffect, useLayoutEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import HomePage from './HomePage';
import MontrasPage from './MontrasPage';
import NotFoundPage from './NotFoundPage';
import ConfiguradorPage from './Configurador/ConfiguradorPage';
import PedidoPage from './PedidoPage';
import { MONTRAS } from '../../data/montras';

const MONTRAS_PATH = `/${MONTRAS[0].id}`;

/**
 * Design "Um ponto" — páginas que fazem scroll normal (a versão antiga era
 * um ecrã fixo). Enquanto este layout está montado, <html> leva a classe
 * `up-doc`, que devolve o scroll ao documento.
 */
function useScrollingDocument() {
    useLayoutEffect(() => {
        document.documentElement.classList.add('up-doc');
        return () => document.documentElement.classList.remove('up-doc');
    }, []);
}

/** Volta ao topo ao mudar de página (mas não ao escolher um trabalho na montra). */
function useScrollOnNavigate() {
    const { pathname, hash } = useLocation();
    const section = pathname.split('/')[1] || '';
    const last = useRef(section);
    useEffect(() => {
        if (hash) {
            document.getElementById(hash.slice(1))?.scrollIntoView();
        } else if (last.current !== section) {
            window.scrollTo(0, 0);
        }
        last.current = section;
    }, [section, hash]);
}

/** Árvore de rotas desktop do design "Um ponto". */
export default function UmPontoApp() {
    useScrollingDocument();
    useScrollOnNavigate();

    return (
        <Routes>
            <Route path="/" element={<HomePage montrasPath={MONTRAS_PATH} />} />
            <Route path="/configurador" element={<ConfiguradorPage montrasPath={MONTRAS_PATH} />} />
            <Route path="/pedir-orcamento" element={<PedidoPage montrasPath={MONTRAS_PATH} />} />
            <Route path=":categorySlug" element={<MontrasPage montrasPath={MONTRAS_PATH} />} />
            <Route path=":categorySlug/:subcategorySlug" element={<MontrasPage montrasPath={MONTRAS_PATH} />} />
            <Route path=":categorySlug/:subcategorySlug/:productSlug" element={<MontrasPage montrasPath={MONTRAS_PATH} />} />
            <Route path="*" element={<NotFoundPage montrasPath={MONTRAS_PATH} />} />
        </Routes>
    );
}

/**
 * O configurador e o pedido também em ecrã compacto (o resto do telemóvel
 * fica como estava).
 */
export function CompactConfigurador() {
    useScrollingDocument();
    const { pathname } = useLocation();
    return pathname === '/pedir-orcamento'
        ? <PedidoPage montrasPath={MONTRAS_PATH} />
        : <ConfiguradorPage montrasPath={MONTRAS_PATH} />;
}
