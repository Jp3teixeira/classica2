import { Link } from 'react-router-dom';

import { CMark, TopBar } from './Chrome';
import { MONTRAS } from '../../data/montras';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

/** 404 no design "Um ponto": uma janela com o ponto e as montras. */
export default function NotFoundPage({ montrasPath }) {
    useDocumentMeta({ title: 'Página não encontrada', noindex: true });

    return (
        <div className="up-page not-found">
            <TopBar variant="montras" montrasPath={montrasPath} />
            <div className="up-404">
                <CMark size={56} stroke={9} />
                <h1 className="up-404-title">Página não encontrada</h1>
                <p className="up-404-text">O endereço que introduziu não existe ou foi alterado. Pode ver os nossos trabalhos a partir daqui.</p>
                <nav className="up-404-links" aria-label="Montras">
                    {MONTRAS.map((m) => <Link key={m.id} to={`/${m.id}`}>{m.label}</Link>)}
                </nav>
                <Link to="/" className="up-btn up-btn--ink">Voltar ao início</Link>
            </div>
        </div>
    );
}
