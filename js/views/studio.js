import{html as i,Emblem as e,Icon as n,IconButton as c,Badge as p,Empty as b,useAsync as m}from"../ui/kit.js";import{CORE_LABELS as y}from"../ui/kinetic.js";import{RunMascot as k}from"../ui/mascot.js";import{get as h}from"../lib/api.js";import{useStore as g}from"../lib/store.js";import{navigate as o,back as f}from"../lib/router.js";import{isActive as w}from"../lib/live.js";import{timeAgo as C}from"../lib/util.js";const A=[{to:"/studio/format",icon:"file-video",title:"Format Maker",blurb:"Video, image or messy text \u2192 a ready-to-build blueprint"},{to:"/studio/scan",icon:"scan-eye",title:"Camera Scanner",blurb:"Point at the real world \u2192 a 3D world or an operational app"},{to:"/studio/vault",icon:"swatch-book",title:"Inspiration Vault",blurb:"References and palettes that steer the AI\u2019s visual style"},{to:"/projects",icon:"layers",title:"Creations",blurb:"Every app, hub, game and artwork \u2014 edit, version, ship"}],S=[{to:"/studio/automations",icon:"workflow",title:"Automations",blurb:"Digital workers: schedules, webhooks, approvals",count:"automations"},{to:"/studio/connections",icon:"plug-zap",title:"Connections",blurb:"API keys behind the secure proxy"},{to:"/studio/eco",icon:"network",title:"Ecosystem",blurb:"Shared data between your apps, hubs and workers"},{to:"/studio/library",icon:"blocks",title:"Component Library",blurb:"QA-verified building blocks the AI reuses"},{to:"/studio/training",icon:"graduation-cap",title:"Training",blurb:"Playbooks, lessons and role models for the AI"},{to:"/studio/notices",icon:"bell",title:"Notices",blurb:"Approvals, finished work and alerts",count:"notices"}],a={chamber:{icon:"swords",label:"Brainstorm",to:s=>`/studio/chamber/${s.id}`},format:{icon:"file-video",label:"Format Maker",to:s=>`/studio/format/${s.id}`},scan:{icon:"scan-eye",label:"Scan",to:s=>`/studio/scan/${s.id}`},simulation:{icon:"users",label:"Simulation",to:s=>s.runId?`/run/${s.runId}`:`/projects/${s.projectId}?tab=qa`}},I=s=>s.blueprint?.title||s.result?.title||s.result?.subject||s.report?.summary?.slice(0,70)||s.prompt?.slice(0,70)||s.inputs?.text?.slice(0,70)||s.note||a[s.kind]?.label;function v({t:s,badge:l}){return i`<button type="button" class="tool glass" onClick=${()=>o(s.to)}>
    <div class="row between"><${e} icon=${s.icon} size="m" />${l?i`<${p} kind="accent">${l}</${p}>`:null}</div>
    <b>${s.title}</b><span>${s.blurb}</span>
  </button>`}function T(){const s=g(t=>Object.values(t.runs).filter(w)),l=g(t=>t.notices),[d]=m(()=>h("/api/sessions?limit=8"),[]),[r]=m(()=>h("/api/automations"),[]),u=l.filter(t=>!t.read).length,$={notices:u||"",automations:r?.automations?.length?`${r.automations.filter(t=>t.active).length}/${r.automations.length} on`:""};return i`<div class="view">
    <div class="topbar"><${c} icon="arrow-left" title="Back" onClick=${()=>f("/")} /><h1>Studio</h1>
      <${c} icon="bell" title="Notices" dot=${u>0} onClick=${()=>o("/studio/notices")} />
      <${c} icon="settings" title="Settings" onClick=${()=>o("/settings")} /></div>

    <section class="section" style="margin-top:6px">
      <div class="grid-tiles">
        <button type="button" class="tool flagship glass edge" onClick=${()=>o("/studio/venture")}>
          <div class="row gap"><${e} icon="rocket" size="m" /><div class="grow"><b>Venture Builder</b><div class="tiny faint">Flagship · no idea needed</div></div><${n} name="arrow-right" /></div>
          <span>Answer 4 quick questions. Research agents scan demand and competitor gaps, the studio builds and wires the whole business, then tracks real earnings next to projected revenue.</span>
        </button>
        <button type="button" class="tool flagship glass edge" onClick=${()=>o("/studio/chamber")}>
          <div class="row gap"><${e} icon="swords" size="m" /><div class="grow"><b>AI Brainstorming Chamber</b><div class="tiny faint">Dreamers · Critics · Synthesizer</div></div><${n} name="arrow-right" /></div>
          <span>Several Dreamer agents pitch distinct angles at once, Critics attack and fix each pitch, and the Synthesizer merges the strongest parts into one build-ready blueprint.</span>
        </button>
        <button type="button" class="tool flagship glass edge" onClick=${()=>o("/studio/compass")}>
          <div class="row gap"><${e} icon="compass" size="m" /><div class="grow"><b>Compass</b><div class="tiny faint">Your personal agent</div></div><${n} name="arrow-right" /></div>
          <span>Goes through everything you saved and tells you what needs you, answers questions about your stuff, and turns long-term goals into step-by-step plans.</span>
        </button>
      </div>
    </section>

    ${s.length?i`<section class="section">
      <div class="section-head"><h3>Working now</h3><span class="tiny faint">${s.length} active</span></div>
      <div class="list">${s.map(t=>i`<button type="button" class="item" key=${t.id} onClick=${()=>o(`/run/${t.id}`)}>
        <div class="mascot-slot"><${k} run=${t} /></div>
        <span class="grow" style="min-width:0"><b class="small ellipsis" style="display:block">${t.title}</b><span class="tiny faint">${t.status==="waiting"?"Waiting for you":y[t.core]||"Working"} · ${Math.round((t.progress||0)*100)}%</span></span>
        <${n} name="chevron-right" size="s" /></button>`)}</div>
    </section>`:null}

    <section class="section">
      <div class="section-head"><h3>Create</h3></div>
      <div class="grid-tiles">${A.map(t=>i`<${v} key=${t.to} t=${t} />`)}</div>
    </section>

    <section class="section">
      <div class="section-head"><h3>Operations</h3></div>
      <div class="grid-tiles">${S.map(t=>i`<${v} key=${t.to} t=${t} badge=${t.count?$[t.count]:""} />`)}</div>
    </section>

    <section class="section">
      <div class="section-head"><h3>Recent sessions</h3></div>
      ${d?.sessions?.length?i`<div class="list">${d.sessions.filter(t=>a[t.kind]).map(t=>i`<button type="button" class="item" key=${t.id} onClick=${()=>o(a[t.kind].to(t))}>
          <${e} icon=${a[t.kind].icon} size="m" />
          <span class="grow" style="min-width:0"><b class="small ellipsis" style="display:block">${I(t)}</b><span class="tiny faint">${a[t.kind].label} · ${C(t.createdAt||t.updatedAt)}</span></span>
          <${n} name="chevron-right" size="s" /></button>`)}</div>`:i`<${b} icon="history" title="No sessions yet">Brainstorms, scans, formatted blueprints and simulations show up here.</${b}>`}
    </section>
  </div>`}export{T as StudioHub};
