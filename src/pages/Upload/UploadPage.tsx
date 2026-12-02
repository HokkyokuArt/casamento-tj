import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { usePageAnimations } from '../../animations/usePageAnimations';
import { PageHeading } from '../../components/PageHeading/PageHeading';
import { FilePicker } from '../../components/Upload/FilePicker';
import { SelectedFiles } from '../../components/Upload/SelectedFiles';
import { UploadProgress } from '../../components/Upload/UploadProgress';
import { UploadResult } from '../../components/Upload/UploadResult';
import { config } from '../../config';
import { useUploadQueue } from '../../hooks/useUploadQueue';
import { useWakeLock } from '../../hooks/useWakeLock';
import { fetchServerHealth, getErrorMessage, isAbortError, isAppsScriptConfigured } from '../../services/googleAppsScript';
import styles from './UploadPage.module.css';

type ServerState =
  | { kind: 'checking' }
  | { kind: 'ok' }
  | { kind: 'blocked'; message: string } // envio impossível (não configurado / desativado)
  | { kind: 'unreachable'; message: string }; // falha de rede: ainda deixamos tentar

const NAME_MIN = 2;
const NAME_MAX = 60;

function normalizeName(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

function validateName(value: string): string | null {
  const name = normalizeName(value);
  if (name.length < NAME_MIN) return 'Informe seu nome para que os noivos saibam quem enviou.';
  if (name.length > NAME_MAX) return `Use no máximo ${NAME_MAX} caracteres.`;
  if (!/\p{L}/u.test(name)) return 'O nome precisa conter letras.';
  return null;
}

export function UploadPage() {
  const scope = useRef<HTMLDivElement>(null);
  usePageAnimations(scope);

  const { items, phase, addFiles, removeItem, removeUploaded, start, cancel, reset } = useUploadQueue();
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [limitNotice, setLimitNotice] = useState<string | null>(null);
  const [server, setServer] = useState<ServerState>(() =>
    isAppsScriptConfigured()
      ? { kind: 'checking' }
      : {
          kind: 'blocked',
          message:
            'O envio ainda não está disponível: o site não foi conectado ao Google Apps Script (VITE_GOOGLE_APPS_SCRIPT_URL).',
        },
  );

  const uploading = phase === 'uploading';
  useWakeLock(uploading);

  // Verifica o servidor antes do convidado escolher os arquivos
  useEffect(() => {
    if (!isAppsScriptConfigured()) return;
    const controller = new AbortController();
    fetchServerHealth(controller.signal)
      .then((health) => {
        if (!health.folderConfigured || !health.folderAccessible) {
          setServer({ kind: 'blocked', message: 'O envio está em manutenção. Tente novamente mais tarde.' });
        } else if (!health.uploadsEnabled) {
          setServer({ kind: 'blocked', message: 'Os envios de fotos estão encerrados no momento. Obrigado!' });
        } else {
          setServer({ kind: 'ok' });
        }
      })
      .catch((error) => {
        if (!isAbortError(error)) setServer({ kind: 'unreachable', message: getErrorMessage(error) });
      });
    return () => controller.abort();
  }, []);

  // Avisa antes de fechar/recarregar a aba no meio do envio
  useEffect(() => {
    if (!uploading) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [uploading]);

  const nameError = validateName(name);
  const pendingCount = items.filter((item) => item.status === 'ready' || item.status === 'error').length;
  const sentCount = items.filter((item) => item.status === 'done').length;
  const failedCount = items.filter((item) => item.status === 'error').length;
  const removedCount = items.filter((item) => item.status === 'removed').length;
  const blocked = server.kind === 'blocked';

  const handleFiles = (files: FileList) => {
    const skipped = addFiles(files);
    setLimitNotice(
      skipped > 0
        ? `Você pode enviar até ${config.maxFilesPerUpload} arquivos por vez. ${skipped} ${
            skipped === 1 ? 'arquivo ficou' : 'arquivos ficaram'
          } de fora — envie em seguida.`
        : null,
    );
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (nameError || pendingCount === 0 || blocked || uploading) return;
    void start(normalizeName(name));
  };

  const handleReset = () => {
    reset();
    setLimitNotice(null);
  };

  return (
    <div ref={scope} className={`container ${styles.page}`}>
      <title>Enviar fotos · Tiemi & Jean</title>

      <PageHeading
        index="05"
        eyebrow="Envie suas fotos"
        title={
          <>
            Compartilhe o seu <em>olhar</em>
          </>
        }
        lead="Cada foto e vídeo ajuda a contar a história do nosso dia. Não precisa de cadastro, só do seu nome."
      />

      {server.kind === 'blocked' && (
        <p className={styles.banner} role="alert">
          {server.message}
        </p>
      )}
      {server.kind === 'unreachable' && (
        <p className={`${styles.banner} ${styles.bannerSoft}`}>
          Não conseguimos confirmar a conexão com o servidor ({server.message}). Você ainda pode tentar enviar.
        </p>
      )}

      {phase === 'finished' && (
        <div className={styles.resultWrap}>
          <UploadResult
            authorName={normalizeName(name)}
            sentCount={sentCount}
            failedCount={failedCount}
            removedCount={removedCount}
            onRetry={() => void start(normalizeName(name))}
            onReset={handleReset}
          />
        </div>
      )}

      <form className={styles.form} onSubmit={handleSubmit} noValidate data-animate="fade">
        {/* 1 — Nome */}
        <fieldset className={styles.step} disabled={uploading} hidden={phase === 'finished'}>
          <legend className={styles.stepLegend}>
            <span className={styles.stepNumber}>I</span> Seu nome
          </legend>
          <label htmlFor="author-name" className="visually-hidden">
            Seu nome
          </label>
          <input
            id="author-name"
            className={styles.input}
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            maxLength={NAME_MAX + 10}
            placeholder="Como você quer aparecer na galeria"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onBlur={() => setName((value) => normalizeName(value))}
            aria-invalid={submitted && Boolean(nameError)}
            aria-describedby="author-name-help"
          />
          <p id="author-name-help" className={submitted && nameError ? styles.fieldError : styles.fieldHelp}>
            {submitted && nameError ? nameError : 'Seu nome aparecerá junto das fotos e vídeos na galeria.'}
          </p>
        </fieldset>

        {/* 2 — Arquivos */}
        <fieldset className={styles.step} disabled={uploading} hidden={phase === 'finished'}>
          <legend className={styles.stepLegend}>
            <span className={styles.stepNumber}>II</span> Fotos e vídeos
          </legend>
          {phase === 'selecting' && (
            <FilePicker onFiles={handleFiles} disabled={blocked} hasFiles={items.length > 0} />
          )}
          {limitNotice && <p className={styles.fieldError}>{limitNotice}</p>}
          {submitted && pendingCount === 0 && phase === 'selecting' && (
            <p className={styles.fieldError}>Escolha pelo menos uma foto ou vídeo.</p>
          )}
        </fieldset>

        {/* 3 — Revisão, progresso e envio */}
        {items.length > 0 && (
          <div className={styles.step}>
            <p className={styles.stepLegend}>
              <span className={styles.stepNumber}>III</span>
              {phase === 'selecting' ? 'Revise e envie' : 'Arquivos'}
            </p>

            {uploading && <UploadProgress items={items} onCancel={cancel} />}

            <SelectedFiles
              items={items}
              canRemove={phase === 'selecting'}
              onRemove={removeItem}
              canRemoveUploaded={!uploading}
              onRemoveUploaded={(id) => void removeUploaded(id)}
            />
          </div>
        )}

        {phase === 'selecting' && (
          <div className={styles.submitArea}>
            <p className={styles.privacy}>
              <strong>Visível para todos os convidados.</strong> Tudo o que você enviar aparecerá na{' '}
              <Link to="/galeria">galeria pública</Link> do casamento, junto com o seu nome, para qualquer pessoa
              com o link do site.
            </p>
            <button type="submit" className="button" disabled={blocked || server.kind === 'checking'}>
              {server.kind === 'checking'
                ? 'Conectando…'
                : pendingCount > 0
                  ? `Enviar ${pendingCount} ${pendingCount === 1 ? 'arquivo' : 'arquivos'}`
                  : 'Enviar'}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
