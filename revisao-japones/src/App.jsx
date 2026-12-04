import { useEffect, useState } from 'react';
import { GROUPS } from './textos.js';

// As alterações ficam guardadas no navegador, para não se perderem ao fechar a página
const STORAGE_KEY = 'revisao-japones:alteracoes';
const ORIGINALS = Object.fromEntries(GROUPS.flatMap((g) => g.items).map((item) => [item.id, item.ja]));

/** Alterações guardadas. Descarta as de textos que não existem mais ou que já foram aplicadas no site. */
function loadEdits() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
    return Object.fromEntries(
      Object.entries(saved).filter(([id, value]) => id in ORIGINALS && typeof value === 'string' && value !== ORIGINALS[id]),
    );
  } catch {
    return {};
  }
}

export function App() {
  // Textos alterados, por id: { 'src/i18n/ja.ts:nav.home': 'novo texto' }
  const [edits, setEdits] = useState(loadEdits);
  const count = Object.keys(edits).length;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(edits));
    } catch {
      // navegador sem armazenamento (aba anônima bloqueada etc.): segue funcionando, só não guarda
    }
  }, [edits]);

  function change(item, value) {
    setEdits((current) => {
      const next = { ...current };
      if (value === item.ja) delete next[item.id];
      else next[item.id] = value;
      return next;
    });
  }

  function save() {
    const alteracoes = GROUPS.flatMap((g) => g.items)
      .filter((item) => item.id in edits)
      .map((item) => ({ arquivo: item.file, chave: item.key, pt: item.pt, antes: item.ja, depois: edits[item.id] }));
    const json = JSON.stringify({ revisadoEm: new Date().toISOString(), alteracoes }, null, 2);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    link.download = `revisao-japones-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <main>
      <h1>Revisão dos textos em japonês</h1>
      <div className="intro">
        <p>
          Aqui estão todos os textos do site. À <strong>esquerda</strong>, o português, só para referência. À{' '}
          <strong>direita</strong>, o japonês que aparece no site. É ele que você vai revisar.
        </p>
        <h2>Como usar</h2>
        <ol>
          <li>
            Para corrigir um texto em japonês, clique em <kbd>✎</kbd>, faça a alteração e clique em <kbd>✓</kbd> para
            confirmar. A linha fica amarela.
          </li>
          <li>
            Mudou de ideia? Clique em <kbd>↺</kbd> para voltar ao texto original.
          </li>
          <li>
            Quando terminar, clique em <strong>Salvar</strong>, no fim da página. Um arquivo será baixado. Envie esse
            arquivo para o Jean.
          </li>
        </ol>
        <h2>Bom saber</h2>
        <ul>
          <li>
            <strong>Pode parar e continuar depois.</strong> As alterações ficam guardadas neste navegador, mesmo se a
            página for fechada. É só abrir de novo no mesmo computador e no mesmo navegador. Mas elas só chegam ao Jean
            pelo arquivo baixado em <strong>Salvar</strong>.
          </li>
          <li>
            Trechos entre chaves, como <code>{'{name}'}</code> ou <code>{'{count}'}</code>, são preenchidos
            automaticamente pelo site (com um nome, um número…). Mantenha-os no texto. Você pode mudá-los de lugar na
            frase.
          </li>
          <li>
            <em>(vídeo)</em> e <em>(foto)</em> no código acima da linha indicam a mesma frase em duas versões: uma para
            vídeos e outra para fotos.
          </li>
          <li>
            O código cinza acima de cada linha só indica onde o texto fica no site. Pode ignorar.
          </li>
          <li>
            Quando à esquerda aparece <strong>—</strong>, não há texto equivalente em português.
          </li>
        </ul>
      </div>

      {GROUPS.map((g) => (
        <section key={g.title}>
          <h2>{g.title}</h2>
          {g.items.map((item) => (
            <Row
              key={item.id}
              item={item}
              value={edits[item.id] ?? item.ja}
              edited={item.id in edits}
              onSave={(value) => change(item, value)}
            />
          ))}
        </section>
      ))}

      <footer>
        <button type="button" className="save" onClick={save}>
          Salvar ({count} {count === 1 ? 'alteração' : 'alterações'})
        </button>
      </footer>
    </main>
  );
}

function Row({ item, value, edited, onSave }) {
  // null = só leitura; texto = editando
  const [draft, setDraft] = useState(null);
  const editing = draft !== null;

  function toggle() {
    if (editing) {
      onSave(draft);
      setDraft(null);
    } else setDraft(value);
  }

  function reset() {
    setDraft(null);
    onSave(item.ja);
  }

  return (
    <div className={edited ? 'row edited' : 'row'}>
      <small className="key">{item.key}</small>
      <p className="pt">{item.pt}</p>
      <div className="ja">
        {editing ? (
          <textarea autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} />
        ) : (
          <p>{value}</p>
        )}
        <button type="button" className="edit" onClick={toggle} title={editing ? 'Confirmar' : 'Editar'}>
          {editing ? '✓' : '✎'}
        </button>
        {/* volta ao texto original (desfaz a edição); só aparece quando há algo para desfazer */}
        {edited || editing ? (
          <button type="button" className="edit" onClick={reset} title="Voltar ao original">
            ↺
          </button>
        ) : null}
      </div>
    </div>
  );
}
