# Firmo

Rotina de estudos gamificada: cronograma semanal, XP, níveis, sequência de dias, desafios diários, missões semanais, medalhas e gráfico de evolução.

- App: https://joaovitortolentino.github.io/firmo/
- Front-end: HTML/CSS/JS puro, PWA (instalável no iPhone pela opção "Adicionar à Tela de Início" do Safari).
- Desafios diários ligados à rotina: além de "Feche o dia", 2 desafios complementares das disciplinas do dia, escolhidos pelo tipo de estudo (programação, idiomas, exatas, redação, design/audiovisual, música, humanas, saúde, direito/concursos, negócios, leitura). O usuário marca quando cumprir. Dias anteriores a 30/11/2026 seguem a regra antiga.
- Livro é opcional (Ajustes > Livro): ligado, aparecem a aba Leitura, os desafios de capítulo e página e as medalhas de leitura.
- Cada usuário monta a própria rotina: conta nova começa vazia e abre um painel para criar disciplinas, horários de estudo, sono e livro. Contas criadas antes disso mantêm a rotina original.
- Conta obrigatória (e-mail e senha). Dados no Supabase, protegidos por RLS (cada usuário só acessa os próprios):
  - `firmo_state`: estado atual, sincronizado entre aparelhos.
  - `firmo_events`: registro de toda ação, só cresce. Sem internet, as ações ficam numa fila no aparelho e sobem quando a conexão volta.
  - `firmo_history`: cópia diária do estado, últimos 30 dias.
  - `firmo_push`: aparelhos inscritos nos lembretes. A função `supabase/functions/firmo-notify` roda a cada hora (pg_cron) e avisa às 12h, 18h e 21h, no fuso de cada aparelho, quem ainda tem blocos pendentes no dia. No iPhone exige iOS 16.4+ e o app instalado na Tela de Início.
- Sincronização sem perda: cada ação é aplicada por uma única função (`apply`). Quando dois aparelhos mudam ao mesmo tempo, o app pega a versão da nuvem e reaplica por cima as ações locais que ainda não tinham subido. A gravação só acontece se ninguém gravou no meio; se gravou, busca de novo e mescla.
- Restauração automática: aparelho novo baixa tudo ao entrar; se o estado na nuvem sumir ou estiver corrompido, o app o reconstrói a partir da última cópia diária mais as ações registradas depois dela.

## Instalar no iPhone
1. Abra o link no **Safari**.
2. Toque em **Compartilhar** → **Adicionar à Tela de Início**.
3. Abra pelo ícone e entre com sua conta.

## Estrutura
```
index.html            estrutura das telas
css/style.css         estilos
js/app.js             lógica: rotina, XP, desafios, gráfico, sincronização
sw.js                 service worker (uso offline)
manifest.webmanifest  dados do app instalável
icons/                ícones do app e logo (logo.svg)
supabase/esquema.sql  tabelas e regras de acesso do banco
supabase/functions/   função de lembretes (Edge Function)
```
