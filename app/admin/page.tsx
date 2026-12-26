"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Person = { id: string; name: string; category: string; points: number };
type Fish = { id: string; name: string; points: number };

export default function Admin() {
  const [session, setSession] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [people, setPeople] = useState<Person[]>([]);
  const [fish, setFish] = useState<Fish[]>([]);
  const [personName, setPersonName] = useState("");
  const [category, setCategory] = useState("Solo");
  const [fishName, setFishName] = useState("");
  const [fishPoints, setFishPoints] = useState("10");
  const [message, setMessage] = useState("");

  async function refresh() {
    if (!supabase) return;
    const [{data:p},{data:f}] = await Promise.all([
      supabase.from("participants").select("*").order("name"),
      supabase.from("fish_types").select("*").order("name")
    ]);
    if(p) setPeople(p as Person[]);
    if(f) setFish(f as Fish[]);
  }

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => setSession(!!data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => setSession(!!s));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => { if(session) refresh(); }, [session]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) { setMessage("Hubungkan Supabase terlebih dahulu."); return; }
    const {error} = await supabase.auth.signInWithPassword({email,password});
    setMessage(error ? error.message : "Login berhasil.");
  }

  async function addPerson(e: React.FormEvent) {
    e.preventDefault();
    if(!supabase || !personName.trim()) return;
    const {error} = await supabase.from("participants").insert({name:personName.trim(),category,points:0});
    setMessage(error ? error.message : "Peserta ditambahkan.");
    setPersonName(""); refresh();
  }

  async function addFish(e: React.FormEvent) {
    e.preventDefault();
    if(!supabase || !fishName.trim()) return;
    const {error} = await supabase.from("fish_types").insert({name:fishName.trim(),points:Number(fishPoints)});
    setMessage(error ? error.message : "Jenis ikan ditambahkan.");
    setFishName(""); refresh();
  }

  async function award(person: Person, item: Fish) {
    if(!supabase) return;
    const {error} = await supabase.rpc("award_fish_points", {participant_id:person.id, fish_type_id:item.id});
    setMessage(error ? error.message : `${item.name} +${item.points} poin untuk ${person.name}.`);
    refresh();
  }

  async function logout() { if(supabase) await supabase.auth.signOut(); }

  if(!session) return <main className="wrap"><header className="top"><b>🔐 ADMIN GALATAMA</b><Link href="/" className="btn secondary">Lihat klasemen</Link></header>
    <div className="panel" style={{maxWidth:440,margin:"50px auto"}}><h1 style={{fontSize:28}}>Login Admin</h1>
      <p className="muted">Gunakan akun admin Supabase yang sudah dibuat.</p>
      <form onSubmit={login}><label>Email admin<input className="field" type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
      <label>Password<input className="field" type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>
      <button className="btn" style={{width:"100%"}}>Masuk</button></form>
      {message && <p className="muted">{message}</p>}
    </div></main>;

  return <main className="wrap"><header className="top"><b>⚙️ PANEL ADMIN</b><div style={{display:"flex",gap:8}}><Link href="/" className="btn secondary">Klasemen</Link><button className="btn danger" onClick={logout}>Keluar</button></div></header>
    <h1>Kelola pertandingan</h1>{message && <p className="muted">{message}</p>}
    <section className="grid">
      <div className="panel"><h2>Tambah peserta</h2><form onSubmit={addPerson}>
        <label>Nama peserta / tim<input className="field" value={personName} onChange={e=>setPersonName(e.target.value)} required /></label>
        <label>Kategori<select className="field" value={category} onChange={e=>setCategory(e.target.value)}><option>Solo</option><option>Duo</option><option>Clan</option></select></label>
        <button className="btn">Tambah peserta</button></form></div>
      <div className="panel"><h2>Tambah jenis ikan</h2><form onSubmit={addFish}>
        <label>Nama ikan<input className="field" value={fishName} onChange={e=>setFishName(e.target.value)} required /></label>
        <label>Bobot poin<input className="field" type="number" min="0" value={fishPoints} onChange={e=>setFishPoints(e.target.value)} required /></label>
        <button className="btn">Simpan jenis ikan</button></form></div>
    </section>
    <section className="panel" style={{marginTop:16}}><h2>Input tangkapan ikan</h2>
      <p className="muted">Pilih ikan pada baris peserta untuk menambahkan poin dan mencatat riwayatnya.</p>
      <div style={{overflowX:"auto"}}><table><thead><tr><th>Peserta</th><th>Kategori</th><th>Total poin</th><th>Tambah poin</th></tr></thead><tbody>
        {people.map(p=><tr key={p.id}><td><b>{p.name}</b></td><td>{p.category}</td><td>{p.points}</td><td><div style={{display:"flex",gap:6,flexWrap:"wrap"}}>{fish.map(f=><button key={f.id} className="btn secondary" onClick={()=>award(p,f)}>{f.name} +{f.points}</button>)}</div></td></tr>)}
        {people.length===0 && <tr><td colSpan={4} className="muted">Belum ada peserta.</td></tr>}
      </tbody></table></div>
    </section>
    <section className="panel" style={{marginTop:16}}><h2>Daftar jenis ikan</h2>{fish.map(f=><p key={f.id}>{f.name} — {f.points} poin</p>)}</section>
  </main>;
}
