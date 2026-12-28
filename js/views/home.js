import{useEffect as G,useMemo as L,useState as S}from"preact/hooks";import{html as a,Icon as c,IconButton as k,Chip as E,Button as b,Empty as j,ModeDot as M,Emblem as u,recentItems as R,forgetRecent as T,keptValue as V,openedParam as F}from"../ui/kit.js";import{Gallery as H,launchProject as N}from"../ui/gallery.js";import{CORE_LABELS as W}from"../ui/kinetic.js";import{RunMascot as q}from"../ui/mascot.js";import{InstallCard as Y}from"../ui/install.js";import{useStore as r,setState as h}from"../lib/store.js";import{navigate as i}from"../lib/router.js";import{get as U,patch as D}from"../lib/api.js";import{at as I}from"../lib/base.js";import{isActive as K,applyLook as _}from"../lib/live.js";import{timeAgo as z,MODES as B}from"../lib/util.js";import{fx as v}from"../lib/sound.js";const J=[["all","All","layers"],["app","Apps","app-window"],["hub","Hubs","briefcase-business"],["game","Games","gamepad-2"],["art","Art","palette"],["automation","Workers","workflow"],["fav","Favorites","star"]];function Q(){const o=new Date().getHours();return o<5?"Late night ideas":o<12?"Good morning":o<18?"Good afternoon":"Good evening"}const O=864e5;function X(){const[o,g]=S(null),$=r(l=>l.ideas.length),d=r(l=>Object.values(l.runs).map(p=>p.status).join());if(G(()=>{let l=!0;const p=()=>U(`/api/compass/brief?opened=${encodeURIComponent(F())}`).then(t=>{l&&g(t)}).catch(()=>{});return p(),window.addEventListener("studio:goal",p),()=>{l=!1,window.removeEventListener("studio:goal",p)}},[$,d]),!o)return null;const n=o.items[0];return a`<button type="button" class="compass-card glass edge" onClick=${()=>i("/studio/compass")}>
    <${u} icon="compass" size="m" on=${o.count>0} />
    <div class="grow">
      <div class="row gap"><b>Compass</b>${o.count?a`<span class="compass-count">${o.count}</span>`:null}</div>
      <span class="small faint ellipsis">${n?n.title:"All clear. Set a goal and it plans the steps."}</span>
    </div>
    <${c} name="chevron-right" />
  </button>`}function Z({projects:o,side:g}){const $=r(t=>t.runs),[,d]=S(0),n=[],l=String(V("capture:text","")||"").trim();l&&n.push({key:"draft",icon:"pencil",title:l.length>46?`${l.slice(0,45)}\u2026`:l,sub:"Unfinished idea \xB7 tap to finish",go:()=>{v("open"),h({capture:{tool:"text"}})}});for(const t of Object.values($||{}))t.status!=="interrupted"||Date.now()-Date.parse(t.updatedAt||t.createdAt||0)>3*O||n.push({key:`run:${t.id}`,icon:"history",title:t.title||"A build",sub:"Build stopped \xB7 resume it",go:()=>i(`/run/${t.id}`)});for(const t of R())if(!(Date.now()-t.at>14*O)){if(t.kind==="creation"){const e=o.find(f=>f.id===t.id&&!f.archived);if(!e)continue;const m=e.mode==="app"&&e.purpose&&e.purpose!=="standard";n.push({key:`c:${e.id}`,mode:m?void 0:e.mode,icon:m?"layout-dashboard":"sparkles",title:e.name||e.title||e.slug,sub:`${B[e.mode]?.label||"Creation"} \xB7 progress saved \xB7 ${z(t.at)}`,go:()=>N(e)})}else if(t.kind==="side"){const e=g.find(m=>m.id===t.model);n.push({key:`s:${t.id}`,icon:e?.icon||"sparkles",title:t.title||e?.title||"Side model",sub:`${e?.title||"Side model"} \xB7 ${z(t.at)}`,go:()=>i(`/side/s/${t.id}`),kind:"side",id:t.id})}}if(!n.length)return null;const p=(t,e)=>{t.stopPropagation(),v("tap"),T(e.kind,e.id),d(m=>m+1)};return a`<section class="section" aria-label="Continue">
    <div class="section-head"><h2>Continue</h2><span class="tiny faint">Saved on this device</span></div>
    <div class="shelf">${n.slice(0,6).map(t=>a`
      <div class="shelf-item glass" key=${t.key} role="button" tabindex="0" onClick=${t.go} onKeyDown=${e=>{(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),t.go())}}>
        <${u} mode=${t.mode} icon=${t.icon} size="m" />
        <span class="grow" style="min-width:0"><b class="ellipsis" style="display:block">${t.title}</b><span class="tiny faint ellipsis" style="display:block">${t.sub}</span></span>
        ${t.kind==="side"?a`<button type="button" class="shelf-x" title="Remove from Continue" aria-label="Remove from Continue" onClick=${e=>p(e,t)}><${c} name="x" size="s" /></button>`:null}
      </div>`)}</div>
  </section>`}function $s(){const o=r(s=>s.projects),g=r(s=>s.ideas),$=r(s=>Object.values(s.runs).filter(K)),d=r(s=>s.status),n=r(s=>s.settings),l=r(s=>s.live),p=r(s=>s.outbox),t=r(s=>s.sideCatalog),[e,m]=S("all"),f=L(()=>o.filter(s=>!s.archived).filter(s=>e==="all"?!0:e==="fav"?s.favorite:e==="hub"?s.mode==="app"&&s.purpose&&s.purpose!=="standard":e==="app"?s.mode==="app"&&(!s.purpose||s.purpose==="standard"):s.mode===e),[o,e]),y=g.filter(s=>s.status==="inbox"),w=document.documentElement.dataset.look,P=async()=>{const s=w==="alabaster"?"obsidian":"alabaster";v("toggle"),h({settings:{...n,ui:{...n.ui,theme:s}}}),_(),D("/api/settings",{ui:{theme:s}}).catch(()=>{})},C=s=>{v("open"),h({capture:{tool:s}})};return a`<div class="view">
    <header class="hero">
      <div class="grow">
        <div class="caps">${Q()}</div>
        <h1 style="margin-top:4px"><span class="metal">Smart AI</span> <span class="gold-text">Studio</span></h1>
        <p class="sub">Capture it now. Build it as a standalone app.</p>
      </div>
      <div class="col" style="align-items:flex-end;gap:6px">
        <div class="row gap-s">
          ${"documentPictureInPicture"in window?a`<${k} icon="picture-in-picture-2" title="Pop out quick capture" onClick=${()=>window.smartaiPopOut?.()} />`:null}
          <${k} icon=${w==="alabaster"?"moon":"sun"} title=${w==="alabaster"?"Obsidian Dark":"Alabaster Light"} onClick=${P} />
          <${k} icon="settings" title="Settings" onClick=${()=>i("/settings")} />
        </div>
        <span class=${`status-pill glass ${d?.demo?"demo":""}`} title=${d?.demo?"Demo mode: built-in templates, no AI calls":"Connected to your AI"}>
          <i style=${l!=="live"?"background:var(--warn);box-shadow:0 0 10px var(--warn)":""} />
          ${l!=="live"?"Reconnecting":d?.demo?"Demo mode":d?.ai?.ready?"AI connected":"Add an AI key"}${p?` \xB7 ${p} queued`:""}
        </span>
      </div>
    </header>

    ${n&&n.onboarded===!1?a`<div class="glass pad-l edge mt col gap">
      <div class="row between"><span class="caps">Welcome</span><${k} icon="x" size="s" title="Dismiss" onClick=${()=>{h({settings:{...n,onboarded:!0}}),D("/api/settings",{onboarded:!0}).catch(()=>{})}} /></div>
      <div class="welcome-steps">
        <div><${u} icon="mic" size="m" /><b>Capture</b><span class="tiny faint">Hold the center button and talk. Stress what matters — emphasis and pauses set feature priorities.</span></div>
        <div><${u} icon="layers" size="m" /><b>Pick a model</b><span class="tiny faint">App (or a Business Command Center), Game, Special Art or Automation — each has its own trained pipeline.</span></div>
        <div><${u} icon="rocket" size="m" /><b>Build & install</b><span class="tiny faint">The studio researches, builds, self-tests and packages a standalone Chrome app you install in one click.</span></div>
      </div>
      <div class="row wrap gap-s"><${b} kind="primary" icon="mic" onClick=${()=>{C("voice"),h({settings:{...n,onboarded:!0}}),D("/api/settings",{onboarded:!0}).catch(()=>{})}}>Capture my first idea</${b}>
        <${b} kind="ghost" onClick=${()=>i("/studio/venture")}>No idea yet? Venture Builder</${b}></div>
    </div>`:null}
    ${!d?.demo&&!d?.ai?.ready?a`<button type="button" class="item glass mt neon" onClick=${()=>i("/settings?section=ai")}>
      <${c} name="key-round" /><span class="grow"><b>Connect an AI</b><br /><span class="small muted">Add a Claude, ChatGPT or Gemini key — or switch on Demo mode to explore.</span></span><${c} name="chevron-right" /></button>`:null}
    <${Y} where="home" />
    <${X} />
    <${Z} projects=${o} side=${t} />

    <section class="section" aria-label="Personal Creation Gallery">
      <div class="section-head"><h2>Your creations</h2><a class="small" href=${I("/projects")} onClick=${s=>{s.preventDefault(),i("/projects")}}>See all</a></div>
      <div class="chips">${J.map(([s,x,A])=>a`<${E} on=${e===s} icon=${A} onClick=${()=>m(s)}>${x}</${E}>`)}</div>
      <${H} items=${f} onOpen=${s=>i(`/projects/${s.id}`)}
        empty=${a`<${j} icon="sparkles" title=${e==="all"?"Nothing built yet":"Nothing here yet"}
          action=${a`<${b} kind="primary" icon="plus" onClick=${()=>C("text")}>Capture your first idea</${b}>`}>Every idea you build appears here as a standalone app you can launch with one tap.</${j}>`} />
    </section>

    <section class="section" aria-label="Capture">
      <div class="section-head"><h2>Capture</h2><span class="tiny faint">Or hold the core to record</span></div>
      <div class="capture-modes">
        ${[["voice","mic","Voice"],["text","type","Text"],["sketch","pen-tool","Sketch"],["vault","swatch-book","Vault"]].map(([s,x,A])=>a`
          <button type="button" class="cap-tool glass" onClick=${()=>C(s)}><${c} name=${x} size="l" /><span>${A}</span></button>`)}
      </div>
      <button type="button" class="item glass talk-entry mt" onClick=${()=>{v("open"),h({quick:!1,talk:!0})}}>
        <${c} name="audio-lines" /><span class="grow small"><b>Talk to the studio</b><br /><span class="muted tiny">Ask what’s building, save ideas and start builds out loud</span></span><${c} name="chevron-right" size="s" /></button>
      <div class="grid-2 mt">
        <button type="button" class="item glass" onClick=${()=>i("/studio/scan")}><${c} name="scan-eye" /><span class="grow small"><b>Scan the world</b><br /><span class="muted tiny">Camera → game or app</span></span></button>
        <button type="button" class="item glass" onClick=${()=>i("/studio/format")}><${c} name="file-video" /><span class="grow small"><b>Format Maker</b><br /><span class="muted tiny">Video / image → blueprint</span></span></button>
      </div>
    </section>

    ${$.length?a`<section class="section"><div class="section-head"><h2>In the studio now</h2></div><div class="list">
      ${$.map(s=>a`<button type="button" class="item glass" key=${s.id} onClick=${()=>i(`/run/${s.id}`)}>
        <div class="mascot-slot" style="width:46px;height:46px"><${q} run=${s} /></div>
        <span class="grow" style="min-width:0"><b class="ellipsis" style="display:block">${s.title}</b>
          <span class="tiny muted">${s.status==="waiting"?"Waiting for your answer":W[s.core]||"Working"}${s.strategy?.label?` \xB7 ${s.strategy.label}`:""}</span>
          <div class="bar mt" style="margin-top:6px"><i style=${`width:${Math.round((s.progress||0)*100)}%`} /></div></span>
      </button>`)}</div></section>`:null}

    <section class="section">
      <div class="section-head"><h2>Inbox</h2><a class="small" href=${I("/ideas")} onClick=${s=>{s.preventDefault(),i("/ideas")}}>${y.length} idea${y.length===1?"":"s"}</a></div>
      ${y.length?a`<div class="list">${y.slice(0,3).map(s=>a`<button type="button" class="item glass" key=${s.id} onClick=${()=>i(`/ideas/${s.id}`)}>
        <${M} mode=${s.mode} purpose=${s.purpose} /><span class="grow" style="min-width:0"><b class="ellipsis" style="display:block">${s.title}</b>
        <span class="tiny muted">${B[s.mode]?.label}${s.features?.length?` \xB7 ${s.features.length} features`:""}${s.voice?.length?" \xB7 \u{1F399}":""}${s.sketches?.length?" \xB7 \u270E":""} · ${z(s.createdAt)}</span></span>
        <${c} name="chevron-right" size="s" /></button>`)}</div>`:a`<div class="glass pad small muted">Your inbox is clear. Ideas you capture land here until you build them.</div>`}
    </section>

    <section class="section">
      <div class="section-head"><h2>Flagship</h2></div>
      <div class="grid-tiles">
        <button type="button" class="tool glass flagship" onClick=${()=>i("/studio/venture")}>
          <div class="row"><${u} icon="rocket" size="m" /><b class="grow">Venture Builder</b><${c} name="chevron-right" /></div>
          <span>No idea yet? Answer 4 questions — the studio researches the market, builds the whole business and runs it with you.</span></button>
        <button type="button" class="tool glass" onClick=${()=>i("/studio/chamber")}><${u} icon="brain-circuit" size="m" /><b>Brainstorming Chamber</b><span>Dreamers pitch, Critics attack, a Synthesizer merges the best.</span></button>
        <button type="button" class="tool glass" onClick=${()=>i("/studio")}><${u} icon="layout-grid" size="m" /><b>All studio tools</b><span>Automations, connections, training, library…</span></button>
      </div>
    </section>

    <section class="section" aria-label="Side Models">
      <div class="section-head"><h2>Side Models</h2><a class="small" href=${I("/side")} onClick=${s=>{s.preventDefault(),i("/side")}}>Open</a></div>
      <div class="grid-tiles">${t.map(s=>a`<button type="button" class="side-tile" key=${s.id} onClick=${()=>i(`/side/${s.id}`)}>
        <${u} icon=${s.icon} size="l" class="tile-em" /><b>${s.title}</b><span>${s.tagline}</span></button>`)}</div>
    </section>
  </div>`}export{$s as Home};
