/**
 * Informações para os convidados, exibidas na seção "Para os convidados" da página inicial.
 */

export const DRESS_CODE = {
  title: 'Social',
  note: 'O branco fica reservado para a noiva.',
};

/** Pedidos para o momento da cerimônia. */
export const CEREMONY_REQUESTS = [
  'Chegue no horário.',
  'Deixe o celular no silencioso.',
  'Tire quantas fotos quiser e puder, mas sem flash, sem sair do seu lugar e de forma discreta, para não atrapalhar a visão e a atenção dos outros convidados.',
];

export const GIFT_MESSAGE = {
  lead: 'A sua presença é o nosso maior presente.',
  text: 'Mas, se quiser nos ajudar de alguma forma, é por meio do Pix.',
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
