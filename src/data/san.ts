// O que o assistente San sabe sobre o portal. Sempre que possível, o texto vem da própria página
// (src/i18n e src/data): mudou a página, mudou a resposta do San.
import { contatoWhatsApp, link, referencias, type Idioma } from './site';
import { destaques } from './destaques';
import { noticias } from './noticias';
import { numerosPesquisa, publicacoes } from './publicacoes';
import { universidade } from './universidade';
import { certificacoes as cert } from './certificacoes';
import { imersao } from '../i18n/imersao';
import { tp } from '../i18n/paginas';
import { politica } from '../i18n/privacidade';
import { radarTextos } from '../i18n/radar';
import { servicos } from '../i18n/servicos';
import { tr } from '../i18n/tr';

export interface Entrada {
  titulo: string;
  url: string;
  /** Palavras que levam a esta entrada, nos três idiomas e sem acento. */
  termos: string;
  resumo: string;
}

/** Limite de cada resumo. Ao mudar o que o San sabe: npm run build && npm run catalogo:san. */
const LIMITE = 950;

export function conhecimentoSan(idioma: Idioma): Entrada[] {
  const im = tr(idioma, imersao);
  const rf = tr(idioma, radarTextos);
  const cn = tr(idioma, servicos);
  const pv = politica[idioma];
  const pal = tp(idioma).palestras;
  const est = tp(idioma).estudantes;
  const nomeImersao = tr(idioma, { pt: 'Imersão gratuita', en: 'Free immersion', es: 'Inmersión gratuita' });
  const termosImersao = 'imersao immersion inmersion professor professores docente docentes teacher teachers';
  const startups = cn.frentes.find((f) => f.id === 'radar-startups')!;

  const entradas: Entrada[] = [
    {
      titulo: tr(idioma, { pt: 'Sobre Sanval Ebert', en: 'About Sanval Ebert', es: 'Sobre Sanval Ebert' }), url: link('sobre', idioma),
      termos: 'biografia perfil trajetoria formacao doutor doutorado coordenador professor docente pesquisador about biography profile who background phd coordinator researcher trayectoria doctor doctorado profesor investigador coordinador',
      resumo: tr(idioma, {
        pt: 'Sanval Ebert é professor, pesquisador e doutor em Difusão do Conhecimento. Na Universidade SENAI CIMATEC, coordena os cursos de Engenharia de Computação e de Ciência de Dados e Inteligência Artificial. Desenvolve produtos tecnológicos e educacionais e acompanha equipes de estudantes como mentor. Em 2026, recebeu o Mentor Award no HackaStone, um dos 19 concedidos no mundo, e foi contemplado no Prêmio Innpulse Bahia, na categoria Educação.',
        en: 'Sanval Ebert is a professor and researcher with a PhD in Knowledge Diffusion. At SENAI CIMATEC University, he coordinates the Computer Engineering and Data Science and Artificial Intelligence programs. He develops technology and education products and mentors student teams. In 2026, he received the Mentor Award at HackaStone, one of 19 granted worldwide, and was recognized in the Innpulse Bahia Award, Education category.',
        es: 'Sanval Ebert es profesor, investigador y doctor en Difusión del Conocimiento. En la Universidad SENAI CIMATEC coordina las carreras de Ingeniería de Computación y de Ciencia de Datos e Inteligencia Artificial. Desarrolla productos tecnológicos y educativos y acompaña a equipos de estudiantes como mentor. En 2026 recibió el Mentor Award en el HackaStone, uno de los 19 otorgados en el mundo, y fue reconocido en el Premio Innpulse Bahia, en la categoría Educación.',
      }),
    },
    {
      titulo: tr(idioma, { pt: 'Pesquisa e publicações', en: 'Research and publications', es: 'Investigación y publicaciones' }), url: `${link('sobre', idioma)}#pesquisa`,
      termos: 'citacao citacoes citado leituras numeros quantas quantos citation citations reads citas lecturas pesquisa pesquisas publicacoes artigos research publications papers inteligencia artificial ia ai educacao education realidade virtual metaverso investigacion investigaciones publicaciones articulos educacion realidad',
      resumo: tr(idioma, {
        pt: 'As pesquisas do portal abordam IA e ambientes de aprendizagem, experiências imersivas, modelagem de dados e formação profissional. O catálogo reúne artigos, capítulos, trabalhos de congresso e preprint, com fontes originais.' + ` São ${publicacoes.length} publicações. Em 27/12/2026, eram ${numerosPesquisa.citacoesScholar} citações no Google Scholar; no ResearchGate, ${numerosPesquisa.citacoesResearchgate} citações e ${numerosPesquisa.leiturasResearchgate.toLocaleString('pt-BR')} leituras.`,
        en: 'The portal’s research covers AI and learning environments, immersive experiences, data modeling and professional training. The catalog includes articles, chapters, conference papers and a preprint, with original sources.' + ` There are ${publicacoes.length} publications. On December 27, 2026, they had ${numerosPesquisa.citacoesScholar} citations on Google Scholar, and ${numerosPesquisa.citacoesResearchgate} citations and ${numerosPesquisa.leiturasResearchgate.toLocaleString('en-US')} reads on ResearchGate.`,
        es: 'Las investigaciones del portal abarcan IA y entornos de aprendizaje, experiencias inmersivas, modelado de datos y formación profesional. El catálogo reúne artículos, capítulos, trabajos de congreso y un preprint, con las fuentes originales.' + ` Son ${publicacoes.length} publicaciones. El 27/12/2026 tenían ${numerosPesquisa.citacoesScholar} citas en Google Scholar y, en ResearchGate, ${numerosPesquisa.citacoesResearchgate} citas y ${numerosPesquisa.leiturasResearchgate.toLocaleString('de-DE')} lecturas.`,
      }),
    },
    {
      titulo: tr(idioma, { pt: 'Resultados dos estudantes', en: 'Student results', es: 'Resultados de los estudiantes' }), url: link('estudantes', idioma),
      termos: 'resultado resultados estudantes alunos equipe premio premios engage agent hackastone hackathon amsterdam amsterda quantumvr safeheight segundo lugar student students achievements results team award awards estudiante estudiantes equipo premio logros',
      resumo: tr(idioma, {
        pt: 'O Engage-Agent, equipe orientada por Sanval Ebert, conquistou o 2º lugar mundial no HackaStone 2026, em Amsterdã, entre 51 universidades e 27 finalistas de 11 países. O projeto acompanha o percurso de aprendizagem e avisa o professor quando há dificuldade. A equipe QuantumVR também esteve entre os 27 finalistas. Resultados como coordenador: o curso de Engenharia de Computação da Universidade SENAI CIMATEC, coordenado por Sanval, tem CPC 5 e é o 4º melhor do Brasil, segundo dados do MEC publicados em 2025.',
        en: 'Engage-Agent, the team mentored by Sanval Ebert, placed second worldwide at HackaStone 2026 in Amsterdam, among 51 universities and 27 finalists from 11 countries. The project follows learning progress and alerts the teacher when a student struggles. The QuantumVR team was also among the 27 finalists. Results as program coordinator: the Computer Engineering program at SENAI CIMATEC University, coordinated by Sanval, has a CPC score of 5 and ranks 4th in Brazil, according to MEC data published in 2025.',
        es: 'Engage-Agent, el equipo con la mentoría de Sanval Ebert, obtuvo el segundo lugar mundial en el HackaStone 2026, en Ámsterdam, entre 51 universidades y 27 finalistas de 11 países. El proyecto acompaña el recorrido de aprendizaje y avisa al docente cuando hay dificultades. El equipo QuantumVR también estuvo entre los 27 finalistas. Resultados como coordinador: la carrera de Ingeniería de Computación de la Universidad SENAI CIMATEC, coordinada por Sanval, tiene CPC 5 y es la 4.ª mejor de Brasil, según datos del MEC publicados en 2025.',
      }),
    },
    {
      titulo: `${nomeImersao}: ${tr(idioma, { pt: 'datas e inscrição', en: 'dates and registration', es: 'fechas e inscripción' })}`, url: link('imersao', idioma),
      termos: `${termosImersao} mentoria aula aulas clase clases class classes data datas dia horario date dates time fecha fechas hora inscricao inscricoes inscrever inscreve participar register registration join sign inscripcion inscribir gratis gratuita free fevereiro february febrero formulario link enlace grupo group whatsapp`,
      resumo: `${im.quando}. ${im.finalTexto} ${im.passos.join(' ')}`,
    },
    {
      titulo: `${nomeImersao}: ${tr(idioma, { pt: 'o que você constrói', en: 'what you build', es: 'qué construye usted' })}`, url: link('imersao', idioma),
      termos: `${termosImersao} aprender aprendo aprende learn learning criar construir build create crear agente agentes agent agents produto produtos product products materiais materials materiales video voz voice carreira career carrera`,
      resumo: `${im.trilhasTexto} ${im.trilhas.flatMap((x) => x.itens).map(([nome, texto]) => `${nome}: ${texto}`).join(' ')}`,
    },
    {
      titulo: `${nomeImersao}: ${tr(idioma, { pt: 'programa das três aulas', en: 'program of the three classes', es: 'programa de las tres clases' })}`, url: link('imersao', idioma),
      termos: `${termosImersao} programa programacao conteudo tema temas aula aulas class classes content topics schedule clase clases contenido program noite noites`,
      resumo: `${im.noitesTexto} ${im.noites.map((n, i) => `${n.dia}, ${23 + i} ${im.mes}, ${n.verbo}: ${n.promessa} (${n.temas})`).join(' ')}`,
    },
    {
      titulo: `${nomeImersao}: ${im.duvidasTitulo.toLowerCase()}`, url: link('imersao', idioma),
      termos: `${termosImersao} duvida duvidas question questions pregunta preguntas substituir substitui replace reemplazar sustituir experiencia experience iniciante beginner custo custa preco pagar cost price pay costo precio link enlace`,
      resumo: im.duvidas.map(([p, r]) => `${p} ${r}`).join(' '),
    },
    {
      titulo: 'Radar de Fomento', url: link('pesquisa', idioma),
      termos: 'radar fomento edital editais chamada chamadas financiamento agencia cnpq capes finep fapesb proposta minuta pesquisador pesquisadores funding call calls grant grants researcher researchers convocatoria convocatorias financiacion investigador investigadores',
      resumo: `${rf.texto} ${rf.aviso} ${rf.etapas.map(([nome, texto]) => `${nome}: ${texto}`).join(' ')}`.replace(/\s+/g, ' '),
    },
    {
      titulo: tr(idioma, { pt: 'Consultoria e Negócios', en: 'Consulting and Business', es: 'Consultoría y Negocios' }), url: link('servicos', idioma),
      termos: 'consultoria consulting negocio negocios business empresa empresas company companies',
      resumo: cn.frentes.map((f) => `${f.nome} (${f.rotulo}): ${f.texto}`).join(' '),
    },
    {
      titulo: startups.nome, url: `${link('servicos', idioma)}#${startups.id}`,
      termos: 'radar startup startups investimento investment inversion edital editais convocatorias calls',
      resumo: `${startups.nome} (${startups.rotulo}): ${startups.texto}`,
    },
    {
      titulo: tr(idioma, { pt: 'Palestras e eventos', en: 'Talks and events', es: 'Charlas y eventos' }), url: link('palestras', idioma),
      termos: 'palestra palestras palestrante evento eventos contratar convidar preco valor agenda disponibilidade talk talks speaker event events hire price availability charla charlas conferencia contratar precio disponibilidad',
      resumo: tr(idioma, {
        pt: 'Sanval faz palestras sobre IA para quem ensina, uso seguro da IA nas empresas, agentes de IA na educação e profissões do futuro. Datas e valores não constam no portal: para falar sobre um evento, converse com Sanval pelo WhatsApp.',
        en: 'Sanval gives talks on AI for those who teach, using AI safely in companies, AI agents in education and the jobs of the future. Dates and prices are not listed on the portal: to discuss an event, contact Sanval on WhatsApp.',
        es: 'Sanval da charlas sobre IA para quienes enseñan, uso seguro de la IA en las empresas, agentes de IA en la educación y profesiones del futuro. Las fechas y los valores no figuran en el portal: para hablar de un evento, contacte a Sanval por WhatsApp.',
      }),
    },
    {
      titulo: tr(idioma, { pt: 'Temas das palestras', en: 'Talk topics', es: 'Temas de las charlas' }), url: link('palestras', idioma),
      termos: 'publico audience empresas companies video youtube workshop workshops mesa mesas',
      resumo: `${pal.temas.map((x) => `${x.titulo} (${x.publico}): ${x.texto}`).join(' ')}`,
    },
    {
      titulo: tr(idioma, { pt: 'Eventos de que Sanval participou', en: 'Events Sanval took part in', es: 'Eventos en los que participó Sanval' }), url: `${link('palestras', idioma)}#historico`,
      termos: 'participou participacao historico security day fieb cognoscere semana computacao',
      resumo: pal.historico.map((x) => `${x.quando}: ${x.nome}. ${x.detalhe}.`).join(' ').replace(/\?\./g, '?'),
    },
    {
      titulo: tr(idioma, { pt: 'Equipes no HackaStone 2026', en: 'Teams at HackaStone 2026', es: 'Equipos en el HackaStone 2026' }), url: link('estudantes', idioma),
      // Os nomes dos estudantes ficam só na página: o San não os repete.
      termos: 'safeheight florida voluntarios',
      resumo: `Engage-Agent. ${est.destaqueTexto} ${est.outros.map((x) => `${x.titulo} (${x.rotulo}): ${x.texto}`).join(' ')} ${est.indicadores.map((x) => `${x.valor} ${x.texto}`).join(' ')}`,
    },
    {
      titulo: tr(idioma, { pt: 'Áreas de atuação de Sanval Ebert', en: 'What Sanval Ebert does', es: 'A qué se dedica Sanval Ebert' }), url: link('sobre', idioma),
      termos: 'atua atuacao trabalha trabalho areas gestao mentoria produtos pos-graduacao works work areas management mentoring graduate trabaja gestion posgrado cisco academy',
      resumo: tr(idioma, {
        pt: 'Gestão acadêmica: cursos de graduação e programas de pós-graduação conectados à indústria, incluindo a coordenação técnica de programas de pós-graduação. Pesquisa aplicada: IA na educação, agentes inteligentes e tecnologias imersivas. Produtos e inovação: soluções tecnológicas e educacionais, do conceito à adoção. Mentoria: equipes premiadas em competições internacionais. Também atua com computação em nuvem e cibersegurança, com Cisco Academy, AWS Academy e Fortinet Academy.',
        en: 'Academic leadership: undergraduate and graduate programs connected to industry, including the technical coordination of graduate programs. Applied research: AI in education, intelligent agents and immersive technologies. Products and innovation: technology and education solutions, from concept to adoption. Mentoring: award-winning teams in international competitions. He also works with cloud computing and cybersecurity, with Cisco Academy, AWS Academy and Fortinet Academy.',
        es: 'Gestión académica: carreras de grado y programas de posgrado conectados con la industria, incluida la coordinación técnica de programas de posgrado. Investigación aplicada: IA en la educación, agentes inteligentes y tecnologías inmersivas. Productos e innovación: soluciones tecnológicas y educativas, del concepto a la adopción. Mentoría: equipos premiados en competencias internacionales. También trabaja con computación en la nube y ciberseguridad, con Cisco Academy, AWS Academy y Fortinet Academy.',
      }),
    },
    {
      titulo: tr(idioma, { pt: 'Perguntas que orientam as pesquisas', en: 'Questions guiding the research', es: 'Preguntas que orientan las investigaciones' }), url: `${link('sobre', idioma)}#linhas`,
      termos: 'linha linhas orientam questoes guiding lines lineas biomedicos biomedical',
      resumo: tr(idioma, {
        pt: 'IA e ambientes de aprendizagem: como integrar IA ao planejamento e ao acompanhamento da aprendizagem? Experiências imersivas: como criar e avaliar experiências que ajudem a compreender conceitos e explorar ambientes? Colaborações e formação: modelagem de dados e sinais biomédicos, além da formação profissional em tecnologia. Os trabalhos se conectam por uma pergunta: como aproximar as possibilidades da tecnologia das necessidades de quem ensina e aprende?',
        en: 'AI and learning environments: how can AI support planning and the understanding of student progress? Immersive experiences: how can we create and evaluate experiences that help people understand concepts and explore environments? Collaboration and training: data modeling and biomedical signals, alongside professional training in technology. The studies share a question: how can technological possibilities meet the needs of teachers and learners?',
        es: 'IA y entornos de aprendizaje: ¿cómo integrar la IA a la planificación y al seguimiento del aprendizaje? Experiencias inmersivas: ¿cómo crear y evaluar experiencias que ayuden a comprender conceptos y explorar entornos? Colaboraciones y formación: modelado de datos y señales biomédicas, además de la formación profesional en tecnología. Los trabajos se conectan por una pregunta: ¿cómo acercar las posibilidades de la tecnología a las necesidades de quienes enseñan y aprenden?',
      }),
    },
    {
      titulo: tr(idioma, { pt: 'Canais e contato de Sanval', en: 'Sanval’s channels and contact', es: 'Canales y contacto de Sanval' }), url: contatoWhatsApp,
      termos: 'canal canais redes sociais linkedin instagram youtube lattes orcid scholar researchgate social channels redes sociales canales',
      resumo: `WhatsApp: +55 71 98555-8490. ${referencias.map((r) => `${r.nome}: ${r.url}`).join(' · ')}`,
    },
    {
      titulo: tr(idioma, { pt: 'Por que Sanval recomenda cada plataforma', en: 'Why Sanval recommends each platform', es: 'Por qué Sanval recomienda cada plataforma' }), url: `${link('dicas', idioma)}#plataformas`,
      termos: 'motivo razao reason razon',
      resumo: noticias.map((n) => `${n.titulo[idioma]}: ${n.porque[idioma]}`).join(' '),
    },
    {
      titulo: tr(idioma, { pt: 'Cursos de graduação que Sanval recomenda', en: 'Degree programs Sanval recommends', es: 'Carreras que Sanval recomienda' }), url: link('dicas', idioma),
      termos: 'dica dicas tips consejos curso cursos course courses graduacao faculdade universidade vestibular computacao degree degrees undergraduate university grado carrera carreras universidad engenharia engineering ingenieria ead online distancia semipresencial senai cimatec recomenda recommend',
      resumo: `${universidade.titulo[idioma]}. ${universidade.nota[idioma]}: ${universidade.cursos.map((c) => `${c.nome[idioma]} (${c.formato[idioma]}, ${c.duracao[idioma]})`).join('; ')}. ${universidade.indicadores.map((x) => `${x.valor}: ${x.texto[idioma]}`).join(' ')} ${universidade.outrosTitulo[idioma]}`,
    },
    {
      titulo: tr(idioma, { pt: 'Plataformas de treinamento que Sanval recomenda', en: 'Training platforms Sanval recommends', es: 'Plataformas de formación que Sanval recomienda' }), url: `${link('dicas', idioma)}#plataformas`,
      termos: 'dica dicas tips consejos curso cursos course courses treinamento treinamentos training formacion plataforma plataformas certificacao certificacoes certification certifications certificacion gratuito gratuitos gratis free estudar study estudiar nuvem cloud nube ciberseguranca cybersecurity ciberseguridad microsoft aws fortinet',
      resumo: noticias.map((n) => `${n.titulo[idioma]}: ${n.resumo[idioma]}`).join(' '),
    },
    {
      titulo: tr(idioma, { pt: 'Certificações Claude que Sanval recomenda', en: 'Claude certifications Sanval recommends', es: 'Certificaciones Claude que Sanval recomienda' }), url: `${link('dicas', idioma)}#certificacoes`,
      termos: 'certificacao certificacoes certification certifications certificacion certificaciones prova exame exam examen claude anthropic associate developer architect mcp agentes agents',
      resumo: `${cert.quemPode[idioma]} ${cert.regra[idioma]} ${cert.itens.map((c) => `${c.nome}: ${c.porque[idioma]}`).join(' ')}`,
    },
    ...destaques.map((d) => ({
      titulo: d.titulo[idioma], url: `${link('sobre', idioma)}#destaques`,
      termos: 'destaque destaques highlight highlights destacado noticia news entrevista interview',
      resumo: `${d.quando[idioma]}. ${d.texto[idioma]}`,
    })),
    ...pv.secoes.map((s) => ({
      titulo: `${tr(idioma, { pt: 'Privacidade dos seus dados', en: 'Privacy of your data', es: 'Privacidad de sus datos' })}: ${s.titulo.toLowerCase()}`, url: link('privacidade', idioma),
      termos: 'privacidade privacy privacidad seguranca security seguridad seguro lgpd meus dados pessoais personal data datos personales telefone numero phone telefono',
      resumo: s.paragrafos.join(' '),
    })),
    ...publicacoes.map((p) => ({
      titulo: p.title, url: p.doi ? `https://doi.org/${p.doi}` : `https://www.researchgate.net/publication/${p.rg}`,
      termos: `${p.title} ${p.authors} ${p.year} ${p.area}`, resumo: `${p.year} · ${p.venue}. ${p.summary[idioma]} ${tr(idioma, { pt: 'Autoria', en: 'Authors', es: 'Autoría' })}: ${p.authors}.`,
    })),
  ];

  // Todo o catálogo vai à IA a cada pergunta: resumos curtos mantêm a resposta rápida e o custo baixo.
  for (const e of entradas) if (e.resumo.length > LIMITE) throw new Error(`San (${idioma}): "${e.titulo}" passa de ${LIMITE} caracteres (${e.resumo.length}).`);
  return entradas;
}
