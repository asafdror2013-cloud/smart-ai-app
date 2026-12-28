import{html as i,Icon as e,IconButton as c,Badge as u,Empty as p,useAsync as b}from"../ui/kit.js";import{CORE_LABELS as g}from"../ui/kinetic.js";import{RunMascot as y}from"../ui/mascot.js";import{get as m}from"../lib/api.js";import{useStore as h}from"../lib/store.js";import{navigate as o,back as k}from"../lib/router.js";import{isActive as f}from"../lib/live.js";import{timeAgo as w}from"../lib/util.js";const C=[{to:"/studio/format",icon:"file-video",title:"Format Maker",blurb:"Video, image or messy text \u2192 a ready-to-build blueprint"},{to:"/studio/scan",icon:"scan-eye",title:"Camera Scanner",blurb:"Point at the real world \u2192 a 3D world or an operational app"},{to:"/studio/vault",icon:"swatch-book",title:"Inspiration Vault",blurb:"References and palettes that steer the AI\u2019s visual style"},{to:"/projects",icon:"layers",title:"Creations",blurb:"Every app, hub, game and artwork \u2014 edit, version, ship"}],A=[{to:"/studio/automations",icon:"workflow",title:"Automations",blurb:"Digital workers: schedules, webhooks, approvals",count:"automations"},{to:"/studio/connections",icon:"plug-zap",title:"Connections",blurb:"API keys behind the secure proxy"},{to:"/studio/eco",icon:"network",title:"Ecosystem",blurb:"Shared data between your apps, hubs and workers"},{to:"/studio/library",icon:"blocks",title:"Component Library",blurb:"QA-verified building blocks the AI reuses"},{to:"/studio/training",icon:"graduation-cap",title:"Training",blurb:"Playbooks, lessons and role models for the AI"},{to:"/studio/notices",icon:"bell",title:"Notices",blurb:"Approvals, finished work and alerts",count:"notices"}],n={chamber:{icon:"swords",label:"Brainstorm",to:s=>`/studio/chamber/${s.id}`},format:{icon:"file-video",label:"Format Maker",to:s=>`/studio/format/${s.id}`},scan:{icon:"scan-eye",label:"Scan",to:s=>`/studio/scan/${s.id}`},simulation:{icon:"users",label:"Simulation",to:s=>s.runId?`/run/${s.runId}`:`/projects/${s.projectId}?tab=qa`}},S=s=>s.blueprint?.title||s.result?.title||s.result?.subject||s.report?.summary?.slice(0,70)||s.prompt?.slice(0,70)||s.inputs?.text?.slice(0,70)||s.note||n[s.kind]?.label;function $({t:s,badge:a}){return i`<button type="button" class="tool glass" onClick=${()=>o(s.to)}>
    <div class="row between"><span class="t-ic"><${e} name=${s.icon} /></span>${a?i`<${u} kind="accent">${a}</${u}>`:null}</div>
    <b>${s.title}</b><span>${s.blurb}</span>
  </button>`}function O(){const s=h(t=>Object.values(t.runs).filter(f)),a=h(t=>t.notices),[r]=b(()=>m("/api/sessions?limit=8"),[]),[l]=b(()=>m("/api/automations"),[]),d=a.filter(t=>!t.read).length,v={notices:d||"",automations:l?.automations?.length?`${l.automations.filter(t=>t.active).length}/${l.automations.length} on`:""};return i`<div class="view">
    <div class="topbar"><${c} icon="arrow-left" title="Back" onClick=${()=>k("/")} /><h1>Studio</h1>
      <${c} icon="bell" title="Notices" dot=${d>0} onClick=${()=>o("/studio/notices")} />
      <${c} icon="settings" title="Settings" onClick=${()=>o("/settings")} /></div>

    <section class="section" style="margin-top:6px">
      <div class="grid-tiles">
        <button type="button" class="tool flagship glass edge" onClick=${()=>o("/studio/venture")}>
          <div class="row gap"><span class="t-ic"><${e} name="rocket" /></span><div class="grow"><b>Venture Builder</b><div class="tiny faint">Flagship · no idea needed</div></div><${e} name="arrow-right" /></div>
          <span>Answer 4 quick questions. Research agents scan demand and competitor gaps, the studio builds and wires the whole business, then tracks real earnings next to projected revenue.</span>
        </button>
        <button type="button" class="tool flagship glass edge" onClick=${()=>o("/studio/chamber")}>
          <div class="row gap"><span class="t-ic"><${e} name="swords" /></span><div class="grow"><b>AI Brainstorming Chamber</b><div class="tiny faint">Dreamers · Critics · Synthesizer</div></div><${e} name="arrow-right" /></div>
          <span>Several Dreamer agents pitch distinct angles at once, Critics attack and fix each pitch, and the Synthesizer merges the strongest parts into one build-ready blueprint.</span>
        </button>
      </div>
    </section>

    ${s.length?i`<section class="section">
      <div class="section-head"><h3>Working now</h3><span class="tiny faint">${s.length} active</span></div>
      <div class="list">${s.map(t=>i`<button type="button" class="item" key=${t.id} onClick=${()=>o(`/run/${t.id}`)}>
        <div class="mascot-slot"><${y} run=${t} /></div>
        <span class="grow" style="min-width:0"><b class="small ellipsis" style="display:block">${t.title}</b><span class="tiny faint">${t.status==="waiting"?"Waiting for you":g[t.core]||"Working"} · ${Math.round((t.progress||0)*100)}%</span></span>
        <${e} name="chevron-right" size="s" /></button>`)}</div>
    </section>`:null}

    <section class="section">
      <div class="section-head"><h3>Create</h3></div>
      <div class="grid-tiles">${C.map(t=>i`<${$} key=${t.to} t=${t} />`)}</div>
    </section>

    <section class="section">
      <div class="section-head"><h3>Operations</h3></div>
      <div class="grid-tiles">${A.map(t=>i`<${$} key=${t.to} t=${t} badge=${t.count?v[t.count]:""} />`)}</div>
    </section>

    <section class="section">
      <div class="section-head"><h3>Recent sessions</h3></div>
      ${r?.sessions?.length?i`<div class="list">${r.sessions.filter(t=>n[t.kind]).map(t=>i`<button type="button" class="item" key=${t.id} onClick=${()=>o(n[t.kind].to(t))}>
          <span class="t-ic"><${e} name=${n[t.kind].icon} /></span>
          <span class="grow" style="min-width:0"><b class="small ellipsis" style="display:block">${S(t)}</b><span class="tiny faint">${n[t.kind].label} · ${w(t.createdAt||t.updatedAt)}</span></span>
          <${e} name="chevron-right" size="s" /></button>`)}</div>`:i`<${p} icon="history" title="No sessions yet">Brainstorms, scans, formatted blueprints and simulations show up here.</${p}>`}
    </section>
  </div>`}export{O as StudioHub};
