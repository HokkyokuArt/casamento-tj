/**
 * Textos da interface em português. O japonês (ja.ts) segue exatamente esta estrutura.
 * Conteúdos longos (linha do tempo, programação, convidados…) ficam em src/content/.
 */
export const pt = {
  meta: {
    siteTitle: (date: string) => `Tiemi & Jean · ${date}`,
    pageTitle: (page: string) => `${page} · Tiemi & Jean`,
  },

  language: {
    label: 'Idioma',
    pt: 'PT',
    ja: '日本語',
    switchTo: (name: string) => `Ver o site em ${name}`,
    names: { pt: 'português', ja: 'japonês' },
  },

  nav: {
    ariaLabel: 'Navegação principal',
    home: 'Início',
    story: 'Nossa história',
    day: 'O grande dia',
    stream: 'Transmissão',
    gallery: 'Galeria',
    upload: 'Enviar fotos',
    pix: 'Presente',
    menu: 'Menu',
    close: 'Fechar',
    homeAria: 'Tiemi e Jean — página inicial',
    skip: 'Pular para o conteúdo',
  },

  footer: {
    note: 'Feito com carinho para celebrar com quem amamos.',
  },

  common: {
    retry: 'Tentar novamente',
    cancel: 'Cancelar',
    close: 'Fechar',
    remove: 'Remover',
    removing: 'Removendo…',
    /** Pontuação que muda entre os idiomas */
    period: '.',
    colon: ': ',
  },

  hero: {
    topline: 'Casamento',
    drawingAlt:
      'Ilustração em aquarela de Tiemi e Jean vestidos de noivos: ela sorri com um buquê de flores laranja, e ele beija a testa dela.',
    credit: 'Ilustração feita pela noiva',
    scrollCue: 'Boas-vindas',
  },

  ribbon: ['uma história improvável', 'do macarrão ao hashi', 'compartilhe seus registros'],

  welcome: {
    eyebrow: 'Boas-vindas',
    title: { before: 'Que alegria ter você ', accent: 'aqui!' },
    body: [
      'Este site é o nosso cantinho para tudo o que envolve o casamento: a nossa história (improvável, como você vai ver), as informações do grande dia, o Pix para quem quiser nos presentear e, claro, a galeria com as fotos e os vídeos de quem estiver com a gente.',
      'Fique à vontade para explorar. E, no dia, não se esqueça: cada registro que você enviar ajuda a contar o próximo capítulo dessa história.',
    ],
    signature: 'Com carinho,',
    countdownAria: 'Contagem regressiva',
    countdown: {
      days: (days: number): string => (days === 1 ? 'dia para o grande dia' : 'dias para o grande dia'),
      today: 'Hoje',
      todayLabel: 'é o grande dia',
      after: 'Obrigado',
      afterLabel: 'por celebrar conosco',
    },
  },

  explore: {
    eyebrow: 'Índice',
    title: { before: 'Por onde ', accent: 'começar' },
    entries: {
      story: 'Do macarrão ao hashi: como uma história improvável chegou até aqui.',
      day: 'Programação, localização e alguns detalhes para os convidados.',
      stream: 'Não vai poder estar presente? Assista à cerimônia ao vivo pelo Zoom, de onde estiver.',
      gallery: 'As fotos e os vídeos do grande dia, vistos pelos olhos de quem esteve lá.',
      upload: 'No dia e depois dele, compartilhe seus registros. Sem cadastro, só o seu nome.',
      pix: 'Se quiser nos presentear, você pode contribuir com qualquer valor via Pix.',
    },
    uploadTitle: 'Envie suas fotos',
  },

  story: {
    title: 'Nossa história',
    eyebrow: 'Nossa história',
    heading: { before: 'Uma história ', accent: 'improvável' },
    summaryAria: 'Resumo da nossa história',
    readAll: 'Ler a história completa',
    note: { before: 'O resto, a gente vive junto. Até lá, ', link: 'compartilhe suas fotos', after: ' do grande dia.' },
    timeline: {
      eyebrow: 'Linha do tempo',
      heading: { before: 'Os capítulos ', accent: 'até aqui.' },
      finalTitle: 'O grande dia',
      finalText: 'E o próximo capítulo a gente escreve junto com vocês.',
      zoom: (alt: string) => `Ampliar foto: ${alt}`,
      zoomed: 'Foto ampliada',
    },
  },

  day: {
    title: 'O grande dia',
    eyebrow: 'O grande dia',
    heading: { before: 'Tudo sobre o ', accent: 'grande dia' },
    lead: 'Programação, localização e alguns detalhes para você aproveitar o dia com a gente.',
    shortcutsAria: 'Partes desta página',
    shortcuts: { schedule: 'Programação', location: 'Localização', guests: 'Para os convidados' },
    schedule: {
      eyebrow: 'Programação',
      sameVenue: 'Tudo acontece no mesmo lugar:',
      seeLocation: 'Ver localização',
    },
    location: {
      eyebrow: 'Localização',
      heading: { before: 'Onde vai ser o ', accent: 'grande dia?' },
      zip: 'CEP',
      googleMaps: 'Abrir no Google Maps',
      waze: 'Abrir no Waze',
      remote: 'E se você não puder estar presente?',
      mapTitle: (place: string) => `Mapa: ${place}`,
    },
    guests: {
      eyebrow: 'Para os convidados',
      heading: { before: 'Apenas alguns ', accent: 'detalhes…' },
      dress: 'Traje',
      ceremony: 'Durante a cerimônia',
      gift: 'Presente',
      giftLink: 'Ver o Pix',
      questions: 'Dúvidas',
      questionsText: 'Fale com a gente pelo WhatsApp:',
      whatsappAria: (name: string, phone: string) => `Conversar com ${name} pelo WhatsApp: ${phone}`,
    },
  },

  stream: {
    title: 'Transmissão',
    eyebrow: 'Transmissão pelo Zoom',
    heading: { before: 'Não vai poder estar ', accent: 'presente?' },
    lead: 'Assista de onde estiver. A cerimônia será transmitida ao vivo pelo Zoom, para que ninguém fique de fora desse momento.',
    accessAria: 'Acesso à transmissão',
    join: 'Entrar na transmissão',
    pending: 'O link, o ID e a senha da reunião serão publicados aqui perto do dia.',
    meetingId: 'ID da reunião',
    passcode: 'Senha',
    soon: 'em breve',
    copy: (label: string) => `Copiar ${label.toLowerCase()}`,
    copied: (label: string) => `${label} copiado`,
    copyTitle: 'Copiar',
    copiedTitle: 'Copiado!',
    howEyebrow: 'Passo a passo',
    howHeading: { before: 'Como ', accent: 'assistir' },
    steps: [
      {
        title: 'Antes do dia',
        text: 'Instale o aplicativo Zoom no celular ou no computador. Se preferir, dá para assistir pelo navegador, sem instalar nada.',
      },
      {
        title: 'No horário',
        text: 'Alguns minutos antes das 10h (horário de Brasília), volte a esta página e toque em “Entrar na transmissão”.',
      },
      {
        title: 'Se o Zoom pedir',
        text: 'Digite o ID da reunião e a senha que aparecem acima. Use o ícone ao lado de cada um para copiar.',
      },
      {
        title: 'Durante a cerimônia',
        text: 'Deixe o microfone desligado, para não interromper, e aproveite esse momento com a gente.',
      },
    ],
    note: { before: 'Quer saber como vai ser o dia? Veja a ', link: 'programação completa', after: '.' },
  },

  gallery: {
    title: 'Galeria',
    eyebrow: 'Galeria',
    heading: { before: 'Momentos ', accent: 'compartilhados' },
    lead: 'Fotos e vídeos do nosso casamento, registrados por quem esteve com a gente. Toque em uma imagem para ampliar.',
    sendPhotos: 'Enviar fotos',
    refresh: 'Atualizar',
    sectionAria: 'Fotos e vídeos',
    loadError: 'Não foi possível carregar a galeria.',
    emptyTitle: 'A galeria ainda está em branco.',
    emptyText: 'Que tal ser a primeira pessoa a compartilhar um momento?',
    emptyButton: 'Enviar a primeira foto',
    loadingMore: 'Carregando mais momentos…',
    loadMore: 'Carregar mais',
    end: 'Você chegou ao fim — por enquanto.',
    item: {
      open: (isVideo: boolean, author: string) => `${isVideo ? 'Assistir vídeo' : 'Ampliar foto'} enviado por ${author}`,
      processing: 'Vídeo em processamento',
      noPreview: 'Prévia indisponível',
      video: 'Vídeo',
      by: 'por ',
    },
    viewer: {
      dialog: (isVideo: boolean, author: string) => `${isVideo ? 'Vídeo' : 'Foto'} enviado por ${author}`,
      videoTitle: (author: string) => `Vídeo enviado por ${author}`,
      photoAlt: (author: string) => `Foto enviada por ${author}`,
      loading: 'Carregando foto',
      previous: 'Anterior',
      next: 'Próxima',
      by: 'por',
      removeConfirm: 'Remover da galeria?',
      removeAria: (isVideo: boolean) => `Remover ${isVideo ? 'este vídeo' : 'esta foto'} da galeria`,
      download: 'Baixar',
    },
  },

  upload: {
    title: 'Enviar fotos',
    eyebrow: 'Envie suas fotos',
    heading: { before: 'Compartilhe o seu ', accent: 'olhar' },
    lead: 'Cada foto e vídeo ajuda a contar a história do nosso dia. Não precisa de cadastro, só do seu nome.',
    notConfigured:
      'O envio ainda não está disponível: o site não foi conectado ao Google Apps Script (VITE_GOOGLE_APPS_SCRIPT_URL).',
    maintenance: 'O envio está em manutenção. Tente novamente mais tarde.',
    closed: 'Os envios de fotos estão encerrados no momento. Obrigado!',
    unreachable: (message: string) =>
      `Não conseguimos confirmar a conexão com o servidor (${message}). Você ainda pode tentar enviar.`,
    nameLegend: 'Seu nome',
    namePlaceholder: 'Como você quer aparecer na galeria',
    nameHelp: 'Seu nome aparecerá junto das fotos e vídeos na galeria.',
    nameErrors: {
      empty: 'Informe seu nome para que os noivos saibam quem enviou.',
      tooLong: (max: number) => `Use no máximo ${max} caracteres.`,
      noLetters: 'O nome precisa conter letras.',
    },
    filesLegend: 'Fotos e vídeos',
    limitNotice: (max: number, skipped: number) =>
      `Você pode enviar até ${max} arquivos por vez. ${skipped} ${
        skipped === 1 ? 'arquivo ficou' : 'arquivos ficaram'
      } de fora — envie em seguida.`,
    noFiles: 'Escolha pelo menos uma foto ou vídeo.',
    reviewLegend: 'Revise e envie',
    filesHeading: 'Arquivos',
    privacy: {
      strong: 'Visível para todos os convidados.',
      before: ' Tudo o que você enviar aparecerá na ',
      link: 'galeria pública',
      after: ' do casamento, junto com o seu nome, para qualquer pessoa com o link do site.',
    },
    qaNotice: {
      eyebrow: 'Antes de enviar',
      title: { before: 'Um apelo aos ', accent: 'QAs de plantão' },
      paragraphs: [
        'Este site foi feito à mão pelo próprio noivo, nas horas vagas, entre um convite e uma planilha de convidados. Não tem time de infra, não tem plantão e o orçamento de servidor é zero (literalmente: é o Google Drive dele).',
        'Então, por caridade: nada de subir 300 vídeos em 4K pra “ver se aguenta”, nada de nome com emoji, SQL ou <script>, e nada de abrir 40 abas ao mesmo tempo pra testar concorrência. Ele sabe que tem bug. Está no backlog para depois da lua de mel.',
        'Envie suas fotos com amor. E, se encontrar um bug, reporte com o mesmo carinho que você gostaria de receber numa sexta-feira, às 17h59, antes do deploy.',
      ],
      promise: 'Prometo não tentar destruir este site. (Misericórdia, por favor.)',
      send: 'Enviar',
      back: 'Voltar',
    },
    connecting: 'Conectando…',
    send: (count: number) => (count > 0 ? `Enviar ${count} ${count === 1 ? 'arquivo' : 'arquivos'}` : 'Enviar'),
    picker: {
      choose: 'Escolher fotos e vídeos',
      addMore: 'Adicionar mais',
      hint: (max: number, size: string) => `Até ${max} arquivos por envio · até ${size} cada`,
    },
    status: {
      ready: 'Pronto para enviar',
      invalid: 'Não será enviado',
      uploading: 'Enviando',
      done: 'Enviado',
      error: 'Falhou',
      removed: 'Removido da galeria',
    },
    filesAria: 'Arquivos selecionados',
    video: 'Vídeo',
    fileFallback: 'ARQ',
    reconnecting: 'Conexão instável, retomando…',
    confirmRemove: 'Confirmar remoção',
    removeFromGallery: (name: string) => `Remover ${name} da galeria`,
    removeFile: (name: string) => `Remover ${name}`,
    progress: {
      sending: (current: number, total: number) => `Enviando ${current} de ${total}`,
      reconnecting: 'A conexão oscilou. Estamos retomando de onde parou — não feche esta página.',
      keepOpen: 'Mantenha esta página aberta até o fim do envio.',
      cancel: 'Cancelar envio',
    },
    result: {
      thanks: { before: 'Obrigado, ', after: '!' },
      partial: 'Alguns arquivos não foram enviados',
      sent: (n: number) => `${n} ${n === 1 ? 'arquivo enviado' : 'arquivos enviados'} com sucesso. `,
      removed: (n: number) => `${n} ${n === 1 ? 'arquivo removido' : 'arquivos removidos'} da galeria. `,
      failed: (n: number) =>
        `${n} ${n === 1 ? 'arquivo falhou' : 'arquivos falharam'}. Veja os detalhes abaixo e tente novamente.`,
      success:
        'Seus registros já fazem parte da nossa galeria. Vídeos podem levar alguns minutos para ficar disponíveis.',
      hint: 'Enviou algo sem querer? Use “Remover” na lista abaixo ou ao abrir a foto na galeria. Funciona neste aparelho, no mesmo navegador, mesmo depois de fechar o site.',
      seeGallery: 'Ver a galeria',
      sendMore: 'Enviar mais',
    },
    fileErrors: {
      format: (formats: string) => `Formato não aceito. Use ${formats}.`,
      empty: 'Arquivo vazio.',
      tooLarge: (size: string) => `Maior que o limite de ${size}.`,
    },
    formats: 'JPG, PNG, WebP, HEIC, MP4 e MOV',
  },

  pix: {
    title: 'Presente',
    eyebrow: 'Presente',
    heading: { before: 'Um gesto de ', accent: 'carinho' },
    lead: 'Sua presença é o nosso maior presente. Para quem quiser nos presentear de outra forma, deixamos aqui o nosso Pix. Qualquer valor é recebido com muito carinho.',
    cardAria: 'Contribuição via Pix',
    qrLabel: (name: string) => `QR Code Pix para ${name}`,
    qrCaption: 'Aponte a câmera do app do banco',
    holder: 'Titular',
    key: 'Chave Pix (aleatória)',
    copyCode: 'Copiar Pix copia e cola',
    copyKey: 'Copiar chave',
    feedback: {
      code: 'Código copiado! Agora abra o app do banco e escolha “Pix copia e cola”.',
      key: 'Chave copiada! No app do banco, escolha pagar com chave Pix e cole.',
      failed: 'Não foi possível copiar automaticamente. Selecione o código abaixo e copie manualmente.',
    },
    codeAria: 'Código Pix copia e cola',
    showCode: 'Ver o código Pix copia e cola',
    howTitle: 'Como contribuir',
    steps: {
      phone: { strong: 'Pelo celular:', text: ' toque em “Copiar Pix copia e cola”, abra o app do banco e cole o código na opção Pix copia e cola.' },
      computer: { strong: 'Pelo computador:', text: ' abra o app do banco no celular e leia o QR Code.' },
      confirm: (name: string) => `Escolha o valor e confira se o nome do titular é ${name} antes de confirmar.`,
    },
    note: { before: 'Obrigado pelo carinho! E no dia, não esqueça de ', link: 'compartilhar suas fotos', after: '.' },
  },

  notFound: {
    title: 'Página não encontrada',
    eyebrow: 'Página não encontrada',
    heading: { before: 'Este caminho ', accent: 'não existe.' },
    lead: 'Talvez o link esteja incompleto. Que tal voltar para o início?',
    back: 'Voltar ao início',
  },

  /** Mensagens de erro por código (o servidor responde em português; esta lista cobre o japonês). */
  errors: {} as Record<string, string>,
  genericError: 'Ocorreu um erro. Tente novamente.',
};

export type Dictionary = typeof pt;
