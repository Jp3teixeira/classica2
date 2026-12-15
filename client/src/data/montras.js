/**
 * Montras do design "Um ponto" (desktop).
 *
 * Só a apresentação: a ordem das categorias na barra lateral, o nome curto,
 * a frase por baixo de cada montra na página inicial e a foto de capa. Os
 * trabalhos continuam a vir de products.js / categories.js, e os URLs
 * (/livros, /embalagens, ...) são os de sempre.
 */
export const MONTRAS = [
    { id: 'embalagens', label: 'Embalagens', all: 'Todas', blurb: 'Cartolina e micro canelado', cover: '/imagens/Embalagens/Micro_Canelado_MC/Embalagem_WAYUP_MC_1.jpg' },
    { id: 'livros', label: 'Livros', all: 'Todos', blurb: 'Capa mole e capa dura', cover: '/imagens/Livros/Capa_Mole/Livro_Agora_M.jpg' },
    { id: 'catalogos', label: 'Catálogos', all: 'Todos', blurb: 'Para marcas e imobiliárias', cover: '/imagens/Catalogos/Catalogo_Frato_1.jpg' },
    { id: 'calendarios', label: 'Calendários', all: 'Todos', blurb: 'De parede e de secretária', cover: '/imagens/Calendarios/4M/MockUpCalendario4M.jpg' },
    { id: 'rotulagem', label: 'Rótulos', all: 'Todos', blurb: 'Para alimentação e cosmética', cover: '/imagens/Rotulos/Rotulo_Nutrimoa_Chocolate.png' },
    { id: 'outros', label: 'Outros', all: 'Todos', blurb: 'Postais, brochuras, tubos', cover: '/imagens/Outros/Postais/Postal_Ordem_2_Aberto.jpg' },
];

/**
 * Nome curto de cada subcategoria: `tab` no controlo segmentado, `item` por
 * baixo do nome de cada trabalho.
 */
export const SUB_LABELS = {
    'catalogos-todos': { tab: 'Catálogos', item: 'Catálogo' },
    'livros-capa-mole': { tab: 'Capa mole', item: 'Capa mole' },
    'livros-capa-dura': { tab: 'Capa dura', item: 'Capa dura' },
    'calendarios-3-macetes': { tab: 'Parede, 3 macetes', item: 'Parede, 3 macetes' },
    'calendarios-4-macetes': { tab: 'Parede, 4 macetes', item: 'Parede, 4 macetes' },
    'embalagens-micro-canelado': { tab: 'Micro canelado', item: 'Micro canelado' },
    'embalagens-cartolina': { tab: 'Cartolina', item: 'Cartolina' },
    rotulos: { tab: 'Rótulos', item: 'Rótulo' },
    'outros-brochuras': { tab: 'Brochuras', item: 'Brochura' },
    'outros-postais': { tab: 'Postais', item: 'Postal' },
    'outros-calendarios-secretaria': { tab: 'Secretária', item: 'Calendário de secretária' },
    'outros-embalagens-redondas': { tab: 'Redondas', item: 'Embalagem redonda' },
};

export function subLabel(sub, kind = 'item') {
    return SUB_LABELS[sub.id]?.[kind] || sub.name;
}

export function montraOf(categoryId) {
    return MONTRAS.find((m) => m.id === categoryId) || null;
}

/** As três fotos do topo da página inicial. */
export const HERO_WINDOWS = [
    { title: 'Livro · Ordem Terceira', src: '/imagens/Livros/Capa_Dura/Livro_Ordem_D.jpg', alt: 'Livro de capa dura da Ordem Terceira' },
    { title: 'Caixa · Sun Booster', src: '/imagens/Embalagens/Cartolina/Cartolina_SUNBOOSTER_2.jpg', alt: 'Caixa preta Sun Booster' },
    { title: 'Catálogo · Madalena Vila Mar', src: '/imagens/Catalogos/Catalogo_Madalena_2.jpg', alt: 'Catálogo Madalena Vila Mar' },
];
