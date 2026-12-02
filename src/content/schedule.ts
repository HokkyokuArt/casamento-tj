/**
 * Programação do dia, exibida na seção "Programação" da página inicial.
 * Tudo acontece no mesmo local (veja src/content/venue.ts).
 */

import type { Lang } from '../i18n';

/** Horário de início da cerimônia, também exibido no hero junto com a data. */
export const CEREMONY_TIME: Record<Lang, string> = { pt: '10h', ja: '10:00' };

export interface ScheduleItem {
  /** Horário do bloco: '9h30', '10h'… */
  when: string;
  title: string;
  /** Momentos que acontecem dentro do bloco, em ordem. */
  moments: string[];
  /** Sugestão opcional, exibida com um tom mais leve que o texto. */
  tip?: string;
}

const SCHEDULE_PT: ScheduleItem[] = [
  {
    when: '9h30',
    title: 'Recepção dos convidados',
    moments: ['Chegada dos convidados.', 'Acomodação nos lugares.'],
    tip: 'Se puder, chegue com antecedência para se acomodar com calma antes da cerimônia.',
  },
  {
    when: CEREMONY_TIME.pt,
    title: 'Início da cerimônia',
    moments: [
      'Entrada do noivo.',
      'Entrada da noiva.',
      'Discurso bíblico.',
      'Votos matrimoniais.',
      'Troca de alianças.',
    ],
  },
  {
    when: '10h30',
    title: 'Encerramento da cerimônia e recepção',
    moments: ['Cumprimentos.', 'Fotos com familiares.', 'Fotos com convidados.'],
  },
];

const SCHEDULE_JA: ScheduleItem[] = [
  {
    when: '9:30',
    title: 'ゲストのご来場',
    moments: ['ゲストのご来場', 'お席へのご案内'],
    tip: '式の前に落ち着いてお席に着けるよう、少し早めのご来場をおすすめします。',
  },
  {
    when: CEREMONY_TIME.ja,
    title: '挙式',
    moments: ['新郎入場', '新婦入場', '聖書に基づく話', '結婚の誓い', '指輪の交換'],
  },
  {
    when: '10:30',
    title: '挙式の終わりと祝賀',
    moments: ['ごあいさつ', 'ご家族との写真撮影', 'ゲストの皆さまとの写真撮影'],
  },
];

export const SCHEDULE: Record<Lang, ScheduleItem[]> = { pt: SCHEDULE_PT, ja: SCHEDULE_JA };
