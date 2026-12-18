import { Link, useLocation } from 'react-router-dom';

import SmartImage from '../SmartImage';
import { CMark, TopBar, UpDock, WinDot } from './Chrome';
import { PEDIDO_PATH, fromHere } from './windowNav';
import { MONTRAS, HERO_WINDOWS } from '../../data/montras';
import { CONTACT } from '../../data/contact';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

const STEPS = [
    { t: 'Pedido enviado', when: 'agora', d: 'Caixa de abas · 200 × 150 × 80 mm · 1000 unidades · arte em PDF' },
    { t: 'Pedido recebido pela Clássica', when: 'agora', d: 'Vamos verificar as medidas, o cartão e o ficheiro.' },
    { t: 'Orçamento no seu email', when: 'depois', d: 'Com o preço e o prazo de entrega.' },
];

/** Página inicial desktop — Main.dc.html, com as edições do João. */
export default function HomePage({ montrasPath }) {
    useDocumentMeta({ path: '/' });
    const [livro, caixa, catalogo] = HERO_WINDOWS;
    const location = useLocation();
    const from = fromHere(location);

    return (
        <div className="up-page up-home">
            <TopBar variant="home" montrasPath={montrasPath} />

            {/* Hero: a mesa (o João tirou o título e o parágrafo) */}
            <section className="up-hero">
                <div className="up-hero-copy">
                    <SmartImage
                        src="/imagens/Logos/classica-logo.png"
                        alt="Clássica Artes Gráficas"
                        className="up-hero-logo"
                        sizes="220px"
                        loading="eager"
                        fetchPriority="high"
                        draggable={false}
                    />
                    <div className="up-hero-actions">
                        <Link to={montrasPath} className="up-btn up-btn--ink">Ver montras</Link>
                        <Link to={PEDIDO_PATH} state={from} className="up-btn up-btn--red">Pedir orçamento</Link>
                    </div>
                </div>
                <div className="up-hero-desk">
                    <HeroWindow item={livro} className="up-hero-win up-hero-win--a" />
                    <HeroWindow item={caixa} className="up-hero-win up-hero-win--b" />
                    <HeroWindow item={catalogo} className="up-hero-win up-hero-win--c" />
                </div>
            </section>

            {/* Montras: janela Finder */}
            <section className="up-section-montras">
                <div className="up-win">
                    <div className="up-bar up-bar--tall">
                        <WinDot />
                        <span className="up-bar-name">Montras</span>
                    </div>
                    <div className="up-finder">
                        <nav className="up-side" aria-label="Montras">
                            <div className="up-side-head">Montras</div>
                            {MONTRAS.map((m, i) => (
                                <Link key={m.id} to={`/${m.id}`} className={i === 0 ? 'is-on' : undefined}>{m.label}</Link>
                            ))}
                            <div className="up-side-head up-side-head--gap">Ações</div>
                            <Link to="/configurador" state={from}>Configurar uma caixa</Link>
                            <Link to={PEDIDO_PATH} state={from} className="up-side-cta">Pedir orçamento</Link>
                        </nav>
                        <div className="up-home-grid">
                            {MONTRAS.map((m) => (
                                <Link key={m.id} to={`/${m.id}`} className="up-home-card">
                                    <SmartImage src={m.cover} alt={m.label} className="up-home-card-img" sizes="(max-width: 1320px) 30vw, 340px" />
                                    <div className="up-home-card-name">{m.label}</div>
                                    <div className="up-home-card-sub">{m.blurb}</div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Configurador (o João tirou o lado da foto) */}
            <section className="up-dark">
                <div className="up-dark-inner">
                    <div className="up-copy">
                        <h2 className="up-h2">Desenhe a sua caixa.</h2>
                        <p className="up-lead up-lead--dark">Escolha o modelo, as medidas, o cartão, a impressão e o acabamento. Veja a caixa a abrir e a fechar em 3D. Envie o pedido e respondemos com o orçamento por email.</p>
                        <Link to="/configurador" state={from} className="up-btn up-btn--red">Abrir configurador</Link>
                    </div>
                    <div className="up-win up-win--dark">
                        <div className="up-bar up-bar--dark">
                            <WinDot />
                            <span className="up-bar-title">Configurador de caixas</span>
                        </div>
                        <div className="up-dark-panel">
                            <div>
                                <div className="up-dark-label">Medidas (mm)</div>
                                <div className="up-dark-dims"><span>200</span><span>150</span><span>80</span></div>
                            </div>
                            <div><div className="up-dark-label">Cartão</div><div>Micro canelado branco</div></div>
                            <div><div className="up-dark-label">Acabamento</div><div>Laminado mate</div></div>
                            <div><div className="up-dark-label">Quantidade</div><div>1000 unidades</div></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Como funciona: notificações */}
            <section className="up-how">
                <div className="up-copy">
                    <h2 className="up-h2">O orçamento chega por email.</h2>
                    <p className="up-lead up-lead--flush">Não mostramos preços no site. Cada trabalho tem papel, quantidades e acabamentos próprios, por isso lemos o seu pedido e respondemos com um orçamento feito para ele.</p>
                </div>
                <ul className="up-notes">
                    {STEPS.map((s) => (
                        <li key={s.t} className="up-note">
                            <span className="up-note-icon"><CMark size={24} /></span>
                            <div className="up-note-body">
                                <div className="up-note-head"><span>{s.t}</span><span className="up-note-when">{s.when}</span></div>
                                <div className="up-note-text">{s.d}</div>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>

            <footer id="contacto" className="up-footer">
                <div className="up-footer-inner">
                    <div><div className="up-footer-name">Clássica Artes Gráficas</div><div className="up-muted">Porto, Portugal</div></div>
                    <div><div className="up-muted">Email</div><a href={`mailto:${CONTACT.email}`} className="up-footer-mail">{CONTACT.email}</a></div>
                    <div className="up-footer-links">
                        <Link to={montrasPath}>Montras</Link>
                        <Link to="/configurador">Configurador</Link>
                        <Link to={PEDIDO_PATH} state={from} className="up-link-red">Pedir orçamento</Link>
                    </div>
                </div>
            </footer>

            <UpDock variant="home" montrasPath={montrasPath} />
        </div>
    );
}

function HeroWindow({ item, className }) {
    return (
        <div className={`up-win ${className}`}>
            <div className="up-bar"><WinDot /><span className="up-bar-title">{item.title}</span></div>
            <SmartImage
                src={item.src}
                alt={item.alt}
                className="up-hero-img"
                sizes="400px"
                loading="eager"
            />
        </div>
    );
}
