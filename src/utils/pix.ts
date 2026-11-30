/**
 * Geração do "Pix copia e cola" estático (BR Code), conforme o Manual de Padrões
 * para Iniciação do Pix do Banco Central (formato EMV® QRCPS-MPM).
 *
 * O código é montado como uma sequência de campos ID (2 dígitos) + tamanho (2 dígitos) + valor
 * e termina com um CRC16-CCITT. Tudo é calculado no navegador; nenhum serviço externo é usado.
 */

export interface PixPayloadInput {
  /** Chave Pix: aleatória (EVP), e-mail, telefone, CPF ou CNPJ. */
  key: string;
  /** Nome do recebedor (até 25 caracteres no código). */
  name: string;
  /** Cidade do recebedor (até 15 caracteres no código). */
  city: string;
  /** Valor opcional em reais. Sem valor, quem paga digita o valor no app do banco. */
  amount?: number;
}

function field(id: string, value: string): string {
  if (value.length > 99) throw new Error(`Campo Pix ${id} longo demais.`);
  return id + String(value.length).padStart(2, '0') + value;
}

/** Remove acentos e símbolos: o BR Code aceita só letras, números e espaço nesses campos. */
function sanitize(value: string, maxLength: number): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
    .trim();
}

/** CRC16-CCITT (polinômio 0x1021, valor inicial 0xFFFF), em 4 dígitos hexadecimais maiúsculos. */
export function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function buildPixPayload({ key, name, city, amount }: PixPayloadInput): string {
  const cleanKey = key.trim();
  const cleanName = sanitize(name, 25);
  const cleanCity = sanitize(city, 15);
  if (!cleanKey || !cleanName || !cleanCity) throw new Error('Chave, nome e cidade do Pix são obrigatórios.');

  const payload =
    field('00', '01') + // versão do formato
    field('26', field('00', 'br.gov.bcb.pix') + field('01', cleanKey)) + // dados da conta
    field('52', '0000') + // categoria do comerciante (não se aplica)
    field('53', '986') + // moeda: real
    (amount && amount > 0 ? field('54', amount.toFixed(2)) : '') +
    field('58', 'BR') +
    field('59', cleanName) +
    field('60', cleanCity) +
    field('62', field('05', '***')) + // sem identificador de transação
    '6304'; // o CRC entra no final e cobre o próprio "6304"

  return payload + crc16(payload);
}
