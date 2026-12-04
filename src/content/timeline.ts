/**
 * Marcos da linha do tempo do casal, exibidos na página "Nossa história" (/nossa-historia), em ordem.
 * O último marco, "O grande dia", entra sozinho com a data do casamento (VITE_WEDDING_DATE).
 *
 * Formato de cada item:
 *   {
 *     when: '2019',                 // texto livre: '2019', 'março de 2019', 'verão de 2020'…
 *     title: 'O primeiro encontro', // curto
 *     text: 'Uma ou duas frases.',  // opcional
 *     photos: [                     // opcional: uma ou mais fotos
 *       { file: 'expoinga.jpg', alt: 'Descrição da foto', caption: 'Legenda opcional' },
 *     ],
 *   },
 *
 * Itálico: escreva o trecho entre asteriscos, ex.: "um *Le Petit Prince* da fonte".
 *
 * As fotos ficam em src/assets/timeline/ (veja o LEIA-ME.md dessa pasta).
 * Uma foto aparece inteira, na proporção original; duas ou mais aparecem em grade.
 * Tocar na foto amplia.
 */
export interface TimelinePhoto {
  /** Nome do arquivo dentro de src/assets/timeline/, ex.: 'expoinga.jpg'. */
  file: string;
  /** Descrição para leitores de tela. Se omitida, usa o título do marco. */
  alt?: string;
  /** Legenda opcional exibida abaixo da foto. */
  caption?: string;
}

export interface TimelineEntry {
  when: string;
  title: string;
  text?: string;
  photos?: TimelinePhoto[];
}

export const TIMELINE: TimelineEntry[] = [
  {
    when: "20 de março de 2001",
    title: "Nasce um descendente de apreciadores de macarrão",
    text: "(Desde pequeno dizendo que iria se casar com uma japonesa… “Mas isso com certeza vai demorar…”)",
    photos: [{ file: "little_jean.jpg", caption: "Cachinhos dourados" }],
  },

  {
    when: "14 de maio de 2001",
    title: "Nasce uma descendente de samurai",
    text: "(Vivia dizendo que só se casaria com um italiano… na cabeça dela, isso era impossível de acontecer.)",
    photos: [{ file: "baby_tiemi.jpg", caption: "Kawaii desu ne" }],
  },

  {
    when: "Em algum dia aleatório de novembro de 2024",
    title: "Ela decide",
    text: "“Cansei do Japão! Tá na hora de conhecer o mundo.”",
  },

  {
    when: "Em meados de dezembro de 2024",
    title: "Uma passagem despretensiosa",
    text: "Ela comprou a passagem pra terra do samba e do futebol.",
  },

  {
    when: "Nesse meio-tempo",
    title: "Um certo alguém… (você sabe que é você)",
    text: "Disse para a contraparte: “Mano, tá vindo uma irmã 10/10 aí do Japão…”",
  },

  {
    when: "12 de maio de 2025",
    title: "Viagem ao desconhecido",
    text: "A viagem que ia mudar tudo",
    photos: [{ file: "kumizakis_aeroporto.jpg", caption: "Os Kumizaki" }],
  },

  {
    when: "15 de maio de 2025",
    title: "Era só mais uma ExpoIngá…",
    text: "Ela achando que ia conhecer a bela Maringá, e ele com 39° de febre. Que romântico! Se 10 palavras foram trocadas, foi muito. De qualquer forma, graças a uma senhora (que faz parte de uma tal pizzaria) não entender como se pronunciava “Tiemi”, ele descobriu o primeiro nome dela: “Então é Fernanda Tiemi…” E, bom, com dois nomes na mão, já dá pra fazer muita coisa pelas internets afora.",
    photos: [
      { file: "expoinga.jpg", caption: "Manu já dizia que ia dar casal..." },
      { file: "39_graus.jpg", caption: "Nesse dia tava baixo ainda" },
    ],
  },

  {
    when: "16 de maio de 2025",
    title: "É óbvio",
    text: "Que ele mandou mensagem no Instagram…",
    photos: [
      {
        file: "o_algoritmo.jpg",
        caption: "Então foi por isso que ela se apaixonou?",
      },
    ],
  },

  {
    when: "17 de maio de 2025",
    title: "Não tão óbvio assim",
    text: "Mas ela respondeu! Meio por educação? Sim! Mas o suficiente pra uma chama de conversa acender… e ser alimentada…",
  },

  {
    when: "Em alguma mensagem com sono",
    title: "A tal da carta",
    text: "Pensando no fuso (que nem era um problema ainda), não fazia sentido mandar uma mensagem e esperar resposta. Então por que não mandar 300 mensagens? Com isso, surge o conceito de “mensagem-carta”. Ele mandava 300 mensagens daqui. Ela ignorava 150 de lá. Mas o conceito de cartas tinha sido criado.",
    photos: [
      { file: "126_mensagens.jpg", caption: "Não tem defesa. Mas funcionou!" },
    ],
  },

  {
    when: "20 de julho de 2025",
    title: "A ida a Araruna",
    text: "De novo, um certo alguém: “Seguinte, você vai pra Araruna, sim!” (Só não contou que ele ia ter que ir do lado dela.) Pergunta vai, pergunta vem sobre o Japão, ela diz: “Eu prefiro pagar o imposto de solteira do que namorar e casar.” Agora, ele tinha 39° de febre e uma depressão pra lidar.",
    photos: [
      {
        file: "araruna.jpg",
        caption: "Muitas piadas erradas foram contadas nesse dia",
      },
      {
        file: "emprestei_500_reais.jpeg",
        caption: "Não se pode ter um minuto de paz que alguém já tira foto...",
      },
    ],
  },

  {
    when: "24 de julho de 2025",
    title: "Jantar na nossa querida Maria Barreto",
    text: "Ela inventou de cozinhar pra família Barreto, e ele foi convidado. (O responsável pelo convite fica em segredo… não é como se ele fosse fazer o discurso de casamento.) O “frango da Tiemi”, como ficou conhecido. E, mais uma vez, nenhum dos dois conseguia conversar direito. Mas a chama da conversa continuava acesa. E o kare estava uma delícia.",
    photos: [
      {
        file: "jantar_na_maria.jpg",
        caption:
          "A maior apoiadora do casal. Não vemos a hora de poder contar pra ela no novo mundo!",
      },
    ],
  },

  {
    when: "26 de julho de 2025",
    title: "Nunca é um adeus",
    text: "A passagem de volta já estava comprada. Não tinha muito o que fazer. Então, ele move o mundo pra poder levá-la ao aeroporto. (Sério! Pergunta a história pra ele.) Uma despedida meio sem graça de ambos os lados. Mas não sem antes, no último momento, dar uma carta se despedindo (escrita à mão) (na cabeça dele, ele não podia perder a oportunidade de escrever uma carta para entregá-la pessoalmente), um livro de presente pra acompanhar e um abraço. Mesmo os dois tendo ido e voltado um do lado do outro no carro pra Araruna, esse é o primeiro momento em que dá pra contar que eles sentiram o toque quentinho um do outro. Mal sabiam eles que era só um “até logo”.",
    photos: [
      {
        file: "despedida_aeroporto.jpg",
        caption: "Abraço mexicano e livros duvidosos",
      },
    ],
  },

  {
    when: "11 de outubro de 2025",
    title: "Discutindo sobre futuro, passado, medos, sonhos e tudo mais…",
    text: "Agora a distância, a conversa continuava como se fossem dois velhos conhecidos. Até que ele brincou com ela, dizendo que ia ligar pra ela… e ligou mesmo. Mas não tinha coragem pra deixá-la atender.",
  },

  {
    when: "2 de novembro de 2025",
    title: "Primeira ligação (10 min)",
    text: "Mas ele estava determinado. Ligou novamente só pra fazer uma cantada do ChatGPT. Nenhum dos dois entendeu. Mas ambos ficaram tremendo de nervoso. Seres humanos são estranhos.",
  },

  {
    when: "23 de novembro de 2025",
    title: "Segunda ligação (3 horas)",
    text: "Dessa vez com hora marcada. E com a promessa de que, se ela não atendesse, ele ia ligar de novo. E ela atendeu. 3 horas de conversas tão complexas quanto bobas e simples.",
  },

  {
    when: "24 de novembro de 2025",
    title: "Cinema mais distante possível",
    text: "Que tal assistir a alguma coisa juntos? Juntos na mesma hora, mas separados por 22 mil km. Saudoso Discord…",
  },

  {
    when: "30 de novembro de 2025",
    title: "Ele pensa com as vozes na cabeça",
    text: "“Bom, baseado nos jovens perguntam… nah, nah, nah. Deve ser coisa da minha cabeça. Mas e se não for? Vou conversar com ela no fim de semana pra ver no que vai dar. Mas como que eu puxo o assunto? Ih, rapaz…”",
  },

  {
    when: "6 de dezembro de 2025",
    title: "Acho que dá pra tentar, né?",
    text: "Em meio a uma mensagem-carta confusa, ela pergunta: “E então? Vai ficar me enrolando até quando?” (Certamente essa foi a mensagem que ele recebeu.) Em resumo das horas que se sucederam: ele tentando escrever algo para poder ler para ela, e ela morrendo de ansiedade, pensando em apagar a mensagem. Resultado: uma ligação entre dois corações trêmulos, que perdurou por algumas horas de incertezas mútuas, com um desfecho que não parece nem um pouco que saiu de livro de romance: “Acha que dá pra tentar algo?” — “Eh… Acho que dá pra tentar, né?”",
  },

  {
    when: "29 de janeiro de 2026",
    title: "Dois emocionados apaixonados",
    text: "“EU TE AMO.” Proferir tais palavras sempre foi um desafio. Mas, quando você sente um sentimento tão forte, não tem como não falar. E se engana quem acha que foi fácil. Precisou de um áudio dele de 6 minutos pra conseguir falar. Sim, um áudio. E mais uns 4 minutos de resposta dela pra chegarem a um acordo. Mas, sim, eles se amam. E não é pouco.",
  },

  {
    when: "6 de março de 2026",
    title: "3 meses de namoro e o date de OVO",
    text: "O primeiro DATE (virtual) (trajados e tudo mais) pra comemorar 3 meses de namoro foi um jantar/café da manhã (lembre-se do fuso). O cardápio? Um omelete que cada um fez. (Ele tava em uma dieta meio esquisita. Ela tava dando suporte pra ele.) Humanos são estranhos!",
    photos: [
      { file: "date_do_ovo.jpg", caption: "Elegância que se fala" },
      { file: "fazendo_ovo.jpg", caption: "Apenas um garçom cozinhando" },
    ],
  },

  {
    when: "7 de maio de 2026",
    title:
      "O tão aguardado reencontro e o beijo mais desajeitado já visto pela humanidade",
    text: "Ela volta para o Brasil. Ele a espera no aeroporto com uma rosa, uma caixa de bombom, um cartaz e uma boina. 5 meses namorando e o único abraço que tinham dado foi de despedida. Foi um beijo estranho. (Na testa.) Mas com o melhor sabor que a gastronomia da vida poderia entregar.",
    photos: [
      {
        file: "o_encontro.jpg",
        caption: "Foto pra comprovar que a mercadoria foi recebida com sucesso",
      },
    ],
  },

  {
    when: "11 de maio de 2026",
    title: "O pedido oficial de namoro",
    text: "Reserva feita, aliança no bolso, e o famoso fettuccine com molho Alfredo pra ele e uma lasagna bolonhesa para ela.",
    photos: [
      {
        file: "pedido_namoro.jpg",
        caption: "Nenhum dos dois estava conseguindo falar direito",
      },
    ],
  },

  {
    when: "5 de agosto de 2026",
    title: "Outra despedida",
    text: "Mas dessa vez com data marcada pro reencontro… dessa vez pra ver o nascer do sol na terra do sol nascente.",
    photos: [
      {
        file: "despedida_aeroporto2.jpg",
        caption: "Se alguém falar que viu eles chorando, não acredite...",
      },
    ],
  },

  {
    when: "11 de setembro de 2026",
    title: "Não é uma coincidência a data…",
    text: "Mas, depois de alguns perrengues de avião e um *Le Petit Prince* da fonte, juntos novamente, só que agora comendo de hashi. Ou tentando, pelo menos.",
    photos: [{ file: "wellcome_japan.jpg", caption: "JAPAAAAAN" }],
  },

  {
    when: "21 de setembro de 2026",
    title:
      "Uma tal de Tokyo Tower nublada (Tava caindo o mundo nesse dia. Tokyo parecia Gotham. O dia perfeito.)",
    text: "E um pedido de casamento minimalista. Uma vista linda ele tava tendo lá de cima da torre. A vista do sorriso dela… Os pés doíam com o dia chuvoso, mas o coração tava quentinho. E a resposta foi um “sim” que ecoou baixinho só pros dois. E o mundo parecia mais bonito.",
    photos: [
      { file: "o_pedido.jpeg", caption: "O pedido sob Gotham" },
      {
        file: "romantismo_btw.jpg",
        caption: "Movimento clássico das escolas do romantismo",
      },
      {
        file: "tokyo_tower.jpg",
        caption: "Um torre iluminando dois pombinhos apaixonados",
      },
      {
        file: "top_fotografias_tokyo_tower.jpeg",
        caption: "Wallpaper do noivo!",
      },
    ],
  },

  {
    when: "12 de novembro de 2026",
    title: "Um até logo",
    text: "Ele tem contas a pagar no Brasil… Mas com a promessa de que esse seria o último adeus entre os dois.",
  },

  {
    when: "15 de novembro de 2026",
    title: "A vez de ela se despedir do monte Ibuki",
    text: "E ter que colocar 7 calças e 8 blusas pra bater o peso da mala.",
    photos: [
      { file: "ibuki.jpg", caption: "O último adeus antes do grande salto" },
    ],
  },

  {
    when: "time skip",
    title: "Preparativos e tudo mais",
    text: "Deu trabalho fazer o convite e o site… mas nem se compara à dor de cabeça de pensar nos convidados e tudo mais. Mas deu certo! Ufa!",
    photos: [
      {
        file: "cartorio.jpg",
        caption: "Algumas senhas pra marcar no cartório",
      },
    ],
  },
];
