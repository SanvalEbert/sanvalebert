// Política de Privacidade e Segurança. Cada seção descreve o que o site faz hoje:
// ao mudar um formulário, um fornecedor ou um prazo, atualize os três idiomas e a data da versão.
import type { Idioma } from '../data/site';

export interface SecaoPolitica { titulo: string; paragrafos?: string[]; itens?: string[] }
export interface Politica {
  titulo: string; descricao: string; chamada: string; destaque: string; resumo: string; revisao: string;
  secoes: SecaoPolitica[];
  contatoTitulo: string; contatoTexto: string; contatoBotao: string;
}

export const politica: Record<Idioma, Politica> = {
  pt: {
    titulo: 'Privacidade e Segurança · Sanval Ebert',
    descricao: 'Quais dados o portal de Sanval Ebert usa, para quê, com quem são compartilhados e como pedir acesso, correção ou exclusão, conforme a LGPD.',
    chamada: 'Seus dados,', destaque: 'seu controle.',
    resumo: 'Quais dados este portal usa, para quê, quem os recebe e como você pede acesso, correção ou exclusão.',
    revisao: 'Versão de 27 de dezembro de 2026',
    secoes: [
      { titulo: 'Quem responde pelos seus dados', paragrafos: [
        'Sanval Ebert é o responsável por este portal e pelas decisões sobre os dados tratados nele (o controlador, nos termos da Lei Geral de Proteção de Dados, a LGPD).',
        'O Radar de Fomento é uma plataforma separada, com conta e política de privacidade próprias.',
      ] },
      { titulo: 'Quando você só navega', paragrafos: [
        'A navegação não exige login nem cadastro. O Vercel Web Analytics gera estatísticas agregadas, como páginas acessadas e origem das visitas, sem cookies de identificação. A hospedagem também processa dados técnicos da conexão, como o endereço IP, para manter o site no ar e protegido.',
        'Nas páginas em português, o tradutor para Libras (VLibras) é carregado do servidor do governo federal, que recebe os dados técnicos da conexão.',
      ] },
      { titulo: 'Quando você se inscreve na imersão', itens: [
        'O que pedimos: nome completo, WhatsApp, e-mail, cidade, estado, instituição onde ensina e sua experiência com IA.',
        'O que registramos junto: a origem da visita (por exemplo, o link de uma campanha), o navegador e a edição da imersão.',
        'Para quê: confirmar a inscrição, organizar as aulas, enviar links, materiais e avisos por e-mail e WhatsApp e saber, de forma agregada, de onde vêm as inscrições.',
        'Com base em quê: na autorização que você marca no formulário. Você pode retirá-la quando quiser.',
        'Grupo de WhatsApp: a entrada é opcional. No grupo, seu número fica visível aos participantes.',
        'Não usamos esses dados para divulgar outros cursos ou serviços sem uma nova autorização sua.',
      ] },
      { titulo: 'Quando você conversa com o assistente San', paragrafos: [
        'Sua pergunta e as últimas mensagens da conversa são enviadas ao serviço de inteligência artificial da OpenAI, que gera a resposta. O portal não guarda a conversa. O endereço IP é usado por pouco tempo, para limitar abusos.',
        'Não escreva senhas, documentos ou informações sensíveis, suas ou de estudantes.',
      ] },
      { titulo: 'Quando você chama no WhatsApp', paragrafos: [
        'Os botões "Tenho interesse" e "Solicitar uma proposta" abrem o WhatsApp ou levam ao contato por ele. Você decide o que enviar, e usamos a conversa para responder e preparar a proposta. O aplicativo segue as políticas do próprio WhatsApp.',
      ] },
      { titulo: 'Serviços em teste', paragrafos: [
        'Dois serviços estão em teste, com entrada pela conta Google. O Google informa nome, e-mail e o identificador da conta. Não acessamos Gmail, Drive nem contatos.',
      ], itens: [
        'Registro de interesse: guarda o identificador da conta, o serviço escolhido e a data. O participante consulta e exclui os próprios registros na página de Consultoria e Negócios.',
        'Planejamento da disciplina: guarda nome, e-mail, instituição, WhatsApp (opcional), o contexto da turma e o plano gerado. Na geração automática, os documentos enviados vão para um serviço de inteligência artificial (Anthropic ou OpenAI) e não ficam guardados no portal. Na produção assistida, ficam em armazenamento privado, acessível só à equipe. Não envie dados de estudantes.',
      ] },
      { titulo: 'Quem processa os dados', paragrafos: ['Não vendemos dados. Eles passam por estes fornecedores, cada um na sua função:'], itens: [
        'Vercel: hospedagem, estatísticas de acesso e encaminhamento das perguntas ao serviço de inteligência artificial.',
        'Supabase: banco de dados das inscrições e dos serviços em teste.',
        'OpenAI e Anthropic: inteligência artificial do assistente San e do serviço de planejamento.',
        'Google: entrada nos serviços em teste.',
        'jsDelivr: entrega do código de login, só nos serviços em teste.',
        'WhatsApp: contato e grupo da imersão.',
      ] },
      { titulo: 'Como protegemos', paragrafos: [
        'O site usa conexão segura (HTTPS). As inscrições passam por uma função no servidor, com limite de tentativas, e o acesso ao banco é restrito. As senhas e chaves dos serviços ficam só no servidor.',
        'Nenhuma medida elimina todos os riscos. Se houver um incidente com risco relevante para você, a comunicação seguirá o que a LGPD determina. Alguns fornecedores processam dados fora do Brasil.',
      ] },
      { titulo: 'Por quanto tempo guardamos e quais são os seus direitos', paragrafos: [
        'Guardamos os dados pelo tempo necessário para as finalidades descritas aqui e para cumprir obrigações legais. Depois disso, eles são excluídos.',
        'Pelo canal de contato desta página, você pode confirmar se há dados seus, pedir acesso, correção, portabilidade ou exclusão, retirar a autorização e deixar de receber mensagens. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).',
      ] },
      { titulo: 'Mudanças nesta política', paragrafos: [
        'Quando o portal passar a usar outros dados ou a usá-los de outra forma, esta página será atualizada antes, com nova data.',
      ] },
    ],
    contatoTitulo: 'Dúvidas sobre privacidade?',
    contatoTexto: 'Escreva para pedir informações ou exercer os seus direitos sobre os dados compartilhados com este portal.',
    contatoBotao: 'Entrar em contato pelo WhatsApp',
  },
  en: {
    titulo: 'Privacy and Security · Sanval Ebert',
    descricao: 'Which data Sanval Ebert’s portal uses, what for, who receives it and how to request access, correction or deletion under Brazil’s data protection law (LGPD).',
    chamada: 'Your data,', destaque: 'your choice.',
    resumo: 'Which data this portal uses, what for, who receives it and how you can request access, correction or deletion.',
    revisao: 'Version dated December 27, 2026',
    secoes: [
      { titulo: 'Who is responsible for your data', paragrafos: [
        'Sanval Ebert is responsible for this portal and for decisions about the data it handles (the controller, under Brazil’s General Data Protection Law, the LGPD).',
        'Radar de Fomento is a separate platform, with its own accounts and privacy policy.',
      ] },
      { titulo: 'When you only browse', paragrafos: [
        'Browsing requires no sign-in or registration. Vercel Web Analytics produces aggregated statistics, such as pages viewed and traffic sources, without identifying cookies. Our hosting provider also processes technical connection data, such as the IP address, to run and protect the site.',
        'On the Portuguese pages, the Brazilian Sign Language translator (VLibras) loads from a Brazilian federal government server, which receives technical connection data.',
      ] },
      { titulo: 'When you register for the immersion', itens: [
        'What we ask for: full name, WhatsApp number, email, city, state, the institution where you teach and your experience with AI.',
        'What we record with it: the source of the visit (such as a campaign link), the browser and the immersion edition.',
        'What for: to confirm your registration, organize the classes, send links, materials and announcements by email and WhatsApp, and understand in aggregate where registrations come from.',
        'On what basis: the authorization you tick on the form. You can withdraw it at any time.',
        'WhatsApp group: joining is optional. In the group, your number is visible to its members.',
        'We do not use this data to promote other courses or services without a new authorization from you.',
      ] },
      { titulo: 'When you talk to the San assistant', paragrafos: [
        'Your question and the latest messages in the conversation are sent to OpenAI’s artificial intelligence service, which generates the reply. The portal does not store the conversation. The IP address is used briefly to limit abuse.',
        'Do not enter passwords, documents or sensitive information, whether yours or your students’.',
      ] },
      { titulo: 'When you contact us on WhatsApp', paragrafos: [
        'The interest and proposal buttons open WhatsApp or lead to contact through it. You decide what to send, and we use the conversation to reply and prepare the proposal. The app follows WhatsApp’s own policies.',
      ] },
      { titulo: 'Services in testing', paragrafos: [
        'Two services are in testing, with Google sign-in. Google provides the name, email and account identifier. We do not access Gmail, Drive or contacts.',
      ], itens: [
        'Interest registration: stores the account identifier, the chosen service and the date. Participants view and delete their own records on the Consulting and Business page.',
        'Course planning: stores name, email, institution, WhatsApp (optional), class context and the generated plan. In automatic generation, uploaded documents go to an artificial intelligence service (Anthropic or OpenAI) and are not stored by the portal. In assisted production, they are kept in private storage, accessible only to the team. Do not send student data.',
      ] },
      { titulo: 'Who processes the data', paragrafos: ['We do not sell data. It passes through these providers, each in its own role:'], itens: [
        'Vercel: hosting, usage statistics and routing of questions to the artificial intelligence service.',
        'Supabase: database for registrations and for the services in testing.',
        'OpenAI and Anthropic: artificial intelligence for the San assistant and the planning service.',
        'Google: sign-in to the services in testing.',
        'jsDelivr: delivery of the sign-in code, only in the services in testing.',
        'WhatsApp: contact and the immersion group.',
      ] },
      { titulo: 'How we protect it', paragrafos: [
        'The site uses a secure connection (HTTPS). Registrations go through a server function with a limit on attempts, and access to the database is restricted. Service passwords and keys stay on the server only.',
        'No measure removes every risk. If an incident poses a relevant risk to you, notification will follow the LGPD. Some providers process data outside Brazil.',
      ] },
      { titulo: 'How long we keep it and what your rights are', paragrafos: [
        'We keep data for as long as needed for the purposes described here and to meet legal obligations. After that, it is deleted.',
        'Through the contact channel on this page, you can confirm whether we hold your data, request access, correction, portability or deletion, withdraw your authorization and stop receiving messages. You can also complain to Brazil’s data protection authority (ANPD).',
      ] },
      { titulo: 'Changes to this policy', paragrafos: [
        'Whenever the portal starts using other data, or using it in another way, this page will be updated beforehand, with a new date.',
      ] },
    ],
    contatoTitulo: 'Questions about privacy?',
    contatoTexto: 'Write to request information or exercise your rights over the data shared with this portal.',
    contatoBotao: 'Contact us on WhatsApp',
  },
  es: {
    titulo: 'Privacidad y Seguridad · Sanval Ebert',
    descricao: 'Qué datos usa el portal de Sanval Ebert, para qué, quién los recibe y cómo pedir acceso, corrección o eliminación, conforme a la ley brasileña de protección de datos (LGPD).',
    chamada: 'Sus datos,', destaque: 'su control.',
    resumo: 'Qué datos usa este portal, para qué, quién los recibe y cómo pedir acceso, corrección o eliminación.',
    revisao: 'Versión del 27 de diciembre de 2026',
    secoes: [
      { titulo: 'Quién responde por sus datos', paragrafos: [
        'Sanval Ebert es el responsable de este portal y de las decisiones sobre los datos tratados en él (el controlador, según la Ley General de Protección de Datos de Brasil, la LGPD).',
        'Radar de Fomento es una plataforma separada, con cuenta y política de privacidad propias.',
      ] },
      { titulo: 'Cuando usted solo navega', paragrafos: [
        'La navegación no exige iniciar sesión ni registrarse. Vercel Web Analytics genera estadísticas agregadas, como páginas visitadas y origen de las visitas, sin cookies de identificación. El alojamiento también procesa datos técnicos de la conexión, como la dirección IP, para mantener el sitio activo y protegido.',
        'En las páginas en portugués, el traductor a la lengua de señas brasileña (VLibras) se carga desde un servidor del gobierno federal de Brasil, que recibe los datos técnicos de la conexión.',
      ] },
      { titulo: 'Cuando usted se inscribe en la inmersión', itens: [
        'Qué pedimos: nombre completo, WhatsApp, correo electrónico, ciudad, estado, institución donde enseña y su experiencia con IA.',
        'Qué registramos además: el origen de la visita (por ejemplo, el enlace de una campaña), el navegador y la edición de la inmersión.',
        'Para qué: confirmar la inscripción, organizar las clases, enviar enlaces, materiales y avisos por correo y WhatsApp y saber, de forma agregada, de dónde vienen las inscripciones.',
        'Con qué base: la autorización que usted marca en el formulario. Puede retirarla cuando quiera.',
        'Grupo de WhatsApp: la entrada es opcional. En el grupo, su número queda visible para los participantes.',
        'No usamos estos datos para difundir otros cursos o servicios sin una nueva autorización suya.',
      ] },
      { titulo: 'Cuando usted conversa con el asistente San', paragrafos: [
        'Su pregunta y los últimos mensajes de la conversación se envían al servicio de inteligencia artificial de OpenAI, que genera la respuesta. El portal no guarda la conversación. La dirección IP se usa por poco tiempo, para limitar abusos.',
        'No escriba contraseñas, documentos ni información sensible, suya o de estudiantes.',
      ] },
      { titulo: 'Cuando usted escribe por WhatsApp', paragrafos: [
        'Los botones de interés y de propuesta abren WhatsApp o llevan al contacto por ese medio. Usted decide qué enviar, y usamos la conversación para responder y preparar la propuesta. La aplicación sigue las políticas del propio WhatsApp.',
      ] },
      { titulo: 'Servicios en prueba', paragrafos: [
        'Dos servicios están en prueba, con acceso mediante la cuenta de Google. Google informa nombre, correo electrónico e identificador de la cuenta. No accedemos a Gmail, Drive ni contactos.',
      ], itens: [
        'Registro de interés: guarda el identificador de la cuenta, el servicio elegido y la fecha. El participante consulta y elimina sus propios registros en la página de Consultoría y Negocios.',
        'Planificación de la asignatura: guarda nombre, correo, institución, WhatsApp (opcional), el contexto del grupo y el plan generado. En la generación automática, los documentos enviados van a un servicio de inteligencia artificial (Anthropic u OpenAI) y no se guardan en el portal. En la producción asistida, quedan en un almacenamiento privado, accesible solo al equipo. No envíe datos de estudiantes.',
      ] },
      { titulo: 'Quién procesa los datos', paragrafos: ['No vendemos datos. Pasan por estos proveedores, cada uno en su función:'], itens: [
        'Vercel: alojamiento, estadísticas de acceso y envío de las preguntas al servicio de inteligencia artificial.',
        'Supabase: base de datos de las inscripciones y de los servicios en prueba.',
        'OpenAI y Anthropic: inteligencia artificial del asistente San y del servicio de planificación.',
        'Google: acceso a los servicios en prueba.',
        'jsDelivr: entrega del código de acceso, solo en los servicios en prueba.',
        'WhatsApp: contacto y grupo de la inmersión.',
      ] },
      { titulo: 'Cómo los protegemos', paragrafos: [
        'El sitio usa conexión segura (HTTPS). Las inscripciones pasan por una función en el servidor, con límite de intentos, y el acceso a la base de datos es restringido. Las contraseñas y claves de los servicios quedan solo en el servidor.',
        'Ninguna medida elimina todos los riesgos. Si hay un incidente con riesgo relevante para usted, la comunicación seguirá lo que determina la LGPD. Algunos proveedores procesan datos fuera de Brasil.',
      ] },
      { titulo: 'Cuánto tiempo los guardamos y cuáles son sus derechos', paragrafos: [
        'Guardamos los datos durante el tiempo necesario para las finalidades descritas aquí y para cumplir obligaciones legales. Después, se eliminan.',
        'Por el canal de contacto de esta página, usted puede confirmar si hay datos suyos, pedir acceso, corrección, portabilidad o eliminación, retirar la autorización y dejar de recibir mensajes. También puede reclamar ante la autoridad brasileña de protección de datos (ANPD).',
      ] },
      { titulo: 'Cambios en esta política', paragrafos: [
        'Cuando el portal pase a usar otros datos o a usarlos de otra forma, esta página se actualizará antes, con nueva fecha.',
      ] },
    ],
    contatoTitulo: '¿Dudas sobre privacidad?',
    contatoTexto: 'Escriba para pedir información o ejercer sus derechos sobre los datos compartidos con este portal.',
    contatoBotao: 'Contactar por WhatsApp',
  },
};
