import { useSyncExternalStore } from 'react';
import { AppsScriptError, deleteMedia } from '../services/googleAppsScript';

/**
 * Arquivos enviados por este visitante, com o código de remoção de cada um.
 *
 * Os códigos ficam salvos no navegador (localStorage, decisão aprovada pelos noivos),
 * para que o convidado consiga remover os próprios envios mesmo depois de fechar o site,
 * desde que use o mesmo aparelho e o mesmo navegador.
 * Sem o código, o servidor recusa a remoção: ninguém apaga o envio de outra pessoa.
 *
 * Se o armazenamento estiver indisponível (navegação anônima, bloqueio de cookies),
 * tudo continua funcionando só na memória da aba.
 */
const STORAGE_KEY = 'casamento:codigos-de-remocao';

const deleteTokens = new Map<string, string>(readStorage());
const listeners = new Set<() => void>();

function readStorage(): [string, string][] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return [];
    return Object.entries(parsed).filter((entry): entry is [string, string] => typeof entry[1] === 'string');
  } catch {
    return [];
  }
}

function writeStorage() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(deleteTokens)));
  } catch {
    // Sem armazenamento: os códigos valem só enquanto a aba estiver aberta.
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

// Mantém várias abas abertas do site em sincronia
window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return;
  deleteTokens.clear();
  readStorage().forEach(([id, token]) => deleteTokens.set(id, token));
  emit();
});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function rememberOwnUpload(mediaId: string, deleteToken: string) {
  deleteTokens.set(mediaId, deleteToken);
  writeStorage();
  emit();
}

/** Remove o arquivo da galeria (vai para a lixeira do Drive dos noivos). */
export async function deleteOwnUpload(mediaId: string): Promise<void> {
  const token = deleteTokens.get(mediaId);
  if (!token) {
    throw new AppsScriptError('DELETE_FORBIDDEN', 'Só é possível remover arquivos enviados por você, neste aparelho.');
  }
  await deleteMedia(mediaId, token);
  deleteTokens.delete(mediaId);
  writeStorage();
  emit();
}

/** `true` se este visitante enviou o arquivo (e ainda pode removê-lo). */
export function useIsOwnUpload(mediaId: string | null | undefined): boolean {
  return useSyncExternalStore(subscribe, () => (mediaId ? deleteTokens.has(mediaId) : false));
}
