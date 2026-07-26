import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Match = {
  id: string;
  match_date: string;
  kick_off: string | null;
  venue: string | null;
  status: string;
  home_label: string;
  away_label: string;
  home_score: number | null;
  away_score: number | null;
  team: { name: string; short_name: string }[] | null;
};

const stateLabel: Record<string, string> = {
  scheduled: "Próximo partido",
  live: "En juego",
  finished: "Finalizado",
  postponed: "Reprogramado",
};

function matchDate(date: string, time: string | null) {
  const formatted = new Intl.DateTimeFormat("es-CL", {
    weekday: "long", day: "numeric", month: "long",
  }).format(new Date(`${date}T12:00:00`));
  return `${formatted}${time ? ` · ${time.slice(0, 5)}` : ""}`;
}

export default async function Inicio() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const [{ data: profile }, { data: matches }] = await Promise.all([
    supabase.from("profiles").select("display_name, role").eq("id", user.id).single(),
    supabase.from("matches")
      .select("id,match_date,kick_off,venue,status,home_label,away_label,home_score,away_score,team:teams(name,short_name)")
      .order("match_date").order("kick_off").limit(12),
  ]);
  const nextMatch = matches?.find((match) => match.status === "scheduled" || match.status === "live");
  const hasStaffAccess = profile?.role === "admin" || profile?.role === "scorekeeper";

  return (
    <main className="matchdayShell">
      <header className="matchdayHeader">
        <div className="brand">
          <img src="/gol-dillera-crest.png" alt="Escudo Gol Dillera F.C." />
          <div><b>GOL DILLERA</b><span>MATCHDAY</span></div>
        </div>
        <div className="userChip"><span className="userDot" />{profile?.display_name ?? "Invitado"}</div>
      </header>

      <section className="welcomePanel">
        <div>
          <p className="eyebrow">TEMPORADA 2026</p>
          <h1>Todo el fútbol de Gol Dillera,<br />en una sola cancha.</h1>
          <p className="welcomeCopy">Fixture, convocatorias, resultado y la historia de cada jornada.</p>
        </div>
        <div className="crestWatermark"><img src="/gol-dillera-crest.png" alt="" /></div>
      </section>

      {nextMatch ? (
        <section className="nextMatch" aria-label="Próximo partido">
          <div className="nextMatchMeta"><span className={nextMatch.status === "live" ? "liveDot" : ""}>{stateLabel[nextMatch.status] ?? "Partido"}</span><time>{matchDate(nextMatch.match_date, nextMatch.kick_off)}</time></div>
          <div className="nextMatchTeams"><strong>{nextMatch.home_label}</strong><b>{nextMatch.home_score ?? "–"} <small>vs</small> {nextMatch.away_score ?? "–"}</b><strong>{nextMatch.away_label}</strong></div>
          {nextMatch.venue && <p>{nextMatch.venue}</p>}
        </section>
      ) : (
        <section className="seasonCallout">
          <div className="calloutBall">⚽</div>
          <div><p className="eyebrow">PRÓXIMA JORNADA</p><h2>La temporada está por comenzar.</h2><p>El fixture aparecerá aquí apenas se registre el primer partido.</p></div>
        </section>
      )}

      <section className="dashboardSection">
        <div className="sectionTitle"><div><p className="eyebrow">CENTRO DE PARTIDOS</p><h2>La cancha de hoy</h2></div><span>{matches?.length ?? 0} partidos</span></div>
        {matches?.length ? (
          <div className="matchGrid">{matches.map((match: Match) => <article className="matchCard" key={match.id}>
            <div className="matchCardTop"><span>{stateLabel[match.status] ?? "Partido"}</span><time>{matchDate(match.match_date, match.kick_off)}</time></div>
            <div className="matchCardTeams"><strong>{match.home_label}</strong><b>{match.home_score ?? "–"} <small>vs</small> {match.away_score ?? "–"}</b><strong>{match.away_label}</strong></div>
            <p>{match.venue ?? "Cancha por confirmar"}</p>
          </article>)}</div>
        ) : (
          <div className="emptyMatchday"><div className="emptyPitch"><span /><span /><span /></div><h3>Aún no hay partidos en el fixture.</h3><p>{hasStaffAccess ? "Cuando cargues la primera jornada, acá podrás seguir cada partido y su nómina." : "Cuando se publique la primera jornada, acá podrás seguir cada partido y su nómina."}</p></div>
        )}
      </section>

      <section className="featureGrid" aria-label="Módulos de Matchday">
        <article><span>01</span><h3>Fixture</h3><p>Partidos, horarios y canchas de toda la temporada.</p></article>
        <article><span>02</span><h3>Convocados</h3><p>Nóminas claras para cada equipo y jornada.</p></article>
        <article><span>03</span><h3>Planillaje</h3><p>Resultado, goles y eventos para contar el partido.</p></article>
      </section>
    </main>
  );
}
