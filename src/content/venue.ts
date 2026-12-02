/**
 * Local do casamento, exibido na seção "Localização" da página inicial.
 * As coordenadas vêm do link do Google Maps enviado pelos noivos.
 */
export const VENUE = {
  name: 'Salão do Reino das Testemunhas de Jeová',
  street: 'Av. Américo Belay, 1020',
  district: 'Jardim Imperial I',
  city: 'Maringá – PR',
  zip: '87035-510',
  lat: -23.3933611,
  lng: -51.9352955,
  parking: 'Estacionamento no local',
  /** Link do Google Maps enviado pelos noivos, sem os parâmetros de rastreamento. */
  googleMapsUrl:
    'https://www.google.com/maps/place/Av.+Am%C3%A9rico+Belay,+1020+-+Jardim+Imperial+I,+Maring%C3%A1+-+PR,+87035-510/@-23.3933611,-51.9352955,17z/data=!3m1!4b1!4m6!3m5!1s0x94ecd14ae6b48fa1:0x28526640ebb038c3!8m2!3d-23.3933611!4d-51.9352955!16s%2Fg%2F11f06jyg7d',
};

export const VENUE_FULL_ADDRESS = `${VENUE.street} – ${VENUE.district}, ${VENUE.city}, ${VENUE.zip}`;

export const VENUE_WAZE_URL = `https://waze.com/ul?ll=${VENUE.lat},${VENUE.lng}&navigate=yes`;

/** Mapa incorporado do Google Maps (não precisa de chave de API). */
export const VENUE_EMBED_URL = `https://www.google.com/maps?q=${VENUE.lat},${VENUE.lng}&z=16&hl=pt-BR&output=embed`;
