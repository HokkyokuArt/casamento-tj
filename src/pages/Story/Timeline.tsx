import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../../animations/gsap';
import { config } from '../../config';
import { TIMELINE, type TimelineEntry } from '../../content/timeline';
import { TIMELINE_JA } from '../../content/timeline.ja';
import { useI18n, type Lang } from '../../i18n';
import { formatLongDate } from '../../utils/format';
import styles from './Timeline.module.css';

/**
 * Fotos da linha do tempo: arquivos em `src/assets/timeline/`, referenciados pelo nome
 * em `src/content/timeline.ts`. O Vite adiciona um hash ao nome no build (cache longo).
 */
const PHOTO_URLS = import.meta.glob<string>('../../assets/timeline/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  query: '?url',
  import: 'default',
});

interface ResolvedPhoto {
  src: string;
  alt: string;
  caption?: string;
}

function resolvePhotos(entry: TimelineEntry): ResolvedPhoto[] {
  return (entry.photos ?? []).flatMap((photo) => {
    const src = PHOTO_URLS[`../../assets/timeline/${photo.file}`];
    if (!src) {
      if (import.meta.env.DEV)
        console.warn(`[linha do tempo] Foto não encontrada em src/assets/timeline/: ${photo.file}`);
      return [];
    }
    return [{ src, alt: (photo.alt ?? entry.title).replace(/\*/g, ''), caption: photo.caption }];
  });
}

type DisplayEntry = { when: string; title: string; text?: string; resolvedPhotos: ResolvedPhoto[] };

// Marcos em português com as fotos já resolvidas (uma vez só, ao carregar o módulo)
const BASE_ENTRIES: DisplayEntry[] = TIMELINE.map((entry) => ({ ...entry, resolvedPhotos: resolvePhotos(entry) }));

if (import.meta.env.DEV && TIMELINE_JA.length !== TIMELINE.length) {
  console.warn(
    `[linha do tempo] timeline.ts tem ${TIMELINE.length} marcos e timeline.ja.ts tem ${TIMELINE_JA.length}: mantenha os dois na mesma ordem e quantidade.`,
  );
}

// Legendas em japonês: uma por foto, na mesma ordem (senão a legenda cai na foto errada)
if (import.meta.env.DEV) {
  TIMELINE.forEach((entry, index) => {
    const photos = entry.photos?.filter((photo) => photo.caption).length ?? 0;
    const captions = TIMELINE_JA[index]?.captions?.length ?? 0;
    if (photos !== captions) {
      console.warn(
        `[linha do tempo] "${entry.title}": ${photos} foto(s) com legenda em timeline.ts e ${captions} legenda(s) em timeline.ja.ts.`,
      );
    }
  });
}

/** Marcos no idioma escolhido. Em japonês, os textos vêm de timeline.ja.ts (mesma ordem) e as fotos, daqui. */
function localizedEntries(lang: Lang): DisplayEntry[] {
  if (lang === 'pt') return BASE_ENTRIES;
  return BASE_ENTRIES.map((entry, index) => {
    const ja = TIMELINE_JA[index];
    if (!ja) return entry;
    return {
      when: ja.when,
      title: ja.title,
      text: ja.text,
      resolvedPhotos: entry.resolvedPhotos.map((photo, photoIndex) => ({
        ...photo,
        alt: ja.title.replace(/\*/g, ''),
        caption: ja.captions?.[photoIndex] ?? photo.caption,
      })),
    };
  });
}

/** Trechos entre asteriscos viram itálico: "um *Le Petit Prince* da fonte". */
function renderInline(text: string): ReactNode {
  const parts = text.split(/\*([^*]+)\*/);
  if (parts.length === 1) return text;
  return parts.map((part, index) => (index % 2 === 1 ? <em key={index}>{part}</em> : part));
}

// Fotos carregam depois do layout: recalcula as posições das animações de rolagem
let refreshTimer = 0;
function refreshScrollPositions() {
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
}

/**
 * Linha do tempo do casal. O conteúdo fica em `src/content/timeline.ts`.
 * A linha vertical "se desenha" conforme a rolagem; com "reduzir movimento", aparece pronta.
 */
export function Timeline() {
  const scope = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState<ResolvedPhoto | null>(null);
  const { t, lang, locale } = useI18n();

  // Marcos no idioma atual + o marco final automático, com a data do casamento
  const entries = useMemo<DisplayEntry[]>(
    () => [
      ...localizedEntries(lang),
      {
        when: formatLongDate(config.weddingDate, locale),
        title: t.story.timeline.finalTitle,
        text: t.story.timeline.finalText,
        resolvedPhotos: [],
      },
    ],
    [lang, locale, t],
  );

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        '[data-timeline="line"]',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '[data-timeline="list"]', start: 'top 75%', end: 'bottom 60%', scrub: 0.6 },
        },
      );
      ScrollTrigger.refresh();
    },
    { scope },
  );

  // Foto ampliada em <dialog> nativo: Esc fecha, foco preso no diálogo
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (zoomed && !dialog.open) dialog.showModal();
    if (!zoomed && dialog.open) dialog.close();
  }, [zoomed]);

  if (TIMELINE.length === 0) return null;

  return (
    <section ref={scope} id="linha-do-tempo" className={styles.section} aria-labelledby="timeline-title">
      <div className={styles.header}>
        <p className="eyebrow" data-reveal>
          {t.story.timeline.eyebrow}
        </p>
        <h2 id="timeline-title" className={styles.title} data-reveal>
          {t.story.timeline.heading.before}
          <em>{t.story.timeline.heading.accent}</em>
        </h2>
      </div>

      <div className={styles.track} data-timeline="list">
        <span className={styles.line} data-timeline="line" aria-hidden="true" />
        <ol className={styles.list}>
          {entries.map((entry, index) => {
            const isFinal = index === entries.length - 1;
            const photos = entry.resolvedPhotos;
            return (
              <li
                key={`${entry.when}-${entry.title}`}
                className={styles.item}
                data-final={isFinal || undefined}
                data-reveal
              >
                <span className={styles.dot} aria-hidden="true" />
                <div className={styles.content}>
                  <p className={styles.when}>{entry.when}</p>
                  <h3 className={styles.itemTitle}>{renderInline(entry.title)}</h3>
                  {entry.text ? <p className={styles.text}>{renderInline(entry.text)}</p> : null}
                  {photos.length > 0 ? (
                    <div className={styles.photos} data-count={Math.min(photos.length, 3)}>
                      {photos.map((photo) => (
                        <figure key={photo.src} className={styles.photo}>
                          <button
                            type="button"
                            className={styles.photoButton}
                            onClick={() => setZoomed(photo)}
                            aria-label={t.story.timeline.zoom(photo.alt)}
                          >
                            <img
                              src={photo.src}
                              alt={photo.alt}
                              loading="lazy"
                              decoding="async"
                              onLoad={refreshScrollPositions}
                            />
                          </button>
                          {photo.caption ? <figcaption className={styles.caption}>{renderInline(photo.caption)}</figcaption> : null}
                        </figure>
                      ))}
                    </div>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.lightbox}
        aria-label={zoomed?.alt ?? t.story.timeline.zoomed}
        onClose={() => setZoomed(null)}
        onClick={(event) => {
          // Clique fora da foto (no fundo) fecha
          if (event.target === event.currentTarget) setZoomed(null);
        }}
      >
        {zoomed ? (
          <figure className={styles.lightboxFigure}>
            <img src={zoomed.src} alt={zoomed.alt} />
            {zoomed.caption ? <figcaption>{renderInline(zoomed.caption)}</figcaption> : null}
          </figure>
        ) : null}
        <button type="button" className={styles.lightboxClose} onClick={() => setZoomed(null)}>
          {t.common.close}
        </button>
      </dialog>
    </section>
  );
}
