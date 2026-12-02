import type { Lang } from '../i18n';

/**
 * Resumo da história do casal, exibido no início da página "Nossa história",
 * antes da linha do tempo detalhada. Cada item da lista é um parágrafo.
 */
const STORY_SUMMARY_PT: string[] = [
  'Ele, descendente de apreciadores de macarrão, cresceu dizendo que iria se casar com uma japonesa. Ela, descendente de samurai, vivia dizendo que só se casaria com um italiano. Os dois tinham certeza de que isso jamais aconteceria.',
  'Em 2024, ela cansou do Japão e decidiu conhecer o mundo. Em maio de 2025, numa ExpoIngá, os dois trocaram, no máximo, dez palavras — ele, com 39° de febre. Foi o suficiente: ela voltou para o Japão, e a conversa seguiu do outro lado do mundo. Centenas de mensagem-carta.',
  'Entre fusos, ligações trêmulas e um date de estranho, começaram a namorar a 22 mil km de distância. Em maio de 2026, reencontraram-se; em setembro, no alto de uma Tokyo Tower nublada, veio o pedido, e um “sim” que ecoou baixinho só pros dois. E ali uma certeza: Os dois foram feitos um para o outro!',
];

const STORY_SUMMARY_JA: string[] = [
  'パスタ好きの家系に生まれた彼は、子どもの頃から「日本人と結婚する」と言っていました。侍の家系に生まれた彼女は、「イタリア人としか結婚しない」と言い続けていました。ふたりとも、そんなことは絶対に起こらないと思っていました。',
  '2024年、日本に飽きた彼女は、世界を見に行こうと決めます。2025年5月、ExpoIngáでふたりが交わした言葉は、せいぜい10語。しかも彼は39度の熱。それでも十分でした。彼女は日本に帰り、会話は地球の反対側で続きました。何百通もの「手紙メッセージ」とともに。',
  '時差、震える声の電話、そしてちょっと不思議なデートを経て、ふたりは2万2千キロ離れたまま付き合い始めました。2026年5月に再会し、9月、曇り空の東京タワーの上でプロポーズ。ふたりにだけ聞こえる小さな「はい」が響きました。そしてそのとき、確信したのです。ふたりは、お互いのために生まれてきたのだと！',
];

export const STORY_SUMMARY: Record<Lang, string[]> = { pt: STORY_SUMMARY_PT, ja: STORY_SUMMARY_JA };
