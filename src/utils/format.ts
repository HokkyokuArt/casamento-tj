export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '').replace('.', ',')} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2).replace('.', ',')} GB`;
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

/** "19 de dezembro de 2026" / "2026年12月19日" */
export function formatLongDate(date: Date, locale = 'pt-BR'): string {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

/** "sábado" / "土曜日" */
export function formatWeekday(date: Date, locale = 'pt-BR'): string {
  return new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(date);
}

/** "19.12.2026" (pt) / "2026.12.19" (ja: ano primeiro, como no Japão) */
export function formatDottedDate(date: Date, locale = 'pt-BR'): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return locale.startsWith('ja') ? `${date.getFullYear()}.${month}.${day}` : `${day}.${month}.${date.getFullYear()}`;
}

/** "XIX · XII · MMXXVI" */
export function formatRomanDate(date: Date): string {
  return [date.getDate(), date.getMonth() + 1, date.getFullYear()].map(toRoman).join(' · ');
}

function toRoman(value: number): string {
  const numerals: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let rest = value;
  let result = '';
  for (const [amount, numeral] of numerals) {
    while (rest >= amount) {
      result += numeral;
      rest -= amount;
    }
  }
  return result;
}

/** "19 dez · 21:40" / "12月19日 · 21:40" — data de envio na galeria */
export function formatUploadDate(iso: string, locale = 'pt-BR'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(date).replace('.', '');
  const time = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(date);
  return `${day} · ${time}`;
}
