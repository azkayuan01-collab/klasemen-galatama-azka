"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Participant = { id: string; name: string; category: string; points: number; catch_time: string | null };
type Fish = { id: string; name: string; points: number };

export default function Home() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [category, setCategory] = useState("Solo");
  const [fish, setFish] = useState<Fish[]>([]);
  const [connected, setConnected] = useState(false);
  const [search, setSearch] = useState("");
  const [dark, setDark] = useState(true);

  async function load() {
    if (!supabase) return;
    const [{ data: people }, { data: fishTypes }] = await Promise.all([
      supabase.from("participants").select("*"),
      supabase.from("fish_types").select("*").order("points", { ascending: false })
    ]);
    if (people) setParticipants(people as Participant[]);
    if (fishTypes) setFish(fishTypes as Fish[]);
    setConnected(true);
  }

  useEffect(() => {
    load();
    if (!supabase) return;
    const channel = supabase.channel("public-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "participants" }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "fish_types" }, load)
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, []);

  const ranked = useMemo(() => participants
    .filter(p => p.category === category)
    .sort((a, b) => b.points - a.points || (a.catch_time ?? "9999").localeCompare(b.catch_time ?? "9999")), [participants, category]);
  const filtered = ranked.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  const totalPoints = ranked.reduce((sum, p) => sum + p.points, 0);
  const podium = ranked.slice(0, 3);

  return <main className={dark ? "site dark" : "site light"}>
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <div className="shell">
      <header className="nav">
        <Link href="/" className="brandmark"><span className="brand-icon">釣</span><span>FISH<span className="brand-accent">IT</span><small>GALATAMA ARENA</small></span></Link>
        <div className="nav-actions"><span className={connected ? "live-pill" : "live-pill offline"}><i />{connected ? "LIVE DATABASE" : "MENUNGGU DATABASE"}</span><button className="icon-button" onClick={() => setDark(!dark)} aria-label="Ganti tema">{dark ? "☀" : "☾"}</button><Link href="/admin" className="admin-link">Admin ↗</Link></div>
      </header>

      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span /> OFFICIAL TOURNAMENT BOARD</div><h1>THE <em>FISHING</em><br/>LEADERBOARD.</h1><p>Pantau persaingan. Catat setiap tarikan. Kejar posisi puncak.</p>
          <div className="hero-meta"><span>◉ UPDATE OTOMATIS</span><span>◆ PERINGKAT REAL-TIME</span></div>
        </div>
        <div className="hero-art"><div className="hero-ring ring-a"/><div className="hero-ring ring-b"/><div className="fish-symbol">釣</div><div className="hero-tag">EST. 2026<br/><b>FISH IT</b></div><div className="hero-number">01<span>/ ARENA</span></div></div>
      </section>

      <section className="stats-row">
        <div className="stat-card"><span className="stat-label">TOTAL ANGLER</span><b>{participants.length.toString().padStart(2,"0")}</b><small>Peserta terdaftar</small></div>
        <div className="stat-card"><span className="stat-label">TOTAL POIN</span><b>{totalPoints.toLocaleString("id-ID")}</b><small>Poin kategori {category}</small></div>
        <div className="stat-card"><span className="stat-label">JENIS IKAN</span><b>{fish.length.toString().padStart(2,"0")}</b><small>Bobot poin tersedia</small></div>
        <div className="stat-card highlight-stat"><span className="stat-label">PEMIMPIN SAAT INI</span><b className="leader-name">{ranked[0]?.name ?? "—"}</b><small>{ranked[0] ? ranked[0].points.toLocaleString("id-ID")+" poin" : "Belum ada data"}</small></div>
      </section>

      <section className="board-section">
        <div className="section-heading"><div><div className="eyebrow">COMPETITION STATUS</div><h2>ARENA <em>RANKING</em></h2></div><span className="updated-label">● DATA TERSINKRON</span></div>
        <div className="board-toolbar"><div className="tabs">{["Solo","Duo","Clan"].map(c=><button key={c} className={category===c?"tab active":"tab"} onClick={()=>setCategory(c)}>{c.toUpperCase()}</button>)}</div><label className="search-box"><span>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cari nama peserta..." /></label></div>

        {podium.length > 0 && <div className="podium">
          {podium[1] && <div className="podium-card second"><span className="podium-rank">02</span><div className="podium-avatar">♟</div><b>{podium[1].name}</b><small>RUNNER UP</small><strong>{podium[1].points.toLocaleString("id-ID")} <small>PTS</small></strong></div>}
          {podium[0] && <div className="podium-card first"><span className="crown">♛</span><span className="podium-rank">01</span><div className="podium-avatar">♛</div><b>{podium[0].name}</b><small>TOP ANGLER</small><strong>{podium[0].points.toLocaleString("id-ID")} <small>PTS</small></strong></div>}
          {podium[2] && <div className="podium-card third"><span className="podium-rank">03</span><div className="podium-avatar">♟</div><b>{podium[2].name}</b><small>THIRD PLACE</small><strong>{podium[2].points.toLocaleString("id-ID")} <small>PTS</small></strong></div>}
        </div>}

        <div className="table-wrap"><table className="leader-table"><thead><tr><th>POS</th><th>ANGLER / TEAM</th><th>KATEGORI</th><th>POIN</th><th>WAKTU TERAKHIR</th></tr></thead><tbody>
          {filtered.map((p,i)=><tr key={p.id}><td><span className={i<3?"position top-position":"position"}>{String(ranked.findIndex(x=>x.id===p.id)+1).padStart(2,"0")}</span></td><td><b className="angler-name">{p.name}</b></td><td><span className="category-chip">{p.category}</span></td><td><b className="points-value">{p.points.toLocaleString("id-ID")}</b><small className="pts"> PTS</small></td><td className="time-value">{p.catch_time ? new Date(p.catch_time).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}) : "—"}</td></tr>)}
          {filtered.length===0 && <tr><td colSpan={5} className="empty-state">{supabase ? "Belum ada peserta di kategori ini." : "Database belum disetel. Hubungkan Supabase untuk menampilkan klasemen."}</td></tr>}
        </tbody></table></div>
        <div className="table-foot"><span>MENAMPILKAN {filtered.length} DARI {ranked.length} PESERTA</span><span>URUTAN BERDASARKAN TOTAL POIN</span></div>
      </section>

      <section className="fish-section"><div className="section-heading"><div><div className="eyebrow">SCORING SYSTEM</div><h2>FISH <em>POINTS</em></h2></div><span className="updated-label">BOBOT IKAN</span></div>
        <div className="fish-grid">{fish.map((f,i)=><div className="fish-card" key={f.id}><span className="fish-index">0{i+1}</span><span className="fish-mini">♧</span><div><b>{f.name}</b><small>POIN PER TANGKAPAN</small></div><strong>+{f.points}</strong></div>)}{fish.length===0 && <p className="empty-state">Bobot ikan akan muncul setelah admin menambahkan jenis ikan.</p>}</div>
      </section>
      <footer className="footer"><span>© 2026 FISHIT GALATAMA ARENA</span><span>BUILT FOR THE ANGLERS <b>✦</b></span></footer>
    </div>
  </main>;
}
