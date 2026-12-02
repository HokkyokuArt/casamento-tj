import { Link } from 'react-router-dom';
import {
  CEREMONY_REQUESTS,
  CONTACTS,
  DRESS_CODE,
  GIFT_MESSAGE,
  formatPhone,
  whatsappUrl,
} from '../../../content/guests';
import styles from './Guests.module.css';

/**
 * Seção "Para os convidados": traje, pedidos para a cerimônia, presente e contatos.
 * Mesma linguagem do índice "Por onde começar": faixas horizontais separadas por linhas finas,
 * com número, título grande e o conteúdo numa coluna larga.
 */
export function Guests() {
  return (
    <section id="convidados" className={styles.section} aria-labelledby="guests-title">
      <div className="container">
        <div className={styles.header}>
          <p className="eyebrow" data-reveal>
            Para os convidados
          </p>
          <h2 id="guests-title" className={styles.title} data-reveal>
            Apenas alguns <em>detalhes…</em>
          </h2>
        </div>

        <ol className={styles.rows}>
          <li className={styles.row} data-reveal>
            <h3 className={styles.rowTitle}>Traje</h3>
            <div className={styles.content}>
              <p>
                <strong>{DRESS_CODE.title}.</strong> {DRESS_CODE.note}
              </p>
            </div>
          </li>

          <li className={styles.row} data-reveal>
            <h3 className={styles.rowTitle}>Durante a cerimônia</h3>
            <ul className={`${styles.content} ${styles.list}`}>
              {CEREMONY_REQUESTS.map((request) => (
                <li key={request}>{request}</li>
              ))}
            </ul>
          </li>

          <li className={styles.row} data-reveal>
            <h3 className={styles.rowTitle}>Presente</h3>
            <div className={styles.content}>
              <p>
                <strong>{GIFT_MESSAGE.lead}</strong> {GIFT_MESSAGE.text}{' '}
                <Link to="/pix" className={styles.link}>
                  Ver o Pix
                </Link>
              </p>
            </div>
          </li>

          <li className={styles.row} data-reveal>
            <h3 className={styles.rowTitle}>Dúvidas</h3>
            <div className={styles.content}>
              <p>Fale com a gente pelo WhatsApp:</p>
              <ul className={styles.list}>
                {CONTACTS.map((contact) => (
                  <li key={contact.name}>
                    {contact.name}:{' '}
                    <a
                      href={whatsappUrl(contact.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.link}
                      aria-label={`Conversar com ${contact.name} pelo WhatsApp: ${formatPhone(contact.phone)}`}
                    >
                      {formatPhone(contact.phone)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
