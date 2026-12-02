import { Link } from 'react-router-dom';
import {
  CEREMONY_REQUESTS,
  CONTACTS,
  DRESS_CODE,
  GIFT_MESSAGE,
  formatPhone,
  whatsappUrl,
} from '../../../content/guests';
import { useI18n } from '../../../i18n';
import styles from './Guests.module.css';

/**
 * Seção "Para os convidados": traje, pedidos para a cerimônia, presente e contatos.
 * Mesma linguagem do índice "Por onde começar": faixas horizontais separadas por linhas finas,
 * com número, título grande e o conteúdo numa coluna larga.
 */
export function Guests() {
  const { t, lang } = useI18n();
  const text = t.day.guests;
  return (
    <section id="convidados" className={styles.section} aria-labelledby="guests-title">
      <div className="container">
        <div className={styles.header}>
          <p className="eyebrow" data-reveal>
            {text.eyebrow}
          </p>
          <h2 id="guests-title" className={styles.title} data-reveal>
            {text.heading.before}
            <em>{text.heading.accent}</em>
          </h2>
        </div>

        <ol className={styles.rows}>
          <li className={styles.row} data-reveal>
            <h3 className={styles.rowTitle}>{text.dress}</h3>
            <div className={styles.content}>
              <p>
                <strong>
                  {DRESS_CODE[lang].title}
                  {t.common.period}
                </strong>{' '}
                {DRESS_CODE[lang].note}
              </p>
            </div>
          </li>

          <li className={styles.row} data-reveal>
            <h3 className={styles.rowTitle}>{text.ceremony}</h3>
            <ul className={`${styles.content} ${styles.list}`}>
              {CEREMONY_REQUESTS[lang].map((request) => (
                <li key={request}>{request}</li>
              ))}
            </ul>
          </li>

          <li className={styles.row} data-reveal>
            <h3 className={styles.rowTitle}>{text.gift}</h3>
            <div className={styles.content}>
              <p>
                <strong>{GIFT_MESSAGE[lang].lead}</strong> {GIFT_MESSAGE[lang].text}{' '}
                <Link to="/pix" className={styles.link}>
                  {text.giftLink}
                </Link>
              </p>
            </div>
          </li>

          <li className={styles.row} data-reveal>
            <h3 className={styles.rowTitle}>{text.questions}</h3>
            <div className={styles.content}>
              <p>{text.questionsText}</p>
              <ul className={styles.list}>
                {CONTACTS.map((contact) => (
                  <li key={contact.name}>
                    {contact.name}
                    {t.common.colon}
                    <a
                      href={whatsappUrl(contact.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.link}
                      aria-label={text.whatsappAria(contact.name, formatPhone(contact.phone))}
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
