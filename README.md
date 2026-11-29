# Firmo

Rotina de estudos gamificada: cronograma semanal, XP, níveis, sequência de dias, desafios diários, missões semanais, medalhas e gráfico de evolução.

- App: https://joaovitortolentino.github.io/firmo/
- Front-end: HTML/CSS/JS puro, PWA (instalável no iPhone pela opção "Adicionar à Tela de Início" do Safari).
- Dados: `localStorage` + sincronização com Supabase (tabela `firmo_state`, protegida por RLS: cada usuário só acessa a própria linha).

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
icons/                ícones do app
```
