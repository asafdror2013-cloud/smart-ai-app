import{useEffect as H,useMemo as Q,useState as b}from"preact/hooks";import{html as e,Icon as x,IconButton as k,Button as u,Chip as C,Badge as d,Empty as M,ModeDot as O,Sheet as I,Field as R,Segmented as q,Switch as z,useAsync as j,useAction as G,toast as P,toastError as S,confirmDialog as J}from"../ui/kit.js";import{FeatureList as K,ModePicker as X,PurposePicker as Y,EmphasisTranscript as Z}from"../ui/capture.js";import{get as U,post as V,patch as T,del as ee,blobUrl as B,runIdOf as se}from"../lib/api.js";import{useStore as y,setState as te}from"../lib/store.js";import{navigate as A,back as ae}from"../lib/router.js";import{MODES as D,timeAgo as W}from"../lib/util.js";import{IN_CLAUDE as ie}from"../lib/base.js";const le=[["inbox","Inbox"],["building","Building"],["built","Built"],["archived","Archived"]];function be(){const r=y(a=>a.ideas),o=y(a=>a.mode),[p,l]=b("inbox"),[c,$]=b(""),[i,g]=b(!1),n=Q(()=>r.filter(a=>a.status===p).filter(a=>!i||a.mode===o).filter(a=>!c||`${a.title} ${a.text}`.toLowerCase().includes(c.toLowerCase())),[r,p,c,i,o]);return e`<div class="view">
    <div class="topbar"><h1>Ideas</h1><${k} icon="plus" title="New idea" onClick=${()=>te({capture:{tool:"text"}})} /></div>
    <${q} value=${p} onChange=${l} options=${le.map(([a,m])=>({value:a,label:`${m}${r.filter(v=>v.status===a).length?` ${r.filter(v=>v.status===a).length}`:""}`}))} />
    <div class="row mt"><input class="input" type="search" placeholder="Search ideas…" value=${c} onInput=${a=>$(a.target.value)} />
      <${C} on=${i} icon=${D[o].icon} onClick=${()=>g(!i)}>${D[o].label}</${C}></div>
    <div class="list mt">
      ${n.length?n.map(a=>e`<button type="button" key=${a.id} class="idea glass" onClick=${()=>A(`/ideas/${a.id}`)}>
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
        </div></button>`):e`<${M} icon="inbox" title=${p==="inbox"?"Inbox zero":"Nothing here"}>${p==="inbox"?"Tap the core in the dock to capture an idea, or hold it to record one by voice.":""}</${M}>`}
    </div>
  </div>`}function ne({idea:r,strategy:o,setStrategy:p}){const[l]=j(()=>U(`/api/ideas/${r.id}/route${o!=="auto"?`?strategy=${o}`:""}`),[r.id,o,r.updatedAt]),c=y(i=>i.status?.strategies)||{},$=["auto","skeleton","parallel","reflect","speculative","standard"];return e`<div class="glass pad">
    <div class="row between"><span class="caps">Adaptive Workflow Router</span>${l?e`<${d} kind="accent" icon="git-branch">${l.label}</${d}>`:null}</div>
    ${l?e`<div class="mt">
      <div class="row gap-s"><span class="small muted">Complexity</span><div class="bar grow"><i style=${`width:${l.score}%`} /></div><b class="small mono">${l.score}</b></div>
      <ul class="small muted" style="margin:10px 0 0;padding-left:18px">${l.reasons.map(i=>e`<li>${i}</li>`)}</ul>
    </div>`:e`<div class="skeleton mt" style="height:60px" />`}
    <div class="chips mt">${$.map(i=>e`<${C} on=${o===i} onClick=${()=>p(i)} title=${c[i]?.blurb||"Let the router decide"}>${i==="auto"?"Auto":c[i]?.short||i}</${C}>`)}</div>
  </div>`}function oe({idea:r,onClose:o,onApply:p}){const[l,{loading:c,error:$}]=j(()=>V(`/api/ideas/${r.id}/brainstorm`,{}),[r.id]),[i,g]=b([]);return e`<${I} title="Brainstorm" icon="lightbulb" onClose=${o}
    footer=${l?e`<${u} block onClick=${o}>Close</${u}><${u} block kind="primary" icon="check" disabled=${!i.length&&!l?.title} onClick=${()=>p(l,i)}>Apply${i.length?` (${i.length})`:""}</${u}>`:null}>
    ${c?e`<div class="row muted"><span class="spinner" /> Thinking about angles…</div>`:null}
    ${$?e`<p style="color:var(--bad)">${$.message}</p>`:null}
    ${l?e`<div class="col gap-l">
      <div><div class="caps">Working title</div><h3 class="mt" style="margin-top:6px">${l.title}</h3><p class="muted small mt">${l.pitch}</p>
        <div class="row wrap gap-s mt">${["originality","feasibility","impact"].map(n=>e`<${d}>${n} ${l.score?.[n]??"\u2013"}/10</${d}>`)}<${d} kind="accent">${D[l.suggestedMode]?.label||l.suggestedMode}</${d}></div>
        ${l.score?.note?e`<p class="small mt">${l.score.note}</p>`:null}</div>
      <div><div class="caps mb">Feature suggestions — tap to add</div>${(l.features||[]).map((n,a)=>e`<button type="button" class=${`item ${i.includes(a)?"neon":""}`} style="margin-bottom:8px" onClick=${()=>g(i.includes(a)?i.filter(m=>m!==a):[...i,a])}>
        <span class=${`prio ${n.priority}`}>${n.priority}</span><span class="grow"><span>${n.text}</span><br /><span class="tiny faint">${n.why}</span></span>${i.includes(a)?e`<${x} name="check" />`:e`<${x} name="plus" />`}</button>`)}</div>
      ${l.twists?.length?e`<div><div class="caps mb">Creative twists</div><ul class="small" style="padding-left:18px;margin:0">${l.twists.map(n=>e`<li style="margin-bottom:6px">${n}</li>`)}</ul></div>`:null}
    </div>`:null}
  </${I}>`}function re({idea:r,strategy:o,onClose:p}){const l=y(n=>n.settings),[c,$]=b({skipClarify:!1,researchDepth:l?.build?.researchDepth||"standard",fresh:!1}),[i,g]=G(async()=>{const n=await V(`/api/ideas/${r.id}/build`,{...c,strategy:o==="auto"?void 0:o});p(),A(`/run/${se(n)}`)},[c,o]);return e`<${I} title="Build" icon="rocket" onClose=${p}
    footer=${e`<${u} block kind="primary" size="lg" icon="rocket" busy=${g} onClick=${i} sound="open">Start building</${u}>`}>
    <div class="col gap-l">
      <p class="small muted">The studio clarifies, researches the subject, designs the style from your vault, plans, builds, tests it in a headless browser, heals what breaks and packages an installable Chrome app.</p>
      <div class="setting"><span class="grow"><b>Ask clarifying questions</b><br /><span class="tiny muted">2–3 targeted questions only if critical details are missing</span></span><${z} on=${!c.skipClarify} onChange=${n=>$({...c,skipClarify:!n})} label="Clarifier" /></div>
      <div class="setting"><span class="grow"><b>Research depth</b><br /><span class="tiny muted">Deep runs twice as many web searches before designing</span></span>
        <${q} value=${c.researchDepth} onChange=${n=>$({...c,researchDepth:n})} options=${[{value:"standard",label:"Standard"},{value:"deep",label:"Deep"}]} /></div>
      ${r.projectId?e`<div class="setting"><span class="grow"><b>Start fresh</b><br /><span class="tiny muted">Create a new project instead of a new version of the existing one</span></span><${z} on=${c.fresh} onChange=${n=>$({...c,fresh:n})} label="Fresh" /></div>`:null}
    </div>
  </${I}>`}function he({id:r}){const o=y(s=>s.ideas.find(f=>f.id===r)),[p,{loading:l,error:c,set:$}]=j(()=>o?Promise.resolve(o):U(`/api/ideas/${r}`),[r]),[i,g]=b(null),[n,a]=b("auto"),[m,v]=b(null);H(()=>{o&&!i&&$(o)},[o]);const t=i||p,w=y(s=>s.projects.find(f=>f.id&&f.id===(i||p||o)?.projectId));if(l&&!t)return e`<div class="view"><div class="skeleton" style="height:300px" /></div>`;if(c||!t)return e`<div class="view"><${M} icon="circle-alert" title="Idea not found" /></div>`;const h=s=>g({...t,...s}),N=!!i,E=async()=>{try{const s=await T(`/api/ideas/${r}`,{title:t.title,text:t.text,mode:t.mode,purpose:t.purpose,purposeNote:t.purposeNote,features:t.features,dimension:t.dimension});return $(s),g(null),P("Saved",{kind:"success"}),s}catch(s){return S(s),null}},_=async()=>{await J({title:"Delete this idea?",message:"Its recordings and sketches are removed too. Built projects stay.",confirm:"Delete",danger:!0})&&(await ee(`/api/ideas/${r}`).catch(S),A("/ideas",{replace:!0}))};return e`<div class="view">
    <div class="topbar">
      <${k} icon="arrow-left" title="Back" onClick=${()=>ae("/ideas")} />
      <span class="grow" />
      <${k} icon=${t.pinned?"pin-off":"pin"} title=${t.pinned?"Unpin":"Pin"} onClick=${()=>T(`/api/ideas/${r}`,{pinned:!t.pinned}).then($).catch(S)} />
      <${k} icon="archive" title="Archive" onClick=${()=>T(`/api/ideas/${r}`,{status:t.status==="archived"?"inbox":"archived"}).then(s=>{$(s),P(s.status==="archived"?"Archived":"Moved to inbox")}).catch(S)} />
      <${k} icon="trash-2" title="Delete" onClick=${_} />
    </div>
    <input class="input" style="font-family:var(--display);font-size:22px;font-weight:600;background:transparent;border-color:transparent;padding-left:0" value=${t.title} onInput=${s=>h({title:s.target.value})} aria-label="Title" />
    <div class="row wrap gap-s"><${O} mode=${t.mode} purpose=${t.purpose} /><span class="small muted">${D[t.mode]?.label} · captured ${W(t.createdAt)}${t.origin?.source?` \xB7 from ${t.origin.source}`:""}</span></div>

    ${w?e`<button type="button" class="item glass mt neon" onClick=${()=>A(`/projects/${w.id}`)}><${x} name="app-window" /><span class="grow"><b>${w.name}</b><br /><span class="tiny muted">v${w.currentVersion} · open in the live editor</span></span><${x} name="chevron-right" /></button>`:null}

    <div class="col gap-l mt-l">
      <${X} value=${t.mode} onChange=${s=>h({mode:s,purpose:s==="app"?t.purpose:"standard"})} />
      ${t.mode==="app"?e`<${Y} value=${t.purpose||"standard"} onChange=${s=>h({purpose:s})} note=${t.purposeNote||""} onNote=${s=>h({purposeNote:s})} />`:null}
      <${R} label="The idea"><textarea class="textarea" value=${t.text} onInput=${s=>h({text:s.target.value})} /></${R}>
      <div><div class="row between mb"><span class="caps">Features</span><span class="tiny faint">Tap a priority to change it</span></div>
        <${K} features=${t.features||[]} onChange=${s=>h({features:s})} /></div>
      ${N?e`<div class="row"><${u} block onClick=${()=>g(null)}>Discard</${u}><${u} block kind="primary" icon="save" onClick=${E}>Save changes</${u}></div>`:null}

      ${t.voice?.length?e`<div class="glass pad"><div class="caps mb">Voice notes</div>${t.voice.map(s=>e`<div class="col gap-s" style="margin-bottom:12px">
        ${s.blobId?e`<audio controls preload="none" src=${B(s.blobId)} style="width:100%;height:36px" />`:null}
        <${Z} segments=${s.segments} transcript=${s.transcript} /></div>`)}
        <p class="tiny faint">Underlined = said with emphasis · dashes = long pauses. Both feed the priorities.</p></div>`:null}

      ${t.sketches?.length?e`<div class="glass pad"><div class="caps mb">Sketches & photos</div><div class="col gap-l">${t.sketches.map(s=>e`<div class="row" style="align-items:flex-start">
        ${ie?e`<span class="thumb-img"><img src=${B(s.blobId)} alt="" /></span>`:e`<a href=${B(s.blobId)} target="_blank" rel="noopener" class="thumb-img"><img src=${B(s.blobId)} alt="" /></a>`}
        <div class="grow small"><${d}>${s.kind}</${d}>${s.analysis?e`<p class="mt muted">${s.analysis.summary}</p>${s.analysis.levelMap?e`<pre class="mono tiny" style="overflow:auto">${s.analysis.levelMap}</pre>`:null}`:e`<p class="tiny faint mt">Read during the build.</p>`}</div></div>`)}</div></div>`:null}

      ${t.clarify?.summary?e`<div class="glass pad"><div class="caps mb">Clarifier's understanding</div><p class="small">${t.clarify.summary}</p>
        ${Object.keys(t.clarify.answers||{}).length?e`<ul class="small muted" style="padding-left:18px">${(t.clarify.questions||[]).map(s=>e`<li><b>${s.question}</b> — ${t.clarify.answers[s.id]||"assumed"}</li>`)}</ul>`:null}</div>`:null}
      ${t.blueprint?e`<div class="glass pad"><div class="caps mb">Blueprint</div><p class="small">${t.blueprint.oneLiner}</p>${(t.blueprint.pillars||[]).length?e`<div class="row wrap gap-s mt">${t.blueprint.pillars.map(s=>e`<${d}>${s}</${d}>`)}</div>`:null}</div>`:null}

      <${ne} idea=${t} strategy=${n} setStrategy=${a} />
    </div>

    <div class="side-actions mt-l">
      <${u} block icon="lightbulb" onClick=${()=>v("brainstorm")}>Brainstorm</${u}>
      <${u} block kind="primary" size="lg" icon="rocket" sound="open" onClick=${async()=>{N&&!await E()||v("build")}}>${t.projectId?"Rebuild":"Build"}</${u}>
    </div>
    ${m==="brainstorm"?e`<${oe} idea=${t} onClose=${()=>v(null)} onApply=${(s,f)=>{const L=f.map(F=>({text:s.features[F].text,priority:s.features[F].priority,source:"brainstorm"}));h({features:[...t.features||[],...L],title:t.title}),v(null),P(`${L.length} feature(s) added \u2014 save to keep them`,{kind:"success"})}} />`:null}
    ${m==="build"?e`<${re} idea=${t} strategy=${n} onClose=${()=>v(null)} />`:null}
  </div>`}export{he as IdeaDetail,be as Inbox};
