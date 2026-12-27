// Política de Privacidade e Segurança, escrita para quem usa o site: o que é pedido, para quê e quais são os direitos.
// Não cita fornecedores nem serviços em teste; o aviso do teste de planejamento fica no próprio formulário (FluxoPlanejamento).
// Ao mudar um formulário, um uso ou um prazo, atualize os três idiomas e a data da versão.
import type { Idioma } from '../data/site';

export interface SecaoPolitica { titulo: string; paragrafos: string[] }
export interface Politica {
  titulo: string; descricao: string; chamada: string; destaque: string; resumo: string; revisao: string;
  secoes: SecaoPolitica[];
  contatoTitulo: string; contatoTexto: string; contatoBotao: string;
}

export const politica: Record<Idioma, Politica> = {
  pt: {
    titulo: 'Privacidade e Segurança · Sanval Ebert',
    descricao: 'Quais dados pedimos, para que usamos, como protegemos e como você pede acesso, correção ou exclusão.',
    chamada: 'Seus dados,', destaque: 'seu controle.',
    resumo: 'Quais dados pedimos, para que usamos, como protegemos e como você pede acesso, correção ou exclusão.',
    revisao: 'Versão de 27 de dezembro de 2026',
    secoes: [
      { titulo: 'Quais dados pedimos', paragrafos: [
        'Você navega pelo site sem login e sem cadastro. As estatísticas de visita são agregadas e não identificam você.',
        'Na inscrição da imersão, pedimos nome, WhatsApp, e-mail, cidade, estado, instituição onde ensina e sua experiência com IA. Registramos também por qual link você chegou e o navegador usado.',
      ] },
      { titulo: 'Para que usamos', paragrafos: [
        'Para confirmar a sua inscrição, organizar as aulas, enviar links, materiais e avisos da imersão e responder ao seu contato.',
        'Esse uso depende da autorização que você marca no formulário. Não usamos os seus dados para divulgar outros cursos ou serviços sem uma nova autorização.',
      ] },
      { titulo: 'Com quem compartilhamos', paragrafos: [
        'Não vendemos os seus dados. Eles são compartilhados só com empresas contratadas para o site funcionar, como hospedagem, banco de dados e inteligência artificial. Algumas ficam fora do Brasil.',
        'O grupo de WhatsApp é opcional. Se você entrar, os participantes veem o seu número.',
      ] },
      { titulo: 'Como protegemos', paragrafos: [
        'O site usa conexão segura (HTTPS), e o acesso às inscrições é restrito. Se houver um incidente com risco relevante para você, você será avisado.',
        'A conversa com o assistente San não fica guardada no portal. Mesmo assim, não escreva nela senhas, documentos ou dados de estudantes.',
      ] },
      { titulo: 'Por quanto tempo guardamos', paragrafos: [
        'Os dados da sua inscrição ficam guardados por até 6 meses depois da imersão, ou seja, até 25 de agosto de 2027. Depois disso, são excluídos, a não ser que a lei exija guardar algum deles por mais tempo.',
        'Outros dados, como os de um contato, ficam só pelo tempo necessário para atender você. Você pode pedir a exclusão a qualquer momento.',
      ] },
      { titulo: 'Quais são os seus direitos', paragrafos: [
        'Você pode saber quais dados seus temos, corrigir, receber uma cópia, pedir a exclusão, retirar a autorização e deixar de receber mensagens. Basta escrever para o contato desta página.',
        'Sanval Ebert é o responsável pelos dados deste site, conforme a Lei Geral de Proteção de Dados (LGPD). Você também pode recorrer à Autoridade Nacional de Proteção de Dados (ANPD).',
      ] },
    ],
    contatoTitulo: 'Dúvidas sobre privacidade?',
    contatoTexto: 'Escreva para pedir informações ou exercer os seus direitos sobre os dados compartilhados com este portal.',
    contatoBotao: 'Entrar em contato pelo WhatsApp',
  },
  en: {
    titulo: 'Privacy and Security · Sanval Ebert',
    descricao: 'What data we ask for, what we use it for, how we protect it and how you request access, correction or deletion.',
    chamada: 'Your data,', destaque: 'your choice.',
    resumo: 'What data we ask for, what we use it for, how we protect it and how you request access, correction or deletion.',
    revisao: 'Version dated December 27, 2026',
    secoes: [
      { titulo: 'What data we ask for', paragrafos: [
        'You can browse the site without signing in or registering. Visit statistics are aggregated and do not identify you.',
        'When you register for the immersion, we ask for your name, WhatsApp number, email, city, state, the institution where you teach and your experience with AI. We also record which link brought you here and the browser you used.',
      ] },
      { titulo: 'What we use it for', paragrafos: [
        'To confirm your registration, organize the classes, send links, materials and announcements about the immersion, and reply when you contact us.',
        'This use depends on the authorization you tick on the form. We do not use your data to promote other courses or services without a new authorization.',
      ] },
      { titulo: 'Who we share it with', paragrafos: [
        'We do not sell your data. It is shared only with companies hired to run the site, such as hosting, database and artificial intelligence providers. Some are outside Brazil.',
        'The WhatsApp group is optional. If you join, its members can see your number.',
      ] },
      { titulo: 'How we protect it', paragrafos: [
        'The site uses a secure connection (HTTPS), and access to registrations is restricted. If an incident poses a relevant risk to you, you will be notified.',
        'Conversations with the San assistant are not stored on the portal. Even so, do not enter passwords, documents or student data.',
      ] },
      { titulo: 'How long we keep it', paragrafos: [
        'Your registration data is kept for up to 6 months after the immersion, that is, until August 25, 2027. After that, it is deleted, unless the law requires any of it to be kept longer.',
        'Other data, such as from a contact message, is kept only as long as needed to help you. You can request deletion at any time.',
      ] },
      { titulo: 'What your rights are', paragrafos: [
        'You can find out what data we hold about you, correct it, receive a copy, request deletion, withdraw your authorization and stop receiving messages. Just write to the contact on this page.',
        'Sanval Ebert is responsible for the data on this site, under Brazil’s General Data Protection Law (LGPD). You can also contact Brazil’s data protection authority (ANPD).',
      ] },
    ],
    contatoTitulo: 'Questions about privacy?',
    contatoTexto: 'Write to request information or exercise your rights over the data shared with this portal.',
    contatoBotao: 'Contact us on WhatsApp',
  },
  es: {
    titulo: 'Privacidad y Seguridad · Sanval Ebert',
    descricao: 'Qué datos pedimos, para qué los usamos, cómo los protegemos y cómo pedir acceso, corrección o eliminación.',
    chamada: 'Sus datos,', destaque: 'su control.',
    resumo: 'Qué datos pedimos, para qué los usamos, cómo los protegemos y cómo pedir acceso, corrección o eliminación.',
    revisao: 'Versión del 27 de diciembre de 2026',
    secoes: [
      { titulo: 'Qué datos pedimos', paragrafos: [
        'Usted navega por el sitio sin iniciar sesión ni registrarse. Las estadísticas de visita son agregadas y no lo identifican.',
        'En la inscripción a la inmersión, pedimos nombre, WhatsApp, correo electrónico, ciudad, estado, institución donde enseña y su experiencia con IA. También registramos por qué enlace llegó y el navegador utilizado.',
      ] },
      { titulo: 'Para qué los usamos', paragrafos: [
        'Para confirmar su inscripción, organizar las clases, enviar enlaces, materiales y avisos de la inmersión y responder a su contacto.',
        'Este uso depende de la autorización que usted marca en el formulario. No usamos sus datos para difundir otros cursos o servicios sin una nueva autorización.',
      ] },
      { titulo: 'Con quién los compartimos', paragrafos: [
        'No vendemos sus datos. Se comparten solo con empresas contratadas para que el sitio funcione, como alojamiento, base de datos e inteligencia artificial. Algunas están fuera de Brasil.',
        'El grupo de WhatsApp es opcional. Si usted entra, los participantes ven su número.',
      ] },
      { titulo: 'Cómo los protegemos', paragrafos: [
        'El sitio usa conexión segura (HTTPS), y el acceso a las inscripciones es restringido. Si hay un incidente con riesgo relevante para usted, se le avisará.',
        'La conversación con el asistente San no se guarda en el portal. Aun así, no escriba en ella contraseñas, documentos ni datos de estudiantes.',
      ] },
      { titulo: 'Cuánto tiempo los guardamos', paragrafos: [
        'Los datos de su inscripción se guardan hasta 6 meses después de la inmersión, es decir, hasta el 25 de agosto de 2027. Después se eliminan, salvo que la ley exija conservar alguno por más tiempo.',
        'Otros datos, como los de un contacto, se guardan solo el tiempo necesario para atenderle. Puede pedir la eliminación en cualquier momento.',
      ] },
      { titulo: 'Cuáles son sus derechos', paragrafos: [
        'Usted puede saber qué datos suyos tenemos, corregirlos, recibir una copia, pedir su eliminación, retirar la autorización y dejar de recibir mensajes. Basta con escribir al contacto de esta página.',
        'Sanval Ebert es el responsable de los datos de este sitio, conforme a la Ley General de Protección de Datos de Brasil (LGPD). También puede recurrir a la autoridad brasileña de protección de datos (ANPD).',
      ] },
    ],
    contatoTitulo: '¿Dudas sobre privacidad?',
    contatoTexto: 'Escriba para pedir información o ejercer sus derechos sobre los datos compartidos con este portal.',
    contatoBotao: 'Contactar por WhatsApp',
  },
};
