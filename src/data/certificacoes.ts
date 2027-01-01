// Certificações indicadas na página Dicas e treinamentos.
// Regras de inscrição: https://anthropic-partners.skilljar.com/page/faq-certifications (lidas em 01/01/2027).
import type { Idioma } from './site';

type Texto = Record<Idioma, string>;
interface Curso { nome: string; url: string }

export interface Certificacao {
  nome: string;
  temas: Texto;
  porque: Texto;
  problema: Texto;
  preparo: Curso[];
}

const pagina = 'https://anthropic-partners.skilljar.com/page/partner-certifications';
const curso = (nome: string, rota: string): Curso => ({ nome, url: `https://academy.claude.com/courses/${rota}` });

export const certificacoes = {
  titulo: { pt: 'Certificações Claude', en: 'Claude certifications', es: 'Certificaciones Claude' } as Texto,
  recomendo: { pt: 'que eu recomendo', en: 'I recommend', es: 'que yo recomiendo' } as Texto,
  resumo: {
    pt: 'Escolha uma certificação para ver por que recomendo, que problema ela ajuda a resolver e como se preparar.',
    en: 'Choose a certification to see why I recommend it, which problem it helps solve and how to prepare.',
    es: 'Elija una certificación para ver por qué la recomiendo, qué problema ayuda a resolver y cómo prepararse.',
  } as Texto,
  cursosCurto: {
    pt: 'Os cursos de preparação são gratuitos e abertos.',
    en: 'The preparation courses are free and open.',
    es: 'Los cursos de preparación son gratuitos y abiertos.',
  } as Texto,
  fechar: { pt: 'Fechar', en: 'Close', es: 'Cerrar' } as Texto,
  cursos: {
    pt: 'A prova é em inglês. Os cursos de preparação são gratuitos, também em inglês.',
    en: 'The exam is in English. The preparation courses are free, also in English.',
    es: 'El examen es en inglés. Los cursos de preparación son gratuitos, también en inglés.',
  } as Texto,
  // quemPode e regra não aparecem na página: o assistente San usa para responder a quem perguntar.
  quemPode: { pt: 'Quem pode fazer a prova:', en: 'Who can take the exam:', es: 'Quién puede hacer el examen:' } as Texto,
  regra: {
    pt: 'hoje, só quem trabalha em uma empresa da rede de parceiros do Claude. A prova é em inglês. Os cursos de preparação são gratuitos, também em inglês, e ajudam mesmo quem ainda não pode fazer a prova.',
    en: 'for now, only people who work at a company in the Claude Partner Network. The exam is in English. The preparation courses are free, also in English, and help even those who cannot take the exam yet.',
    es: 'hoy, solo quienes trabajan en una empresa de la red de socios de Claude. El examen es en inglés. Los cursos de preparación son gratuitos, también en inglés, y ayudan incluso a quienes todavía no pueden hacer el examen.',
  } as Texto,
  regrasLink: { pt: 'Veja as regras oficiais', en: 'See the official rules', es: 'Vea las reglas oficiales' } as Texto,
  regrasUrl: 'https://anthropic-partners.skilljar.com/page/faq-certifications',
  problema: { pt: 'O problema', en: 'The problem', es: 'El problema' } as Texto,
  preparo: { pt: 'Como se preparar', en: 'How to prepare', es: 'Cómo prepararse' } as Texto,
  conhecer: { pt: 'Certificação', en: 'Certification:', es: 'Certificación' } as Texto,
  url: pagina,
  itens: [
    {
      nome: 'Claude Certified Associate',
      temas: { pt: 'Uso no dia a dia · Análise · Escrita', en: 'Everyday use · Analysis · Writing', es: 'Uso diario · Análisis · Escritura' },
      porque: {
        pt: 'É o ponto de partida para quem quer resolver tarefas do trabalho com o Claude, sem programar. Você aprende a pedir bem e a avaliar a resposta.',
        en: 'It is the starting point for those who want to handle work tasks with Claude, without coding. You learn to ask well and to assess the answer.',
        es: 'Es el punto de partida para quien quiere resolver tareas del trabajo con Claude, sin programar. Usted aprende a pedir bien y a evaluar la respuesta.',
      },
      problema: { pt: 'Tarefas repetidas que ainda tomam o seu dia.', en: 'Repeated tasks that still take up your day.', es: 'Tareas repetidas que todavía ocupan su día.' },
      preparo: [curso('Claude 101', 'claude-101'), curso('AI capabilities and limitations', 'ai-capabilities-and-limitations')],
    },
    {
      nome: 'Claude Certified Developer',
      temas: { pt: 'API · Ferramentas · Testes', en: 'API · Tools · Testing', es: 'API · Herramientas · Pruebas' },
      porque: {
        pt: 'É para quem programa e quer colocar o Claude dentro de uma aplicação. Você aprende a dar ferramentas ao modelo e a medir se ele acerta.',
        en: 'It is for those who code and want to put Claude inside an application. You learn to give the model tools and to measure whether it gets things right.',
        es: 'Es para quien programa y quiere poner Claude dentro de una aplicación. Usted aprende a darle herramientas al modelo y a medir si acierta.',
      },
      problema: { pt: 'Documentos sem padrão ou revisão de código parada na fila.', en: 'Documents with no standard format, or code reviews stuck in the queue.', es: 'Documentos sin un formato común o revisiones de código detenidas en la fila.' },
      preparo: [curso('Claude Platform 101', 'claude-platform-101'), curso('Tool use with the Messages API', 'tool-use-with-the-messages-api'), curso('Introduction to evals', 'introduction-to-evals')],
    },
    {
      nome: 'Claude Certified Architect',
      temas: { pt: 'Agentes · MCP · Projeto da solução', en: 'Agents · MCP · Solution design', es: 'Agentes · MCP · Diseño de la solución' },
      porque: {
        pt: 'É para quem desenha a solução inteira. Você aprende a decidir quais ferramentas o agente usa, quando ele para e quando chama uma pessoa.',
        en: 'It is for those who design the whole solution. You learn to decide which tools the agent uses, when it stops and when it calls a person.',
        es: 'Es para quien diseña la solución completa. Usted aprende a decidir qué herramientas usa el agente, cuándo se detiene y cuándo llama a una persona.',
      },
      problema: { pt: 'Um atendimento que não dá conta ou uma pesquisa espalhada em muitas fontes.', en: 'A support service that cannot keep up, or research scattered across many sources.', es: 'Una atención que no da abasto o una investigación repartida en muchas fuentes.' },
      preparo: [curso('Build an MCP server', 'build-an-mcp-server'), curso('Introduction to subagents', 'introduction-to-subagents'), curso('Give Claude the right context', 'give-claude-the-right-context')],
    },
  ] as Certificacao[],
};
