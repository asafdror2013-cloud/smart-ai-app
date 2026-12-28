import{useMemo as G,useState as M}from"preact/hooks";import{html as a,Icon as t,IconButton as u,Chip as C,Button as r,Empty as A,ModeDot as O}from"../ui/kit.js";import{Gallery as E}from"../ui/gallery.js";import{CORE_LABELS as P}from"../ui/kinetic.js";import{RunMascot as j}from"../ui/mascot.js";import{InstallCard as L}from"../ui/install.js";import{useStore as n,setState as d}from"../lib/store.js";import{navigate as e}from"../lib/router.js";import{patch as g}from"../lib/api.js";import{at as v}from"../lib/base.js";import{isActive as T,applyLook as z}from"../lib/live.js";import{timeAgo as F,MODES as V}from"../lib/util.js";import{fx as y}from"../lib/sound.js";const q=[["all","All","layers"],["app","Apps","app-window"],["hub","Hubs","briefcase-business"],["game","Games","gamepad-2"],["art","Art","palette"],["automation","Workers","workflow"],["fav","Favorites","star"]];function H(){const o=new Date().getHours();return o<5?"Late night ideas":o<12?"Good morning":o<18?"Good afternoon":"Good evening"}function as(){const o=n(s=>s.projects),x=n(s=>s.ideas),k=n(s=>Object.values(s.runs).filter(T)),l=n(s=>s.status),c=n(s=>s.settings),f=n(s=>s.live),w=n(s=>s.outbox),S=n(s=>s.sideCatalog),[i,I]=M("all"),D=G(()=>o.filter(s=>!s.archived).filter(s=>i==="all"?!0:i==="fav"?s.favorite:i==="hub"?s.mode==="app"&&s.purpose&&s.purpose!=="standard":i==="app"?s.mode==="app"&&(!s.purpose||s.purpose==="standard"):s.mode===i),[o,i]),p=x.filter(s=>s.status==="inbox"),m=document.documentElement.dataset.theme,B=async()=>{const s=m==="alabaster"?"obsidian":"alabaster";y("toggle"),d({settings:{...c,ui:{...c.ui,theme:s}}}),z(),g("/api/settings",{ui:{theme:s}}).catch(()=>{})},b=s=>{y("open"),d({capture:{tool:s}})};return a`<div class="view">
    <header class="hero">
      <div class="grow">
        <div class="caps">${H()}</div>
        <h1 class="metal" style="margin-top:4px">Smart AI Studio</h1>
        <p class="sub">Capture it now. Build it as a standalone app.</p>
      </div>
      <div class="col" style="align-items:flex-end;gap:6px">
        <div class="row gap-s">
          ${"documentPictureInPicture"in window?a`<${u} icon="picture-in-picture-2" title="Pop out quick capture" onClick=${()=>window.smartaiPopOut?.()} />`:null}
          <${u} icon=${m==="alabaster"?"moon":"sun"} title=${m==="alabaster"?"Obsidian Dark":"Alabaster Light"} onClick=${B} />
          <${u} icon="settings" title="Settings" onClick=${()=>e("/settings")} />
        </div>
        <span class=${`status-pill glass ${l?.demo?"demo":""}`} title=${l?.demo?"Demo mode: built-in templates, no AI calls":"Connected to your AI"}>
          <i style=${f!=="live"?"background:var(--warn);box-shadow:0 0 10px var(--warn)":""} />
          ${f!=="live"?"Reconnecting":l?.demo?"Demo mode":l?.ai?.ready?"AI connected":"Add an AI key"}${w?` \xB7 ${w} queued`:""}
        </span>
      </div>
    </header>

    ${c&&c.onboarded===!1?a`<div class="glass pad-l edge mt col gap">
      <div class="row between"><span class="caps">Welcome</span><${u} icon="x" size="s" title="Dismiss" onClick=${()=>{d({settings:{...c,onboarded:!0}}),g("/api/settings",{onboarded:!0}).catch(()=>{})}} /></div>
      <div class="welcome-steps">
        <div><span class="t-ic"><${t} name="mic" /></span><b>Capture</b><span class="tiny faint">Hold the center button and talk. Stress what matters — emphasis and pauses set feature priorities.</span></div>
        <div><span class="t-ic"><${t} name="layers" /></span><b>Pick a model</b><span class="tiny faint">App (or a Business Command Center), Game, Special Art or Automation — each has its own trained pipeline.</span></div>
        <div><span class="t-ic"><${t} name="rocket" /></span><b>Build & install</b><span class="tiny faint">The studio researches, builds, self-tests and packages a standalone Chrome app you install in one click.</span></div>
      </div>
      <div class="row wrap gap-s"><${r} kind="primary" icon="mic" onClick=${()=>{b("voice"),d({settings:{...c,onboarded:!0}}),g("/api/settings",{onboarded:!0}).catch(()=>{})}}>Capture my first idea</${r}>
        <${r} kind="ghost" onClick=${()=>e("/studio/venture")}>No idea yet? Venture Builder</${r}></div>
    </div>`:null}
    ${!l?.demo&&!l?.ai?.ready?a`<button type="button" class="item glass mt neon" onClick=${()=>e("/settings?section=ai")}>
      <${t} name="key-round" /><span class="grow"><b>Connect an AI</b><br /><span class="small muted">Add a Claude, ChatGPT or Gemini key — or switch on Demo mode to explore.</span></span><${t} name="chevron-right" /></button>`:null}
    <${L} where="home" />

    <section class="section" aria-label="Personal Creation Gallery">
      <div class="section-head"><h2>Your creations</h2><a class="small" href=${v("/projects")} onClick=${s=>{s.preventDefault(),e("/projects")}}>See all</a></div>
      <div class="chips">${q.map(([s,$,h])=>a`<${C} on=${i===s} icon=${h} onClick=${()=>I(s)}>${$}</${C}>`)}</div>
      <${E} items=${D} onOpen=${s=>e(`/projects/${s.id}`)}
        empty=${a`<${A} icon="sparkles" title=${i==="all"?"Nothing built yet":"Nothing here yet"}
          action=${a`<${r} kind="primary" icon="plus" onClick=${()=>b("text")}>Capture your first idea</${r}>`}>Every idea you build appears here as a standalone app you can launch with one tap.</${A}>`} />
    </section>

    <section class="section" aria-label="Capture">
      <div class="section-head"><h2>Capture</h2><span class="tiny faint">Or hold the core to record</span></div>
      <div class="capture-modes">
        ${[["voice","mic","Voice"],["text","type","Text"],["sketch","pen-tool","Sketch"],["vault","swatch-book","Vault"]].map(([s,$,h])=>a`
          <button type="button" class="cap-tool glass" onClick=${()=>b(s)}><${t} name=${$} size="l" /><span>${h}</span></button>`)}
      </div>
      <button type="button" class="item glass talk-entry mt" onClick=${()=>{y("open"),d({quick:!1,talk:!0})}}>
        <${t} name="audio-lines" /><span class="grow small"><b>Talk to the studio</b><br /><span class="muted tiny">Ask what’s building, save ideas and start builds out loud</span></span><${t} name="chevron-right" size="s" /></button>
      <div class="grid-2 mt">
        <button type="button" class="item glass" onClick=${()=>e("/studio/scan")}><${t} name="scan-eye" /><span class="grow small"><b>Scan the world</b><br /><span class="muted tiny">Camera → game or app</span></span></button>
        <button type="button" class="item glass" onClick=${()=>e("/studio/format")}><${t} name="file-video" /><span class="grow small"><b>Format Maker</b><br /><span class="muted tiny">Video / image → blueprint</span></span></button>
      </div>
    </section>

    ${k.length?a`<section class="section"><div class="section-head"><h2>In the studio now</h2></div><div class="list">
      ${k.map(s=>a`<button type="button" class="item glass" key=${s.id} onClick=${()=>e(`/run/${s.id}`)}>
        <div class="mascot-slot" style="width:46px;height:46px"><${j} run=${s} /></div>
        <span class="grow" style="min-width:0"><b class="ellipsis" style="display:block">${s.title}</b>
          <span class="tiny muted">${s.status==="waiting"?"Waiting for your answer":P[s.core]||"Working"}${s.strategy?.label?` \xB7 ${s.strategy.label}`:""}</span>
          <div class="bar mt" style="margin-top:6px"><i style=${`width:${Math.round((s.progress||0)*100)}%`} /></div></span>
      </button>`)}</div></section>`:null}

    <section class="section">
      <div class="section-head"><h2>Inbox</h2><a class="small" href=${v("/ideas")} onClick=${s=>{s.preventDefault(),e("/ideas")}}>${p.length} idea${p.length===1?"":"s"}</a></div>
      ${p.length?a`<div class="list">${p.slice(0,3).map(s=>a`<button type="button" class="item glass" key=${s.id} onClick=${()=>e(`/ideas/${s.id}`)}>
        <${O} mode=${s.mode} purpose=${s.purpose} /><span class="grow" style="min-width:0"><b class="ellipsis" style="display:block">${s.title}</b>
        <span class="tiny muted">${V[s.mode]?.label}${s.features?.length?` \xB7 ${s.features.length} features`:""}${s.voice?.length?" \xB7 \u{1F399}":""}${s.sketches?.length?" \xB7 \u270E":""} · ${F(s.createdAt)}</span></span>
        <${t} name="chevron-right" size="s" /></button>`)}</div>`:a`<div class="glass pad small muted">Your inbox is clear. Ideas you capture land here until you build them.</div>`}
    </section>

    <section class="section">
      <div class="section-head"><h2>Flagship</h2></div>
      <div class="grid-tiles">
        <button type="button" class="tool glass flagship" onClick=${()=>e("/studio/venture")}>
          <div class="row"><span class="t-ic"><${t} name="rocket" /></span><b class="grow">Venture Builder</b><${t} name="chevron-right" /></div>
          <span>No idea yet? Answer 4 questions — the studio researches the market, builds the whole business and runs it with you.</span></button>
        <button type="button" class="tool glass" onClick=${()=>e("/studio/chamber")}><span class="t-ic"><${t} name="brain-circuit" /></span><b>Brainstorming Chamber</b><span>Dreamers pitch, Critics attack, a Synthesizer merges the best.</span></button>
        <button type="button" class="tool glass" onClick=${()=>e("/studio")}><span class="t-ic"><${t} name="layout-grid" /></span><b>All studio tools</b><span>Automations, connections, training, library…</span></button>
      </div>
    </section>

    <section class="section" aria-label="Side Models">
      <div class="section-head"><h2>Side Models</h2><a class="small" href=${v("/side")} onClick=${s=>{s.preventDefault(),e("/side")}}>Open</a></div>
      <div class="grid-tiles">${S.map(s=>a`<button type="button" class="side-tile" key=${s.id} onClick=${()=>e(`/side/${s.id}`)}>
        <span class="t-ic"><${t} name=${s.icon} /></span><b>${s.title}</b><span>${s.tagline}</span></button>`)}</div>
    </section>
  </div>`}export{as as Home};
