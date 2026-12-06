// Provedor de IA das funções do portal. Ordem de preferência:
// 1) AI Gateway da Vercel com chave própria (AI_GATEWAY_API_KEY);
// 2) AI Gateway com a identidade OIDC do projeto, que a Vercel entrega a cada requisição
//    no cabeçalho x-vercel-oidc-token (ou em VERCEL_OIDC_TOKEN), sem chave guardada;
// 3) OpenAI direta com OPENAI_API_KEY.
// No AI Gateway, o modelo leva o prefixo do provedor (openai/...).
const GATEWAY = 'https://ai-gateway.vercel.sh/v1/responses';

export function provedorIA(req, modelo = 'gpt-6-luna') {
  const oidc = req?.headers?.['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN;
  if (process.env.AI_GATEWAY_API_KEY) return { url: GATEWAY, chave: process.env.AI_GATEWAY_API_KEY, modelo: `openai/${modelo}`, origem: 'gateway' };
  if (oidc) return { url: GATEWAY, chave: oidc, modelo: `openai/${modelo}`, origem: 'oidc' };
  if (process.env.OPENAI_API_KEY) return { url: 'https://api.openai.com/v1/responses', chave: process.env.OPENAI_API_KEY, modelo, origem: 'openai' };
  return null;
}
