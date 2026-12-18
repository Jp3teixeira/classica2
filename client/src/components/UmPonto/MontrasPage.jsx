import { useMemo, useState, useId } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';

import SmartImage from '../SmartImage';
import NotFoundPage from './NotFoundPage';
import { TopBar, UpDock, CloseDot } from './Chrome';
import { useCloseWindow, fromHere, PEDIDO_PATH } from './windowNav';
import { MONTRAS, montraOf, subLabel } from '../../data/montras';
import {
    NAV, ALL_SLUG, findCategory, findProduct, buildPath, getProductImages,
} from '../../data/navigation';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

/** Sem acentos e em minúsculas, para a pesquisa. */
const fold = (text) => String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Todos os trabalhos de uma categoria (ou de uma subcategoria), já com o URL. */
function itemsOf(category, subs) {
    return subs.flatMap((sub) => sub.products.map((product) => ({
        product,
        category,
        sub,
        path: buildPath(category, sub, product),
        img: getProductImages(product)[0]?.src,
    })));
}

const ALL_ITEMS = NAV.flatMap((category) => itemsOf(category, category.subcategories));

/**
 * Montras — Montras.dc.html: janela Finder com as categorias na barra
 * lateral, as subcategorias num controlo segmentado, a grelha de trabalhos e
 * a "Vista rápida". Os URLs são os de sempre:
 *
 *   /embalagens                       todas as embalagens
 *   /embalagens/cartolina             só cartolina
 *   /embalagens/cartolina/caixa-...   com esse trabalho na vista rápida
 */
export default function MontrasPage({ montrasPath }) {
    const { categorySlug, subcategorySlug, productSlug } = useParams();
    const location = useLocation();
    const [query, setQuery] = useState('');
    const searchId = useId();
    const close = useCloseWindow('/');

    const isAll = categorySlug === ALL_SLUG;
    const category = isAll ? null : findCategory(categorySlug);
    const sub = category && subcategorySlug
        ? category.subcategories.find((s) => s.slug === subcategorySlug) || null
        : null;
    const product = sub && productSlug ? findProduct(sub, productSlug) : null;

    const ok = (isAll && !subcategorySlug)
        || (category && (!subcategorySlug || sub) && (!productSlug || product));

    // Ao escolher um trabalho na vista "Todas", o URL passa a ser o do
    // trabalho (canónico), mas a grelha mantém-se em "Todas".
    const showAllSubs = !sub || Boolean(location.state?.all);
    const montra = category ? montraOf(category.id) : null;
    const catName = isAll ? 'Todos os trabalhos' : (montra?.label || category?.name);

    const items = useMemo(() => {
        if (!ok) return [];
        const q = fold(query.trim());
        if (q) return ALL_ITEMS.filter((it) => fold(`${it.product.name} ${it.product.description}`).includes(q));
        if (isAll) return ALL_ITEMS;
        return itemsOf(category, showAllSubs ? category.subcategories : [sub]);
    }, [ok, query, isAll, category, sub, showAllSubs]);

    const selected = (product && items.find((it) => it.product.id === product.id))
        || (product && { product, category, sub, img: getProductImages(product)[0]?.src })
        || items[0]
        || null;

    useDocumentMeta(ok
        ? {
            title: product?.name || (sub ? `${sub.name} — ${category.name}` : catName),
            description: product?.description?.split('\n')[0] || category?.description,
            path: isAll ? `/${ALL_SLUG}` : buildPath(category, sub, product),
            noindex: isAll,
        }
        : { title: 'Página não encontrada', noindex: true });

    if (!ok) return <NotFoundPage montrasPath={montrasPath} />;

    // Ao abrir o configurador ou o pedido daqui, o ponto vermelho deles volta
    // a esta montra (já sem o "de onde vim" da montra, para não andar às voltas).
    const from = fromHere({ ...location, state: { all: location.state?.all } });
    const pedidoTo = (it) => (it
        ? `${PEDIDO_PATH}?ref=${encodeURIComponent(it.path || buildPath(it.category, it.sub, it.product))}`
        : (category ? `${PEDIDO_PATH}?tipo=${category.id}` : PEDIDO_PATH));
    const isBoxes = (it) => it?.category.id === 'embalagens';

    const searching = query.trim().length > 0;
    const tabs = category
        ? [{ key: 'all', label: montra?.all || 'Todos', to: `/${category.slug}`, on: showAllSubs },
            ...(category.subcategories.length > 1
                ? category.subcategories.map((s) => ({ key: s.id, label: subLabel(s, 'tab'), to: buildPath(category, s), on: !showAllSubs && s.id === sub?.id }))
                : [])]
        : [];

    return (
        <div className="up-page up-montras">
            <TopBar variant="montras" montrasPath={montrasPath} />

            <div className="up-montras-wrap">
                <div className="up-win up-montras-win">
                    <div className="up-montras-bar">
                        <CloseDot onClick={close} label="Fechar as montras" />
                        <h1 className="up-montras-title">{catName}</h1>
                        {tabs.length > 0 && (
                            <div role="group" aria-label="Subcategoria" className="up-seg">
                                {tabs.map((t) => (
                                    <Link key={t.key} to={t.to} className={t.on ? 'is-on' : undefined} aria-current={t.on ? 'true' : undefined}>{t.label}</Link>
                                ))}
                            </div>
                        )}
                        <span className="up-flex" />
                        <input
                            id={searchId}
                            type="search"
                            className="up-search"
                            placeholder="Procurar nas montras"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                        <label htmlFor={searchId} className="visually-hidden">Procurar</label>
                    </div>

                    <div className="up-montras-body">
                        <nav className="up-side up-side--montras" aria-label="Montras">
                            <div className="up-side-head">Montras</div>
                            {MONTRAS.map((m) => {
                                const on = m.id === category?.id;
                                return (
                                    <Link key={m.id} to={`/${m.id}`} className={on ? 'is-on' : undefined} aria-current={on ? 'true' : undefined}>{m.label}</Link>
                                );
                            })}
                            <div className="up-side-head up-side-head--gap2">Ações</div>
                            {(!category || category.id === 'embalagens') && (
                                <Link to="/configurador" state={from}>Configurar uma caixa</Link>
                            )}
                            <Link to={pedidoTo(null)} state={from} className="up-side-cta">Pedir orçamento</Link>
                        </nav>

                        <div className="up-montras-grid" aria-live={searching ? 'polite' : undefined}>
                            {items.length === 0 && <p className="up-muted up-montras-empty">Sem resultados.</p>}
                            {items.map((it) => {
                                const on = selected && it.product.id === selected.product.id;
                                return (
                                    <Link
                                        key={it.path}
                                        to={it.path}
                                        replace
                                        state={{ all: showAllSubs && !searching ? true : undefined }}
                                        preventScrollReset
                                        className={`up-item ${on ? 'is-on' : ''}`}
                                        aria-current={on ? 'true' : undefined}
                                    >
                                        <SmartImage src={it.img} alt={it.product.name} className="up-item-img" sizes="240px" />
                                        <span className="up-item-name">{it.product.name}</span>
                                        <span className="up-item-sub">{searching || isAll ? montraOf(it.category.id)?.label : subLabel(it.sub)}</span>
                                    </Link>
                                );
                            })}
                        </div>

                        <aside className="up-quick" aria-label="Vista rápida">
                            {selected && (
                                <>
                                    <SmartImage key={selected.img} src={selected.img} alt={selected.product.name} className="up-quick-img" sizes="300px" fadeIn />
                                    <h2 className="up-quick-name">{selected.product.name}</h2>
                                    <div className="up-quick-meta">{montraOf(selected.category.id)?.label} · {subLabel(selected.sub)}</div>
                                    {isBoxes(selected) ? (
                                        <>
                                            <p className="up-quick-text">Desenhe a sua caixa no configurador e veja-a em 3D, ou peça já o orçamento com este trabalho como referência.</p>
                                            <Link to="/configurador" state={from} className="up-pill up-pill--red">Configurar uma caixa</Link>
                                            <Link to={pedidoTo(selected)} state={from} className="up-pill up-pill--line">Pedir orçamento</Link>
                                        </>
                                    ) : (
                                        <>
                                            <p className="up-quick-text">Quer algo parecido? Peça o orçamento com este trabalho como referência e respondemos por email.</p>
                                            <Link to={pedidoTo(selected)} state={from} className="up-pill up-pill--red">Pedir orçamento</Link>
                                        </>
                                    )}
                                </>
                            )}
                        </aside>
                    </div>
                </div>
            </div>

            <UpDock variant="montras" montrasPath={montrasPath} />
        </div>
    );
}
