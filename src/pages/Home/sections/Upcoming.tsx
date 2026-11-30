import styles from './Upcoming.module.css';

/**
 * Capítulos que ainda serão escritos.
 * Quando um conteúdo ficar pronto, crie a seção própria (ex.: `OurStory.tsx`)
 * ao lado desta, adicione-a em HomePage.tsx e remova o item desta lista.
 */
const CHAPTERS = [
  { title: 'Nossa história', hint: 'De onde viemos, até aqui.' },
  { title: 'Como nos conhecemos', hint: 'O começo de tudo.' },
  { title: 'Linha do tempo', hint: 'Os capítulos do nosso relacionamento.' },
  { title: 'Fotos do casal', hint: 'Alguns dos nossos retratos favoritos.' },
  { title: 'Cerimônia & recepção', hint: 'Horários e programação do dia.' },
  { title: 'Localização', hint: 'Como chegar e onde estacionar.' },
  { title: 'Para os convidados', hint: 'Traje, hospedagem e outras dicas.' },
];

export function Upcoming() {
  return (
    <section className={styles.section} aria-labelledby="upcoming-title">
      <div className="container">
        <div className={styles.header}>
          <p className="eyebrow" data-reveal>
            Próximos capítulos
          </p>
          <h2 id="upcoming-title" className={styles.title} data-reveal>
            Ainda estamos escrevendo <em>esta parte.</em>
          </h2>
        </div>

        <ul className={styles.grid}>
          {CHAPTERS.map((chapter, index) => (
            <li key={chapter.title} className={styles.card} data-reveal>
              <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
              <h3 className={styles.cardTitle}>{chapter.title}</h3>
              <p className={styles.hint}>{chapter.hint}</p>
              <span className={styles.badge}>Em breve</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
