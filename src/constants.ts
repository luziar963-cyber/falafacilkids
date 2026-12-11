export const CHECKOUT_URL = 'https://pay.kiwify.com.br/HQylFvY';

export const ASSETS = {
  hero: '/src/assets/images/hero_falafacil_world_1797026010004.jpg',
  cartoonsMusic: '/src/assets/images/inside_cartoons_music_1797026010482.jpg',
  phonologicalPlay: '/src/assets/images/inside_phonological_play_1797026010959.jpg',
  teacherGuidance: '/src/assets/images/teacher_guidance_portrait_1797026011200.jpg',
  membersArea: '/src/assets/images/members_area_preview_1797026012107.jpg',
} as const;

export interface VideoManifestItem {
  slot: '1' | '2';
  title: string;
  subtitle: string;
  category: string;
  available: boolean;
  isOwnerVideo: boolean;
}

export const DISCOVERY_ITEMS = [
  {
    number: '01',
    title: 'Desenhos animados educativos',
    description:
      'Histórias animadas com personagens cativantes e animais simpáticos que convidam a criança a observar, escutar e participar de forma natural.',
    image: ASSETS.cartoonsMusic,
    imageAlt: 'Personagens 3D animados de coelho azul e coruja tocando instrumentos musicais',
  },
  {
    number: '02',
    title: 'Músicas com ritmo e alegria',
    description:
      'Canções pensadas para a primeira infância, com repetições suaves e melodias que despertam a atenção auditiva e o prazer de cantar junto.',
    image: ASSETS.hero,
    imageAlt: 'Urso e passarinho azul cantando com notas musicais e xilofone colorido',
  },
  {
    number: '03',
    title: 'Atividades de consciência fonológica',
    description:
      'Brincadeiras sonoras que aproximam a criança dos sons das palavras, vogais e ritmos da fala enquanto ela se diverte no próprio tempo.',
    image: ASSETS.phonologicalPlay,
    imageAlt: 'Elefante e golfinho em 3D brincando com vogais coloridas e ondas sonoras',
  },
  {
    number: '04',
    title: 'Orientações da professora',
    description:
      'Explicações claras para pais, responsáveis e professores saberem como acompanhar cada momento e estimular a participação da criança.',
    image: ASSETS.teacherGuidance,
    imageAlt: 'Educadora em 3D sorridente apresentando conteúdos musicais em tela digital',
  },
] as const;

export const PROGRAM_BENEFITS = [
  {
    title: 'Estímulo à consciência fonológica',
    description:
      'Propostas sonoras que ajudam a criança a perceber sons, sílabas e ritmos das palavras de maneira lúdica e acolhedora.',
  },
  {
    title: 'Aprendizagem por meio de músicas',
    description:
      'A musicalidade facilita a escuta ativa, a memorização natural e o envolvimento afetivo durante a rotina em casa ou na escola.',
  },
  {
    title: 'Desenhos animados educativos',
    description:
      'Cenas coloridas, delicadas e adaptadas ao olhar infantil, criadas para manter o foco sem estímulos excessivos.',
  },
  {
    title: 'Atividades divertidas',
    description:
      'Convites práticos à imitação de sons, gestos e expressões que transformam o tempo de tela em troca real com quem acompanha.',
  },
  {
    title: 'Orientações da professora',
    description:
      'Acompanhamento claro para que pais, responsáveis e educadores conduzam cada atividade com segurança e tranquilidade.',
  },
  {
    title: 'Desenvolvido para 2 a 4 anos',
    description:
      'Linguagem, tempo de duração e abordagem pensados especialmente para respeitar o ritmo e a curiosidade dessa faixa etária.',
  },
] as const;

export const FAQ_ITEMS = [
  {
    question: 'Para qual idade o FalaFácil Kids foi desenvolvido?',
    answer:
      'O programa foi criado especialmente para crianças de 2 a 4 anos, considerando a curiosidade natural, a atenção auditiva e o prazer pelas músicas e histórias dessa fase.',
  },
  {
    question: 'Como recebo acesso após a compra?',
    answer:
      'Logo após a confirmação do pagamento pela Kiwify, você recebe as instruções por e-mail para entrar na área de membros exclusiva do FalaFácil Kids e acessar todo o conteúdo digital adquirido pelo celular, tablet ou computador.',
  },
  {
    question: 'Pais e professores conseguem acompanhar facilmente?',
    answer:
      'Sim. O FalaFácil Kids inclui orientações da professora para ajudar pais, responsáveis e educadores a acompanharem as atividades junto com a criança, incentivando a escuta e a participação sem pressão.',
  },
  {
    question: 'O programa substitui acompanhamento clínico ou garante cura de atrasos na fala?',
    answer:
      'Não. O FalaFácil Kids é um recurso educativo e lúdico de estímulo à consciência fonológica e à linguagem infantil. Ele não substitui avaliação médica ou fonoaudiológica e não promete resultados garantidos ou cura de dificuldades de fala.',
  },
  {
    question: 'Posso assistir no celular e no computador?',
    answer:
      'Sim. Tanto a página quanto a área de membros e os players de vídeo são totalmente responsivos para funcionar com conforto em celulares, tablets e computadores, sem necessidade de baixar arquivos.',
  },
  {
    question: 'Como funciona a proteção dos vídeos na área de membros?',
    answer:
      'Os vídeos são exibidos exclusivamente dentro da área protegida por meio de streaming com URLs assinadas e acesso autenticado, sem links diretos para download nem botões de salvamento no player. Nenhuma proteção web consegue bloquear completamente gravações de tela externas em todos os dispositivos, mas adotamos camadas técnicas para resguardar o conteúdo.',
  },
] as const;
