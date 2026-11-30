// Firmo: lembretes por notificação push.
// - GET  ?op=key   → chave pública para o app se inscrever (gerada na 1ª execução e guardada em firmo_secrets)
// - POST ?op=test  → envia um teste para os aparelhos do usuário logado (Authorization: Bearer <token do usuário>)
// - POST (agendador, a cada hora, header x-cron-secret) → às 12h, 18h e 21h no fuso de cada aparelho,
//   avisa quem ainda tem blocos pendentes no dia. ?dry=1 simula sem enviar; ?hour=18 força o horário (só com dry).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const SLOTS: Record<number, number> = { 12: 0, 18: 1, 21: 2 };
const TITLES = ["Bora estudar", "Ainda dá tempo", "Última chamada"];
const MSGS = [
  [
    "Metade do dia já foi. Faltam {n} bloco{s}. Vai deixar pra depois de novo?",
    "{n} bloco{s} te esperando. Começa agora e o resto do dia fica leve.",
    "Coruja que é coruja não enrola. {n} bloco{s} pra hoje.",
  ],
  [
    "Fim de tarde e {n} bloco{s} ainda aberto{s}. A desculpa de hoje vai ser qual?",
    "Ninguém vai estudar por você. Falta{m} {n} bloco{s}.",
    "O você de amanhã vai agradecer ou vai cobrar. {n} bloco{s} pendente{s}.",
    "Disciplina é fazer mesmo sem vontade. {n} bloco{s}, bora.",
  ],
  [
    "Última chamada: {n} bloco{s} pra fechar o dia.",
    "Vai dormir devendo {n} bloco{s}? Ainda dá tempo.",
    "Sua sequência está em jogo. Fecha o dia antes de deitar: falta{m} {n}.",
  ],
];
const fmt = (t: string, n: number) => t.replaceAll("{n}", String(n)).replaceAll("{s}", n > 1 ? "s" : "").replaceAll("{m}", n > 1 ? "m" : "");
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

async function secret(k: string): Promise<string | null> {
  const { data } = await sb.from("firmo_secrets").select("v").eq("k", k).maybeSingle();
  return data?.v ?? null;
}
async function vapid(): Promise<string> {
  let pub = await secret("vapid_public"), priv = await secret("vapid_private");
  if (!pub || !priv) {
    const k = webpush.generateVAPIDKeys();
    const { error } = await sb.from("firmo_secrets").insert([{ k: "vapid_public", v: k.publicKey }, { k: "vapid_private", v: k.privateKey }]);
    if (error) { pub = await secret("vapid_public"); priv = await secret("vapid_private"); } // outra execução criou antes
    else { pub = k.publicKey; priv = k.privateKey; }
  }
  webpush.setVapidDetails("https://joaovitortolentino.github.io/firmo/", pub!, priv!);
  return pub!;
}

// data e hora locais do aparelho
function local(tz: string) {
  let f: Intl.DateTimeFormat;
  try { f = new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23", weekday: "short" }); }
  catch { f = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23", weekday: "short" }); }
  const p = Object.fromEntries(f.formatToParts(new Date()).map((x) => [x.type, x.value]));
  const dow = ({ Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 } as Record<string, number>)[p.weekday];
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, dow, date: `${p.year}-${p.month}-${p.day}` };
}
// mesma chave de semana do app (ISO, segunda a domingo)
function isoKey(y: number, m: number, d: number, dow: number) {
  const mon = Date.UTC(y, m - 1, d) - dow * 864e5, th = new Date(mon + 3 * 864e5), yy = th.getUTCFullYear();
  const j4 = new Date(Date.UTC(yy, 0, 4)), w1 = Date.UTC(yy, 0, 4) - ((j4.getUTCDay() + 6) % 7) * 864e5;
  return `${yy}-S${String(1 + Math.round((th.getTime() - w1) / 6048e5)).padStart(2, "0")}`;
}

type Sub = { endpoint: string; user_id: string; p256dh: string; auth: string; tz: string; sent_day: string | null; sent_slots: number[] };
async function send(s: Sub, payload: { title: string; body: string }) {
  try {
    await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 3600, urgency: "high" });
    return true;
  } catch (e) {
    const c = (e as { statusCode?: number }).statusCode;
    if (c === 404 || c === 410) await sb.from("firmo_push").delete().eq("endpoint", s.endpoint); // inscrição expirada
    console.log("push falhou", c, String((e as { body?: string; message?: string }).body ?? (e as Error).message).slice(0, 200));
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const url = new URL(req.url), op = url.searchParams.get("op");
  const pub = await vapid();
  if (op === "key") return json({ key: pub });

  if (op === "test") {
    const tok = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: u } = await sb.auth.getUser(tok);
    if (!u?.user) return json({ error: "login" }, 401);
    const { data: subs } = await sb.from("firmo_push").select("*").eq("user_id", u.user.id);
    const r = await Promise.all(((subs ?? []) as Sub[]).map((s) => send(s, { title: "Firmo", body: "Notificações ligadas. Agora não tem desculpa." })));
    return json({ enviados: r.filter(Boolean).length, aparelhos: r.length });
  }

  if (req.headers.get("x-cron-secret") !== (await secret("cron"))) return json({ error: "forbidden" }, 403);
  const dry = url.searchParams.get("dry") === "1", force = dry ? url.searchParams.get("hour") : null;
  const { data: subs } = await sb.from("firmo_push").select("*");
  const out: unknown[] = [];
  for (const s of (subs ?? []) as Sub[]) {
    const L = local(s.tz), slot = SLOTS[force ? +force : L.h];
    if (slot === undefined) continue;
    if (!dry && s.sent_day === L.date && s.sent_slots.includes(slot)) continue;
    const { data: st } = await sb.from("firmo_state").select("data").eq("user_id", s.user_id).maybeSingle();
    const D = st?.data;
    if (!D || typeof D !== "object") continue;
    const bl = (D.tpl?.[L.dow] ?? []) as { id: string }[], W = D.weeks?.[isoKey(L.y, L.m, L.d, L.dow)] ?? {};
    const n = bl.filter((b) => !W[b.id]).length;
    if (!bl.length || !n) continue;
    const body = fmt(pick(MSGS[slot]), n);
    out.push({ usuario: s.user_id.slice(0, 8), slot, pendentes: n, mensagem: body });
    if (dry) continue;
    if (await send(s, { title: TITLES[slot], body })) {
      await sb.from("firmo_push").update({ sent_day: L.date, sent_slots: s.sent_day === L.date ? [...s.sent_slots, slot] : [slot] }).eq("endpoint", s.endpoint);
    }
  }
  return json({ dry, avisos: out });
});
