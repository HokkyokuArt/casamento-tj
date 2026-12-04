/**
 * Junta todos os textos do site, lado a lado: português (pt) e japonês (ja).
 * Lê direto dos arquivos do site (../src), então está sempre atualizado.
 */
import { pt } from '../../src/i18n/pt.ts';
import { ja } from '../../src/i18n/ja.ts';
import { TIMELINE } from '../../src/content/timeline.ts';
import { TIMELINE_JA } from '../../src/content/timeline.ja.ts';
import * as story from '../../src/content/story.ts';
import * as schedule from '../../src/content/schedule.ts';
import * as venue from '../../src/content/venue.ts';
import * as guests from '../../src/content/guests.ts';
import * as stream from '../../src/content/stream.ts';

/** Valor de exemplo para textos com variável: aparece como {nome} e se comporta como número em contas. */
function placeholder(name) {
  const value = new String(`{${name}}`);
  value[Symbol.toPrimitive] = (hint) => (hint === 'number' ? 2 : `{${name}}`);
  return value;
}

/** Textos que são funções viram modelos com {variáveis}; parâmetros "isAlgo" geram duas versões. */
function functionVariants(fn) {
  const source = fn.toString();
  const names = source.slice(0, source.indexOf('=>')).replace(/[()\s]/g, '').split(',').filter(Boolean);
  const flag = names.find((name) => /^is[A-Z]/.test(name));
  return (flag ? [true, false] : [null]).map((on) => ({
    suffix: !flag ? '' : flag === 'isVideo' ? (on ? ' (vídeo)' : ' (foto)') : ` (${flag}=${on})`,
    text: String(fn(...names.map((name) => (name === flag ? on : placeholder(name))))),
  }));
}

/** Transforma objetos e listas em pares "caminho → texto". */
function flatten(value, path, out) {
  if (typeof value === 'string') out[path] = value;
  else if (typeof value === 'function') {
    for (const { suffix, text } of functionVariants(value)) out[path + suffix] = text;
  } else if (Array.isArray(value)) value.forEach((item, i) => flatten(item, `${path}[${i}]`, out));
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) flatten(item, path ? `${path}.${key}` : key, out);
  }
  return out;
}

/** Um grupo de textos: só entra o que existe em japonês e é diferente do português. */
function group(title, file, ptValue, jaValue, prefix = '') {
  const ptTexts = flatten(ptValue, prefix, {});
  const jaTexts = flatten(jaValue, prefix, {});
  const items = Object.keys(jaTexts)
    .filter((key) => jaTexts[key] !== ptTexts[key])
    .map((key) => ({ id: `${file}:${key}`, file, key, pt: ptTexts[key] ?? '—', ja: jaTexts[key] }));
  return { title, file, items };
}

/** Arquivos de conteúdo no formato { pt: …, ja: … }. */
function contentGroup(title, file, module) {
  const pairs = Object.entries(module).filter(([, value]) => value && typeof value === 'object' && 'pt' in value && 'ja' in value);
  return group(
    title,
    file,
    Object.fromEntries(pairs.map(([name, value]) => [name, value.pt])),
    Object.fromEntries(pairs.map(([name, value]) => [name, value.ja])),
  );
}

// Linha do tempo: em português, as legendas ficam dentro das fotos; em japonês, numa lista à parte
const timelinePt = TIMELINE.map(({ when, title, text, photos }) => ({
  when,
  title,
  text,
  captions: photos?.map((photo) => photo.caption ?? ''),
}));

/** Nome de cada parte dos textos do site (src/i18n), para os títulos das seções. */
const SECTION_NAMES = {
  meta: 'Título da aba do navegador',
  language: 'Botão de idioma',
  nav: 'Menu',
  footer: 'Rodapé',
  common: 'Botões e textos gerais',
  hero: 'Página inicial · topo',
  ribbon: 'Página inicial · faixa com a data',
  welcome: 'Página inicial · boas-vindas',
  explore: 'Página inicial · índice',
  story: 'Nossa história',
  day: 'O grande dia',
  stream: 'Transmissão',
  gallery: 'Galeria',
  upload: 'Enviar fotos',
  pix: 'Presente (Pix)',
  notFound: 'Página não encontrada',
  errors: 'Mensagens de erro',
  genericError: 'Mensagens de erro · geral',
};

export const GROUPS = [
  ...Object.keys(ja).map((section) =>
    group(SECTION_NAMES[section] ?? section, 'src/i18n/ja.ts', pt[section], ja[section], section),
  ),
  group('Nossa história · linha do tempo', 'src/content/timeline.ja.ts', timelinePt, TIMELINE_JA),
  contentGroup('Nossa história · resumo', 'src/content/story.ts', story),
  contentGroup('O grande dia · programação', 'src/content/schedule.ts', schedule),
  contentGroup('O grande dia · local', 'src/content/venue.ts', venue),
  contentGroup('O grande dia · para os convidados', 'src/content/guests.ts', guests),
  contentGroup('Transmissão · horários', 'src/content/stream.ts', stream),
].filter((g) => g.items.length > 0);
