# Assistente San com Claude

O componente `src/components/San.astro` é exibido em todas as páginas do portal em português, inglês e espanhol. Preserva o avatar 3D de `public/images/san-avatar-3d.webp`, a navegação acessível e os links oficiais do catálogo.

## O que o San sabe

O San não lê as páginas sozinho: responde a partir de `src/data/san.ts`. Os textos vêm dos mesmos arquivos das páginas (`src/i18n` e `src/data`), então uma mudança na imersão, no Radar de Fomento, em Consultoria, nas Dicas ou na Privacidade chega ao San na publicação seguinte. Sobre, Resultados e Palestras têm um resumo escrito no próprio arquivo: ao mudar essas páginas, revise o resumo. Página nova pede uma entrada nova, e `tests/san-conhecimento.spec.ts` falha se um caminho da abertura ficar sem resposta.

## Arquitetura de baixo custo

- O site Astro continua inteiramente estático.
- `api/chat.js` é uma função HTTP da Vercel executada somente quando há uma pergunta.
- O navegador envia só a pergunta (até 500 caracteres), o idioma e um histórico curto. A IA recebe do servidor todo o conteúdo do site naquele idioma (`api/_catalogo-san.js`) e devolve também as páginas que usou, mostradas como links.
- Perguntas de fora do site são recusadas com educação, com a indicação do que o San pode responder.
- `api/_catalogo-san.js` é gerado das páginas: ao mudar um texto que o San usa, rode `npm run build && npm run catalogo:san`. A publicação falha se ele estiver diferente do site.
- A função chama a **API do Claude** (Messages) pelo servidor com `ANTHROPIC_API_KEY`, a mesma chave do planejamento, usando `claude-opus-5-6` com esforço `low` e `max_tokens=2000`, que inclui o raciocínio. A variável `CLAUDE_MODELO_SAN` troca o modelo. Sem essa chave, usa o AI Gateway ou a OpenAI (`api/_ia.js`).
- O modelo recebe o conteúdo do portal (cerca de 20 mil caracteres, com cache de 5 minutos) e orientação para não inventar fatos. A interface mostra links oficiais separados da resposta.
- Contato, saudações e agradecimentos são atendidos localmente para economizar tokens.
- Em falta de chave, erro, falta de rede ou tempo esgotado, o catálogo local continua disponível.
- Perguntas e respostas não são persistidas pelo projeto; o histórico da interface permanece apenas na memória da página.

## Configuração necessária (nunca commitar chave)

1. No [Console da Anthropic](https://platform.claude.com/), crie uma chave de API e confira o saldo de créditos.
2. Na **Vercel**, no projeto `sanvalebert` → **Settings → Environment Variables**, cadastre `ANTHROPIC_API_KEY` como segredo, em Preview e Production.
3. Publique uma nova versão para carregar a variável. Nunca use prefixo `PUBLIC_` ou `VITE_` e nunca coloque a chave em HTML, JavaScript cliente, GitHub ou conversas.
4. Defina um limite de gasto no Console da Anthropic.
5. Teste uma pergunta no site publicado. Sem nenhuma chave, a rota responde 503; quando o provedor falha, responde 502 e o log da Vercel traz a origem e o código (`San: anthropic respondeu 401.`).

> O site local `astro preview` serve as páginas estáticas, mas não executa a função Vercel. O modo fallback funciona localmente; o endpoint de IA precisa de implantação na Vercel para o teste real.

## Controles e ressalvas

- Origem de navegador deve coincidir com a hospedagem.
- Tamanho de requisição limitado, timeout de 15 segundos no provedor e de 16 segundos no cliente.
- Limite por IP no Firewall da Vercel, para todas as instâncias: 20 consultas a cada 10 minutos em `/api/chat`. Acima disso, a página mostra o texto pronto do catálogo. Ajuste em **Firewall → Rules** no projeto da Vercel. O contador é por região, e o plano gratuito aceita uma regra desse tipo por projeto.
- Dentro da função, segue o limite de 12 consultas por minuto e por IP em cada instância.
- O teto de `max_tokens` reduz o custo por chamada, **não estabelece limite rígido de gastos mensais**. Acompanhe o faturamento e defina alertas ou limites disponíveis em sua conta.
- A base de conhecimento é o catálogo do site, não a internet em tempo real. Para melhorar a cobertura, adicione conteúdo factual às páginas e ao catálogo antes de esperar novas respostas.

## Testes

- `node --test tests/api.test.mjs`: testes de contrato sem chamada real ao provedor.
- `tests/san-ai.spec.ts`: simulação da resposta da API e fallback no navegador.
- `npm test`: tipos, build, links, API, navegador e acessibilidade, com Node.js 24.

## Teste depois de mudar a chave ou o modelo

Toda alteração de variáveis na Vercel exige **nova implantação**; as anteriores não recebem a variável.

Valide na URL de preview, antes de integrar à `main`:

1. Confirme que o campo de variáveis da Vercel mostra `ANTHROPIC_API_KEY` como **Secret**, nos escopos Production e Preview, sem mostrar o valor.
2. Pergunte “Quais são as pesquisas de Sanval em IA?” e verifique uma resposta contextualizada, com links para fontes do portal.
3. Pergunte “Quero o contato do professor Saval” e confira se o WhatsApp oficial é fornecido.
4. Faça uma pergunta sem suporte no conteúdo e verifique se o assistente não inventa uma resposta.
5. Se a rota de IA retornar 503/502, verificar o status de créditos e permissões no Console da Anthropic e os logs da função na Vercel, sem expor a chave.

O registro de testes automatizados simula o provedor, portanto não substitui o teste real com a chave de API configurada.

## UX final: convite do San

O launcher fixo agora fica no canto inferior direito, com avatar 3D em moldura circular e convite **“Pergunte ao San”** / **“Ask San”**. No desktop, a descrição curta diz “Imersão, pesquisas, cursos e contato”. Os controles de navegação da página ficam do lado esquerdo para evitar sobreposição. Em telas pequenas o convite se adapta e o diálogo de conversa cabe no viewport. Sem animações obrigatórias para quem prefere movimento reduzido.

## Estatísticas privadas de visitantes (Vercel Web Analytics)

- O layout comum inclui o script Vercel `/_vercel/insights/script.js` para registrar visualizações e visitantes de modo agregado, sem contador público.
- **É necessário habilitar Web Analytics** no projeto `sanvalebert` na Vercel: projeto → **Analytics → Enable**. A ativação acrescenta rotas de coleta na implantação **seguinte**, portanto faça novo deploy após habilitar.
- No painel Web Analytics, consultar **Visitors**, **Page Views**, **Countries**, **Referrers** e **Pages**. A origem geográfica representa país/região agregados, não identificação pessoal ou endereço exato.
- Não são instalados cookies de rastreamento pela integração. O visitante único é uma estimativa e a identificação de visitas não persiste entre dias.
- No plano Hobby há até 50.000 eventos/mês e relatório mensal, conforme https://vercel.com/docs/analytics/limits-and-pricing. O recurso é separado dos custos da API de IA.
- Se o painel permanecer vazio, verificar se está habilitado e se a implantação posterior está publicada. Em Network, confirmar o carregamento do script e os eventos na rota de coleta.

