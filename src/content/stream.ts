/**
 * Transmissão da cerimônia pelo Zoom, para quem não puder estar presente.
 *
 * Quando tiverem os dados da reunião, preencham os três campos abaixo.
 * Com o `url` preenchido, o botão "Entrar na transmissão" aparece sozinho na página inicial.
 * Enquanto estiverem vazios, a seção avisa que os dados serão publicados perto do dia.
 */
export const STREAM = {
  /** Link da reunião, ex.: 'https://us02web.zoom.us/j/...' */
  url: '',
  /** ID da reunião, ex.: '123 4567 8901' */
  meetingId: '',
  /** Senha da reunião */
  passcode: '',
};

import type { Lang } from '../i18n';

/** Horário de início, exibido no fuso de Brasília e no do Japão (Brasília + 12h). */
export const STREAM_TIMES: Record<Lang, { label: string; time: string }[]> = {
  pt: [
    { label: 'Horário de Brasília', time: '10h' },
    { label: 'Horário do Japão', time: '22h' },
  ],
  ja: [
    { label: '日本時間', time: '22:00' },
    { label: 'ブラジル時間', time: '10:00' },
  ],
};
