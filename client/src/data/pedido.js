/**
 * Página "Pedir orçamento" (design "Um ponto", desktop).
 *
 * Para cada tipo de produto (as montras), os modelos e os campos que o
 * formulário mostra. Um campo com `required` tem de ser preenchido antes de
 * enviar; a quantidade é sempre obrigatória. Nunca há preços.
 *
 * Tipos de campo:
 *   chips   escolha única entre `options`
 *   number  número inteiro (com `unit`)
 *   dims    várias medidas em mm (`keys`)
 *   text    texto curto
 *
 * Para acrescentar um campo a um tipo, basta juntar uma linha a `fields`.
 */

export const QTY_FIELD = 'quantidade';

const ACABAMENTOS = ['Mate', 'Brilho', 'Soft-touch'];

export const PEDIDO_TIPOS = {
    embalagens: {
        models: [
            { id: 'caixa-8', label: 'Caixa de abas invertidas', hint: 'A do configurador 3D' },
            { id: 'outra', label: 'Outro modelo', hint: 'Diga-nos qual nas notas' },
        ],
        qtys: [250, 500, 1000, 2500, 5000],
        fields: [
            { id: 'medidas', label: 'Medidas interiores (mm)', type: 'dims', keys: [['A', 'Largura'], ['B', 'Profundidade'], ['H', 'Altura']], required: (v) => v.modelo === 'caixa-8' },
            { id: 'material', label: 'Cartão', type: 'chips', options: ['Cartolina', 'Kraft', 'Micro canelado'], required: true },
            { id: 'impressao', label: 'Impressão', type: 'chips', options: ['Por fora', 'Fora e dentro', 'Sem impressão'] },
            { id: 'acabamento', label: 'Acabamento', type: 'chips', options: [...ACABAMENTOS, 'Ouro a quente'] },
        ],
    },
    livros: {
        models: [
            { id: 'capa-mole', label: 'Capa mole' },
            { id: 'capa-dura', label: 'Capa dura' },
        ],
        qtys: [100, 250, 500, 1000],
        fields: [
            { id: 'formato', label: 'Formato', type: 'chips', options: ['A5', '17 × 24 cm', 'A4', 'Outro'], required: true },
            { id: 'paginas', label: 'Número de páginas (sem capa)', type: 'number', unit: 'páginas', required: true },
            { id: 'miolo', label: 'Miolo', type: 'chips', options: ['A cores', 'Preto e branco'] },
        ],
    },
    catalogos: {
        models: [],
        qtys: [250, 500, 1000, 2500],
        fields: [
            { id: 'formato', label: 'Formato', type: 'chips', options: ['A5', 'A4', 'Quadrado 21 × 21 cm', 'Outro'], required: true },
            { id: 'paginas', label: 'Número de páginas (sem capa)', type: 'number', unit: 'páginas', required: true },
            { id: 'acabamento', label: 'Acabamento da capa', type: 'chips', options: ACABAMENTOS },
        ],
    },
    calendarios: {
        models: [
            { id: '3-macetes', label: 'Parede, 3 macetes' },
            { id: '4-macetes', label: 'Parede, 4 macetes' },
        ],
        qtys: [100, 250, 500, 1000],
        fields: [
            { id: 'ano', label: 'Ano do calendário', type: 'chips', options: ['2027', '2028'] },
        ],
    },
    rotulagem: {
        models: [],
        qtys: [1000, 2500, 5000, 10000],
        fields: [
            { id: 'medidas', label: 'Medidas do rótulo (mm)', type: 'dims', keys: [['L', 'Largura'], ['Al', 'Altura']], required: true },
            { id: 'material', label: 'Material', type: 'chips', options: ['Papel', 'Vinil branco', 'Transparente'], required: true },
            { id: 'forma', label: 'Forma', type: 'chips', options: ['Retangular', 'Redonda', 'Forma especial'] },
            { id: 'entrega', label: 'Entrega', type: 'chips', options: ['Em rolo', 'Em folha'] },
        ],
    },
    outros: {
        models: [
            { id: 'brochura', label: 'Brochura' },
            { id: 'postal', label: 'Postal' },
            { id: 'calendario-secretaria', label: 'Calendário de secretária' },
            { id: 'embalagem-redonda', label: 'Embalagem redonda' },
            { id: 'outro', label: 'Outro' },
        ],
        qtys: [100, 500, 1000, 5000],
        fields: [
            { id: 'formato', label: 'Formato ou medidas', type: 'text', placeholder: 'Ex.: A5 dobrado, 10 × 15 cm' },
        ],
    },
};

/** Subcategoria das montras → modelo (e valores já escolhidos) no pedido. */
const FROM_SUB = {
    'livros-capa-mole': { modelo: 'capa-mole' },
    'livros-capa-dura': { modelo: 'capa-dura' },
    'calendarios-3-macetes': { modelo: '3-macetes' },
    'calendarios-4-macetes': { modelo: '4-macetes' },
    'embalagens-cartolina': { modelo: 'outra', values: { material: 'Cartolina' } },
    'embalagens-micro-canelado': { modelo: 'outra', values: { material: 'Micro canelado' } },
    'outros-brochuras': { modelo: 'brochura' },
    'outros-postais': { modelo: 'postal' },
    'outros-calendarios-secretaria': { modelo: 'calendario-secretaria' },
    'outros-embalagens-redondas': { modelo: 'embalagem-redonda' },
};

export function prefillFromSub(subId) {
    return FROM_SUB[subId] || {};
}

/** O campo é obrigatório com estes valores? */
export function isRequired(field, values) {
    return typeof field.required === 'function' ? field.required(values) : Boolean(field.required);
}

/** O campo tem valor? (para "dims", todas as medidas) */
export function hasValue(field, value) {
    if (field.type === 'dims') return field.keys.every(([k]) => Number(value?.[k]) > 0);
    if (field.type === 'number') return Number(value) > 0;
    return Boolean(String(value ?? '').trim());
}

/** O valor de um campo em texto, para o resumo (ou '' se vazio). */
export function valueText(field, value) {
    if (!hasValue(field, value)) {
        if (field.type === 'dims' && field.keys.some(([k]) => value?.[k])) {
            return field.keys.map(([k]) => value?.[k] || '?').join(' × ') + ' mm';
        }
        return '';
    }
    if (field.type === 'dims') return `${field.keys.map(([k]) => value[k]).join(' × ')} mm`;
    if (field.type === 'number') return `${value} ${field.unit || ''}`.trim();
    return String(value).trim();
}
