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
import { useI18n } from '../../i18n';
import type { Dictionary } from '../../i18n/pt';
import { fetchServerHealth, getErrorMessage, isAbortError, isAppsScriptConfigured } from '../../services/googleAppsScript';
import styles from './UploadPage.module.css';

type ServerState =
  | { kind: 'checking' }
  | { kind: 'ok' }
  | { kind: 'blocked'; reason: 'notConfigured' | 'maintenance' | 'closed' } // envio impossível
  | { kind: 'unreachable'; message: string }; // falha de rede: ainda deixamos tentar

const NAME_MIN = 2;
const NAME_MAX = 60;

function normalizeName(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

function validateName(value: string, errors: Dictionary['upload']['nameErrors']): string | null {
  const name = normalizeName(value);
  if (name.length < NAME_MIN) return errors.empty;
  if (name.length > NAME_MAX) return errors.tooLong(NAME_MAX);
  if (!/\p{L}/u.test(name)) return errors.noLetters;
  return null;
}

export function UploadPage() {
  const { t } = useI18n();
  const u = t.upload;
  const scope = useRef<HTMLDivElement>(null);
  usePageAnimations(scope);

  const { items, phase, addFiles, removeItem, removeUploaded, start, cancel, reset } = useUploadQueue();
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [limitNotice, setLimitNotice] = useState<string | null>(null);
  const [server, setServer] = useState<ServerState>(() =>
    isAppsScriptConfigured()
      ? { kind: 'checking' }
      : { kind: 'blocked', reason: 'notConfigured' },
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
          setServer({ kind: 'blocked', reason: 'maintenance' });
        } else if (!health.uploadsEnabled) {
          setServer({ kind: 'blocked', reason: 'closed' });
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

  const nameError = validateName(name, u.nameErrors);
  const pendingCount = items.filter((item) => item.status === 'ready' || item.status === 'error').length;
  const sentCount = items.filter((item) => item.status === 'done').length;
  const failedCount = items.filter((item) => item.status === 'error').length;
  const removedCount = items.filter((item) => item.status === 'removed').length;
  const blocked = server.kind === 'blocked';

  const handleFiles = (files: FileList) => {
    const skipped = addFiles(files);
    setLimitNotice(
      skipped > 0
        ? u.limitNotice(config.maxFilesPerUpload, skipped)
        : null,
    );
  };

  // Aviso bem-humorado aos QAs: aparece na primeira tentativa de envio da visita
  const qaDialogRef = useRef<HTMLDialogElement>(null);
  const [qaAcknowledged, setQaAcknowledged] = useState(false);
  const [qaPromised, setQaPromised] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (nameError || pendingCount === 0 || blocked || uploading) return;
    if (!qaAcknowledged) {
      qaDialogRef.current?.showModal();
      return;
    }
    void start(normalizeName(name));
  };

  const confirmQaNotice = () => {
    setQaAcknowledged(true);
    qaDialogRef.current?.close();
    void start(normalizeName(name));
  };

  const handleReset = () => {
    reset();
    setLimitNotice(null);
  };

  return (
    <div ref={scope} className={`container ${styles.page}`}>
      <title>{t.meta.pageTitle(u.title)}</title>

      <PageHeading
        index="05"
        eyebrow={u.eyebrow}
        title={
          <>
            {u.heading.before}
            <em>{u.heading.accent}</em>
          </>
        }
        lead={u.lead}
      />

      {server.kind === 'blocked' && (
        <p className={styles.banner} role="alert">
          {u[server.reason]}
        </p>
      )}
      {server.kind === 'unreachable' && (
        <p className={`${styles.banner} ${styles.bannerSoft}`}>
          {u.unreachable(server.message)}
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
            <span className={styles.stepNumber}>I</span> {u.nameLegend}
          </legend>
          <label htmlFor="author-name" className="visually-hidden">
            {u.nameLegend}
          </label>
          <input
            id="author-name"
            className={styles.input}
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            maxLength={NAME_MAX + 10}
            placeholder={u.namePlaceholder}
            value={name}
            onChange={(event) => setName(event.target.value)}
            onBlur={() => setName((value) => normalizeName(value))}
            aria-invalid={submitted && Boolean(nameError)}
            aria-describedby="author-name-help"
          />
          <p id="author-name-help" className={submitted && nameError ? styles.fieldError : styles.fieldHelp}>
            {submitted && nameError ? nameError : u.nameHelp}
          </p>
        </fieldset>

        {/* 2 — Arquivos */}
        <fieldset className={styles.step} disabled={uploading} hidden={phase === 'finished'}>
          <legend className={styles.stepLegend}>
            <span className={styles.stepNumber}>II</span> {u.filesLegend}
          </legend>
          {phase === 'selecting' && (
            <FilePicker onFiles={handleFiles} disabled={blocked} hasFiles={items.length > 0} />
          )}
          {limitNotice && <p className={styles.fieldError}>{limitNotice}</p>}
          {submitted && pendingCount === 0 && phase === 'selecting' && (
            <p className={styles.fieldError}>{u.noFiles}</p>
          )}
        </fieldset>

        {/* 3 — Revisão, progresso e envio */}
        {items.length > 0 && (
          <div className={styles.step}>
            <p className={styles.stepLegend}>
              <span className={styles.stepNumber}>III</span>
              {phase === 'selecting' ? u.reviewLegend : u.filesHeading}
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
              <strong>{u.privacy.strong}</strong>
              {u.privacy.before}
              <Link to="/galeria">{u.privacy.link}</Link>
              {u.privacy.after}
            </p>
            <button type="submit" className="button" disabled={blocked || server.kind === 'checking'}>
              {server.kind === 'checking' ? u.connecting : u.send(pendingCount)}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </button>
          </div>
        )}
      </form>

      <dialog
        ref={qaDialogRef}
        className={styles.qaDialog}
        aria-labelledby="qa-title"
        onClick={(event) => {
          // clique no fundo escurecido fecha (equivale a "Voltar")
          if (event.target === event.currentTarget) qaDialogRef.current?.close();
        }}
      >
        <div className={styles.qaCard}>
          <p className={`eyebrow ${styles.qaEyebrow}`}>{u.qaNotice.eyebrow}</p>
          <h2 id="qa-title" className={styles.qaTitle}>
            {u.qaNotice.title.before}
            <em>{u.qaNotice.title.accent}</em>
          </h2>
          <div className={styles.qaBody}>
            {u.qaNotice.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <label className={styles.qaPromise}>
            <input type="checkbox" checked={qaPromised} onChange={(event) => setQaPromised(event.target.checked)} />
            <span>{u.qaNotice.promise}</span>
          </label>
          <div className={styles.qaActions}>
            <button type="button" className={styles.qaBack} onClick={() => qaDialogRef.current?.close()}>
              {u.qaNotice.back}
            </button>
            <button type="button" className="button" onClick={confirmQaNotice} disabled={!qaPromised}>
              {u.qaNotice.send}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
