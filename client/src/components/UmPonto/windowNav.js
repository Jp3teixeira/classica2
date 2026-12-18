import { useCallback, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Navegação das janelas do design "Um ponto": o ponto vermelho fecha a
 * janela e volta à página de onde se veio.
 */

/** Caminho da página para pedir orçamento. */
export const PEDIDO_PATH = '/pedir-orcamento';

/**
 * "De onde vim": guardado no estado do link quando se abre uma janela
 * (configurador, pedido), para o ponto vermelho saber para onde voltar.
 * `extra` junta-se ao estado da página atual (o configurador guarda aí a
 * caixa, para a encontrar igual ao voltar).
 */
export function fromHere(location, extra) {
    return {
        from: {
            pathname: location.pathname,
            search: location.search,
            state: extra ? { ...(location.state || {}), ...extra } : location.state,
        },
    };
}

/** Estado para um link que abre `target` a partir da página atual. */
export function openState(location, target) {
    if (location.pathname === target) return location.state;
    return fromHere(location);
}

/**
 * Fechar a janela: volta à página de onde se veio (ou a `fallback`). Também
 * fecha com Esc, exceto quando se está a escrever num campo ou há um
 * diálogo aberto.
 */
export function useCloseWindow(fallback = '/') {
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from;

    const close = useCallback(() => {
        if (from?.pathname) {
            navigate({ pathname: from.pathname, search: from.search || '' }, { state: from.state });
        } else {
            navigate(fallback);
        }
    }, [navigate, from, fallback]);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== 'Escape' || e.defaultPrevented) return;
            const el = document.activeElement;
            if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
            if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
            close();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [close]);

    return close;
}

