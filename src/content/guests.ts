/**
 * Informações para os convidados, exibidas na seção "Para os convidados" da página inicial.
 */

import type { Lang } from '../i18n';

export const DRESS_CODE: Record<Lang, { title: string; note: string }> = {
  pt: {
    title: 'Social',
    note: 'O branco fica reservado para a noiva.',
  },
  ja: {
    title: 'フォーマル',
    note: '白い服は、新婦のためにご遠慮ください。',
  },
};

/** Pedidos para o momento da cerimônia. */
export const CEREMONY_REQUESTS: Record<Lang, string[]> = {
  pt: [
    'Chegue no horário.',
    'Deixe o celular no silencioso.',
    'Tire quantas fotos quiser e puder, mas sem flash, sem sair do seu lugar e de forma discreta, para não atrapalhar a visão e a atenção dos outros convidados.',
  ],
  ja: [
    '時間どおりにお越しください。',
    '携帯電話はマナーモードにしてください。',
    '写真はたくさん撮ってください。ただし、フラッシュは使わず、席を立たずに、ほかの方の視界や集中の妨げにならないよう、控えめにお願いします。',
  ],
};

export const GIFT_MESSAGE: Record<Lang, { lead: string; text: string }> = {
  pt: {
    lead: 'A sua presença é o nosso maior presente.',
    text: 'Mas, se quiser nos ajudar de alguma forma, é por meio do Pix.',
  },
  ja: {
    lead: '皆さんに来ていただけることが、何よりの贈り物です。',
    text: 'それでもお祝いをいただける場合は、Pixでお願いいたします。',
  },
};

/** Contatos para dúvidas (Tiemi sempre primeiro). Telefones com DDD, só números. */
export const CONTACTS = [
  { name: 'Tiemi', phone: '44991432230' },
  { name: 'Jean', phone: '44920019172' },
];

/** "44991432230" → "(44) 99143-2230" */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 11 ? `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}` : phone;
}

/** Link do WhatsApp com o código do Brasil (55). */
export function whatsappUrl(phone: string): string {
  return `https://wa.me/55${phone.replace(/\D/g, '')}`;
}
