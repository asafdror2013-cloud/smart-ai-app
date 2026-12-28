import{useEffect as Q,useMemo as _,useState as b}from"preact/hooks";import{html as e,Icon as x,IconButton as k,Button as u,Chip as C,Badge as d,Empty as D,ModeDot as O,Sheet as S,Field as R,Segmented as q,Switch as z,useAsync as M,useAction as G,toast as j,toastError as I,confirmDialog as J}from"../ui/kit.js";import{FeatureList as K,ModePicker as X,PurposePicker as Y,EmphasisTranscript as Z}from"../ui/capture.js";import{get as U,post as V,patch as P,del as ee,blobUrl as T,runIdOf as se}from"../lib/api.js";import{useStore as y,setState as te}from"../lib/store.js";import{navigate as B,back as ae}from"../lib/router.js";import{MODES as A,timeAgo as W}from"../lib/util.js";const ie=[["inbox","Inbox"],["building","Building"],["built","Built"],["archived","Archived"]];function ve(){const r=y(a=>a.ideas),o=y(a=>a.mode),[p,l]=b("inbox"),[c,$]=b(""),[i,g]=b(!1),n=_(()=>r.filter(a=>a.status===p).filter(a=>!i||a.mode===o).filter(a=>!c||`${a.title} ${a.text}`.toLowerCase().includes(c.toLowerCase())),[r,p,c,i,o]);return e`<div class="view">
    <div class="topbar"><h1>Ideas</h1><${k} icon="plus" title="New idea" onClick=${()=>te({capture:{tool:"text"}})} /></div>
    <${q} value=${p} onChange=${l} options=${ie.map(([a,m])=>({value:a,label:`${m}${r.filter(v=>v.status===a).length?` ${r.filter(v=>v.status===a).length}`:""}`}))} />
    <div class="row mt"><input class="input" type="search" placeholder="Search ideas…" value=${c} onInput=${a=>$(a.target.value)} />
      <${C} on=${i} icon=${A[o].icon} onClick=${()=>g(!i)}>${A[o].label}</${C}></div>
    <div class="list mt">
      ${n.length?n.map(a=>e`<button type="button" key=${a.id} class="idea glass" onClick=${()=>B(`/ideas/${a.id}`)}>
        <${O} mode=${a.mode} purpose=${a.purpose} />
        <div class="grow" style="min-width:0;text-align:left">
          <div class="row between"><b class="ellipsis">${a.pinned?"\u{1F4CC} ":""}${a.title}</b><span class="tiny faint" style="flex:none">${W(a.createdAt)}</span></div>
          <p class="small muted" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:2px">${a.text||a.voice?.[0]?.transcript||""}</p>
          <div class="row wrap gap-s" style="margin-top:8px">
            ${a.purpose&&a.purpose!=="standard"?e`<${d} kind="accent" icon="layout-dashboard">Hub</${d}>`:null}
            ${a.features?.length?e`<${d}>${a.features.length} features${a.features.some(m=>m.priority==="P1")?` \xB7 ${a.features.filter(m=>m.priority==="P1").length} P1`:""}</${d}>`:null}
            ${a.voice?.length?e`<${d} icon="mic">${Math.round(a.voice.reduce((m,v)=>m+(v.durationSec||0),0))}s</${d}>`:null}
            ${a.sketches?.length?e`<${d} icon="pen-tool">${a.sketches.length}</${d}>`:null}
            ${a.origin?.source?e`<${d} icon="sparkle">${a.origin.source}</${d}>`:null}
          </div>
        </div></button>`):e`<${D} icon="inbox" title=${p==="inbox"?"Inbox zero":"Nothing here"}>${p==="inbox"?"Tap the core in the dock to capture an idea, or hold it to record one by voice.":""}</${D}>`}
    </div>
  </div>`}function le({idea:r,strategy:o,setStrategy:p}){const[l]=M(()=>U(`/api/ideas/${r.id}/route${o!=="auto"?`?strategy=${o}`:""}`),[r.id,o,r.updatedAt]),c=y(i=>i.status?.strategies)||{},$=["auto","skeleton","parallel","reflect","speculative","standard"];return e`<div class="glass pad">
    <div class="row between"><span class="caps">Adaptive Workflow Router</span>${l?e`<${d} kind="accent" icon="git-branch">${l.label}</${d}>`:null}</div>
    ${l?e`<div class="mt">
      <div class="row gap-s"><span class="small muted">Complexity</span><div class="bar grow"><i style=${`width:${l.score}%`} /></div><b class="small mono">${l.score}</b></div>
      <ul class="small muted" style="margin:10px 0 0;padding-left:18px">${l.reasons.map(i=>e`<li>${i}</li>`)}</ul>
    </div>`:e`<div class="skeleton mt" style="height:60px" />`}
    <div class="chips mt">${$.map(i=>e`<${C} on=${o===i} onClick=${()=>p(i)} title=${c[i]?.blurb||"Let the router decide"}>${i==="auto"?"Auto":c[i]?.short||i}</${C}>`)}</div>
  </div>`}function ne({idea:r,onClose:o,onApply:p}){const[l,{loading:c,error:$}]=M(()=>V(`/api/ideas/${r.id}/brainstorm`,{}),[r.id]),[i,g]=b([]);return e`<${S} title="Brainstorm" icon="lightbulb" onClose=${o}
    footer=${l?e`<${u} block onClick=${o}>Close</${u}><${u} block kind="primary" icon="check" disabled=${!i.length&&!l?.title} onClick=${()=>p(l,i)}>Apply${i.length?` (${i.length})`:""}</${u}>`:null}>
    ${c?e`<div class="row muted"><span class="spinner" /> Thinking about angles…</div>`:null}
    ${$?e`<p style="color:var(--bad)">${$.message}</p>`:null}
    ${l?e`<div class="col gap-l">
      <div><div class="caps">Working title</div><h3 class="mt" style="margin-top:6px">${l.title}</h3><p class="muted small mt">${l.pitch}</p>
        <div class="row wrap gap-s mt">${["originality","feasibility","impact"].map(n=>e`<${d}>${n} ${l.score?.[n]??"\u2013"}/10</${d}>`)}<${d} kind="accent">${A[l.suggestedMode]?.label||l.suggestedMode}</${d}></div>
        ${l.score?.note?e`<p class="small mt">${l.score.note}</p>`:null}</div>
      <div><div class="caps mb">Feature suggestions — tap to add</div>${(l.features||[]).map((n,a)=>e`<button type="button" class=${`item ${i.includes(a)?"neon":""}`} style="margin-bottom:8px" onClick=${()=>g(i.includes(a)?i.filter(m=>m!==a):[...i,a])}>
        <span class=${`prio ${n.priority}`}>${n.priority}</span><span class="grow"><span>${n.text}</span><br /><span class="tiny faint">${n.why}</span></span>${i.includes(a)?e`<${x} name="check" />`:e`<${x} name="plus" />`}</button>`)}</div>
      ${l.twists?.length?e`<div><div class="caps mb">Creative twists</div><ul class="small" style="padding-left:18px;margin:0">${l.twists.map(n=>e`<li style="margin-bottom:6px">${n}</li>`)}</ul></div>`:null}
    </div>`:null}
  </${S}>`}function oe({idea:r,strategy:o,onClose:p}){const l=y(n=>n.settings),[c,$]=b({skipClarify:!1,researchDepth:l?.build?.researchDepth||"standard",fresh:!1}),[i,g]=G(async()=>{const n=await V(`/api/ideas/${r.id}/build`,{...c,strategy:o==="auto"?void 0:o});p(),B(`/run/${se(n)}`)},[c,o]);return e`<${S} title="Build" icon="rocket" onClose=${p}
    footer=${e`<${u} block kind="primary" size="lg" icon="rocket" busy=${g} onClick=${i} sound="open">Start building</${u}>`}>
    <div class="col gap-l">
      <p class="small muted">The studio clarifies, researches the subject, designs the style from your vault, plans, builds, tests it in a headless browser, heals what breaks and packages an installable Chrome app.</p>
      <div class="setting"><span class="grow"><b>Ask clarifying questions</b><br /><span class="tiny muted">2–3 targeted questions only if critical details are missing</span></span><${z} on=${!c.skipClarify} onChange=${n=>$({...c,skipClarify:!n})} label="Clarifier" /></div>
      <div class="setting"><span class="grow"><b>Research depth</b><br /><span class="tiny muted">Deep runs twice as many web searches before designing</span></span>
        <${q} value=${c.researchDepth} onChange=${n=>$({...c,researchDepth:n})} options=${[{value:"standard",label:"Standard"},{value:"deep",label:"Deep"}]} /></div>
      ${r.projectId?e`<div class="setting"><span class="grow"><b>Start fresh</b><br /><span class="tiny muted">Create a new project instead of a new version of the existing one</span></span><${z} on=${c.fresh} onChange=${n=>$({...c,fresh:n})} label="Fresh" /></div>`:null}
    </div>
  </${S}>`}function ge({id:r}){const o=y(t=>t.ideas.find(f=>f.id===r)),[p,{loading:l,error:c,set:$}]=M(()=>o?Promise.resolve(o):U(`/api/ideas/${r}`),[r]),[i,g]=b(null),[n,a]=b("auto"),[m,v]=b(null);Q(()=>{o&&!i&&$(o)},[o]);const s=i||p,w=y(t=>t.projects.find(f=>f.id&&f.id===(i||p||o)?.projectId));if(l&&!s)return e`<div class="view"><div class="skeleton" style="height:300px" /></div>`;if(c||!s)return e`<div class="view"><${D} icon="circle-alert" title="Idea not found" /></div>`;const h=t=>g({...s,...t}),N=!!i,E=async()=>{try{const t=await P(`/api/ideas/${r}`,{title:s.title,text:s.text,mode:s.mode,purpose:s.purpose,purposeNote:s.purposeNote,features:s.features,dimension:s.dimension});return $(t),g(null),j("Saved",{kind:"success"}),t}catch(t){return I(t),null}},H=async()=>{await J({title:"Delete this idea?",message:"Its recordings and sketches are removed too. Built projects stay.",confirm:"Delete",danger:!0})&&(await ee(`/api/ideas/${r}`).catch(I),B("/ideas",{replace:!0}))};return e`<div class="view">
    <div class="topbar">
      <${k} icon="arrow-left" title="Back" onClick=${()=>ae("/ideas")} />
      <span class="grow" />
      <${k} icon=${s.pinned?"pin-off":"pin"} title=${s.pinned?"Unpin":"Pin"} onClick=${()=>P(`/api/ideas/${r}`,{pinned:!s.pinned}).then($).catch(I)} />
      <${k} icon="archive" title="Archive" onClick=${()=>P(`/api/ideas/${r}`,{status:s.status==="archived"?"inbox":"archived"}).then(t=>{$(t),j(t.status==="archived"?"Archived":"Moved to inbox")}).catch(I)} />
      <${k} icon="trash-2" title="Delete" onClick=${H} />
    </div>
    <input class="input" style="font-family:var(--display);font-size:22px;font-weight:600;background:transparent;border-color:transparent;padding-left:0" value=${s.title} onInput=${t=>h({title:t.target.value})} aria-label="Title" />
    <div class="row wrap gap-s"><${O} mode=${s.mode} purpose=${s.purpose} /><span class="small muted">${A[s.mode]?.label} · captured ${W(s.createdAt)}${s.origin?.source?` \xB7 from ${s.origin.source}`:""}</span></div>

    ${w?e`<button type="button" class="item glass mt neon" onClick=${()=>B(`/projects/${w.id}`)}><${x} name="app-window" /><span class="grow"><b>${w.name}</b><br /><span class="tiny muted">v${w.currentVersion} · open in the live editor</span></span><${x} name="chevron-right" /></button>`:null}

    <div class="col gap-l mt-l">
      <${X} value=${s.mode} onChange=${t=>h({mode:t,purpose:t==="app"?s.purpose:"standard"})} />
      ${s.mode==="app"?e`<${Y} value=${s.purpose||"standard"} onChange=${t=>h({purpose:t})} note=${s.purposeNote||""} onNote=${t=>h({purposeNote:t})} />`:null}
      <${R} label="The idea"><textarea class="textarea" value=${s.text} onInput=${t=>h({text:t.target.value})} /></${R}>
      <div><div class="row between mb"><span class="caps">Features</span><span class="tiny faint">Tap a priority to change it</span></div>
        <${K} features=${s.features||[]} onChange=${t=>h({features:t})} /></div>
      ${N?e`<div class="row"><${u} block onClick=${()=>g(null)}>Discard</${u}><${u} block kind="primary" icon="save" onClick=${E}>Save changes</${u}></div>`:null}

      ${s.voice?.length?e`<div class="glass pad"><div class="caps mb">Voice notes</div>${s.voice.map(t=>e`<div class="col gap-s" style="margin-bottom:12px">
        ${t.blobId?e`<audio controls preload="none" src=${T(t.blobId)} style="width:100%;height:36px" />`:null}
        <${Z} segments=${t.segments} transcript=${t.transcript} /></div>`)}
        <p class="tiny faint">Underlined = said with emphasis · dashes = long pauses. Both feed the priorities.</p></div>`:null}

      ${s.sketches?.length?e`<div class="glass pad"><div class="caps mb">Sketches & photos</div><div class="col gap-l">${s.sketches.map(t=>e`<div class="row" style="align-items:flex-start">
        <a href=${T(t.blobId)} target="_blank" rel="noopener" class="thumb-img"><img src=${T(t.blobId)} alt="" /></a>
        <div class="grow small"><${d}>${t.kind}</${d}>${t.analysis?e`<p class="mt muted">${t.analysis.summary}</p>${t.analysis.levelMap?e`<pre class="mono tiny" style="overflow:auto">${t.analysis.levelMap}</pre>`:null}`:e`<p class="tiny faint mt">Read during the build.</p>`}</div></div>`)}</div></div>`:null}

      ${s.clarify?.summary?e`<div class="glass pad"><div class="caps mb">Clarifier's understanding</div><p class="small">${s.clarify.summary}</p>
        ${Object.keys(s.clarify.answers||{}).length?e`<ul class="small muted" style="padding-left:18px">${(s.clarify.questions||[]).map(t=>e`<li><b>${t.question}</b> — ${s.clarify.answers[t.id]||"assumed"}</li>`)}</ul>`:null}</div>`:null}
      ${s.blueprint?e`<div class="glass pad"><div class="caps mb">Blueprint</div><p class="small">${s.blueprint.oneLiner}</p>${(s.blueprint.pillars||[]).length?e`<div class="row wrap gap-s mt">${s.blueprint.pillars.map(t=>e`<${d}>${t}</${d}>`)}</div>`:null}</div>`:null}

      <${le} idea=${s} strategy=${n} setStrategy=${a} />
    </div>

    <div class="side-actions mt-l">
      <${u} block icon="lightbulb" onClick=${()=>v("brainstorm")}>Brainstorm</${u}>
      <${u} block kind="primary" size="lg" icon="rocket" sound="open" onClick=${async()=>{N&&!await E()||v("build")}}>${s.projectId?"Rebuild":"Build"}</${u}>
    </div>
    ${m==="brainstorm"?e`<${ne} idea=${s} onClose=${()=>v(null)} onApply=${(t,f)=>{const F=f.map(L=>({text:t.features[L].text,priority:t.features[L].priority,source:"brainstorm"}));h({features:[...s.features||[],...F],title:s.title}),v(null),j(`${F.length} feature(s) added \u2014 save to keep them`,{kind:"success"})}} />`:null}
    ${m==="build"?e`<${oe} idea=${s} strategy=${n} onClose=${()=>v(null)} />`:null}
  </div>`}export{ge as IdeaDetail,ve as Inbox};
