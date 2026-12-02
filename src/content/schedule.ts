/**
 * Programação do dia, exibida na seção "Programação" da página inicial.
 * Tudo acontece no mesmo local (veja src/content/venue.ts).
 */

/** Horário de início da cerimônia, também exibido no hero junto com a data. */
export const CEREMONY_TIME = '10h';

export interface ScheduleItem {
  /** Horário do bloco: '9h30', '10h'… */
  when: string;
  title: string;
  /** Momentos que acontecem dentro do bloco, em ordem. */
  moments: string[];
  /** Sugestão opcional, exibida com um tom mais leve que o texto. */
  tip?: string;
}

export const SCHEDULE: ScheduleItem[] = [
  {
    when: '9h30',
    title: 'Recepção dos convidados',
    moments: ['Chegada dos convidados.', 'Acomodação nos lugares.'],
    tip: 'Se puder, chegue com antecedência para se acomodar com calma antes da cerimônia.',
  },
  {
    when: CEREMONY_TIME,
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
