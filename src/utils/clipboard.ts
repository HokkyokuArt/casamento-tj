/**
 * Copia um texto para a área de transferência.
 *
 * A API moderna (`navigator.clipboard`) só funciona em conexão segura (HTTPS ou localhost).
 * Ao abrir o site pelo IP da rede local (ex.: testando no celular), ela não existe,
 * então usamos o método antigo com um campo de texto temporário.
 */
export async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // segue para o método alternativo
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, text.length);
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}
