export const defaultSettings = {
  brand: "Raquel Graffin",
  subtitle: "Engenharia & Consultoria Ambiental",
  name: "Raquel de Moraes Graffin",
  headline:
    "Engenharia ambiental com responsabilidade, conhecimento e propósito.",
  introduction:
    "Soluções técnicas em engenharia florestal e consultoria ambiental para propriedades rurais, empresas, empreendimentos e instituições públicas.",
  about:
    "Raquel de Moraes Graffin é engenheira florestal e mestre. Sua atuação em consultoria ambiental abrange planejamento, avaliação técnica e projetos para contextos rurais e urbanos.",
  logo: "",
  portrait: "",
  email: "",
  whatsapp: "",
  instagram: "",
  linkedin: "",
  retention_days: 365,
};
export type Settings = typeof defaultSettings;
export type Service = {
  slug: string;
  title: string;
  icon: string;
  summary: string;
  purpose: string;
  audience: string;
  benefits: string[];
  seo_title?: string | null;
  seo_description?: string | null;
  sort_order: number;
};

const services = [
  [
    "licenciamento-ambiental",
    "Licenciamento ambiental",
    "clipboard",
    "Orientação técnica para planejar e instruir processos de licenciamento ambiental.",
    "Identificar estudos e documentos pertinentes ao empreendimento e organizar as informações para avaliação do órgão responsável.",
    "Proprietários rurais, empresas, indústrias, construtoras e empreendedores.",
    [
      "Clareza sobre os documentos necessários",
      "Planejamento de etapas e prazos",
      "Registro organizado das informações do empreendimento",
    ],
  ],
  [
    "pericia-ambiental",
    "Perícia ambiental",
    "search",
    "Análise técnica de aspectos ambientais para esclarecer fatos e caracterizar ocorrências.",
    "Organizar evidências e avaliar condições ambientais relevantes ao objeto da análise.",
    "Pessoas físicas, empresas, escritórios jurídicos e órgãos públicos.",
    [
      "Sistematização de evidências",
      "Fundamentação das conclusões técnicas",
      "Material de apoio à tomada de decisão",
    ],
  ],
  [
    "auditoria-ambiental",
    "Auditoria ambiental",
    "shield",
    "Avaliação de práticas e processos com referência à família de normas ISO 14000.",
    "Mapear práticas de gestão ambiental, evidências e oportunidades de melhoria conforme o escopo acertado.",
    "Indústrias, cooperativas e organizações com sistemas de gestão ambiental.",
    [
      "Identificação de pontos de melhoria",
      "Organização das evidências de gestão",
      "Apoio ao planejamento de ações corretivas",
    ],
  ],
  [
    "restauracao-ambiental",
    "Restauração ambiental",
    "sprout",
    "Projetos para restabelecer processos ecológicos em áreas alteradas.",
    "Avaliar o contexto da área e propor estratégias de restauração e acompanhamento coerentes com seus objetivos.",
    "Proprietários rurais, empresas, prefeituras e instituições.",
    [
      "Estratégias adequadas ao diagnóstico",
      "Definição de indicadores de acompanhamento",
      "Planejamento da implantação e manutenção",
    ],
  ],
  [
    "laudos-tecnicos-ambientais",
    "Laudos técnicos ambientais",
    "file",
    "Documentação técnica fundamentada em vistoria, análise e registro das condições ambientais.",
    "Consolidar observações, métodos e resultados em um documento técnico adequado à necessidade apresentada.",
    "Proprietários, condomínios, empreendimentos e instituições públicas.",
    [
      "Registro rastreável das observações",
      "Comunicação clara dos resultados",
      "Suporte para decisões e encaminhamentos",
    ],
  ],
  [
    "paisagismo",
    "Paisagismo",
    "flower",
    "Planejamento de áreas livres com atenção ao uso, à vegetação e à manutenção.",
    "Organizar plantas e espaços de acordo com as condições do local e as necessidades de uso.",
    "Proprietários, condomínios, construtoras e instituições.",
    [
      "Compatibilidade com as condições do local",
      "Previsão de necessidades de manutenção",
      "Melhor aproveitamento dos espaços",
    ],
  ],
  [
    "urbanismo",
    "Urbanismo",
    "building",
    "Apoio técnico ambiental para o planejamento e a qualificação de espaços urbanos.",
    "Integrar aspectos ambientais ao diagnóstico e ao planejamento de áreas e intervenções urbanas.",
    "Prefeituras, incorporadoras e equipes de planejamento.",
    [
      "Leitura integrada do espaço urbano",
      "Identificação de condicionantes ambientais",
      "Subsídios para priorizar intervenções",
    ],
  ],
  [
    "arborizacao",
    "Arborização",
    "tree",
    "Planejamento e avaliação técnica da vegetação arbórea em espaços urbanos e institucionais.",
    "Analisar as condições de implantação e convivência da arborização com a infraestrutura e o uso do espaço.",
    "Prefeituras, condomínios, empresas e proprietários urbanos.",
    [
      "Espécies e áreas de plantio avaliadas em conjunto",
      "Planejamento de manejo",
      "Identificação de interferências com infraestrutura",
    ],
  ],
  [
    "prad",
    "PRAD",
    "mountain",
    "Plano de Recuperação de Áreas Degradadas com diagnóstico e medidas de recuperação.",
    "Estruturar ações de recuperação com etapas, métodos e acompanhamento alinhados às condições e aos objetivos da área.",
    "Proprietários rurais, empreendimentos e órgãos públicos.",
    [
      "Planejamento das etapas de recuperação",
      "Indicadores para acompanhar a evolução",
      "Organização das informações técnicas",
    ],
  ],
  [
    "car",
    "Cadastro Ambiental Rural",
    "map",
    "Apoio técnico na organização das informações ambientais do imóvel rural para o CAR.",
    "Analisar documentos e informações espaciais que auxiliam o cadastro ou a revisão dos dados do imóvel.",
    "Produtores rurais, proprietários e possuidores de imóveis rurais.",
    [
      "Organização da documentação do imóvel",
      "Revisão das informações espaciais",
      "Identificação de dados que precisam ser complementados",
    ],
  ],
] as const;

export const initialServices: Service[] = services.map(
  ([slug, title, icon, summary, purpose, audience, benefits], sort_order) => ({
    slug,
    title,
    icon,
    summary,
    purpose,
    audience,
    benefits: [...benefits],
    sort_order,
  }),
);

export const audiences = [
  [
    "Propriedades rurais",
    "Produtores, proprietários de terras e cooperativas.",
  ],
  [
    "Empresas e indústrias",
    "Empresas de energia, indústrias e equipes de sustentabilidade.",
  ],
  [
    "Empreendimentos",
    "Construtoras, incorporadoras, condomínios e proprietários urbanos.",
  ],
  ["Setor público", "Prefeituras, órgãos públicos e instituições."],
] as const;
