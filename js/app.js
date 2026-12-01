{
const SB_URL='https://zskgxijbybkqmyjzgloa.supabase.co',SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpza2d4aWpieWJrcW15anpnbG9hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI4NjYzNTYsImV4cCI6MjEwODQ0MjM1Nn0.PxndXojykOyzqqlNRf9icKtPo6ZWC51de2RCJYRTy8E';
let sb=null,user=null,syncT=null,pulling=false;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LK='firmo-v1';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE='cubic-bezier(.2,.8,.2,1)';
const A=(el,kf,o)=>{if(RM||!el||!el.animate)return null;return el.animate(kf,Object.assign({duration:420,easing:EASE,fill:'backwards'},o))};
const UP=[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}];
const POP=[{transform:'scale(1)'},{transform:'scale(.82)'},{transform:'scale(1.14)'},{transform:'scale(1)'}];
const shake=el=>A(el,[{transform:'translateX(0)'},{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'translateX(0)'}],{duration:300,fill:'none'});
const stagger=(els,kf,step,o)=>els.forEach((el,i)=>A(el,kf,Object.assign({delay:i*step},o)));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const READ={id:'read',n:'Leitura'},LEGACY_AREAS=[{id:'av',n:'Audiovisual'},{id:'dev',n:'Programação e IA'}];
const EMPTY_WEEK=()=>[[],[],[],[],[],[],[]];
// tira o horário dos blocos mantendo a duração (sem depender de funções definidas mais abaixo)
function noTimes(tpl){const mm=t=>{const[h,m]=String(t).split(':').map(Number);return (h||0)*60+(m||0)};tpl.forEach(d=>d.forEach(b=>{if(b.s&&b.e){let m=mm(b.e)-mm(b.s);if(m<=0)m+=1440;b.m=m;b.os=b.s;delete b.s;delete b.e}}));return tpl}
const DN=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
const DL=['Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado','Domingo'];
const MO=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const MOF=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const PAGES=['hoje','desafios','progresso','leitura','ajustes'];
const RT='As 48 Leis do Poder';
const R=k=>({id:k+'r',s:'21:20',e:'21:50',a:'read',t:RT,d:'30 min antes de dormir, celular longe.'});
const DAY=(k,a,t1,d1,t2,d2)=>[{id:k+'1',s:'03:15',e:'04:45',a,t:t1,d:d1},{id:k+'2',s:'04:55',e:'06:05',a,t:t2,d:d2},R(k)];
const DEF=[
  DAY('seg','av','Edição: estudo','Aula ou tutorial: ritmo, cortes e sound design no Premiere/DaVinci.','Edição: prática','Recriar um corte de referência de 30 s com o que viu.'),
  DAY('ter','dev','Programação: estudo','JavaScript/TypeScript: um conceito novo com exercícios.','Git e GitHub: prática','Subir o exercício num repositório com branch e pull request.'),
  DAY('qua','av','Motion design: estudo','After Effects: curvas, easing e tipografia cinética.','Motion design: prática','Animar um título ou logotipo de 5 s.'),
  DAY('qui','dev','Banco de dados: estudo','SQL e Supabase: modelar tabelas e escrever consultas.','IA aplicada: prática','Automatizar uma tarefa real com uma API de IA.'),
  DAY('sex','av','Animação 3D: estudo','Blender: modelagem, luz e materiais.','Animação 3D: prática','Renderizar um produto simples com luz de estúdio.'),
  [{id:'sab1',s:'08:30',e:'09:30',a:'read',t:RT,d:'1h de leitura pela manhã.'},
   {id:'sab2',s:'20:00',e:'22:00',a:'av',t:'Projeto de portfólio',d:'Peça completa: edição, motion ou 3D, cor e finalização. Meta: 1 por mês.'}],
  [{id:'dom1',s:'08:30',e:'09:30',a:'read',t:RT,d:'1h de leitura pela manhã.'},
   {id:'dom2',s:'19:30',e:'21:00',a:'dev',t:'Projeto pessoal',d:'Construir algo seu: app, automação ou site. Leve, sem virar a noite.'}]];
let S={};
function normalize(x){
  x=x&&typeof x==='object'?x:{};
  if(!x.v&&!x.t)Object.assign(x,{v:3,tpl:EMPTY_WEEK(),areas:[],bed:'23:00',wake:'07:00',book:{t:'',n:20}}); // conta nova: rotina vazia
  if((x.v||1)<2){x.tpl=clone(DEF);x.v=2}
  if(x.v<3){x.v=3;x.legacy=true;if(!x.areas)x.areas=clone(LEGACY_AREAS)}  // conta antiga: mantém a rotina original
  if(x.legacy&&!x.untimed){noTimes(x.tpl||[]);x.untimed=1}  // horários vinham da rotina padrão, não do usuário
  x.tpl=x.tpl||EMPTY_WEEK();x.areas=Array.isArray(x.areas)?x.areas:[];x.weeks=x.weeks||{};x.chalDone=x.chalDone&&typeof x.chalDone==='object'?x.chalDone:{};x.laws=x.laws||[];x.lawAt=x.lawAt||{};x.lawArc=x.lawArc||0;x.lawAtArc=x.lawAtArc||[];x.pageLog=x.pageLog||[];x.seen=x.seen||[];
  x.bed=x.bed||'23:00';x.wake=x.wake||'07:00';x.page=x.page||0;x.total=x.total||0;
  x.book=Object.assign({t:RT,n:48},x.book||{});
  x.fx=Object.assign({snd:true,vib:true,cft:true},x.fx||{});
  return x;
}
try{S=JSON.parse(localStorage.getItem(LK)||'{}')}catch(e){S={}}
S=normalize(S);
const saveLocal=()=>{try{localStorage.setItem(LK,JSON.stringify(S))}catch(e){}};
let now=new Date();const todayIdx=(now.getDay()+6)%7;
let ui={off:0,day:todayIdx,at:0,rg:'semana'};
try{const u=JSON.parse(localStorage.getItem(LK+'-ui')||'{}');if(u.at&&Date.now()-u.at<6e5)ui=Object.assign(ui,u)}catch(e){}
let page=PAGES.includes(location.hash.slice(1))?location.hash.slice(1):'hoje';
const mins=t=>{const[h,m]=String(t).split(':').map(Number);return (h||0)*60+(m||0)};
const dur=b=>{if(!b.s||!b.e)return Math.max(5,+b.m||30);let d=mins(b.e)-mins(b.s);if(d<=0)d+=1440;return d};
const sk=t=>{if(!t)return 1e4;const m=mins(t);return m<120?m+1440:m};  // sem horário: vai para o fim da lista
const by=(a,b)=>sk(a.s||a.os)-sk(b.s||b.os);
const fmtH=m=>{const h=Math.floor(m/60),r=Math.round(m%60);return h?(r?`${h}h${String(r).padStart(2,'0')}`:`${h}h`):`${r}min`};
const nf=n=>n.toLocaleString('pt-BR');
const monday=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const isoKey=mon=>{const th=new Date(mon);th.setDate(th.getDate()+3);const y=th.getFullYear();const w1=monday(new Date(y,0,4));return `${y}-S${String(1+Math.round((th-w1)/6048e5)).padStart(2,'0')}`};
const keyMon=k=>{const y=+k.slice(0,4),w=+k.slice(-2),m=monday(new Date(y,0,4));m.setDate(m.getDate()+(w-1)*7);return m};
const dateOf=(k,d)=>{const m=keyMon(k);m.setDate(m.getDate()+d);return m};
const dkey=dt=>`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
const dnum=dt=>Math.round(Date.UTC(dt.getFullYear(),dt.getMonth(),dt.getDate())/864e5);
const curMon=()=>{const m=monday(now);m.setDate(m.getDate()+7*ui.off);return m};
const selDate=()=>{const d=curMon();d.setDate(d.getDate()+ui.day);return d};
const wk=()=>S.weeks[isoKey(curMon())]||{};
const find=id=>{for(const d of S.tpl)for(const b of d)if(b.id===id)return b;return null};
const isToday=()=>ui.off===0&&ui.day===todayIdx;
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const xpOf=m=>Math.max(5,Math.round(m/3));
const recOf=(id,v)=>{if(v&&typeof v==='object')return v;const b=find(id);if(!b)return null;return {d:S.tpl.findIndex(x=>x.includes(b)),m:dur(b),a:b.a,s:b.s||b.os}};
const mkRec=(b,d)=>({d,m:dur(b),a:b.a,s:b.s,ts:Date.now()});
const LVT_OLD=['Estagiário','Assistente','Editor','Motion designer','Animador 3D','Colorista','Diretor de arte','Diretor','Produtor executivo','Lenda'];
const LVT=['Iniciante','Aprendiz','Estudante','Dedicado','Focado','Disciplinado','Avançado','Especialista','Mestre','Lenda'];
const cum=L=>{let c=0;for(let i=2;i<=L;i++)c+=200+100*(i-2);return c};
const lvOf=xp=>{let L=1;while(xp>=cum(L+1))L++;return L};
const lvName=L=>L<=10?(S.legacy?LVT_OLD:LVT)[L-1]:'Lenda '+(L-9);
const areaList=()=>S.readOn||S.tpl.some(d=>d.some(b=>b.a==='read'))?S.areas.concat(READ):S.areas;
const areaName=id=>(areaList().find(a=>a.id===id)||{n:'Sem disciplina'}).n;
const FLAME='<path class="fl" d="M12 1c.8 4 6.5 6.6 6.5 12.6A6.5 6.5 0 0 1 12 20.2a6.5 6.5 0 0 1-6.5-6.6c0-3.1 1.7-5.2 3.5-6.6.1 2.5 1.2 4 2.7 4.4-.5-3.9.1-7.6.3-10.4z"/>';
const ico=(d,w=2)=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONS=Object.fromEntries(Object.entries({
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  book:'<path d="M12 6.5C10.5 5 8 4.5 4 4.5v14c4 0 6.5.5 8 2 1.5-1.5 4-2 8-2v-14c-4 0-6.5.5-8 2zM12 6.5v14"/>',
  bolt:'<path d="M13 2.5L4.5 13.5H12l-1 8 8.5-11H12z"/>',
  pen:'<path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"/>',
  film:'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M8 4.5v15M16 4.5v15M3.5 9.5H8M16 9.5h4.5M3.5 14.5H8M16 14.5h4.5"/>',
  code:'<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'}).map(([k,d])=>[k,ico(d,k==='check'?2.4:2)]));
const CH={all:{n:'Feche o dia: conclua todos os blocos',x:30,ic:'check'},early:{n:'Madrugador: conclua um bloco antes das 7h',x:15,ic:'moon'},read:{n:'Leitura do dia em dia',x:10,ic:'book'},law:{n:'Avance no livro: marque um capítulo novo',x:15,ic:'book'},focus:{n:'Foco total: conclua 2 blocos de estudo',x:20,ic:'bolt'},page:{n:'Anote a página em que parou',x:5,ic:'pen'}};
function chalsOld(dt){
  const d=(dt.getDay()+6)%7,k=isoKey(monday(dt)),W=S.weeks[k]||{},bl=S.tpl[d],ds=dkey(dt);
  const study=bl.filter(b=>b.a!=='read'),early=bl.filter(b=>{const m=mins(b.s||b.os);return m>=120&&m<420}),rd=bl.filter(b=>b.a==='read');
  const lawsDay=Object.values(S.lawAt).concat(S.lawAtArc).filter(t=>dkey(new Date(t))===ds).length;
  const pool=[];
  if(early.length)pool.push(['early',early.some(b=>W[b.id])?1:0,1]);
  if(rd.length)pool.push(['read',rd.filter(b=>W[b.id]).length,rd.length]);
  pool.push(['law',Math.min(1,lawsDay),1]);
  if(study.length>=2)pool.push(['focus',Math.min(2,study.filter(b=>W[b.id]).length),2]);
  pool.push(['page',S.pageLog.includes(ds)?1:0,1]);
  let s=hash(ds)%2147483647;const picks=[];
  while(picks.length<2&&pool.length){s=(s*16807+11)%2147483647;picks.push(pool.splice(s%pool.length,1)[0])}
  return [['all',bl.filter(b=>W[b.id]).length,bl.length],...picks].map(([id,cur,goal])=>Object.assign({id,cur:Math.min(cur,goal),goal,ok:goal>0&&cur>=goal},CH[id]));
}
/* ---------- desafios por disciplina: complementam o que o usuário planejou ---------- */
const NEW_CHALS='2026-11-30';   // dias anteriores seguem a regra antiga
const norm=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const CATS=[
  {ic:'code',re:/\b(program\w*|codig\w*|dev|desenvolv\w*|javascript|typescript|python|java|html|css|react|node|sql|banco de dados|algoritm\w*|software|git|github|api|ia|inteligencia artificial|machine learning|ciencia de dados|backend|frontend|web|automac\w*)\b/,t:[
    'Escreva um trecho de código funcional usando o que estudou em {d}.',
    'Explique em 3 frases, como para um iniciante, o conceito de {d} que viu hoje.',
    'Resolva 1 exercício extra de lógica ou código ligado a {d}.',
    'Leia 20 min da documentação oficial do que usou em {d}.',
    'Faça um commit no GitHub com o que praticou hoje em {d}.']},
  {ic:'pen',re:/\b(ingles|english|espanhol|frances|alemao|italiano|japones|coreano|mandarim|chines|idioma\w*|lingua estrangeira)\b/,t:[
    'Escreva 5 frases em {d} contando como foi o seu dia.',
    'Fale em voz alta por 2 minutos em {d}, sobre qualquer assunto.',
    'Anote 10 palavras novas de {d} e use 3 delas em frases.',
    'Assista 10 min de um vídeo em {d} sem legenda.']},
  {ic:'chart',re:/\b(matematica|calculo|fisica|quimica|estatistica|algebra|geometria|trigonometria|contabilidade|engenharia|exatas|raciocinio logico)\b/,t:[
    'Resolva 3 exercícios extras de {d}.',
    'Explique com suas palavras a fórmula ou o conceito de {d} que estudou hoje.',
    'Refaça sem consultar um exercício de {d} que você errou.',
    'Monte um resumo de 5 linhas do que viu hoje em {d}.']},
  {ic:'pen',re:/\b(portugues|redac\w*|gramatica|literatura|escrita|interpretacao de texto)\b/,t:[
    'Escreva um parágrafo de 5 linhas aplicando o que viu em {d}.',
    'Revise um texto seu procurando os pontos de {d} estudados hoje.',
    'Leia 20 min de um texto e marque exemplos do que estudou em {d}.']},
  {ic:'film',re:/\b(design|edicao|video|motion|after effects|premiere|davinci|3d|blender|fotografia|ilustrac\w*|desenho|figma|ui|ux|audiovisual|animac\w*|colorizac\w*|cinema)\b/,t:[
    'Faça um estudo rápido de 15 min aplicando a técnica de {d} que viu hoje.',
    'Analise uma referência profissional de {d} e anote 3 escolhas do autor.',
    'Recrie em 20 min um detalhe de uma peça de referência de {d}.',
    'Mostre para alguém ou publique o que você produziu hoje em {d}.']},
  {ic:'bolt',re:/\b(music\w*|violao|guitarra|piano|teclado|canto|bateria|instrumento|producao musical|partitura)\b/,t:[
    'Toque por 10 min extras o trecho mais difícil de {d}.',
    'Grave 1 minuto praticando {d} e ouça de volta.',
    'Estude 10 min de teoria ligada ao que praticou em {d}.']},
  {ic:'book',re:/\b(historia|geografia|filosofia|sociologia|atualidades|antropologia)\b/,t:[
    'Explique em voz alta, em 2 minutos, o tema de {d} de hoje.',
    'Faça um mapa mental do assunto de {d} que estudou.',
    'Relacione o tema de {d} de hoje com uma notícia atual.']},
  {ic:'bolt',re:/\b(biologia|anatomia|medicina|enfermagem|fisiologia|farmacologia|nutric\w*|bioquimica|patologia|odontologia|fisioterapia)\b/,t:[
    'Desenhe um esquema do processo ou estrutura de {d} que estudou.',
    'Responda 5 questões de {d} sem consultar o material.',
    'Explique o tema de {d} de hoje como se ensinasse um colega.']},
  {ic:'book',re:/\b(direito|constitucional|penal|civil|concurso\w*|oab|legislac\w*|administrativo|tributario|trabalhista)\b/,t:[
    'Resolva 5 questões de prova sobre {d}.',
    'Leia a lei seca do tema de {d} estudado hoje.',
    'Faça um resumo esquemático de {d} em 5 tópicos.']},
  {ic:'chart',re:/\b(marketing|vendas|empreendedorismo|gestao|administracao|negocios|financas|economia|investimento\w*|lideranca|trafego|copywriting)\b/,t:[
    'Aplique o conceito de {d} de hoje a um exemplo real, de uma empresa ou projeto seu.',
    'Escreva 3 aprendizados de {d} e uma ação prática para amanhã.',
    'Leia 20 min de um artigo ou estudo de caso sobre {d}.']}];
const READ_T=['Escreva 3 linhas sobre a ideia principal da leitura de hoje.','Leia 10 min a mais hoje.','Anote a frase mais marcante da leitura de hoje e por quê.'];
const BASE_T=['Explique em voz alta, em 2 minutos, o que estudou hoje em {d}.','Pratique 1 exercício extra de {d}.','Faça um resumo de 5 linhas do que viu hoje em {d}.','Estude 20 min a mais de {d} hoje.'];
// tipo da disciplina: pelo nome; se não der, pelos títulos dos blocos dela
function catOf(aid){
  if(aid==='read')return {ic:'book',t:READ_T};
  const a=S.areas.find(x=>x.id===aid),name=norm(a&&a.n),titles=norm(S.tpl.flat().filter(b=>b.a===aid).map(b=>b.t).join(' '));
  return CATS.find(c=>c.re.test(name))||CATS.find(c=>c.re.test(titles))||{ic:'bolt',t:BASE_T};
}
function chals(dt){
  const ds=dkey(dt);if(ds<NEW_CHALS)return chalsOld(dt);
  const d=(dt.getDay()+6)%7,W=S.weeks[isoKey(monday(dt))]||{},bl=S.tpl[d],done=S.chalDone[ds]||[];
  // 2 opções por disciplina do dia, escolhidas de forma estável para a data
  const opts=[...new Set(bl.map(b=>b.a))].sort((a,b)=>hash(ds+a)-hash(ds+b)).map(aid=>{
    const c=catOf(aid),nm=areaName(aid),h=hash(ds+':'+aid),n=c.t.length,i1=h%n,i2=n>1?(i1+1+(h>>>5)%(n-1))%n:-1;
    return [i1,i2].filter(i=>i>=0).map(i=>({id:`x_${aid}_${i}`,n:c.t[i].replaceAll('{d}',nm),x:20,ic:c.ic,manual:true}));
  });
  const picks=[];for(let r=0;r<2;r++)for(const o of opts)if(o[r]&&picks.length<2)picks.push(o[r]);   // prioriza disciplinas diferentes
  const out=[Object.assign({id:'all',cur:bl.filter(b=>W[b.id]).length,goal:bl.length},CH.all),...picks.map(p=>Object.assign(p,{cur:done.includes(p.id)?1:0,goal:1}))];
  if(S.readOn){const lawsDay=Object.values(S.lawAt).concat(S.lawAtArc).filter(t=>dkey(new Date(t))===ds).length,
    b=hash(ds+'livro')%2?['law',lawsDay,1]:['page',S.pageLog.includes(ds)?1:0,1];out.push(Object.assign({id:b[0],cur:b[1],goal:b[2]},CH[b[0]]))}
  return out.map(c=>Object.assign(c,{cur:Math.min(c.cur,c.goal),ok:c.goal>0&&c.cur>=c.goal}));
}
const dayMin=d=>d.reduce((t,b)=>t+dur(b),0);
const planMin=()=>S.tpl.reduce((s,d)=>s+dayMin(d),0);
function doneMinK(k){const W=S.weeks[k]||{};let m=0;for(const id in W){const r=recOf(id,W[id]);if(r)m+=r.m}return m}
const weekPctK=k=>{const p=planMin();return p?Math.min(100,Math.round(doneMinK(k)/p*100)):0};
function questsOf(k){
  const W=S.weeks[k]||{},days={};
  for(const id in W){const r=recOf(id,W[id]);if(r)(days[r.a]||(days[r.a]=new Set())).add(r.d)}
  const td=a=>S.tpl.filter(d=>d.some(b=>b.a===a)).length,got=a=>days[a]?days[a].size:0,IC={av:'film',dev:'code'};
  const qs=S.areas.map(a=>({a,g:td(a.id)})).filter(o=>o.g).sort((x,y)=>y.g-x.g).slice(0,2)
    .map(({a,g})=>({id:'a_'+a.id,n:`${g} dia${g>1?'s':''} de ${a.n}`,cur:Math.min(got(a.id),g),goal:g,x:100,ic:IC[a.id]||'bolt'}));
  const gR=Math.min(5,td('read'));
  if(gR)qs.push({id:'read',n:`Leitura em ${gR} dia${gR>1?'s':''}`,cur:Math.min(got('read'),gR),goal:gR,x:80,ic:'book'});
  if(planMin())qs.push({id:'pct',n:'80% dos blocos da semana',cur:Math.min(weekPctK(k),80),goal:80,x:150,ic:'chart',pct:true});
  return qs.map(q=>Object.assign(q,{ok:q.cur>=q.goal}));
}
const ACH=[
  {id:'first',n:'Primeiro passo',d:'Conclua o primeiro bloco',t:D=>D.blocks>=1},
  {id:'s3',n:'Aquecendo',d:'3 dias seguidos',t:D=>D.best>=3},
  {id:'s7',n:'Semana de fogo',d:'7 dias seguidos',t:D=>D.best>=7},
  {id:'s30',n:'Imparável',d:'30 dias seguidos',t:D=>D.best>=30},
  {id:'pday',n:'Dia perfeito',d:'Todos os blocos de um dia',t:D=>D.perfect.size>=1},
  {id:'pweek',n:'Semana perfeita',d:'100% de uma semana',t:D=>D.perfectWeeks>=1},
  {id:'early',n:'Madrugador',d:'10 blocos antes das 7h',t:D=>D.early>=10},
  {id:'chal',n:'Caçador',d:'25 desafios diários',t:D=>D.chalCount>=25},
  {id:'h50',n:'50 horas',d:'50h de estudo no total',t:D=>D.minutes>=3000},
  {id:'l12',n:'Leitor',d:'12 capítulos lidos',t:()=>S.laws.length+S.lawArc>=12},
  {id:'l24',n:'Meio caminho',d:'Metade de um livro',t:()=>S.book.n>0&&S.laws.length>=Math.ceil(S.book.n/2)||S.lawArc>0},
  {id:'l48',n:'Livro concluído',d:'Todos os capítulos',t:()=>S.book.n>0&&S.laws.length>=S.book.n||S.lawArc>0},
  {id:'lv5',n:'Nível 5',d:'Chegue ao nível 5',t:D=>D.level>=5},
  {id:'lv10',n:'Nível 10',d:'Chegue ao nível 10',t:D=>D.level>=10}];
function derive(){
  now=new Date();
  let xp=0,blocks=0,early=0,chalCount=0,perfectWeeks=0,minutes=0;
  const active=new Set(),perfect=new Set(),dates=new Map(),quests=new Set(),chalSet=new Set(),byDate=new Map();
  for(const k in S.weeks){
    const W=S.weeks[k];
    for(const id in W){const r=recOf(id,W[id]);if(!r||r.d<0||r.d>6)continue;xp+=xpOf(r.m);blocks++;minutes+=r.m;
      const m=mins(r.s);if(m>=120&&m<420)early++;
      const dt=dateOf(k,r.d),ds=dkey(dt);active.add(dnum(dt));dates.set(ds,dt);byDate.set(ds,(byDate.get(ds)||0)+r.m)}
    questsOf(k).forEach(q=>{if(q.ok){xp+=q.x;quests.add(k+':'+q.id)}});
    if(weekPctK(k)>=100)perfectWeeks++;
  }
  S.pageLog.concat(Object.keys(S.chalDone)).forEach(ds=>{const[y,m,d]=ds.split('-').map(Number);dates.set(ds,new Date(y,m-1,d))});
  Object.values(S.lawAt).concat(S.lawAtArc).forEach(t=>{const dt=new Date(t);dates.set(dkey(dt),new Date(dt.getFullYear(),dt.getMonth(),dt.getDate()))});
  for(const[ds,dt]of dates)chals(dt).forEach(c=>{if(c.ok){xp+=c.x;chalCount++;chalSet.add(ds+':'+c.id);if(c.id==='all')perfect.add(ds)}});
  xp+=(S.laws.length+S.lawArc)*20;
  const t0=dnum(now);let streak=0,dn=active.has(t0)?t0:t0-1;while(active.has(dn)){streak++;dn--}
  let best=0,run=0,prev=null;[...active].sort((a,b)=>a-b).forEach(v=>{run=prev!==null&&v===prev+1?run+1:1;best=Math.max(best,run);prev=v});
  const D={xp,level:lvOf(xp),blocks,early,chalCount,perfectWeeks,perfect,quests,chalSet,streak,best,minutes,byDate,todayActive:active.has(t0),yActive:active.has(t0-1)};
  D.ach=new Set(ACH.filter(a=>a.t(D)).map(a=>a.id));
  return D;
}
/* ---------- sound, haptics, particles ---------- */
let AC=null;
function ac(){if(!S.fx.snd)return null;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume().catch(()=>{});return AC}catch(e){return null}}
// celular: o áudio só é liberado dentro de um toque, e o iPhone o "interrompe" ao ir para segundo plano.
// a cada toque, retoma e toca um som vazio para manter o áudio liberado.
function unlockAudio(){if(AC&&AC.state==='running')return;const a=ac();if(!a)return;try{const b=a.createBufferSource();b.buffer=a.createBuffer(1,1,22050);b.connect(a.destination);b.start(0)}catch(e){}}
['touchend','pointerdown','keydown'].forEach(t=>addEventListener(t,unlockAudio,{passive:true,capture:true}));
function tone(f,t0,d,type,g){const a=ac();if(!a)return;const t=a.currentTime+t0,o=a.createOscillator(),v=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g||.12,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(a.destination);o.start(t);o.stop(t+d+.03)}
const SFX={
  tick:()=>{tone(880,0,.14,'triangle',.13);tone(1320,.07,.2,'triangle',.11)},
  untick:()=>tone(300,0,.14,'sine',.08),
  law:()=>{tone(740,0,.12,'triangle');tone(1110,.07,.18,'triangle')},
  chal:()=>[659,784,988,1319].forEach((f,i)=>tone(f,i*.075,.25,'triangle',.11)),
  day:()=>{[523,659,784].forEach((f,i)=>tone(f,i*.11,.35,'triangle',.12));[1047,1319,1568].forEach((f,i)=>tone(f,.38+i*.1,.6,'sine',.09))},
  level:()=>{[392,523,659,784,1047].forEach((f,i)=>tone(f,i*.09,.38,'square',.045));tone(1568,.5,.9,'sine',.09);tone(2093,.62,.9,'sine',.05)},
  badge:()=>{[880,1109,1319,1760].forEach((f,i)=>tone(f,i*.06,.5,'sine',.08))}};
function whoosh(t0,d,f1,f2,g){const a=ac();if(!a)return;const t=a.currentTime+t0,n=Math.floor(a.sampleRate*d),buf=a.createBuffer(1,n,a.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<n;i++)ch[i]=Math.random()*2-1;
  const src=a.createBufferSource(),f=a.createBiquadFilter(),v=a.createGain();src.buffer=buf;f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+d);
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g||.16,t+d*.6);v.gain.exponentialRampToValueAtTime(.0001,t+d);src.connect(f).connect(v).connect(a.destination);src.start(t);src.stop(t+d+.02)}
Object.assign(SFX,{
  rise:()=>whoosh(0,.55,280,2600,.16),                                   // coruja subindo
  land:()=>{tone(196,0,.2,'sine',.16);tone(392,.01,.12,'triangle',.05)},  // pouso
  blink:()=>tone(2600,0,.05,'sine',.025),
  name:()=>{tone(784,0,.5,'sine',.07);tone(1175,.09,.6,'sine',.06)},      // nome aparece
  part:i=>{whoosh(0,.16,1200,3200,.05);tone([523,587,659,784,880,1047,1175][i%7],.14,.22,'triangle',.1)}}); // peça encaixando
const soundOK=()=>!!AC&&AC.state==='running';  // não cria o áudio fora de um toque (o iPhone pode travá-lo)  // sem toque prévio o navegador bloqueia o áudio
const buzz=p=>{try{if(S.fx.vib&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
const cv=$('#fx'),cx=cv.getContext('2d');let parts=[],raf=0;
// confete: canvas fica escondido quando não há animação, e é limpo por inteiro a cada quadro
// (no iPhone o canvas fixo às vezes deixava rastros presos na tela)
let fxT=0;
function wipe(){cx.save();cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);cx.restore()}
function fit(){const r=window.devicePixelRatio||1;cv.width=Math.round(innerWidth*r);cv.height=Math.round(innerHeight*r);cx.setTransform(r,0,0,r,0,0)}
function fxStop(){parts=[];if(raf)cancelAnimationFrame(raf);raf=0;clearTimeout(fxT);wipe();cv.style.visibility='hidden';cv.width=cv.width}
cv.style.visibility='hidden';
addEventListener('resize',()=>{if(raf)fit()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)fxStop()});
const COLS=['#d4af37','#f1d27a','#fff3c4','#b8902a','#ffffff'];
function spawn(p){parts.push(Object.assign({g:.22,w:4+Math.random()*5,h:7+Math.random()*8,r:Math.random()*6.3,vr:(Math.random()-.5)*.35,c:COLS[Math.floor(Math.random()*COLS.length)],life:0,max:70+Math.random()*60},p));if(!raf){fit();cv.style.visibility='visible';raf=requestAnimationFrame(loop)}clearTimeout(fxT);fxT=setTimeout(fxStop,9000)}
function burst(x,y,n,pw){if(RM||!S.fx.cft)return;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=pw*(.4+Math.random()*.8);spawn({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-pw*.6})}}
function rain(n){if(RM||!S.fx.cft)return;for(let i=0;i<n;i++)spawn({x:Math.random()*innerWidth,y:-20-Math.random()*innerHeight*.5,vx:(Math.random()-.5)*3,vy:2+Math.random()*4,g:.08,max:160+Math.random()*80})}
function loop(){
  wipe();
  parts=parts.filter(p=>p.life<p.max&&p.y<innerHeight+40);
  for(const p of parts){p.life++;p.vy+=p.g;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;
    cx.save();cx.globalAlpha=Math.max(0,1-p.life/p.max);cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.life*.12+p.r)));cx.restore()}
  raf=parts.length?requestAnimationFrame(loop):0;if(!raf)fxStop();
}
function floatTxt(x,y,txt){const s=document.createElement('span');s.className='fxp';s.textContent=txt;s.style.left=x+'px';s.style.top=(y-14)+'px';s.style.transform='translate(-50%,0)';document.body.appendChild(s);
  const a=A(s,[{opacity:0,transform:'translate(-50%,0) scale(.6)'},{opacity:1,transform:'translate(-50%,-28px) scale(1.15)',offset:.3},{opacity:0,transform:'translate(-50%,-80px) scale(1)'}],{duration:1200,easing:'ease-out',fill:'forwards'});
  if(a)a.onfinish=()=>s.remove();else setTimeout(()=>s.remove(),900)}
let tt=null;
function toast(t,stay,gold){
  const el=$('#toast');el.textContent=t;el.classList.toggle('gold',!!gold);
  if(!el.classList.contains('on')){el.classList.add('on');A(el,[{opacity:0,transform:'translate(-50%,10px) scale(.94)'},{opacity:1,transform:'translateX(-50%)'}],{duration:300})}
  else if(gold)A(el,[{transform:'translateX(-50%) scale(1)'},{transform:'translateX(-50%) scale(1.08)'},{transform:'translateX(-50%) scale(1)'}],{duration:300});
  clearTimeout(tt);
  if(!stay)tt=setTimeout(()=>{const a=A(el,[{opacity:1},{opacity:0,transform:'translate(-50%,6px)'}],{duration:240,fill:'forwards'});const done=()=>{el.classList.remove('on');if(a)a.cancel()};if(a)a.onfinish=done;else done()},gold?2000:1500);
}
const counters=new Map();
function countTo(el,to,fmt){const from=counters.has(el)?counters.get(el):to;counters.set(el,to);
  if(RM||from===to){el.textContent=fmt(to);return}
  const t0=performance.now(),d=800;const st=t=>{const k=Math.min(1,(t-t0)/d),e=1-(1-k)**3;el.textContent=fmt(Math.round(from+(to-from)*e));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
/* ---------- celebrations ---------- */
const HEXP='28,3 50,15.5 50,40.5 28,53 6,40.5 6,15.5';
const star=(cx0,cy0,r)=>{let p='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;p+=`${(cx0+Math.cos(a)*rr).toFixed(1)},${(cy0+Math.sin(a)*rr).toFixed(1)} `}return p};
const medalSVG=(on,inner)=>`<svg viewBox="0 0 56 56" aria-hidden="true"><polygon points="${HEXP}" fill="${on?'url(#gg)':'#2c2c2e'}"/><polygon points="${HEXP}" fill="none" stroke="${on?'#fff3c4':'#3a3a3c'}" stroke-opacity=".5" stroke-width="1.2" transform="translate(28 28) scale(.84) translate(-28 -28)"/>${inner||`<polygon points="${star(28,28,11)}" fill="${on?'#000':'#48484a'}" fill-opacity="${on?.55:1}"/>`}</svg>`;
const lvSVG=L=>medalSVG(true,`<text x="28" y="34.5" text-anchor="middle" font-size="${L>9?17:20}" font-weight="800" fill="#000" fill-opacity=".75" font-family="inherit">${L}</text>`);
const HEAD='M24 18 L34 30 Q50 25 66 30 L76 18 Q83 34 82 52 Q80 82 50 88 Q20 82 18 52 Q17 34 24 18 Z';
const owlSVG=(p,cls='')=>`<svg viewBox="0 0 100 100" class="${cls}" aria-hidden="true"><defs><clipPath id="${p}L"><rect x="0" y="0" width="50" height="33"/></clipPath><clipPath id="${p}R"><rect x="50" y="0" width="50" height="33"/></clipPath><clipPath id="${p}B"><rect x="0" y="31" width="100" height="69"/></clipPath></defs><g class="op" data-p="body"><path fill="#d4af37" clip-path="url(#${p}B)" d="${HEAD}"/></g><g class="op" data-p="earL"><path fill="#d4af37" clip-path="url(#${p}L)" d="${HEAD}"/></g><g class="op" data-p="earR"><path fill="#d4af37" clip-path="url(#${p}R)" d="${HEAD}"/></g><path class="op" data-p="disc" fill="#000" d="M50 42 Q45 35 37 35 Q26 36 26 49 Q27 61 38 61 Q45 61 50 55 Q55 61 62 61 Q73 61 74 49 Q74 36 63 35 Q55 35 50 42 Z"/><circle class="op eye" data-p="eyeL" cx="38" cy="49" r="5" fill="#d4af37"/><circle class="op eye" data-p="eyeR" cx="62" cy="49" r="5" fill="#d4af37"/><path class="op" data-p="beak" fill="#000" d="M45.5 64 L54.5 64 L50 71 Z"/></svg>`;
const owlLv=(p,L)=>owlSVG(p).replace('</svg>',`<g class="lvbadge"><circle cx="77" cy="79" r="17" fill="#000" stroke="#d4af37" stroke-width="3.5"/><text x="77" y="${L>9?84.5:85.5}" text-anchor="middle" font-size="${L>99?11:L>9?15:18}" font-weight="800" fill="#d4af37" font-family="inherit">${L}</text></g></svg>`);
const CQ=[];let celeOn=false,celeTok=0;
function celebrate(c){CQ.push(c);if(!celeOn)nextCele()}
function nextCele(){
  const el=$('#cele'),c=CQ.shift();
  if(!c){if(celeOn){const a=A(el,[{opacity:1},{opacity:0}],{duration:220,fill:'forwards'});const done=()=>{el.classList.remove('on');if(a)a.cancel();celeOn=false};if(a)a.onfinish=done;else done()}return}
  const first=!celeOn;celeOn=true;
  $('#ceI').innerHTML=c.icon;$('#ceS').textContent=c.small||'';$('#ceT').textContent=c.title;$('#ceP').textContent=c.sub||'';
  const x=$('#ceX');x.textContent=c.xp?`+${c.xp} XP`:'';x.hidden=!c.xp;
  el.classList.add('on');if(first)A(el,[{opacity:0},{opacity:1}],{duration:260});
  const tok=++celeTok,later=(ms,f)=>setTimeout(()=>{if(tok===celeTok&&celeOn)f()},ms),finale=()=>{(SFX[c.snd]||SFX.badge)();buzz([20,40,30]);rain(c.big?170:110)};
  if(c.owl&&!RM){
    // coruja montada peça por peça, vindas de vários pontos da tela
    $('#ceI').innerHTML=c.level?owlLv('c',c.level):owlSVG('c');
    const parts=[...$('#ceI').querySelectorAll('.op')],STEP=130,DUR=620,end=(parts.length-1)*STEP+DUR;
    parts.forEach((p,i)=>{const ang=i/parts.length*Math.PI*2+Math.random()*.6,dist=230+Math.random()*90;
      A(p,[{opacity:0,transform:`translate(${Math.cos(ang)*dist}px,${Math.sin(ang)*dist}px) rotate(${(Math.random()-.5)*540}deg) scale(.3)`},{opacity:1,transform:'scale(1.12)',offset:.8},{opacity:1,transform:'none'}],{duration:DUR,delay:i*STEP,easing:'cubic-bezier(.25,.9,.35,1.15)',fill:'both'});
      later(i*STEP+DUR*.75,()=>{SFX.part(i);buzz(8)})});
    const bd=$('#ceI .lvbadge');if(bd)A(bd,[{opacity:0,transform:'scale(0) rotate(-120deg)'},{opacity:1,transform:'scale(1.35) rotate(12deg)',offset:.6},{opacity:1,transform:'none'}],{duration:600,delay:end+60,easing:'cubic-bezier(.3,1.4,.5,1)',fill:'both'});
    later(end,()=>{A($('#ceI'),[{transform:'scale(1)'},{transform:'scale(1.14)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.3,1.4,.5,1)'});
      $$('#ceI .eye').forEach(e=>A(e,[{transform:'scaleY(1)'},{transform:'scaleY(.1)'},{transform:'scaleY(1)'}],{duration:220,delay:420}));finale()});
    stagger([$('#ceS'),$('#ceT'),$('#ceP'),x,$('#ceB')],UP,90,{delay:end+150,duration:460});
  }else{
    if(c.owl)$('#ceI').innerHTML=c.level?owlLv('c',c.level):owlSVG('c');
    A($('#ceI'),[{transform:'scale(.2) rotate(-25deg)',opacity:0},{transform:'scale(1.15) rotate(6deg)',opacity:1,offset:.6},{transform:'scale(1) rotate(0)'}],{duration:700,easing:'cubic-bezier(.3,1.4,.5,1)'});
    stagger([$('#ceS'),$('#ceT'),$('#ceP'),x,$('#ceB')],UP,70,{delay:250,duration:420});finale();
  }
  setTimeout(()=>$('#ceB').focus(),300);
}
$('#ceB').addEventListener('click',nextCele);
/* ---------- rendering ---------- */
let lastD=derive(),hold=true;
ACH.forEach(a=>{if(lastD.ach.has(a.id)&&!S.seen.includes(a.id))S.seen.push(a.id)});
let lastLv=lastD.level;
function placeSeg(wrap,ind){const b=wrap.querySelector('.on');if(b&&b.offsetWidth){ind.style.width=b.offsetWidth+'px';ind.style.transform=`translateX(${b.offsetLeft}px)`}}
function placeInd(){placeSeg($('#days'),$('#sind'));placeSeg($('#ranges'),$('#rind'));const t=$('#tabs .on');if(t&&t.offsetWidth)$('#tind').style.transform=`translateX(${t.offsetLeft+t.offsetWidth/2-13}px)`}
function header(D){
  const L=D.level,lo=cum(L),hi=cum(L+1);
  countTo($('#hsn'),D.streak,v=>String(v));
  const hs=$('#hstreak');hs.classList.toggle('off',!D.todayActive&&!D.yActive);hs.classList.toggle('live',D.todayActive);
  $('#hlv').textContent=`Nv ${L}`;
  if(!hold)$('#hxpb').style.width=Math.min(100,(D.xp-lo)/(hi-lo)*100)+'%';
  countTo($('#hxp'),D.xp,v=>nf(v)+' XP');
}
function hero(D){
  const W=wk(),bl=S.tpl[ui.day],dn=bl.filter(b=>W[b.id]),p=bl.length?Math.round(dn.length/bl.length*100):0;
  $('#rtxt').textContent=`${dn.length}/${bl.length}`;
  if(!hold)$('#ringP').style.strokeDashoffset=String(100-p);
  const dt=selDate(),cs=chals(dt),dayXp=dn.reduce((s,b)=>s+xpOf(dur(b)),0)+cs.filter(c=>c.ok).reduce((s,c)=>s+c.x,0);
  countTo($('#dayxp'),dayXp,v=>`+${v} XP`);
  $('#dayc').textContent=`${fmtH(dayMin(dn))} de ${fmtH(dayMin(bl))} estudadas ${isToday()?'hoje':'neste dia'}`;
  const rem=bl.length-dn.length;
  $('#motiv').textContent=!bl.length?'Dia livre.':rem===0?(isToday()?'Dia fechado. Volte amanhã para manter a sequência.':'Dia fechado.'):`Falta${rem>1?'m':''} ${rem} bloco${rem>1?'s':''} para fechar o dia (+30 XP)`;
  const risk=isToday()&&!D.todayActive&&D.streak>0;
  $('#risk').hidden=!risk;
  if(risk)$('#riskt').textContent=`Conclua 1 bloco hoje para manter sua sequência de ${D.streak} dia${D.streak>1?'s':''}.`;
}
function renderChals(fresh){
  const dt=selDate(),cs=chals(dt);
  $('#chH').textContent=isToday()?'Desafios de hoje':'Desafios do dia';
  $('#chN').textContent=`${cs.filter(c=>c.ok).length} de ${cs.length}`;
  $('#chals').innerHTML=cs.map(c=>`<li class="ch${c.ok?' ok':''}" data-cid="${c.id}">${c.manual?`<button class="ic" data-cx="${esc(c.id)}" aria-pressed="${c.ok}" aria-label="${c.ok?'Desmarcar':'Marcar como feito'}: ${esc(c.n)}">${c.ok?ICONS.check:ICONS[c.ic]}</button>`:`<span class="ic">${c.ok?ICONS.check:ICONS[c.ic]}</span>`}<div><b>${esc(c.n)}</b>${c.manual?`<div class="cnt">${c.ok?'Feito':'Toque no ícone quando fizer'}</div>`:`<div class="bar6"><i style="width:${c.goal?c.cur/c.goal*100:0}%"></i></div>`}</div><span class="pill">+${c.x} XP</span></li>`).join('');
  (fresh||[]).forEach(id=>{const li=$(`#chals [data-cid="${id}"]`);if(li){A(li,[{background:'rgba(212,175,55,.35)'},{background:'rgba(212,175,55,0)'}],{duration:1200,fill:'none'});A(li.querySelector('.ic'),POP,{duration:500,fill:'none'});const r=li.getBoundingClientRect();burst(r.left+32,r.top+r.height/2,22,7)}});
}
function renderDay(anim){
  const mon=curMon(),W=wk(),dt=selDate();
  $('#dtitle').textContent=DL[ui.day];
  $('#dsub').textContent=`${dt.getDate()} de ${MOF[dt.getMonth()]}${isToday()?' · hoje':''}`;
  $('#offb').hidden=ui.off===0;
  if(ui.off!==0)$('#offt').textContent=`Vendo a semana de ${mon.getDate()} ${MO[mon.getMonth()]}`;
  $('#days').innerHTML=DN.map((n,i)=>{const d=new Date(mon);d.setDate(d.getDate()+i);return `<button class="${i===ui.day?'on':''}${ui.off===0&&i===todayIdx?' today':''}" data-day="${i}" aria-pressed="${i===ui.day}">${n}<small>${d.getDate()}</small></button>`}).join('');
  const list=S.tpl[ui.day].slice().sort(by);
  $('#list').innerHTML=list.length?list.map(b=>{const ok=!!W[b.id];
    return `<li class="blk${ok?' ok':''}${b.s?'':' nt'}">${b.s?`<span class="tm">${esc(b.s)}<small>${esc(b.e)}</small></span>`:''}<div class="bd"><span class="tag">${esc(areaName(b.a))} · ${fmtH(dur(b))} · +${xpOf(dur(b))} XP</span><b>${esc(b.t)}</b>${b.d?`<p>${esc(b.d)}</p>`:''}</div><div class="act"><button class="ck" data-tg="${esc(b.id)}" aria-pressed="${ok}" aria-label="Concluir ${esc(b.t)}"><span><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path class="ckp" pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button><button class="ed" data-ed="${esc(b.id)}" aria-label="Editar ${esc(b.t)}"><svg width="8" height="14" viewBox="0 0 8 14" aria-hidden="true"><path d="M1.5 1.5L6.5 7l-5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></li>`}).join(''):S.tpl.some(d=>d.length)?'<li class="empty">Dia livre. Descanso também faz parte do plano.</li>':`<li class="empty">Sua rotina está vazia. ${S.areas.length?'':'Comece criando suas disciplinas em Ajustes. Depois, '}toque em <b>Adicionar bloco</b> para cada horário de estudo.${S.areas.length?'':'<button class="rowb" data-pg="ajustes" style="padding:0;margin-top:6px">Criar disciplinas</button>'}</li>`;
  if(anim)stagger($$('#list>li'),[{opacity:0,transform:'translateX(18px)'},{opacity:1,transform:'none'}],40,{duration:380});
  placeInd();
}
function renderDesafios(D){
  const L=D.level,lo=cum(L),hi=cum(L+1);
  $('#lvhex').innerHTML=lvSVG(L).replace(/^<svg[^>]*>|<\/svg>$/g,'');
  $('#lvn').textContent=`Nível ${L} · ${lvName(L)}`;
  $('#lvb').style.width=Math.min(100,(D.xp-lo)/(hi-lo)*100)+'%';
  $('#lvt').textContent=`${nf(D.xp-lo)} de ${nf(hi-lo)} XP para ${lvName(L+1)}`;
  const k=isoKey(monday(new Date())),qs=questsOf(k);
  $('#qN').textContent=`${qs.filter(q=>q.ok).length} de ${qs.length}`;
  $('#qdot').classList.toggle('on',qs.some(q=>!q.ok&&q.cur/q.goal>=.75));
  $('#quests').innerHTML=qs.length?'':'<li class="empty">Monte sua rotina para liberar as missões da semana.</li>';
  if(qs.length)$('#quests').innerHTML=qs.map(q=>`<li class="ch${q.ok?' ok':''}"><span class="ic">${q.ok?ICONS.check:ICONS[q.ic]}</span><div><b>${esc(q.n)}</b><div class="bar6"><i style="width:${q.cur/q.goal*100}%"></i></div><div class="cnt">${q.pct?q.cur+'%':q.cur} de ${q.pct?q.goal+'%':q.goal}</div></div><span class="pill">+${q.x} XP</span></li>`).join('');
  const BOOK_ACH=['l12','l24','l48'],shown=ACH.filter(a=>S.readOn||!BOOK_ACH.includes(a.id));
  $('#mN').textContent=`${shown.filter(a=>D.ach.has(a.id)).length} de ${shown.length}`;
  $('#medals').innerHTML=shown.map(a=>{const on=D.ach.has(a.id);return `<div class="med${on?'':' lock'}">${medalSVG(on)}<b>${esc(a.n)}</b><span>${esc(a.d)}</span></div>`}).join('');
}
function weekStuff(){
  const mon=curMon(),key=isoKey(mon),W=wk(),end=new Date(mon);end.setDate(end.getDate()+6);
  $('#wlab').textContent=`Semana ${+key.slice(-2)} · ${mon.getDate()} ${MO[mon.getMonth()]} – ${end.getDate()} ${MO[end.getMonth()]}`;
  const per={},P=a=>per[a]||(per[a]=[0,0]);
  S.tpl.forEach(d=>d.forEach(b=>{P(b.a)[1]+=dur(b)}));
  for(const id in W){const r=recOf(id,W[id]);if(r)P(r.a)[0]+=r.m}
  const shown=areaList().filter(a=>P(a.id)[0]||P(a.id)[1]);
  $('#meters').innerHTML=shown.length?shown.map(a=>{const[g,q]=per[a.id];return `<li><div class="mh"><span>${esc(a.n)}</span><span>${fmtH(g)} / ${fmtH(q)}</span></div><div class="bar6"><i style="width:${q?Math.min(100,g/q*100):0}%"></i></div></li>`}).join(''):'<li class="empty">Sem blocos na rotina.</li>';
  $('#readMin').textContent=`Esta semana: ${fmtH(P('read')[0])} de ${fmtH(P('read')[1])} lidos.`;
  $('#strip').innerHTML=S.tpl.map((d,i)=>{const dt=new Date(mon);dt.setDate(dt.getDate()+i);return `<button class="col${ui.off===0&&i===todayIdx?' today':''}" data-day="${i}" data-go="hoje" aria-label="Abrir ${DL[i]}"><span class="dh"><b>${DN[i]}</b>${dt.getDate()}</span>${d.slice().sort(by).map(b=>`<i class="cell${W[b.id]?' ok':''}"></i>`).join('')}</button>`}).join('');
}
/* ---------- line chart ---------- */
function series(){
  const bd=lastD.byDate,hv=ds=>(bd.get(ds)||0)/60,today=new Date();today.setHours(0,0,0,0);
  if(ui.rg==='ano'){const y=today.getFullYear(),vals=Array(12).fill(0);
    bd.forEach((m,ds)=>{const[yy,mm]=ds.split('-').map(Number);if(yy===y)vals[mm-1]+=m/60});
    return {labels:MO.map(m=>m[0].toUpperCase()+m.slice(1)),vals:vals.map((v,i)=>i>today.getMonth()?null:v),plan:null,unit:'mês',title:String(y)}}
  if(ui.rg==='mes'){const y=today.getFullYear(),m=today.getMonth(),n=new Date(y,m+1,0).getDate(),labels=[],vals=[],plan=[];
    for(let d=1;d<=n;d++){const dt=new Date(y,m,d);labels.push(String(d));vals.push(dt>today?null:hv(dkey(dt)));plan.push(dayMin(S.tpl[(dt.getDay()+6)%7])/60)}
    return {labels,vals,plan,unit:'dia',title:MOF[m]}}
  const mon=curMon(),labels=[],vals=[],plan=[];
  for(let i=0;i<7;i++){const dt=new Date(mon);dt.setDate(dt.getDate()+i);labels.push(DN[i]);vals.push(dt>today?null:hv(dkey(dt)));plan.push(dayMin(S.tpl[i])/60)}
  return {labels,vals,plan,unit:'dia',title:'semana'};
}
const hfmt=h=>fmtH(Math.round(h*60));
let chartAnim=false,chartSel=null;
function drawChart(){
  const svg=$('#chart'),W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return;
  const {labels,vals,plan,unit}=series(),n=labels.length,narrow=W<520;
  const all=vals.filter(v=>v!=null).concat(plan||[]),mx=Math.max(1,...all);
  const step=mx<=4?1:mx<=8?2:mx<=20?5:mx<=60?10:mx<=150?25:50,ymax=Math.ceil(mx*1.1/step)*step;
  const L=36,Rr=14,T=14,B=26,iw=W-L-Rr,ih=H-T-B;
  const X=i=>L+(n===1?iw/2:i*iw/(n-1)),Y=v=>T+ih-v/ymax*ih;
  let g='';
  for(let v=0;v<=ymax+1e-9;v+=step)g+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#262628"/><text x="${L-8}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end">${v}h</text>`;
  const every=Math.ceil(n/(narrow?7:14));
  labels.forEach((l,i)=>{if(i%every===0||i===n-1&&n<=12)g+=`<text x="${X(i).toFixed(1)}" y="${H-6}" text-anchor="middle">${esc(l)}</text>`});
  if(plan)g+=`<path d="${plan.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+','+Y(v).toFixed(1)).join('')}" fill="none" stroke="#5a5a5f" stroke-width="1.5" stroke-dasharray="4 5"/>`;
  const pts=vals.map((v,i)=>v==null?null:[X(i),Y(v)]).filter(Boolean);
  if(pts.length){
    const line=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join('');
    g+=`<path id="carea" d="${line}L${pts[pts.length-1][0].toFixed(1)},${Y(0).toFixed(1)}L${pts[0][0].toFixed(1)},${Y(0).toFixed(1)}Z" fill="url(#ga)"/>`;
    g+=`<path id="cline" d="${line}" pathLength="1" fill="none" stroke="var(--gold)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    vals.forEach((v,i)=>{if(v==null)return;const sel=chartSel===i;if(n<=14||sel||i===pts.length-1)g+=`<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="${sel?6:4}" fill="${sel?'var(--gold2)':'#000'}" stroke="var(--gold)" stroke-width="2"/>`});
  }
  g+=`<rect x="${L}" y="${T}" width="${iw}" height="${ih}" fill="transparent" id="chit"/>`;
  svg.innerHTML=g;
  if(chartAnim){chartAnim=false;A($('#cline'),[{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:900,easing:'cubic-bezier(.6,0,.2,1)'});A($('#carea'),[{opacity:0},{opacity:1}],{duration:700,delay:300})}
  const got=vals.filter(v=>v!=null),tot=got.reduce((a,b)=>a+b,0),act=got.filter(v=>v>0);
  $('#fTot').textContent=hfmt(tot);$('#fTotL').textContent=ui.rg==='ano'?'no ano':ui.rg==='mes'?'no mês':'na semana';
  $('#fAvg').textContent=hfmt(act.length?tot/act.length:0);
  const bi=vals.reduce((b,v,i)=>v!=null&&(b<0||v>vals[b])?i:b,-1);
  $('#fBest').textContent=bi>=0?hfmt(vals[bi]):'0h';$('#fBestL').textContent=ui.rg==='ano'?`melhor mês${bi>=0?' · '+labels[bi]:''}`:`melhor dia${bi>=0?' · '+labels[bi]:''}`;
  $('#cinfo').textContent=chartSel!=null&&vals[chartSel]!=null?`${labels[chartSel]}${ui.rg==='mes'?' de '+series().title:''}: ${hfmt(vals[chartSel])} estudadas${plan?' · meta '+hfmt(plan[chartSel]):''}`:'Toque no gráfico para ver cada ponto. Linha tracejada: horas planejadas.';
}
$('#cfig').addEventListener('pointerdown',e=>{const svg=$('#chart'),r=svg.getBoundingClientRect(),n=series().labels.length,L=36,iw=r.width-50;const i=Math.max(0,Math.min(n-1,Math.round((e.clientX-r.left-L)/(iw/Math.max(1,n-1)))));chartSel=i;drawChart()});
const roChart=new ResizeObserver(()=>{if(page==='progresso')drawChart()});roChart.observe($('#cfig'));
function renderRead(){
  const pg=$('#pg'),tot=$('#tot');
  if(document.activeElement!==pg)pg.value=S.page||'';
  if(document.activeElement!==tot)tot.value=S.total||'';
  $('#pgbar').style.width=(S.total?Math.min(100,S.page/S.total*100):0)+'%';
  $('#lawsN').textContent=`${S.laws.length} de ${S.book.n} capítulos`;
  if(document.activeElement!==$('#bkT'))$('#bkT').value=S.book.t;
  if(document.activeElement!==$('#bkN'))$('#bkN').value=S.book.n;
  $('#laws').innerHTML=Array.from({length:S.book.n},(_,i)=>{const on=S.laws.includes(i+1);return `<button class="law${on?' ok':''}" data-law="${i+1}" aria-pressed="${on}" aria-label="Capítulo ${i+1}">${i+1}</button>`}).join('');
}
function renderAreas(){
  $('#areas').innerHTML=S.areas.map(a=>`<li><div class="fr"><span style="overflow-wrap:anywhere">${esc(a.n)}</span><span style="display:flex;gap:14px"><button class="rowb" data-ar="${esc(a.id)}" style="width:auto;padding:0">Renomear</button><button class="rowb red" data-ad="${esc(a.id)}" style="width:auto;padding:0">Excluir</button></span></div></li>`).join('')+'<li><button class="rowb" id="addArea">+ Nova disciplina</button></li>';
  $('#restore').closest('li').hidden=!S.legacy;
}
function askArea(cur){
  const n=(prompt(cur?'Novo nome da disciplina':'Nome da disciplina (ex.: Matemática)',cur||'')||'').trim().slice(0,40);
  if(!n||n===cur)return null;
  if(areaList().some(a=>a.n.toLowerCase()===n.toLowerCase())){toast('Já existe uma disciplina com esse nome');return null}
  return n;
}
function newArea(){const n=askArea();if(!n)return null;const id='d'+Date.now().toString(36);doEv('disciplina_criada',{id,n});persist();renderAreas();toast('Disciplina criada');return id}
/* ---------- painel de configuração da rotina (contas novas) ---------- */
let suDays=new Set();
function renderSetup(){
  $('#suAreas').innerHTML=S.areas.length?S.areas.map(a=>`<span>${esc(a.n)}<button type="button" data-sud="${esc(a.id)}" aria-label="Remover ${esc(a.n)}">×</button></span>`).join(''):'<span style="color:var(--mute)">Nenhuma ainda</span>';
  const v=$('#suA').value;$('#suA').innerHTML=areaList().map(a=>`<option value="${esc(a.id)}">${esc(a.n)}</option>`).join('');
  $('#suA').value=areaList().some(a=>a.id===v)?v:(S.areas[0]||READ).id;
  $('#suD').innerHTML=DN.map((n,i)=>`<button type="button" class="${suDays.has(i)?'on':''}" data-sudy="${i}" aria-pressed="${suDays.has(i)}">${n}</button>`).join('');
  const all=S.tpl.flatMap((d,i)=>d.map(b=>({b,i}))).sort((x,y)=>x.i-y.i||by(x.b,y.b));
  $('#suList').innerHTML=all.length?all.map(({b,i})=>`<li><div class="fr"><span>${DN[i]} · ${b.s?esc(b.s)+'–'+esc(b.e):fmtH(dur(b))} · ${esc(b.t)}</span><button type="button" class="rowb red" data-sux="${esc(b.id)}" style="width:auto;padding:0">Remover</button></div></li>`).join(''):'<li class="empty">Nenhum horário ainda. Escolha a disciplina, os dias e o horário acima.</li>';
  $('#suCount').textContent=all.length?`${all.length} bloco${all.length>1?'s':''}`:'';suNextLabel();
}
// painel em passos: 1 disciplinas, 2 blocos, 3 sono, 4 livro
let suStep=1;
const nBlocks=()=>S.tpl.reduce((c,d)=>c+d.length,0);
function suNextLabel(){const n=nBlocks();$('#suNext').textContent=suStep<4?'Próximo':n?`Começar com ${n} bloco${n>1?'s':''}`:'Começar'}
function suShow(n){
  suStep=n;$$('#setup .sustep').forEach(x=>x.hidden=+x.dataset.step!==n);
  $('#suStepN').textContent=`Passo ${n} de 4`;$$('.suprog i').forEach((x,k)=>x.classList.toggle('on',k<n));
  $('#suPrev').hidden=n===1;$('.sufoot').classList.toggle('one',n===1);$('#suMsg').textContent='';suNextLabel();$('#setup').scrollTop=0;
  A($(`#setup .sustep[data-step="${n}"]`),[{opacity:0,transform:'translateX(20px)'},{opacity:1,transform:'none'}],{duration:280});
}
function showSetup(){
  $('#suBed').value=S.bed;$('#suWake').value=S.wake;$('#suBk').value=S.book.t;$('#suBn').value=S.book.n;$('#suBookOn').checked=!!S.readOn;$('#suBookF').hidden=!S.readOn;$('#suMsg').textContent='';
  renderSetup();const el=$('#setup');el.hidden=false;suShow(1);A($('.sbox'),UP,{duration:460});
}
const needSetup=()=>user&&!S.legacy&&!S.setupDone&&!S.tpl.some(d=>d.length);
function maybeSetup(){if(needSetup()&&$('#setup').hidden&&$('#auth').hidden)showSetup()}
/* ---------- tutorial guiado (aparece uma vez por conta, depois do painel de rotina) ---------- */
const TOUR=[
  {sel:null,t:'Bem-vindo ao Firmo',p:'Um tour rápido para você aproveitar o app. Dá para pular quando quiser e rever depois em Ajustes.'},
  {sel:'.hero',t:'Seu dia',p:'O anel mostra quantos blocos você já concluiu hoje, o XP do dia e quanto falta para fechar o dia.'},
  {sel:'#list .ck',t:'Concluir um bloco',p:'Terminou de estudar? Toque no quadrado. Cada bloco vale XP: 1 ponto a cada 3 minutos.'},
  {sel:'#list .ed',t:'Editar ou excluir',p:'Toque na seta para mudar título, disciplina, horário ou duração, ou para excluir o bloco.'},
  {sel:'#seg',t:'Dias da semana',p:'Toque num dia para ver os blocos dele. Sua rotina se repete toda semana.'},
  {sel:'#add',t:'Adicionar bloco',p:'Crie novos blocos quando quiser, em qualquer dia.'},
  {sel:'#chals',t:'Desafios do dia',p:'"Feche o dia" vale +30 XP. Os outros são extras da sua disciplina: faça e toque no ícone para marcar.'},
  {sel:'.pbar',t:'Sequência e nível',p:'A chama conta os dias seguidos estudando. A barra mostra seu XP até o próximo nível. Não quebre a corrente.'},
  {sel:'#tabs [data-pg="desafios"]',t:'Aba Desafios',p:'Missões da semana com XP extra, seu nível e as medalhas que você já conquistou.'},
  {sel:'#tabs [data-pg="progresso"]',t:'Aba Progresso',p:'Gráfico das horas estudadas na semana, no mês e no ano, e horas por disciplina.'},
  {sel:'#tabs [data-pg="ajustes"]',t:'Aba Ajustes',p:'Disciplinas, lembretes no celular, livro, sons e instalar o app. Dica: ative os lembretes.'},
  {sel:null,t:'Pronto!',p:'Agora é com você. Bom estudo!'}];
let tourI=-1,TS=[];
const vis=el=>!!el&&el.offsetParent!==null;
function tourShow(i){
  tourI=i;const s=TS[i],sp=$('#tour .tspot'),bub=$('#tour .tbub'),last=i===TS.length-1;
  $('#tN').textContent=`${i+1} de ${TS.length}`;$('#tT').textContent=s.t;$('#tP').textContent=s.p;
  $('#tPrev').hidden=i===0;$('#tNext').textContent=last?'Começar a estudar':'Próximo';$('#tSkip').hidden=last;
  const el=s.sel&&$$(s.sel).find(vis);
  const place=()=>{
    if(!el){sp.classList.add('none');sp.style.cssText='left:50%;top:50%';bub.style.top=Math.max(16,(innerHeight-bub.offsetHeight)/2)+'px';return}
    sp.classList.remove('none');const r=el.getBoundingClientRect(),pad=6,h=bub.offsetHeight,below=r.bottom+pad+12;
    sp.style.cssText=`left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px`;
    bub.style.top=(below+h<innerHeight-12?below:Math.max(12,r.top-pad-12-h))+'px'};
  if(el){const r=el.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-90){el.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'});setTimeout(place,RM?0:400)}else place()}else place();
  A(bub,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:260});
}
function startTour(){
  if(page!=='hoje')go('hoje');
  if(!S.tpl[ui.day].length){const d=S.tpl.findIndex(x=>x.length);if(d>-1){ui.day=d;ui.off=0;renderDay(false);refresh()}}  // mostra um dia que tenha blocos
  window.scrollTo(0,0);
  TS=TOUR.filter(s=>!s.sel||$$(s.sel).some(vis));   // pula o que não existe (ex.: rotina sem blocos)
  $('#tour').hidden=false;tourShow(0);
}
function endTour(){$('#tour').hidden=true;tourI=-1;window.scrollTo(0,0);if(!S.tourDone){doEv('tour_visto');persist()}}
$('#tour').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.id==='tNext'){if(tourI<TS.length-1)tourShow(tourI+1);else endTour()}
  else if(t.id==='tPrev'){if(tourI>0)tourShow(tourI-1)}
  else if(t.id==='tSkip')endTour()});
addEventListener('resize',()=>{if(tourI>=0)tourShow(tourI)});
function closeSetup(){
  const bed=$('#suBed').value,wake=$('#suWake').value,bk=$('#suBk').value.trim(),bn=Math.max(1,Math.min(200,parseInt($('#suBn').value,10)||20));
  if(bed&&bed!==S.bed)doEv('ajuste',{k:'dormir',v:bed});
  if(wake&&wake!==S.wake)doEv('ajuste',{k:'acordar',v:wake});
  const bookOn=$('#suBookOn').checked&&!!bk;
  if(bookOn!==!!S.readOn)doEv('ajuste',{k:'livro',v:bookOn});
  if(bookOn&&bk!==S.book.t)doEv('livro_nome',{v:bk});
  if(bookOn&&bn!==S.book.n)doEv('livro_capitulos',{v:bn});
  if(!S.setupDone)doEv('rotina_configurada');
  ui.day=todayIdx;ui.off=0;after(true);$('#setup').hidden=true;go('hoje');
  if(!S.tourDone)setTimeout(startTour,900);
}
$('#suAF').addEventListener('submit',e=>{e.preventDefault();const inp=$('#suAN'),n=inp.value.trim().slice(0,40);if(!n)return;
  if(areaList().some(a=>a.n.toLowerCase()===n.toLowerCase())){$('#suMsg').textContent='Essa disciplina já existe.';return}
  const id='d'+Date.now().toString(36);doEv('disciplina_criada',{id,n});persist();inp.value='';$('#suMsg').textContent='';renderSetup();$('#suA').value=id});
$('#setup').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.sudy!==undefined){const i=+t.dataset.sudy;suDays.has(i)?suDays.delete(i):suDays.add(i);renderSetup();return}
  if(t.dataset.sud){const id=t.dataset.sud;if(S.tpl.some(d=>d.some(b=>b.a===id))){$('#suMsg').textContent='Remova antes os horários dessa disciplina.';return}doEv('disciplina_excluida',{id});persist();renderSetup();return}
  if(t.dataset.sux){doEv('bloco_excluido',{id:t.dataset.sux});persist();renderSetup();return}
  if(t.id==='suAdd'){const a=$('#suA').value,hasT=$('#suHasT').checked,s0=$('#suS').value,e0=$('#suE').value,ti=$('#suTi').value.trim()||areaName(a);
    if(!suDays.size){$('#suMsg').textContent='Escolha pelo menos um dia.';return}
    if(hasT&&(!s0||!e0||s0===e0)){$('#suMsg').textContent='Confira o horário de início e fim.';return}
    const when=hasT?{s:s0,e:e0}:{m:+$('#suM').value||30};
    [...suDays].sort().forEach((d,i)=>doEv('bloco_criado',{dia:d,bloco:Object.assign({id:'n'+Date.now().toString(36)+i,a,t:ti,d:''},when)}));
    persist();suDays=new Set();$('#suTi').value='';$('#suHasT').checked=false;$('#suHasT').dispatchEvent(new Event('change'));$('#suM').value='30';$('#suS').value='19:00';$('#suE').value='20:00';$('#suMsg').textContent='Adicionado. Repita para outra disciplina ou toque em Próximo.';renderSetup();return}
  if(t.id==='suPrev'){if(suStep>1)suShow(suStep-1);return}
  if(t.id==='suNext'){
    if(suStep===1&&!S.areas.length){$('#suMsg').textContent='Adicione pelo menos uma disciplina.';shake($('#suAF'));return}
    if(suStep===2&&!nBlocks()){$('#suMsg').textContent='Adicione pelo menos um bloco.';shake($('#suAdd'));return}
    if(suStep<4){suShow(suStep+1);return}
    closeSetup();toast('Rotina pronta',false,true);return}
  if(t.id==='suSkip'){closeSetup();return}
});
/* ---------- instalar o app (PWA) ---------- */
let instEvt=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function instSteps(){
  const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),android=/Android/.test(ua);
  if(ios)return 'No iPhone: abra no Safari, toque em Compartilhar (quadrado com seta) e depois em "Adicionar à Tela de Início".';
  if(android)return 'No Android: menu ⋮ do navegador → "Instalar app" ou "Adicionar à tela inicial".';
  if(navigator.brave)return 'No Brave: clique no ícone de instalar à direita da barra de endereço, ou abra o menu ☰ e procure "Instalar Firmo" (fica em "Salvar e compartilhar" ou "Mais ferramentas", conforme a versão).';
  if(/Edg\//.test(ua))return 'No Edge: menu … → "Apps" → "Instalar este site como um aplicativo".';
  if(/Firefox\//.test(ua))return 'O Firefox para computador não instala apps. Abra o Firmo no Chrome, Edge ou Brave para instalar.';
  if(/Safari\//.test(ua)&&!/Chrome\//.test(ua))return 'No Safari do Mac: menu Arquivo → "Adicionar ao Dock".';
  return 'No Chrome: clique no ícone de instalar à direita da barra de endereço, ou abra o menu ⋮ e procure "Instalar" (em "Transmitir, salvar e compartilhar").';
}
function renderInstall(){
  const b=$('#install'),h=$('#instHelp');if(!b)return;
  if(standalone()){b.textContent='App instalado';b.disabled=true;h.textContent='Se o ícone ainda for o antigo: desinstale o app e instale de novo pelo navegador. Seus dados ficam na conta.';return}
  b.disabled=false;b.textContent='Instalar app';h.textContent=instEvt?'Instala o Firmo com ícone próprio, em tela cheia e funcionando offline.':instSteps();
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEvt=e;renderInstall()});
addEventListener('appinstalled',()=>{instEvt=null;toast('Firmo instalado',false,true);renderInstall()});
/* ---------- lembretes por notificação ---------- */
const FN=SB_URL+'/functions/v1/firmo-notify';
const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const pushOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const b64u=k=>{const r=atob((k+'='.repeat((4-k.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
const pushSub=async()=>{try{return await (await navigator.serviceWorker.ready).pushManager.getSubscription()}catch(e){return null}};
let notifOn=false;
async function renderNotif(){
  const b=$('#notif'),h=$('#notifHelp'),tl=$('#notifTest').closest('li');
  if(!pushOK()){b.disabled=true;b.textContent='Lembretes indisponíveis';tl.hidden=true;
    h.textContent=isIOS()&&!standalone()?'No iPhone, os lembretes só funcionam com o Firmo instalado na Tela de Início (veja App acima) e iOS 16.4 ou mais novo. Instale e abra por lá.':'Este navegador não suporta notificações.';return}
  const sub=await pushSub();notifOn=!!sub&&Notification.permission==='granted';
  b.disabled=false;b.textContent=notifOn?'Desativar lembretes':'Ativar lembretes';tl.hidden=!notifOn;
  h.textContent=Notification.permission==='denied'?'As notificações estão bloqueadas para o Firmo. Libere nas configurações do celular ou do navegador.'
    :notifOn?'Lembretes às 12h, 18h e 21h nos dias com blocos pendentes. Fechou o dia, não chega nada.'
    :'Receba lembretes às 12h, 18h e 21h quando ainda houver blocos pendentes no dia.';
}
async function toggleNotif(){
  if(!user||!sb){toast('Entre na conta primeiro');return}
  if(notifOn){const sub=await pushSub();if(sub){await sb.from('firmo_push').delete().eq('endpoint',sub.endpoint);await sub.unsubscribe().catch(()=>{})}toast('Lembretes desativados');renderNotif();return}
  const perm=await Notification.requestPermission();   // precisa ser o primeiro passo do toque (exigência do iPhone)
  if(perm!=='granted'){renderNotif();return}
  try{
    const {key}=await (await fetch(FN+'?op=key')).json(),reg=await navigator.serviceWorker.ready;
    const sub=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(key)});
    const j=sub.toJSON(),tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Sao_Paulo';
    const {error}=await sb.from('firmo_push').upsert({endpoint:j.endpoint,user_id:user.id,p256dh:j.keys.p256dh,auth:j.keys.auth,tz});
    if(error)throw error;
    toast('Lembretes ativados',false,true);
  }catch(e){toast('Não deu para ativar: '+String(e&&e.message||e).slice(0,60))}
  renderNotif();
}
async function testNotif(){
  try{const {data}=await sb.auth.getSession();const r=await fetch(FN+'?op=test',{method:'POST',headers:{Authorization:'Bearer '+data.session.access_token}});const j=await r.json();
    toast(j.enviados?'Teste enviado: deve chegar em segundos':'O teste não chegou ao aparelho. Desative e ative de novo.')}catch(e){toast('Sem conexão')}
}
async function dropPush(){const sub=await pushSub();if(sub&&sb){try{await sb.from('firmo_push').delete().eq('endpoint',sub.endpoint)}catch(e){}await sub.unsubscribe().catch(()=>{})}}
function renderSet(){
  $('#ver').textContent=`Firmo · versão ${APP_VER}`;
  $('#bookOn').checked=!!S.readOn;
  renderNotif();
  renderInstall();
  renderAreas();
  $('#snd').checked=S.fx.snd;$('#vib').checked=S.fx.vib;$('#cft').checked=S.fx.cft;
  if(document.activeElement!==$('#bed'))$('#bed').value=S.bed;
  if(document.activeElement!==$('#wake'))$('#wake').value=S.wake;
  const sl=(mins(S.wake)-mins(S.bed)+1440)%1440,sp=$('#sleep');
  sp.textContent=`${fmtH(sl)} de sono por noite`+(sl<420?' — abaixo das 7h recomendadas para adultos.':'.');
  sp.classList.toggle('warn',sl<420);
}
function showPage(){
  if(!S.readOn&&page==='leitura')page='hoje';
  $('#tabs [data-pg="leitura"]').hidden=!S.readOn;
  PAGES.forEach(p=>$('#p-'+p).classList.toggle('on',p===page));
  $$('#tabs [data-pg]').forEach(b=>{b.classList.toggle('on',b.dataset.pg===page);b.setAttribute('aria-current',b.dataset.pg===page?'page':'false')});
  $$('#ranges button').forEach(b=>b.classList.toggle('on',b.dataset.rg===ui.rg));
}
function refresh(fresh){const D=lastD;header(D);hero(D);renderChals(fresh);renderDesafios(D);weekStuff();if(page==='progresso')drawChart();saveUi()}
function render(anim){showPage();renderDay(anim);refresh();renderRead();renderSet();placeInd()}
function saveUi(){try{ui.at=Date.now();localStorage.setItem(LK+'-ui',JSON.stringify(ui))}catch(e){}}
function go(p){
  if(p===page)return;page=p;
  try{history.replaceState(null,'','#'+p)}catch(e){}
  showPage();placeInd();window.scrollTo(0,0);
  if(p==='progresso'){chartAnim=true;drawChart()}
  stagger($$('#p-'+p+' [data-in]'),UP,45,{duration:460});
  if(p==='desafios')stagger($$('#medals .med'),[{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'none'}],30,{delay:200,duration:420,easing:'cubic-bezier(.3,1.4,.5,1)'});
}
/* ---------- actions & effects ---------- */
function act(mut,o){
  const b=lastD;mut();const a=derive();lastD=a;
  const dx=a.xp-b.xp;
  if(o&&dx)floatTxt(o.x,o.y,(dx>0?'+':'')+dx+' XP');
  const newCh=[...a.chalSet].filter(x=>!b.chalSet.has(x)),newQ=[...a.quests].filter(x=>!b.quests.has(x)),newDay=[...a.perfect].filter(x=>!b.perfect.has(x));
  const selDs=dkey(selDate()),freshIds=newCh.filter(x=>x.startsWith(selDs+':')).map(x=>x.split(':')[1]);
  if(dx>0){
    if(newCh.length)SFX.chal();else if(o&&o.law)SFX.law();else SFX.tick();
    buzz(12);if(o)burst(o.x,o.y,newDay.length?36:16,newDay.length?11:7);
    newCh.filter(x=>!x.endsWith(':all')).forEach(x=>{const[y,m,d]=x.slice(0,10).split('-').map(Number),c=chals(new Date(y,m-1,d)).find(z=>z.id===x.slice(11));if(c)toast(`Desafio concluído · +${c.x} XP`,false,true)});
  }else if(dx<0)SFX.untick();
  if(newDay.length)celebrate({owl:true,small:'Dia perfeito',title:'Dia concluído!',sub:a.streak>1?`Sequência de ${a.streak} dias. Não quebre a corrente.`:'Primeiro dia da sua sequência.',xp:CH.all.x,snd:'day',big:true});
  newQ.forEach(x=>{const[k,id]=[x.slice(0,x.lastIndexOf(':')),x.slice(x.lastIndexOf(':')+1)],q=questsOf(k).find(z=>z.id===id);if(q)celebrate({icon:medalSVG(true,`<g transform="translate(16 16)" color="#000" opacity=".7">${ICONS[q.ic].replace('width="20" height="20"','width="24" height="24"')}</g>`),small:'Missão da semana',title:'Missão concluída!',sub:q.n,xp:q.x,snd:'badge'})});
  if(a.level>lastLv){celebrate({owl:true,level:a.level,small:'Subiu de nível',title:`Nível ${a.level}`,sub:lvName(a.level),snd:'level',big:true})}
  lastLv=Math.max(lastLv,a.level);
  ACH.forEach(x=>{if(a.ach.has(x.id)&&!S.seen.includes(x.id)){S.seen.push(x.id);celebrate({icon:medalSVG(true),small:'Conquista desbloqueada',title:x.n,sub:x.d,snd:'badge'})}});
  if(a.streak>b.streak&&!newDay.length&&a.streak>1)toast(`Sequência: ${a.streak} dias`,false,true);
  if(a.level!==b.level)A($('#hlv'),POP,{duration:500,fill:'none'});
  if(a.streak!==b.streak)A($('#hstreak'),POP,{duration:500,fill:'none'});
  persist();refresh(freshIds);
}
function persist(){S.t=Date.now();saveLocal();clearTimeout(syncT);if(user)syncT=setTimeout(sync,1500)}
/* ---------- registro de ações (só cresce; fila local quando offline) ---------- */
const OBK=LK+'-outbox';
const PBK=LK+'-pend',SYK=LK+'-sync';
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}};
let outbox=load(OBK,[]),pend=load(PBK,[]),flushing=false;
const saveOutbox=()=>{try{localStorage.setItem(OBK,JSON.stringify(outbox));localStorage.setItem(PBK,JSON.stringify(pend))}catch(e){}};
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
function log(tipo,dados){const ev={id:uuid(),ts:new Date().toISOString(),tipo,dados:dados||{},uid:user?user.id:S.owner||null};outbox.push(ev);pend.push(ev);saveOutbox();return ev}
/* ---------- uma única função aplica cada ação: no uso normal e ao mesclar aparelhos ---------- */
const findIn=(X,id)=>{for(const d of X.tpl)for(const b of d)if(b.id===id)return b;return null};
const removeIn=(X,id)=>X.tpl.forEach(d=>{const i=d.findIndex(x=>x.id===id);if(i>-1)d.splice(i,1)});
function apply(X,ev){
  const v=ev.dados||{},at=Date.parse(ev.ts)||Date.now();
  switch(ev.tipo){
    case 'bloco':{const W=X.weeks[v.semana]||(X.weeks[v.semana]={}),b=findIn(X,v.id);
      if(v.feito)W[v.id]=v.rec||(b?Object.assign(mkRec(b,v.dia),{ts:at}):{d:v.dia,m:0,a:'read',s:'00:00',ts:at});else delete W[v.id];
      if(!Object.keys(W).length)delete X.weeks[v.semana];break}
    case 'capitulo':{const i=X.laws.indexOf(v.n);if(v.feito){if(i<0)X.laws.push(v.n);X.lawAt[v.n]=v.at||at}else{if(i>-1)X.laws.splice(i,1);delete X.lawAt[v.n]}break}
    case 'pagina':{X.page=v.v;const ds=v.dia||dkey(new Date(at));if(!X.pageLog.includes(ds)){X.pageLog.push(ds);X.pageLog=X.pageLog.slice(-400)}break}
    case 'total_paginas':X.total=v.v;break;
    case 'ajuste':if(v.k==='livro')X.readOn=!!v.v;else if(v.k==='dormir')X.bed=v.v;else if(v.k==='acordar')X.wake=v.v;else if(v.k in X.fx)X.fx[v.k]=!!v.v;break;
    case 'livro_nome':X.book.t=v.v;X.tpl.forEach(d=>d.forEach(b=>{if(b.a==='read')b.t=v.v}));break;
    case 'livro_capitulos':X.book.n=v.v;X.laws=X.laws.filter(x=>x<=v.v);Object.keys(X.lawAt).forEach(k=>{if(+k>v.v)delete X.lawAt[k]});break;
    case 'livro_novo':X.lawArc+=X.laws.length;X.lawAtArc=X.lawAtArc.concat(Object.values(X.lawAt)).slice(-2000);X.laws=[];X.lawAt={};X.page=0;X.total=0;X.book={t:'Novo livro',n:20};break;
    case 'bloco_criado':case 'bloco_editado':removeIn(X,v.bloco.id);X.tpl[v.dia].push(clone(v.bloco));break;
    case 'bloco_excluido':removeIn(X,v.id);break;
    case 'cronograma_restaurado':X.tpl=noTimes(clone(DEF));break;
    case 'disciplina_criada':if(!X.areas.some(a=>a.id===v.id))X.areas.push({id:v.id,n:v.n});break;
    case 'disciplina_renomeada':{const a=X.areas.find(a=>a.id===v.id);if(a)a.n=v.n;break}
    case 'disciplina_excluida':X.areas=X.areas.filter(a=>a.id!==v.id);break;
    case 'rotina_configurada':X.setupDone=true;break;
    case 'tour_visto':X.tourDone=true;break;
    case 'desafio':{const L=X.chalDone[v.dia]||(X.chalDone[v.dia]=[]),i=L.indexOf(v.id);if(v.feito){if(i<0)L.push(v.id)}else if(i>-1)L.splice(i,1);if(!L.length)delete X.chalDone[v.dia];break}
  }
  return X;
}
const doEv=(tipo,dados)=>apply(S,log(tipo,dados));
const mine=()=>outbox.filter(e=>!e.uid||(user&&e.uid===user.id));
async function flush(){
  if(!sb||!user)return false;if(flushing)return true;flushing=true;
  try{for(;;){const lote=mine().slice(0,200);if(!lote.length)return true;
    const {error}=await sb.from('firmo_events').upsert(lote.map(e=>({id:e.id,user_id:user.id,ts:e.ts,tipo:e.tipo,dados:e.dados})),{onConflict:'id',ignoreDuplicates:true});
    if(error)return false;const ids=new Set(lote.map(e=>e.id));outbox=outbox.filter(e=>!ids.has(e.id));saveOutbox()}}
  finally{flushing=false}
}
let edId=null;
$('#f-day').innerHTML=DL.map((d,i)=>`<option value="${i}">${d}</option>`).join('');
const fillAreas=v=>{$('#f-a').innerHTML=areaList().map(a=>`<option value="${esc(a.id)}">${esc(a.n)}</option>`).join('')+'<option value="__new">+ Nova disciplina…</option>';$('#f-a').value=v};
function openEd(id){
  edId=id;const b=id?find(id):{a:(S.areas[0]||READ).id,t:'',d:'',m:30};if(!b)return;
  $('#f-day').value=id?S.tpl.findIndex(d=>d.some(x=>x.id===id)):ui.day;
  $('#f-hasT').checked=!!b.s;$('#f-s').value=b.s||'19:00';$('#f-e').value=b.e||'20:00';{const fm=$('#f-m');fm.querySelectorAll('option.x').forEach(o=>o.remove());if(b.m&&![...fm.options].some(o=>+o.value===+b.m)){const o=new Option(fmtH(+b.m),String(b.m));o.className='x';fm.add(o)}fm.value=String(b.m||30)}timeRows();fillAreas(b.a);$('#f-t').value=b.t;$('#f-d').value=b.d||'';
  $('#edH').textContent=id?'Editar bloco':'Novo bloco';
  const del=$('#del');del.closest('ul').hidden=!id;del.textContent='Excluir bloco';del.dataset.arm='';
  const ov=$('#ov');ov.classList.add('on');
  A(ov,[{opacity:0},{opacity:1}],{duration:240});A($('#form'),[{transform:'translateY(100%)'},{transform:'none'}],{duration:420});
}
function closeEd(){
  const ov=$('#ov');if(!ov.classList.contains('on'))return;edId=null;
  const a=A($('#form'),[{transform:'none'},{transform:'translateY(100%)'}],{duration:260,fill:'forwards',easing:'cubic-bezier(.4,0,1,1)'});
  const b=A(ov,[{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});
  const done=()=>{ov.classList.remove('on');if(a)a.cancel();if(b)b.cancel()};if(a)a.onfinish=done;else done();
}
function after(anim){lastD=derive();persist();render(anim)}
$('#form').addEventListener('submit',e=>{
  e.preventDefault();const t=$('#f-t').value.trim();
  if(!t){shake($('#f-t').closest('li'));$('#f-t').focus();return}
  const hasT=$('#f-hasT').checked;if(hasT&&(!$('#f-s').value||!$('#f-e').value||$('#f-s').value===$('#f-e').value)){shake($('#f-s').closest('li'));return}
  const day=+$('#f-day').value,id=edId||('n'+Date.now().toString(36));
  doEv(edId?'bloco_editado':'bloco_criado',{dia:day,bloco:Object.assign({id,a:$('#f-a').value,t,d:$('#f-d').value.trim()},hasT?{s:$('#f-s').value,e:$('#f-e').value}:{m:+$('#f-m').value||30})});
  ui.day=day;closeEd();after(true);toast('Bloco salvo');
});
$('#del').addEventListener('click',e=>{const b=e.currentTarget;if(!b.dataset.arm){b.dataset.arm='1';b.textContent='Toque de novo para excluir';return}const id=edId,b0=find(id);closeEd();doEv('bloco_excluido',{id,titulo:b0&&b0.t});after(true)});
$('#cancel').addEventListener('click',closeEd);
function timeRows(){const on=$('#f-hasT').checked;$$('#form .f-t1').forEach(l=>l.hidden=!on);$$('#form .f-t0').forEach(l=>l.hidden=on)}
$('#f-hasT').addEventListener('change',timeRows);
$('#suHasT').addEventListener('change',e=>{const on=e.target.checked;$$('#setup .su-t1').forEach(l=>l.hidden=!on);$$('#setup .su-t0').forEach(l=>l.hidden=on)});
$('#bookOn').addEventListener('change',e=>{const on=e.target.checked;doEv('ajuste',{k:'livro',v:on});after(false);
  if(on){go('leitura');if(!S.book.t){toast('Cadastre o livro e quantos capítulos ele tem');setTimeout(()=>$('#bkT').focus(),400)}}else toast('Livro desligado. Seu progresso fica guardado.')});
$('#suBookOn').addEventListener('change',e=>{$('#suBookF').hidden=!e.target.checked});
$('#f-a').addEventListener('change',e=>{if(e.target.value!=='__new')return;const id=newArea();fillAreas(id||(S.areas[0]||READ).id)});
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')closeEd()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(tourI>=0)endTour();else if(celeOn)nextCele();else closeEd()}});
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(PAGES.includes(h))go(h)});
const center=el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}};
document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t||t.closest('#form')||t.closest('#cele')||t.closest('#setup')||t.closest('#tour'))return;
  if(t.dataset.pg){go(t.dataset.pg);return}
  if(t.dataset.rg){ui.rg=t.dataset.rg;chartSel=null;chartAnim=true;showPage();placeInd();drawChart();saveUi();return}
  if(t.dataset.day!==undefined){const d=+t.dataset.day,ch=d!==ui.day;ui.day=d;if(t.dataset.go){renderDay(false);refresh();go(t.dataset.go)}else{renderDay(ch);refresh();if(ch){A($('#chals'),UP,{duration:360});A($('.hero'),[{opacity:.4},{opacity:1}],{duration:360})}}return}
  if(t.dataset.cx){const id=t.dataset.cx,dt=selDate(),ds=dkey(dt);
    if(dt>new Date()){toast('Esse dia ainda não chegou');return}
    const on=!(S.chalDone[ds]||[]).includes(id),c=chals(dt).find(z=>z.id===id);
    A(t,POP,{duration:440,fill:'none'});act(()=>doEv('desafio',{dia:ds,id,feito:on,texto:c&&c.n}),center(t));return}
  if(t.dataset.tg){
    const id=t.dataset.tg,li=t.closest('li'),on=!li.classList.contains('ok');
    li.classList.toggle('ok',on);t.setAttribute('aria-pressed',String(on));
    A(t.firstElementChild,POP,{duration:440,fill:'none'});
    act(()=>{const b=find(id);doEv('bloco',{semana:isoKey(curMon()),dia:ui.day,id,titulo:b&&b.t,feito:on,rec:on&&b?mkRec(b,ui.day):undefined})},center(t));
    return}
  if(t.dataset.ed){openEd(t.dataset.ed);return}
  if(t.dataset.law){
    const n=+t.dataset.law,on=!S.laws.includes(n);
    t.classList.toggle('ok',on);t.setAttribute('aria-pressed',String(on));
    A(t,POP,{duration:380,fill:'none'});
    act(()=>doEv('capitulo',{n,feito:on,livro:S.book.t,at:Date.now()}),Object.assign(center(t),{law:true}));
    $('#lawsN').textContent=`${S.laws.length} de ${S.book.n} capítulos`;return}
  if(t.id==='prev'||t.id==='next'){
    ui.off+=t.id==='next'?1:-1;const dx=t.id==='next'?24:-24;
    render(false);if(page==='progresso'){chartAnim=true;drawChart()}
    A($('#strip'),[{opacity:0,transform:`translateX(${dx}px)`},{opacity:1,transform:'none'}],{duration:360});return}
  if(t.id==='wnow2'){ui.off=0;ui.day=todayIdx;render(true);return}
  if(t.id==='add'){openEd(null);return}
  if(t.id==='addArea'){newArea();return}
  if(t.id==='openSetup'){showSetup();return}
  if(t.id==='openTour'){startTour();return}
  if(t.id==='notif'){toggleNotif();return}
  if(t.id==='notifTest'){testNotif();return}
  if(t.id==='install'){if(instEvt){instEvt.prompt();instEvt.userChoice.finally(()=>{instEvt=null;renderInstall()})}else{renderInstall();A($('#instHelp'),[{color:'var(--gold2)'},{color:'var(--mute)'}],{duration:1600})}return}
  if(t.dataset.ar){const a=S.areas.find(x=>x.id===t.dataset.ar),n=a&&askArea(a.n);if(n){doEv('disciplina_renomeada',{id:a.id,n});after(false);toast('Disciplina renomeada')}return}
  if(t.dataset.ad){const id=t.dataset.ad,used=S.tpl.reduce((c,d)=>c+d.filter(b=>b.a===id).length,0);
    if(used){toast(`${used} bloco${used>1?'s usam':' usa'} essa disciplina. Mude ou exclua antes.`);return}
    if(!t.dataset.arm){t.dataset.arm='1';t.textContent='Confirmar';return}
    doEv('disciplina_excluida',{id});after(false);toast('Disciplina excluída');return}
  if(t.id==='copy'){navigator.clipboard.writeText(JSON.stringify(S)).then(()=>toast('Backup copiado')).catch(()=>toast('Não foi possível copiar'));return}
  if(t.id==='restore'){if(!t.dataset.arm){t.dataset.arm='1';t.textContent='Toque de novo para restaurar';return}t.dataset.arm='';t.textContent='Restaurar cronograma padrão';doEv('cronograma_restaurado');after(false);toast('Cronograma restaurado')}
});
const num=v=>Math.max(0,parseInt(v,10)||0);
$('#pg').addEventListener('change',e=>{const v=num(e.target.value);act(()=>doEv('pagina',{v,dia:dkey(new Date())}),center(e.target));renderRead()});
$('#tot').addEventListener('change',e=>{doEv('total_paginas',{v:num(e.target.value)});persist();renderRead()});
$('#bed').addEventListener('change',e=>{if(e.target.value){doEv('ajuste',{k:'dormir',v:e.target.value});persist();renderSet()}});
$('#wake').addEventListener('change',e=>{if(e.target.value){doEv('ajuste',{k:'acordar',v:e.target.value});persist();renderSet()}});
['snd','vib','cft'].forEach(k=>$('#'+k).addEventListener('change',e=>{doEv('ajuste',{k,v:e.target.checked});persist();if(k==='snd'&&S.fx.snd)SFX.tick();if(k==='cft'&&S.fx.cft){const c=center(e.target);burst(c.x,c.y,24,8)}if(k==='vib')buzz(15)}));
/* ---------- livro ---------- */
$('#bkT').addEventListener('change',e=>{const t=e.target.value.trim();if(!t)return;doEv('livro_nome',{v:t});persist();renderRead();renderDay(false)});
$('#bkN').addEventListener('change',e=>{const n=Math.max(1,Math.min(200,parseInt(e.target.value,10)||1));doEv('livro_capitulos',{v:n});lastD=derive();persist();renderRead();refresh()});
$('#newBook').addEventListener('click',e=>{const b=e.currentTarget;if(!b.dataset.arm){b.dataset.arm='1';b.textContent='Toque de novo: zera os capítulos e mantém o XP';return}
  b.dataset.arm='';b.textContent='Terminei: começar novo livro';
  act(()=>doEv('livro_novo',{anterior:S.book.t,capitulos_lidos:S.laws.length}),null);
  renderRead();toast('Novo livro: edite o nome e os capítulos');});
/* ---------- conta e sincronização ---------- */
const APP_URL=location.origin+location.pathname,APP_VER='18';
const syncStat=t=>{$('#syncS').textContent=t};
function renderAcc(){$('#accE').textContent=user?user.email:'Não conectado';const b=$('#accB');b.textContent=user?'Sair':'Entrar';b.dataset.arm=''}
function adopt(data){S=normalize(data);saveLocal();lastD=derive();lastLv=lastD.level;ACH.forEach(a=>{if(lastD.ach.has(a.id)&&!S.seen.includes(a.id))S.seen.push(a.id)});render(false)}
const getSync=()=>{const x=load(SYK,null);return x&&user&&x.uid===user.id?x.at:null};
const setSync=at=>{try{localStorage.setItem(SYK,JSON.stringify({uid:user.id,at}))}catch(e){}};
const myPend=()=>pend.filter(e=>!e.uid||(user&&e.uid===user.id));
const dropPend=P=>{const ids=new Set(P.map(e=>e.id));pend=pend.filter(e=>!ids.has(e.id));saveOutbox()};
// aparelho que nunca sincronizou nesta conta: une os dois estados sem perder marcações
function mergeStates(a,b){
  a=normalize(clone(a));b=normalize(clone(b));const [n,o]=(b.t||0)>(a.t||0)?[b,a]:[a,b];
  for(const k in o.weeks){const W=n.weeks[k]||(n.weeks[k]={});for(const id in o.weeks[k])if(!(id in W))W[id]=o.weeks[k][id]}
  if(o.book.t===n.book.t)o.laws.forEach(x=>{if(!n.laws.includes(x)&&x<=n.book.n){n.laws.push(x);n.lawAt[x]=o.lawAt[x]}});
  n.pageLog=[...new Set(n.pageLog.concat(o.pageLog))].sort().slice(-400);
  n.seen=[...new Set(n.seen.concat(o.seen))];
  return n;
}
// reconstrói o estado: última cópia diária + todas as ações registradas depois dela
async function rebuild(){
  const h=await sb.from('firmo_history').select('data').eq('user_id',user.id).order('dia',{ascending:false}).limit(1).maybeSingle();
  if(h.error)return null;
  const X=normalize(h.data?clone(h.data.data):{}),since=new Date(X.t||0).toISOString();let evs=[];
  for(let from=0;;from+=1000){const r=await sb.from('firmo_events').select('ts,tipo,dados').eq('user_id',user.id).gt('ts',since).order('ts').range(from,from+999);
    if(r.error)return null;evs=evs.concat(r.data);if(r.data.length<1000)break}
  if(!h.data&&!evs.length)return null;
  evs.forEach(e=>apply(X,e));X.t=Date.now();return X;
}
async function sync(){
  if(!sb||!user)return false;clearTimeout(syncT);
  const ok=(await pull())&&(await flush());if(ok)maybeSetup();const n=new Set(mine().concat(myPend()).map(e=>e.id)).size;
  syncStat(!ok?(navigator.onLine?'Erro ao sincronizar':'Offline')+(n?` · ${n} pendente${n>1?'s':''}`:''):'Sincronizado');
  return ok&&!n;
}
async function pull(){
  if(!sb||!user)return false;if(pulling)return true;pulling=true;syncStat('Sincronizando…');
  try{
    if(S.owner&&S.owner!==user.id)adopt({});
    for(let i=0;i<4;i++){
      const r=await sb.from('firmo_state').select('data,updated_at').eq('user_id',user.id).maybeSingle();
      if(r.error)return false;
      const row=r.data,raw=row&&row.data,bad=!!row&&(!raw||typeof raw!=='object'||Array.isArray(raw));
      const fixed=(!row&&!S.t)||bad?await rebuild():null;   // nuvem vazia ou corrompida: reconstrói
      const known=getSync(),P=myPend(),R=bad?fixed||{}:raw;
      let next,write;
      if(!row){next=S.t?S:fixed||S;write=true}
      else if(known&&row.updated_at===known&&!bad){if(!P.length){dropPend(P);return true}next=S;write=true}  // só este aparelho mudou
      else if(!known){next=S.t?mergeStates(S,R):normalize(clone(R));write=!!S.t||bad}                      // primeiro sync neste aparelho
      else{next=P.reduce((X,e)=>apply(X,e),normalize(clone(R)));write=P.length>0||bad}                     // outro aparelho mudou: minhas ações por cima
      if(next!==S)adopt(next);
      if(!write){setSync(row.updated_at);dropPend(P);return true}
      S.owner=user.id;S.t=Math.max(Date.now(),S.t||0);saveLocal();
      const now=new Date().toISOString();
      const w=row?await sb.from('firmo_state').update({data:S,updated_at:now}).eq('user_id',user.id).eq('updated_at',row.updated_at).select('updated_at')
                 :await sb.from('firmo_state').insert({user_id:user.id,data:S,updated_at:now}).select('updated_at');
      if(w.error&&w.error.code!=='23505')return false;
      if(!w.error&&w.data.length){setSync(w.data[0].updated_at);dropPend(P);return true}
      // outro aparelho gravou no meio: busca de novo e mescla
    }
    return false;
  }catch(e){return false}finally{pulling=false}
}
let aMode='in';
function updAuth(keepMsg){
  const up=aMode==='up',rs=aMode==='reset';
  $('#aGo').textContent=rs?'Salvar nova senha':up?'Criar conta':'Entrar';
  $('#aSw').textContent=up?'Já tem conta? Entrar':'Não tem conta? Criar conta';
  $('#aSw').hidden=rs;$('#aFg').hidden=up||rs;$('#aEw').hidden=rs;
  $('#aSub').textContent=rs?'Escolha uma nova senha.':up?'Crie sua conta para salvar seu progresso na nuvem.':'Sua rotina de estudos, firme todo dia.';
  $('#aP').autocomplete=up||rs?'new-password':'current-password';
  if(!keepMsg)amsg('');
}
function amsg(t,err){const m=$('#aMsg');m.textContent=t;m.classList.toggle('err',!!err);if(t&&err)shake($('#aform'))}
function showAuth(m){aMode=m||'in';updAuth();const a=$('#auth');a.hidden=false;A($('#aform'),UP,{duration:460})}
function hideAuth(){const el=$('#auth');if(el.hidden)return;const a=A(el,[{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});const done=()=>{el.hidden=true;if(a)a.cancel()};if(a)a.onfinish=done;else done()}
function ptErr(e){const m=String((e&&e.message)||e);
  if(/Invalid login credentials/i.test(m))return 'E-mail ou senha incorretos.';
  if(/already registered|already exists/i.test(m))return 'Este e-mail já tem conta. Toque em "Entrar".';
  if(/not confirmed/i.test(m))return 'Confirme seu e-mail pelo link que enviamos e tente de novo.';
  if(/at least 6|Password should/i.test(m))return 'A senha precisa ter pelo menos 6 caracteres.';
  if(/rate limit|too many|security purposes/i.test(m))return 'Muitas tentativas. Aguarde alguns minutos.';
  if(/invalid.*email|email.*invalid/i.test(m))return 'E-mail inválido.';
  if(/fetch|network/i.test(m))return 'Sem conexão. Tente de novo.';
  return 'Não deu certo: '+m;}
$('#aSw').addEventListener('click',()=>{aMode=aMode==='up'?'in':'up';updAuth()});
$('#aFg').addEventListener('click',async()=>{
  const em=$('#aE').value.trim();if(!em){amsg('Digite seu e-mail acima e toque em "Esqueci a senha".',1);return}
  if(!sb){amsg('Sem conexão com o servidor.',1);return}
  const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:APP_URL});
  amsg(error?ptErr(error):'Enviamos um link para redefinir a senha. Abra pelo e-mail.',!!error);
});
$('#aform').addEventListener('submit',async e=>{
  e.preventDefault();
  if(!sb){amsg('Sem conexão com o servidor. Conecte-se à internet e tente de novo.',1);return}
  const em=$('#aE').value.trim(),pw=$('#aP').value,go=$('#aGo');
  if(aMode!=='reset'&&!/^\S+@\S+\.\S+$/.test(em)){amsg('Digite um e-mail válido.',1);return}
  if(pw.length<6){amsg('A senha precisa ter pelo menos 6 caracteres.',1);return}
  go.disabled=true;
  try{
    if(aMode==='reset'){const {error}=await sb.auth.updateUser({password:pw});if(error)throw error;toast('Senha atualizada');hideAuth();return}
    if(aMode==='up'){
      const {data,error}=await sb.auth.signUp({email:em,password:pw,options:{emailRedirectTo:APP_URL}});
      if(error)throw error;
      if(!data.session){aMode='in';updAuth();amsg('Conta criada. Abra o link de confirmação no seu e-mail e depois entre aqui.');return}
    }else{const {error}=await sb.auth.signInWithPassword({email:em,password:pw});if(error)throw error}
  }catch(err){amsg(ptErr(err),1)}
  finally{go.disabled=false}
});
$('#accB').addEventListener('click',async e=>{
  const b=e.currentTarget;
  if(!user){showAuth('in');return}
  if(!b.dataset.arm){b.dataset.arm='1';b.textContent='Toque de novo para sair';return}
  b.textContent='Sincronizando…';
  if(!(await sync())){renderAcc();toast('Há ações que ainda não subiram. Conecte-se à internet antes de sair.',true);setTimeout(()=>$('#toast').classList.remove('on'),3500);return}
  await dropPush();
  try{await sb.auth.signOut()}catch(x){}
  try{localStorage.removeItem(SYK)}catch(e){}
  user=null;adopt({});renderAcc();syncStat('');showAuth('in');
});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&user)sync()});
addEventListener('online',()=>{if(user)sync()});
async function boot(){
  renderAcc();
  if(!window.supabase){syncStat(navigator.onLine?'Servidor indisponível':'Offline');if(!S.owner)showAuth('in');return}
  sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'firmo-auth'}});
  sb.auth.onAuthStateChange((ev,session)=>{
    if(ev==='PASSWORD_RECOVERY'){showAuth('reset');return}
    const u=session?session.user:null,changed=(u&&u.id)!==(user&&user.id);
    user=u;renderAcc();
    if(u&&changed){if(aMode!=='reset')hideAuth();setTimeout(sync,0)}
  });
  const {data}=await sb.auth.getSession();
  user=data&&data.session?data.session.user:null;renderAcc();
  if(user)sync();else showAuth('in');
}
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
const roInd=new ResizeObserver(()=>placeInd());roInd.observe(document.body);
render(false);
const sp=$('#splash');
function start(withIntro){
  hold=false;refresh();
  if(page==='progresso')drawChart();
  if(withIntro){stagger([$('.pbar'),...$$('#p-'+page+' [data-in]')],UP,55,{duration:520});A($('.tabbar'),[{opacity:0,transform:'translateY(100%)'},{opacity:1,transform:'none'}],{duration:560,delay:120});if(page==='progresso')chartAnim=true}
}
if(RM||!sp.animate){
  sp.style.display='none';
  for(const s of ['#ringP','#hxpb'])$(s).style.transition='none';
  start(false);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{for(const s of ['#ringP','#hxpb'])$(s).style.transition=''}));
}else{
  // abertura: coruja sobe de baixo com mola, pisca, o nome aparece e ela sobe para o lugar
  const L=$('#spL'),N=sp.lastElementChild,snd=soundOK(),T=[],at=(ms,f)=>T.push(setTimeout(f,ms)),lift=N.offsetHeight/2+8;
  L.animate([{opacity:0,transform:`translateY(${Math.round(innerHeight*.55)}px) scale(.86,1.12)`},{opacity:1,transform:`translateY(${lift-12}px) scale(1.05,.95)`,offset:.72},{opacity:1,transform:`translateY(${lift+3}px) scale(.98,1.02)`,offset:.87},{opacity:1,transform:`translateY(${lift}px)`}],{duration:760,easing:'cubic-bezier(.22,.9,.3,1)',fill:'both'});
  N.animate([{opacity:0,transform:'translateY(14px)',letterSpacing:'.22em'},{opacity:1,transform:'none',letterSpacing:'-.02em'}],{duration:540,delay:1060,easing:EASE,fill:'both'});
  at(860,()=>$$('#spL .eye').forEach(e=>e.animate([{transform:'scaleY(1)'},{transform:'scaleY(.1)'},{transform:'scaleY(1)'}],{duration:200})));
  at(1000,()=>L.animate([{transform:`translateY(${lift}px)`},{transform:'translateY(-5px)',offset:.7},{transform:'none'}],{duration:500,easing:EASE,fill:'forwards'}));
  if(snd){SFX.rise();at(540,SFX.land);at(860,SFX.blink);at(1060,SFX.name)}
  let ended=false;
  const finish=()=>{if(ended)return;ended=true;T.forEach(clearTimeout);const a=sp.animate([{opacity:1},{opacity:0}],{duration:340,easing:EASE,fill:'forwards'});a.onfinish=()=>{sp.style.display='none'};start(true)};
  at(1900,finish);sp.addEventListener('pointerdown',finish,{once:true});   // toque pula a abertura
}
boot();
}
