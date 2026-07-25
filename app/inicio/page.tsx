import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Match = { id: string; match_date: string; kick_off: string | null; venue: string | null; status: string; home_label: string; away_label: string; home_score: number | null; away_score: number | null; team: { name: string; short_name: string }[] | null };

export default async function Inicio() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser(); if (!user) redirect("/");
  const [{ data: profile }, { data: matches }] = await Promise.all([
    supabase.from("profiles").select("display_name, role").eq("id", user.id).single(),
    supabase.from("matches").select("id,match_date,kick_off,venue,status,home_label,away_label,home_score,away_score,team:teams(name,short_name)").order("match_date").order("kick_off").limit(12),
  ]);
  return <main className="appShell"><header className="appHeader"><div className="brand"><img src="/gol-dillera-crest.png" alt="Gol Dillera F.C." /><div><b>GOL DILLERA</b><span>MATCHDAY</span></div></div><div className="role">{profile?.role ?? "invitado"}</div></header>
    <section className="hero"><p className="eyebrow">TEMPORADA 2026</p><h1>El partido se vive antes, durante y después.</h1><p>{profile?.display_name ? `Hola, ${profile.display_name}.` : "Bienvenido a Gol Dillera."}</p></section>
    <section><div className="sectionTitle"><h2>Partidos</h2><span>{matches?.length ?? 0} registrados</span></div>{matches?.length ? <div className="cards">{matches.map((match: Match) => <article className="matchCard" key={match.id}><div className="matchTop"><span>{match.team?.[0]?.short_name ?? "GOL DILLERA"}</span><time>{new Intl.DateTimeFormat("es-CL", { weekday: "short", day: "numeric", month: "short" }).format(new Date(`${match.match_date}T12:00:00`))}</time></div><div className="matchLine"><strong>{match.home_label}</strong><b>{match.home_score ?? "–"} <small>vs</small> {match.away_score ?? "–"}</b><strong>{match.away_label}</strong></div><p>{match.kick_off?.slice(0,5) ?? "Hora por definir"}{match.venue ? ` · ${match.venue}` : ""}</p><span className="status">{match.status}</span></article>)}</div> : <div className="empty"><h2>Aún no hay partidos cargados</h2><p>El administrador podrá crear campeonatos, planteles y partidos desde Supabase mientras terminamos los módulos de gestión.</p></div>}</section>
  </main>;
}
