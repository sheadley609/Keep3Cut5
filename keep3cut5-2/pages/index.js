import { useState, useEffect } from "react";
import Head from "next/head";

const LEAGUES = {
  NFL: {
    positions: ["QB","RB","WR","TE","OL","DL","LB","CB","S","K/P"],
    teams: ["Arizona Cardinals","Atlanta Falcons","Baltimore Ravens","Buffalo Bills","Carolina Panthers","Chicago Bears","Cincinnati Bengals","Cleveland Browns","Dallas Cowboys","Denver Broncos","Detroit Lions","Green Bay Packers","Houston Texans","Indianapolis Colts","Jacksonville Jaguars","Kansas City Chiefs","Las Vegas Raiders","Los Angeles Chargers","Los Angeles Rams","Miami Dolphins","Minnesota Vikings","New England Patriots","New Orleans Saints","New York Giants","New York Jets","Philadelphia Eagles","Pittsburgh Steelers","San Francisco 49ers","Seattle Seahawks","Tampa Bay Buccaneers","Tennessee Titans","Washington Commanders"]
  },
  NBA: {
    positions: ["PG","SG","SF","PF","C"],
    teams: ["Atlanta Hawks","Boston Celtics","Brooklyn Nets","Charlotte Hornets","Chicago Bulls","Cleveland Cavaliers","Dallas Mavericks","Denver Nuggets","Detroit Pistons","Golden State Warriors","Houston Rockets","Indiana Pacers","Los Angeles Clippers","Los Angeles Lakers","Memphis Grizzlies","Miami Heat","Milwaukee Bucks","Minnesota Timberwolves","New Orleans Pelicans","New York Knicks","Oklahoma City Thunder","Orlando Magic","Philadelphia 76ers","Phoenix Suns","Portland Trail Blazers","Sacramento Kings","San Antonio Spurs","Toronto Raptors","Utah Jazz","Washington Wizards"]
  },
  MLB: {
    positions: ["SP","RP","C","1B","2B","3B","SS","LF","CF","RF","DH"],
    teams: ["Arizona Diamondbacks","Atlanta Braves","Baltimore Orioles","Boston Red Sox","Chicago Cubs","Chicago White Sox","Cincinnati Reds","Cleveland Guardians","Colorado Rockies","Detroit Tigers","Houston Astros","Kansas City Royals","Los Angeles Angels","Los Angeles Dodgers","Miami Marlins","Milwaukee Brewers","Minnesota Twins","New York Mets","New York Yankees","Oakland Athletics","Philadelphia Phillies","Pittsburgh Pirates","San Diego Padres","San Francisco Giants","Seattle Mariners","St. Louis Cardinals","Tampa Bay Rays","Texas Rangers","Toronto Blue Jays","Washington Nationals"]
  },
  NHL: {
    positions: ["G","D","C","LW","RW"],
    teams: ["Anaheim Ducks","Arizona Coyotes","Boston Bruins","Buffalo Sabres","Calgary Flames","Carolina Hurricanes","Chicago Blackhawks","Colorado Avalanche","Columbus Blue Jackets","Dallas Stars","Detroit Red Wings","Edmonton Oilers","Florida Panthers","Los Angeles Kings","Minnesota Wild","Montreal Canadiens","Nashville Predators","New Jersey Devils","New York Islanders","New York Rangers","Ottawa Senators","Philadelphia Flyers","Pittsburgh Penguins","San Jose Sharks","Seattle Kraken","St. Louis Blues","Tampa Bay Lightning","Toronto Maple Leafs","Vancouver Canucks","Vegas Golden Knights","Washington Capitals","Winnipeg Jets"]
  }
};

const LEAGUE_COLORS = { NFL: "#D4001A", NBA: "#1D428A", MLB: "#D50032", NHL: "#C8A400" };
const LEAGUE_LABELS = { NFL: "Football", NBA: "Basketball", MLB: "Baseball", NHL: "Hockey" };

async function generateList(prompt) {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to generate list");
  return data.names;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Header({ showBack, onBack }) {
  return (
    <div className="hdr">
      <div>
        <div className="logo">Keep 3 Cut 5</div>
        <div className="logo-sub">Make the cut</div>
      </div>
      {showBack && <button className="back-btn" onClick={onBack}>← Back</button>}
    </div>
  );
}

function LeaguePicker({ onSelect }) {
  return (
    <div className="scr">
      <div>
        <div className="scr-title">Pick a <span>League</span></div>
        <div className="scr-sub">Choose your battlefield</div>
      </div>
      <div className="league-grid">
        {Object.keys(LEAGUES).map(lg => (
          <div key={lg} className="league-card" style={{ borderColor: LEAGUE_COLORS[lg] + "55" }} onClick={() => onSelect(lg)}>
            <div className="lc-name" style={{ color: LEAGUE_COLORS[lg] }}>{lg}</div>
            <div className="lc-sport">{LEAGUE_LABELS[lg]}</div>
            <div className="lc-count">{LEAGUES[lg].teams.length} teams</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CategoryPicker({ league, onStart, error }) {
  const [mode, setMode] = useState(null);
  const [team, setTeam] = useState(null);
  const [pos, setPos] = useState(null);
  const [era, setEra] = useState(null);
  const lc = LEAGUE_COLORS[league];
  const data = LEAGUES[league];
  const subReady = mode === "league" || (mode === "team" && team) || (mode === "position" && pos);
  const canStart = subReady && era;

  function buildPrompt() {
    const eraStr = era === "alltime" ? "of all time" : "who are currently active";
    if (mode === "league") return `Greatest ${league} players ${eraStr}`;
    if (mode === "team") return `Greatest ${team} players ${eraStr}`;
    if (mode === "position") return `Greatest ${league} ${pos} players ${eraStr}`;
  }
  function buildLabel() {
    const eraStr = era === "alltime" ? "All-Time" : "Current";
    if (mode === "league") return `Greatest ${league} Players — ${eraStr}`;
    if (mode === "team") return `Greatest ${team} — ${eraStr}`;
    if (mode === "position") return `Greatest ${league} ${pos}s — ${eraStr}`;
  }

  return (
    <div className="scr" style={{ "--lc": lc }}>
      <div>
        <div className="scr-title" style={{ color: lc }}>{league}</div>
        <div className="scr-sub">Build your category</div>
      </div>
      {error && <div className="err-banner">{error}</div>}
      <div className="sec">
        <div className="sec-lbl">Category Type</div>
        <div className="row3">
          {[["league","League-Wide"],["team","By Team"],["position","By Position"]].map(([v,lbl]) => (
            <button key={v} className={`opt-btn ${mode === v ? "on" : ""}`}
              onClick={() => { setMode(v); setTeam(null); setPos(null); setEra(null); }}>
              {lbl}
            </button>
          ))}
        </div>
      </div>
      {mode === "team" && (
        <div className="sec">
          <div className="sec-lbl">Select Team</div>
          <div className="team-list">
            {data.teams.map(t => (
              <div key={t} className={`team-item ${team === t ? "on" : ""}`} onClick={() => setTeam(t)}>{t}</div>
            ))}
          </div>
        </div>
      )}
      {mode === "position" && (
        <div className="sec">
          <div className="sec-lbl">Select Position</div>
          <div className="pos-grid">
            {data.positions.map(p => (
              <div key={p} className={`pos-item ${pos === p ? "on" : ""}`} onClick={() => setPos(p)}>{p}</div>
            ))}
          </div>
        </div>
      )}
      {subReady && (
        <div className="sec">
          <div className="sec-lbl">Era</div>
          <div className="row2">
            {[["alltime","🏆  All-Time"],["current","⚡  Current"]].map(([v,lbl]) => (
              <button key={v} className={`opt-btn ${era === v ? "on" : ""}`} onClick={() => setEra(v)}>{lbl}</button>
            ))}
          </div>
        </div>
      )}
      <button className="start-btn" disabled={!canStart} onClick={() => onStart(buildPrompt(), buildLabel())}>
        Generate List →
      </button>
    </div>
  );
}

function LoadingScreen({ category }) {
  return (
    <div className="load-scr">
      <div className="load-cat">Generating list for</div>
      <div className="load-title">{category}</div>
      <div className="spinner" />
      <div className="load-hint">Picking 8 names you'll actually argue about…</div>
    </div>
  );
}

function GameScreen({ names, onDone }) {
  const [idx, setIdx] = useState(0);
  const [decisions, setDecisions] = useState([]);
  const [flash, setFlash] = useState(null);
  const [banner, setBanner] = useState(null);

  const keeps = decisions.filter(d => d.decision === "keep").length;
  const cuts = decisions.filter(d => d.decision === "cut").length;
  const keepsLeft = 3 - keeps;
  const cutsLeft = 5 - cuts;

  useEffect(() => {
    if (idx >= names.length) return;
    if (keepsLeft === 0 && cutsLeft > 0) {
      setBanner("3 keeps locked — auto-cutting the rest!");
      const t = setTimeout(() => decide("cut", true), 750);
      return () => clearTimeout(t);
    }
    if (cutsLeft === 0 && keepsLeft > 0) {
      setBanner("5 cuts used — auto-keeping the rest!");
      const t = setTimeout(() => decide("keep", true), 750);
      return () => clearTimeout(t);
    }
    setBanner(null);
  }, [idx, keeps, cuts]);

  function decide(decision, auto = false) {
    const name = names[idx];
    setFlash(decision);
    setTimeout(() => setFlash(null), 360);
    const next = [...decisions, { name, decision }];
    setDecisions(next);
    setTimeout(() => {
      if (idx + 1 >= names.length) onDone(next);
      else setIdx(i => i + 1);
    }, auto ? 520 : 310);
  }

  if (idx >= names.length) return null;
  const name = names[idx];
  const nameCls = "card-name" + (name.length > 18 ? " lg" : name.length > 13 ? " md" : "");
  const isAutoKeep = cutsLeft === 0 && keepsLeft > 0;
  const isAutoCut = keepsLeft === 0 && cutsLeft > 0;

  return (
    <div className="game-scr">
      <div className="prog-wrap">
        <div className="prog-meta">
          <span className="prog-lbl">Card {idx + 1} of {names.length}</span>
          <span className="prog-lbl">{names.length - idx - 1} to go</span>
        </div>
        <div className="prog-track">
          <div className="prog-fill" style={{ width: `${(idx / names.length) * 100}%` }} />
        </div>
      </div>
      <div className="counters">
        <div className={`ctr ${keeps > 0 ? "k-on" : ""}`}>
          <span className="ctr-lbl">Keeps</span>
          <span className="ctr-val">{keeps}/3</span>
        </div>
        <div className={`ctr ${cuts > 0 ? "c-on" : ""}`}>
          <span className="ctr-lbl">Cuts</span>
          <span className="ctr-val">{cuts}/5</span>
        </div>
      </div>
      {banner && <div className="auto-banner">⚡ {banner}</div>}
      <div className="card-area">
        <div className={`name-card ${flash === "keep" ? "fk" : flash === "cut" ? "fc" : ""}`}>
          <div className="card-num">#{idx + 1}</div>
          {flash && <div className={`card-badge ${flash === "keep" ? "cb-keep" : "cb-cut"}`}>{flash === "keep" ? "KEPT" : "CUT"}</div>}
          <div className={nameCls}>{name}</div>
        </div>
      </div>
      <div className="btn-row">
        <button className="act-btn k-btn" onClick={() => decide("keep")} disabled={keepsLeft === 0 || isAutoCut}>
          <span className="btn-icon">✓</span>
          KEEP
          <span className="btn-rem">{keepsLeft} left</span>
        </button>
        <button className="act-btn c-btn" onClick={() => decide("cut")} disabled={cutsLeft === 0 || isAutoKeep}>
          <span className="btn-icon">✕</span>
          CUT
          <span className="btn-rem">{cutsLeft} left</span>
        </button>
      </div>
    </div>
  );
}

function EndScreen({ decisions, category, onPlayAgain, onNewCategory }) {
  const keeps = decisions.filter(d => d.decision === "keep");
  const cuts = decisions.filter(d => d.decision === "cut");
  const [copied, setCopied] = useState(false);

  function share() {
    const text = `Keep 3 Cut 5: ${category}\n\n✅ KEPT:\n${keeps.map(d => `• ${d.name}`).join("\n")}\n\n❌ CUT:\n${cuts.map(d => `• ${d.name}`).join("\n")}\n\nkeep3cut5.com`;
    if (navigator.share) navigator.share({ title: "Keep 3 Cut 5", text });
    else { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2200); }
  }

  return (
    <div className="end-scr">
      <div className="end-hero">
        <div className="end-eye">Final Picks</div>
        <div className="end-cat">{category}</div>
        <div className="end-sub">You kept 3 and cut 5. Defending these?</div>
      </div>
      <div className="res-sec">
        <div className="res-lbl kl">Kept</div>
        <div className="res-list">
          {keeps.map((d, i) => (
            <div key={d.name} className="res-item ki" style={{ animationDelay: `${i * 0.07}s` }}>
              <div className="res-dot kd" />
              <div className="res-name">{d.name}</div>
              <div className="res-badge kb">KEPT</div>
            </div>
          ))}
        </div>
      </div>
      <div className="res-sec">
        <div className="res-lbl cl">Cut</div>
        <div className="res-list">
          {cuts.map((d, i) => (
            <div key={d.name} className="res-item ci" style={{ animationDelay: `${(i + 3) * 0.07}s` }}>
              <div className="res-dot cd" />
              <div className="res-name">{d.name}</div>
              <div className="res-badge cb2">CUT</div>
            </div>
          ))}
        </div>
      </div>
      <div className="share-card">
        <div className="sh-title">Keep 3 Cut 5</div>
        <div className="sh-cat">{category}</div>
        <div className="sh-names">
          {keeps.map(d => <div key={d.name} className="sh-name">{d.name}</div>)}
        </div>
        <div className="sh-footer">keep3cut5.com</div>
      </div>
      <div className="end-acts">
        <button className="share-btn" onClick={share}>{copied ? "✓ Copied!" : "↑ Share Your Picks"}</button>
        <button className="pa-btn" onClick={onPlayAgain}>Play Same Category Again</button>
        <button className="nc-btn" onClick={onNewCategory}>← New Category</button>
      </div>
    </div>
  );
}

export default function Home() {
  const [phase, setPhase] = useState("league");
  const [league, setLeague] = useState(null);
  const [names, setNames] = useState([]);
  const [decisions, setDecisions] = useState([]);
  const [category, setCategory] = useState("");
  const [prompt, setPrompt] = useState("");
  const [error, setError] = useState(null);

  async function startGame(p, cat) {
    setPrompt(p); setCategory(cat);
    setPhase("loading"); setError(null);
    try {
      const list = await generateList(p);
      setNames(shuffle(list));
      setDecisions([]);
      setPhase("game");
    } catch (e) {
      setError(e.message || "Failed to generate list. Try again.");
      setPhase("category");
    }
  }

  async function playAgain() {
    setPhase("loading"); setError(null);
    try {
      const list = await generateList(prompt);
      setNames(shuffle(list));
      setDecisions([]);
      setPhase("game");
    } catch (e) {
      setError(e.message);
      setPhase("end");
    }
  }

  const showBack = ["category","game","end"].includes(phase);
  function handleBack() {
    const map = { category: "league", game: "category", end: "category" };
    setPhase(map[phase] || "league");
  }

  return (
    <>
      <Head>
        <title>Keep 3 Cut 5</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@400;600;700;900&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet" />
      </Head>
      <div className="app">
        <Header showBack={showBack} onBack={handleBack} />
        {phase === "league" && <LeaguePicker onSelect={lg => { setLeague(lg); setPhase("category"); }} />}
        {phase === "category" && <CategoryPicker league={league} onStart={startGame} error={error} />}
        {phase === "loading" && <LoadingScreen category={category} />}
        {phase === "game" && <GameScreen names={names} onDone={d => { setDecisions(d); setPhase("end"); }} />}
        {phase === "end" && <EndScreen decisions={decisions} category={category} onPlayAgain={playAgain} onNewCategory={() => setPhase("category")} />}
      </div>
    </>
  );
}
