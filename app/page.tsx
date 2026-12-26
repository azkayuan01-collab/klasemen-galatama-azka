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

  return <main className="wrap">
    <header className="top">
      <div><div className="brand">🎣 KLASEMEN GALATAMA</div><small className="muted">Leaderboard pertandingan</small></div>
      <Link className="btn secondary" href="/admin">Admin</Link>
    </header>
    <h1>Klasemen Pertandingan</h1>
    <p className="muted">Peringkat diperbarui otomatis saat data peserta atau poin berubah.</p>
    <section className="grid" style={{ margin: "22px 0" }}>
      <div className="panel"><div className="muted">Total peserta</div><div className="stat">{participants.length}</div></div>
      <div className="panel"><div className="muted">Status database</div><div className="stat" style={{fontSize:20}}>{connected ? "Terhubung" : "Belum terhubung"}</div></div>
    </section>
    <div className="panel">
      <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap"}}>
        <h2>🏆 Papan Peringkat</h2>
        <select className="field" style={{width:150,margin:0}} value={category} onChange={e=>setCategory(e.target.value)}>
          <option>Solo</option><option>Duo</option><option>Clan</option>
        </select>
      </div>
      {!supabase && <p className="muted">Database belum disetel. Ikuti petunjuk di README untuk menghubungkan Supabase.</p>}
      <div style={{overflowX:"auto"}}>
        <table><thead><tr><th>Rank</th><th>Peserta / Tim</th><th>Poin</th><th>Waktu tangkapan</th></tr></thead>
          <tbody>{ranked.map((p,i)=><tr key={p.id}><td>{i===0?"🥇":i===1?"🥈":i===2?"🥉":i+1}</td><td><b>{p.name}</b></td><td><b>{p.points.toLocaleString("id-ID")}</b></td><td>{p.catch_time ? new Date(p.catch_time).toLocaleTimeString("id-ID") : "—"}</td></tr>)}
          {ranked.length===0 && <tr><td colSpan={4} className="muted">Belum ada peserta untuk kategori ini.</td></tr>}</tbody>
        </table>
      </div>
    </div>
    <section className="panel" style={{marginTop:16}}>
      <h2>Jenis ikan & bobot poin</h2>
      <div className="grid">{fish.map(f=><div key={f.id} className="panel"><b>{f.name}</b><div className="stat">{f.points.toLocaleString("id-ID")} <small className="muted">poin</small></div></div>)}
      {fish.length===0 && <p className="muted">Jenis ikan akan tampil setelah admin mengaturnya.</p>}</div>
    </section>
    <footer className="muted" style={{padding:"28px 0",textAlign:"center"}}>Klasemen Galatama · Data pertandingan tersimpan online</footer>
  </main>;
}
