import{useEffect as se,useMemo as te,useState as b}from"preact/hooks";import{html as e,Icon as I,IconButton as B,Button as p,Chip as A,Badge as d,Empty as z,ModeDot as W,Sheet as D,Field as _,Segmented as H,Switch as Q,useAsync as M,useAction as G,toast as E,toastError as R,confirmDialog as ae}from"../ui/kit.js";import{stoppedBuild as ie}from"../lib/runs.js";import{FeatureList as le,ModePicker as ne,PurposePicker as oe,EmphasisTranscript as re}from"../ui/capture.js";import{get as L,post as F,patch as O,del as ce,blobUrl as P,runIdOf as J}from"../lib/api.js";import{useStore as y,setState as de}from"../lib/store.js";import{navigate as S,back as pe}from"../lib/router.js";import{MODES as j,timeAgo as K}from"../lib/util.js";import{IN_CLAUDE as ue}from"../lib/base.js";const $e=[["inbox","Inbox"],["building","Building"],["built","Built"],["archived","Archived"]];function Be(){const r=y(a=>a.ideas),o=y(a=>a.mode),[u,l]=b("inbox"),[c,$]=b(""),[i,g]=b(!1),n=te(()=>r.filter(a=>a.status===u).filter(a=>!i||a.mode===o).filter(a=>!c||`${a.title} ${a.text}`.toLowerCase().includes(c.toLowerCase())),[r,u,c,i,o]);return e`<div class="view">
    <div class="topbar"><h1>Ideas</h1><${B} icon="plus" title="New idea" onClick=${()=>de({capture:{tool:"text"}})} /></div>
    <${H} value=${u} onChange=${l} options=${$e.map(([a,m])=>({value:a,label:`${m}${r.filter(v=>v.status===a).length?` ${r.filter(v=>v.status===a).length}`:""}`}))} />
    <div class="row mt"><input class="input" type="search" placeholder="Search ideas…" value=${c} onInput=${a=>$(a.target.value)} />
      <${A} on=${i} icon=${j[o].icon} onClick=${()=>g(!i)}>${j[o].label}</${A}></div>
    <div class="list mt">
      ${n.length?n.map(a=>e`<button type="button" key=${a.id} class="idea glass" onClick=${()=>S(`/ideas/${a.id}`)}>
        <${W} mode=${a.mode} purpose=${a.purpose} />
        <div class="grow" style="min-width:0;text-align:left">
          <div class="row between"><b class="ellipsis">${a.pinned?"\u{1F4CC} ":""}${a.title}</b><span class="tiny faint" style="flex:none">${K(a.createdAt)}</span></div>
          <p class="small muted" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:2px">${a.text||a.voice?.[0]?.transcript||""}</p>
          <div class="row wrap gap-s" style="margin-top:8px">
            ${a.purpose&&a.purpose!=="standard"?e`<${d} kind="accent" icon="layout-dashboard">Hub</${d}>`:null}
            ${a.features?.length?e`<${d}>${a.features.length} features${a.features.some(m=>m.priority==="P1")?` \xB7 ${a.features.filter(m=>m.priority==="P1").length} P1`:""}</${d}>`:null}
            ${a.voice?.length?e`<${d} icon="mic">${Math.round(a.voice.reduce((m,v)=>m+(v.durationSec||0),0))}s</${d}>`:null}
            ${a.sketches?.length?e`<${d} icon="pen-tool">${a.sketches.length}</${d}>`:null}
            ${a.origin?.source?e`<${d} icon="sparkle">${a.origin.source}</${d}>`:null}
          </div>
        </div></button>`):e`<${z} icon="inbox" title=${u==="inbox"?"Inbox zero":"Nothing here"}>${u==="inbox"?"Tap the core in the dock to capture an idea, or hold it to record one by voice.":""}</${z}>`}
    </div>
  </div>`}function me({idea:r,strategy:o,setStrategy:u}){const[l]=M(()=>L(`/api/ideas/${r.id}/route${o!=="auto"?`?strategy=${o}`:""}`),[r.id,o,r.updatedAt]),c=y(i=>i.status?.strategies)||{},$=["auto","skeleton","parallel","reflect","speculative","standard"];return e`<div class="glass pad">
    <div class="row between"><span class="caps">Adaptive Workflow Router</span>${l?e`<${d} kind="accent" icon="git-branch">${l.label}</${d}>`:null}</div>
    ${l?e`<div class="mt">
      <div class="row gap-s"><span class="small muted">Complexity</span><div class="bar grow"><i style=${`width:${l.score}%`} /></div><b class="small mono">${l.score}</b></div>
      <ul class="small muted" style="margin:10px 0 0;padding-left:18px">${l.reasons.map(i=>e`<li>${i}</li>`)}</ul>
    </div>`:e`<div class="skeleton mt" style="height:60px" />`}
    <div class="chips mt">${$.map(i=>e`<${A} on=${o===i} onClick=${()=>u(i)} title=${c[i]?.blurb||"Let the router decide"}>${i==="auto"?"Auto":c[i]?.short||i}</${A}>`)}</div>
  </div>`}function ve({idea:r,onClose:o,onApply:u}){const[l,{loading:c,error:$}]=M(()=>F(`/api/ideas/${r.id}/brainstorm`,{}),[r.id]),[i,g]=b([]);return e`<${D} title="Brainstorm" icon="lightbulb" onClose=${o}
    footer=${l?e`<${p} block onClick=${o}>Close</${p}><${p} block kind="primary" icon="check" disabled=${!i.length&&!l?.title} onClick=${()=>u(l,i)}>Apply${i.length?` (${i.length})`:""}</${p}>`:null}>
    ${c?e`<div class="row muted"><span class="spinner" /> Thinking about angles…</div>`:null}
    ${$?e`<p style="color:var(--bad)">${$.message}</p>`:null}
    ${l?e`<div class="col gap-l">
      <div><div class="caps">Working title</div><h3 class="mt" style="margin-top:6px">${l.title}</h3><p class="muted small mt">${l.pitch}</p>
        <div class="row wrap gap-s mt">${["originality","feasibility","impact"].map(n=>e`<${d}>${n} ${l.score?.[n]??"\u2013"}/10</${d}>`)}<${d} kind="accent">${j[l.suggestedMode]?.label||l.suggestedMode}</${d}></div>
        ${l.score?.note?e`<p class="small mt">${l.score.note}</p>`:null}</div>
      <div><div class="caps mb">Feature suggestions — tap to add</div>${(l.features||[]).map((n,a)=>e`<button type="button" class=${`item ${i.includes(a)?"neon":""}`} style="margin-bottom:8px" onClick=${()=>g(i.includes(a)?i.filter(m=>m!==a):[...i,a])}>
        <span class=${`prio ${n.priority}`}>${n.priority}</span><span class="grow"><span>${n.text}</span><br /><span class="tiny faint">${n.why}</span></span>${i.includes(a)?e`<${I} name="check" />`:e`<${I} name="plus" />`}</button>`)}</div>
      ${l.twists?.length?e`<div><div class="caps mb">Creative twists</div><ul class="small" style="padding-left:18px;margin:0">${l.twists.map(n=>e`<li style="margin-bottom:6px">${n}</li>`)}</ul></div>`:null}
    </div>`:null}
  </${D}>`}function ge({idea:r,strategy:o,onClose:u}){const l=y(n=>n.settings),[c,$]=b({skipClarify:!1,researchDepth:l?.build?.researchDepth||"standard",fresh:!1}),[i,g]=G(async()=>{const n=await F(`/api/ideas/${r.id}/build`,{...c,strategy:o==="auto"?void 0:o});u(),S(`/run/${J(n)}`)},[c,o]);return e`<${D} title="Build" icon="rocket" onClose=${u}
    footer=${e`<${p} block kind="primary" size="lg" icon="rocket" busy=${g} onClick=${i} sound="open">Start building</${p}>`}>
    <div class="col gap-l">
      <p class="small muted">The studio clarifies, researches the subject, designs the style from your vault, plans, builds, tests it in a headless browser, heals what breaks and packages an installable Chrome app.</p>
      <div class="setting"><span class="grow"><b>Ask clarifying questions</b><br /><span class="tiny muted">2–3 targeted questions only if critical details are missing</span></span><${Q} on=${!c.skipClarify} onChange=${n=>$({...c,skipClarify:!n})} label="Clarifier" /></div>
      <div class="setting"><span class="grow"><b>Research depth</b><br /><span class="tiny muted">Deep runs twice as many web searches before designing</span></span>
        <${H} value=${c.researchDepth} onChange=${n=>$({...c,researchDepth:n})} options=${[{value:"standard",label:"Standard"},{value:"deep",label:"Deep"}]} /></div>
      ${r.projectId?e`<div class="setting"><span class="grow"><b>Start fresh</b><br /><span class="tiny muted">Create a new project instead of a new version of the existing one</span></span><${Q} on=${c.fresh} onChange=${n=>$({...c,fresh:n})} label="Fresh" /></div>`:null}
    </div>
  </${D}>`}function Se({id:r}){const o=y(s=>s.ideas.find(w=>w.id===r)),[u,{loading:l,error:c,set:$}]=M(()=>o?Promise.resolve(o):L(`/api/ideas/${r}`),[r]),[i,g]=b(null),[n,a]=b("auto"),[m,v]=b(null);se(()=>{o&&!i&&$(o)},[o]);const t=i||u,k=y(s=>s.projects.find(w=>w.id&&w.id===(i||u||o)?.projectId)),x=k?.lastRunId||null,T=y(s=>x?s.runs[x]:null),[X]=M(()=>x&&!T?L(`/api/runs/${x}`).catch(()=>null):Promise.resolve(null),[x,!!T]),C=T||X||null,[Y,Z]=G(async()=>{const s=await F(`/api/runs/${C.id}/resume`,{});S(`/run/${J(s)||C.id}`)},[C?.id]);if(l&&!t)return e`<div class="view"><div class="skeleton" style="height:300px" /></div>`;if(c||!t)return e`<div class="view"><${z} icon="circle-alert" title="Idea not found" /></div>`;const h=s=>g({...t,...s}),N=!!i,f=!N&&C?.ideaId===t.id?ie(C):null,q=async()=>{try{const s=await O(`/api/ideas/${r}`,{title:t.title,text:t.text,mode:t.mode,purpose:t.purpose,purposeNote:t.purposeNote,features:t.features,dimension:t.dimension});return $(s),g(null),E("Saved",{kind:"success"}),s}catch(s){return R(s),null}},ee=async()=>{await ae({title:"Delete this idea?",message:"Its recordings and sketches are removed too. Built projects stay.",confirm:"Delete",danger:!0})&&(await ce(`/api/ideas/${r}`).catch(R),S("/ideas",{replace:!0}))};return e`<div class="view">
    <div class="topbar">
      <${B} icon="arrow-left" title="Back" onClick=${()=>pe("/ideas")} />
      <span class="grow" />
      <${B} icon=${t.pinned?"pin-off":"pin"} title=${t.pinned?"Unpin":"Pin"} onClick=${()=>O(`/api/ideas/${r}`,{pinned:!t.pinned}).then($).catch(R)} />
      <${B} icon="archive" title="Archive" onClick=${()=>O(`/api/ideas/${r}`,{status:t.status==="archived"?"inbox":"archived"}).then(s=>{$(s),E(s.status==="archived"?"Archived":"Moved to inbox")}).catch(R)} />
      <${B} icon="trash-2" title="Delete" onClick=${ee} />
    </div>
    <input class="input" style="font-family:var(--display);font-size:22px;font-weight:600;background:transparent;border-color:transparent;padding-left:0" value=${t.title} onInput=${s=>h({title:s.target.value})} aria-label="Title" />
    <div class="row wrap gap-s"><${W} mode=${t.mode} purpose=${t.purpose} /><span class="small muted">${j[t.mode]?.label} · captured ${K(t.createdAt)}${t.origin?.source?` \xB7 from ${t.origin.source}`:""}</span></div>

    ${f?e`<div class="item glass mt neon"><${I} name="history" /><span class="grow"><b>Build stopped${f.at?` at ${f.at}`:""}</b><br /><span class="tiny muted">${f.kept?`${f.kept} finished step${f.kept===1?"":"s"} kept \xB7 `:""}Resume goes on from there</span></span>
      <${p} size="sm" kind="ghost" icon="rotate-ccw" title="Build it again from the beginning" onClick=${()=>v("build")}>Start over</${p}></div>`:null}
    ${k?.currentVersion?e`<button type="button" class="item glass mt neon" onClick=${()=>S(`/projects/${k.id}`)}><${I} name="app-window" /><span class="grow"><b>${k.name}</b><br /><span class="tiny muted">v${k.currentVersion} · open in the live editor</span></span><${I} name="chevron-right" /></button>`:null}

    <div class="col gap-l mt-l">
      <${ne} value=${t.mode} onChange=${s=>h({mode:s,purpose:s==="app"?t.purpose:"standard"})} />
      ${t.mode==="app"?e`<${oe} value=${t.purpose||"standard"} onChange=${s=>h({purpose:s})} note=${t.purposeNote||""} onNote=${s=>h({purposeNote:s})} />`:null}
      <${_} label="The idea"><textarea class="textarea" value=${t.text} onInput=${s=>h({text:s.target.value})} /></${_}>
      <div><div class="row between mb"><span class="caps">Features</span><span class="tiny faint">Tap a priority to change it</span></div>
        <${le} features=${t.features||[]} onChange=${s=>h({features:s})} /></div>
      ${N?e`<div class="row"><${p} block onClick=${()=>g(null)}>Discard</${p}><${p} block kind="primary" icon="save" onClick=${q}>Save changes</${p}></div>`:null}

      ${t.voice?.length?e`<div class="glass pad"><div class="caps mb">Voice notes</div>${t.voice.map(s=>e`<div class="col gap-s" style="margin-bottom:12px">
        ${s.blobId?e`<audio controls preload="none" src=${P(s.blobId)} style="width:100%;height:36px" />`:null}
        <${re} segments=${s.segments} transcript=${s.transcript} /></div>`)}
        <p class="tiny faint">Underlined = said with emphasis · dashes = long pauses. Both feed the priorities.</p></div>`:null}

      ${t.sketches?.length?e`<div class="glass pad"><div class="caps mb">Sketches & photos</div><div class="col gap-l">${t.sketches.map(s=>e`<div class="row" style="align-items:flex-start">
        ${ue?e`<span class="thumb-img"><img src=${P(s.blobId)} alt="" /></span>`:e`<a href=${P(s.blobId)} target="_blank" rel="noopener" class="thumb-img"><img src=${P(s.blobId)} alt="" /></a>`}
        <div class="grow small"><${d}>${s.kind}</${d}>${s.analysis?e`<p class="mt muted">${s.analysis.summary}</p>${s.analysis.levelMap?e`<pre class="mono tiny" style="overflow:auto">${s.analysis.levelMap}</pre>`:null}`:e`<p class="tiny faint mt">Read during the build.</p>`}</div></div>`)}</div></div>`:null}

      ${t.clarify?.summary?e`<div class="glass pad"><div class="caps mb">Clarifier's understanding</div><p class="small">${t.clarify.summary}</p>
        ${Object.keys(t.clarify.answers||{}).length?e`<ul class="small muted" style="padding-left:18px">${(t.clarify.questions||[]).map(s=>e`<li><b>${s.question}</b> — ${t.clarify.answers[s.id]||"assumed"}</li>`)}</ul>`:null}</div>`:null}
      ${t.blueprint?e`<div class="glass pad"><div class="caps mb">Blueprint</div><p class="small">${t.blueprint.oneLiner}</p>${(t.blueprint.pillars||[]).length?e`<div class="row wrap gap-s mt">${t.blueprint.pillars.map(s=>e`<${d}>${s}</${d}>`)}</div>`:null}</div>`:null}

      <${me} idea=${t} strategy=${n} setStrategy=${a} />
    </div>

    <div class="side-actions mt-l">
      <${p} block icon="lightbulb" onClick=${()=>v("brainstorm")}>Brainstorm</${p}>
      ${f?e`<${p} block kind="primary" size="lg" icon="play" sound="open" busy=${Z} onClick=${Y}>Resume build</${p}>`:e`<${p} block kind="primary" size="lg" icon="rocket" sound="open" onClick=${async()=>{N&&!await q()||v("build")}}>${k?.currentVersion?"Rebuild":"Build"}</${p}>`}
    </div>
    ${m==="brainstorm"?e`<${ve} idea=${t} onClose=${()=>v(null)} onApply=${(s,w)=>{const U=w.map(V=>({text:s.features[V].text,priority:s.features[V].priority,source:"brainstorm"}));h({features:[...t.features||[],...U],title:t.title}),v(null),E(`${U.length} feature(s) added \u2014 save to keep them`,{kind:"success"})}} />`:null}
    ${m==="build"?e`<${ge} idea=${t} strategy=${n} onClose=${()=>v(null)} />`:null}
  </div>`}export{Se as IdeaDetail,Be as Inbox};
