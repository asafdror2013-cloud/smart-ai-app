import{useEffect as A,useMemo as J,useRef as te,useState as g}from"preact/hooks";import{html as s,Icon as k,IconButton as b,Button as h,Chip as ie,Segmented as ke,Field as I,Empty as Q,useAsync as E,useAction as ae,toast as ne,toastError as q,confirmDialog as we}from"../ui/kit.js";import{VoiceCapture as Ce}from"../ui/capture.js";import{get as T,post as le,patch as xe,del as Se,blobUrl as oe,runIdOf as Te}from"../lib/api.js";import{useStore as V,setState as B,getState as Re}from"../lib/store.js";import{navigate as x,back as P}from"../lib/router.js";import{timeAgo as ce,clock as F,localNow as Ae,debounce as Ie}from"../lib/util.js";import{applyLook as je,useStudioEvent as D}from"../lib/live.js";import{fx as re}from"../lib/sound.js";import{pickFiles as de,uploadImage as ze,sampleVideoFrames as Oe,uploadFrames as Ee}from"../lib/media.js";import{RENDERERS as Be,WorkoutTimer as Pe}from"./side-renderers.js";import{roundsTimeline as Fe,DEFAULT_NAME as De}from"../lib/voice-intents.js";const Me=[{id:"",label:"Surprise me",icon:"sparkles"},{id:"neon-orbit",label:"Neon Orbit",icon:"orbit"},{id:"crystal-cavern",label:"Crystal Cavern",icon:"gem"},{id:"sky-dash",label:"Sky Dash",icon:"footprints"},{id:"drone-arena",label:"Drone Arena",icon:"plane"},{id:"aurora-silk",label:"Aurora Silk",icon:"waves"}],pe={tutor:"study app",coach:"training app",planner:"planner app",forge:"game",beats:"rhythm game",tournament:"tournament hub",memory:"memory game"};function Z(){const t=V(a=>a.sideCatalog);return A(()=>{t?.length||T("/api/side").then(a=>B({sideCatalog:a.models||[]})).catch(()=>{})},[]),t||[]}function ue(t){return A(()=>{if(t)return document.documentElement.dataset.mood=t.mood==="energetic"?"vibrant":"calm",()=>je()},[t?.id]),""}function Ne({m:t}){return s`<button type="button" class="side-tile" onClick=${()=>x(`/side/${t.id}`)}>
    <span class="row between" style="position:relative;z-index:1"><span class="t-ic"><${k} name=${t.icon} /></span>${t.sessions?s`<span class="tiny faint mono">${t.sessions}</span>`:null}</span>
    <b>${t.title}</b><span>${t.tagline}</span>
  </button>`}function me({sessions:t,catalog:a,empty:e}){if(!t?.length)return e||null;const l=Object.fromEntries(a.map(n=>[n.id,n]));return s`<div class="list">${t.map(n=>{const c=l[n.model]||{};return s`<button type="button" class="item" key=${n.id} onClick=${()=>x(`/side/s/${n.id}`)}>
      <span class="t-ic"><${k} name=${c.icon||"sparkles"} size="s" /></span>
      <span class="grow" style="min-width:0"><b class="small ellipsis" style="display:block">${n.title||c.title}</b><span class="tiny faint">${c.title||n.model} · ${ce(n.createdAt)}</span></span>
      <${k} name="chevron-right" size="s" />
    </button>`})}</div>`}function is(){const t=Z(),[a,{reload:e}]=E(()=>T("/api/side/sessions?limit=12"),[]),l=J(()=>Ie(()=>{e(),T("/api/side").then(n=>B({sideCatalog:n.models||[]})).catch(()=>{})},500),[e]);return D("side:session",l,[l]),D("side:session:removed",l,[l]),s`<div class="view">
    <div class="topbar"><${b} icon="arrow-left" title="Back" onClick=${()=>P("/")} /><h2 class="grow">Side Models</h2></div>
    <p class="muted small" style="margin:-6px 0 24px;max-width:52ch">Ten personal assistants for the rest of your day — study, train, plan, build assets, make beats, fix code, run tournaments and learn faster.</p>
    ${t.length?s`<div class="grid-tiles">${t.map(n=>s`<${Ne} key=${n.id} m=${n} />`)}</div>`:s`<div class="skeleton" style="height:40vh" />`}
    <section class="section">
      <div class="section-head"><h3>Recent</h3></div>
      <${me} sessions=${a?.sessions} catalog=${t} empty=${s`<p class="small faint">Results you create with the assistants appear here.</p>`} />
    </section>
  </div>`}function K({items:t,onRemove:a}){return t.length?s`<div class="thumbs">${t.map((e,l)=>s`<div class="thumb-img" key=${e.id||l}>
    <img src=${e.url} alt="" />${e.t!=null?s`<span class="thumb-t">${F(e.t)}</span>`:null}
    ${a?s`<button type="button" aria-label="Remove" onClick=${()=>a(l)}><${k} name="x" size="s" /></button>`:null}
  </div>`)}</div>`:null}function Le({projectId:t,file:a,onProject:e,onFile:l}){const n=V(d=>d.projects).filter(d=>d.status!=="building"&&d.mode!=="automation"),[c]=E(()=>t?T(`/api/projects/${t}/files`):Promise.resolve(null),[t]),r=(c?.files||[]).filter(d=>d.text&&/\.(js|mjs|css|html)$/.test(d.path));return s`<div class="col gap">
    <${I} label="Or diagnose one of your projects">
      <select class="select" value=${t} onChange=${d=>{e(d.target.value),l("")}}>
        <option value="">— None (use the code above) —</option>
        ${n.map(d=>s`<option value=${d.id}>${d.name}</option>`)}
      </select>
    </${I}>
    ${t?s`<${I} label="File" hint="Auto picks the file the latest QA flagged most.">
      <select class="select" value=${a} onChange=${d=>l(d.target.value)}>
        <option value="">Auto</option>
        ${r.map(d=>s`<option value=${d.path}>${d.path}</option>`)}
      </select>
    </${I}>`:null}
  </div>`}function Ue({value:t,onChange:a}){const[e]=E(()=>T("/api/training/playbooks"),[]),l=J(()=>{const n={};for(const c of e?.playbooks||[])(n[c.mode||"core"]||=[]).push(c);return n},[e]);return s`<${I} label="Playbook to improve" hint="Optional — leave empty to get general advice or a brand-new rule.">
    <select class="select" value=${t} onChange=${n=>a(n.target.value)}>
      <option value="">— None —</option>
      ${Object.entries(l).map(([n,c])=>s`<optgroup label=${n}>${c.map(r=>s`<option value=${r.name}>${r.title}</option>`)}</optgroup>`)}
    </select>
  </${I}>`}function as({model:t}){const a=Z(),e=a.find(i=>i.id===t),l=ue(e),[n,c]=g(null),[r,d]=g(""),[m,R]=g(null),[j,z]=g(!1),[y,M]=g([]),[u,N]=g(null),[o,p]=g(0),[S,$e]=g(""),[W,ge]=g(""),[O,he]=g(""),[L,fe]=g(""),[_,X]=g(!1),[G,{reload:Y}]=E(()=>T(`/api/side/sessions?model=${t}&limit=20`),[t]);D("side:session",i=>{i.model===t&&Y()},[t,Y]);const U=V(i=>i.timer);A(()=>t==="coach"?()=>B({timer:null}):void 0,[t]),A(()=>{e&&(c(e.modes?.[0]?.id||null),z(e.inputs[0]==="voice"))},[e?.id]),A(()=>()=>u?.frames.forEach(i=>URL.revokeObjectURL(i.url)),[u]);const ee=async i=>{const v=await de({accept:"image/*",multiple:!i,capture:i?"environment":void 0});if(v.length){X(!0);try{const $=Math.max(0,4-y.length),w=[];for(const H of v.slice(0,$))w.push(await ze(H));M(H=>[...H,...w].slice(0,4)),v.length>$&&ne("Up to 4 images per request",{kind:"warn"})}catch($){q($)}finally{X(!1)}}},se=async i=>{const[v]=await de({accept:"video/*",capture:i?"environment":void 0});if(v){p(.01);try{const $=await Oe(v,{count:12,max:960,onProgress:w=>p(Math.max(.01,w))});N({name:v.name,duration:$.duration,frames:$.frames.map(w=>({...w,url:URL.createObjectURL(w.blob)}))})}catch($){q($)}finally{p(0)}}},C=e?.id==="coach"&&n==="clip",ve=!!(r.trim()||m?.transcript||y.length||C&&u||S||O)&&(!C||u),[be,ye]=ae(async()=>{const i={mode:n,text:r.trim()};m?.transcript&&(i.voice={transcript:m.transcript,emphasis:m.emphasis||[],pauses:m.pauses||0}),y.length&&(i.images=y.map($=>$.id)),C&&u&&(i.frames=await Ee(u.frames),i.clipSeconds=u.duration),e.id==="debugger"&&S&&Object.assign(i,{projectId:S,file:W||void 0}),e.id==="prompt"&&O&&(i.playbook=O),e.id==="planner"&&Object.assign(i,{now:Ae(),tz:Intl.DateTimeFormat().resolvedOptions().timeZone}),e.id==="impressive"&&L&&(i.template=L);const v=await le(`/api/side/${e.id}/run`,i);re("whoosh"),x(`/run/${Te(v)}`)},[e,n,r,m,y,u,S,W,O,L,C]);if(!e)return s`<div class="view"><div class="topbar"><${b} icon="arrow-left" title="Back" onClick=${()=>P("/side")} /><h2 class="grow">Side Models</h2></div>
      ${a.length?s`<${Q} icon="circle-alert" title="Unknown assistant" />`:s`<div class="skeleton" style="height:40vh" />`}</div>`;const f=i=>e.inputs.includes(i);return s`<div class="view side-scope" style=${l}>
    <div class="topbar"><${b} icon="arrow-left" title="Back" onClick=${()=>P("/side")} />
      <span class="t-ic side-ic"><${k} name=${e.icon} size="s" /></span><h2 class="grow ellipsis">${e.title}</h2></div>
    <p class="muted small" style="margin-top:-6px">${e.tagline}</p>
    ${e.id==="coach"&&U?s`<${qe} key=${U.key} spec=${U} />`:null}

    ${e.modes?s`<${ke} value=${n} onChange=${c} options=${e.modes.map(i=>({value:i.id,label:i.label,icon:i.id==="clip"?"video":"dumbbell"}))} />`:null}

    ${e.id==="impressive"?s`<div class="col gap">
      <span class="caps">Template</span>
      <div class="chips">${Me.map(i=>s`<${ie} key=${i.id} on=${L===i.id} icon=${i.icon} onClick=${()=>fe(i.id)}>${i.label}</${ie}>`)}</div>
    </div>`:null}

    ${C?s`<div class="glass pad col gap">
      <div class="row between"><b class="small">Training clip</b>${u?s`<span class="tiny faint">${u.frames.length} frames · ${F(u.duration)}</span>`:null}</div>
      <p class="tiny faint">Film the full movement from the side, whole body in frame. The coach reviews 12 frames sampled across the clip.</p>
      ${o?s`<div class="bar"><i style=${`width:${Math.round(o*100)}%`} /></div>`:null}
      ${u?s`<${K} items=${u.frames} />`:null}
      <div class="row">
        <${h} block icon="video" onClick=${()=>se(!0)} disabled=${!!o}>Record</${h}>
        <${h} block icon="upload" onClick=${()=>se(!1)} disabled=${!!o}>${u?"Replace clip":"Pick a clip"}</${h}>
      </div>
    </div>`:null}

    ${f("text")||f("playbook")?s`<textarea class="textarea" rows=${e.id==="debugger"?9:4} placeholder=${C?"What technique is this? Anything to focus on? (optional)":e.placeholder}
      value=${r} onInput=${i=>d(i.target.value)} spellcheck=${e.id!=="debugger"} style=${e.id==="debugger"?"font-family:var(--mono);font-size:12.5px":""} />`:null}

    ${f("voice")&&!C?s`<div class="col gap">
      ${m?.transcript?s`<div class="glass pad row gap" style="align-items:flex-start"><${k} name="mic" size="s" /><p class="small grow" style="margin:0">${m.transcript}</p><${b} icon="x" size="s" title="Clear recording" onClick=${()=>R(null)} /></div>`:null}
      ${j?s`<${Ce} analyze=${!1} compact onResult=${i=>{R(i),z(!1)}} />`:null}
    </div>`:null}

    ${f("camera")||f("image")?s`<div class="col gap">
      <${K} items=${y} onRemove=${i=>M(v=>v.filter(($,w)=>w!==i))} />
    </div>`:null}

    ${f("project")?s`<${Le} projectId=${S} file=${W} onProject=${$e} onFile=${ge} />`:null}
    ${f("playbook")?s`<${Ue} value=${O} onChange=${he} />`:null}

    <div class=${`side-actions${e.id==="coach"&&U?" in-flow":""}`}>
      ${f("voice")&&!C?s`<${b} icon="mic" title="Speak" on=${j} onClick=${()=>z(i=>!i)} />`:null}
      ${f("camera")?s`<${b} icon="camera" title="Snap a photo" disabled=${_||y.length>=4} onClick=${()=>ee(!0)} />`:null}
      ${f("image")||f("camera")?s`<${b} icon="image-plus" title="Add images" disabled=${_||y.length>=4} onClick=${()=>ee(!1)} />`:null}
      <${h} kind="primary" class="grow" icon=${e.id==="impressive"?"zap":"sparkles"} busy=${ye||_} disabled=${!ve} onClick=${be}>${e.action}</${h}>
    </div>

    <section class="section">
      <div class="section-head"><h3>History</h3>${G?.sessions?.length?s`<span class="tiny faint">${G.sessions.length}</span>`:null}</div>
      <${me} sessions=${G?.sessions} catalog=${a} empty=${s`<p class="small faint">Nothing yet — your ${e.title} results will collect here.</p>`} />
    </section>
  </div>`}function qe({spec:t}){const a=V(c=>String(c.settings?.voice?.assistantName||"").trim()||De),e=J(()=>Fe(t),[t.key]),l=e.rounds===1&&!e.rest,n=l?`${F(e.work)} countdown`:`${e.rounds} rounds \xB7 ${F(e.work)} work${e.rest?` \xB7 ${F(e.rest)} rest`:""}`;return s`<section class="glass round-timer" aria-label="Round timer">
    <header class="round-timer-head">
      <span class="col" style="gap:2px;min-width:0"><b class="ellipsis">${t.label||(l?"Timer":"Round timer")}</b><span class="tiny faint">${n} · say “${a}, pause”, “next” or “stop”</span></span>
      <${b} icon="x" title="Close the timer" onClick=${()=>B({timer:null})} />
    </header>
    <${Pe} timeline=${e} autoStart=${t.go!==!1} remote=${!0} />
  </section>`}function Ve({s:t}){const a=t.input||{},e=[...(a.images||[]).map(l=>({id:l,url:oe(l)})),...(a.frames||[]).map(l=>({id:l.blobId,url:oe(l.blobId),t:l.t}))];return!a.text&&!a.voice?.transcript&&!e.length&&!a.playbook&&!a.projectId?null:s`<details class="glass pad asked">
    <summary class="small"><${k} name="message-square-quote" size="s" /> What you asked</summary>
    <div class="col gap mt">
      ${a.voice?.transcript?s`<p class="small"><${k} name="mic" size="s" /> ${a.voice.transcript}</p>`:null}
      ${a.text?s`<p class="small pre-wrap">${a.text.length>900?`${a.text.slice(0,900)}\u2026`:a.text}</p>`:null}
      ${a.playbook?s`<p class="tiny faint">Playbook: ${a.playbook}</p>`:null}
      ${a.file?s`<p class="tiny faint">File: ${a.file}</p>`:null}
      <${K} items=${e} />
    </div>
  </details>`}function ns({id:t}){const a=Z(),[e,{loading:l,error:n,set:c}]=E(()=>T(`/api/side/sessions/${t}`),[t]),r=a.find(o=>o.id===e?.model),d=ue(r),m=te({}),R=te(0),j=async()=>{clearTimeout(R.current);const o=m.current;if(m.current={},!!Object.keys(o).length)try{const p=await xe(`/api/side/sessions/${t}/state`,o);c(S=>({...S||{},state:{...p.state||{},...m.current}}))}catch(p){q(p)}},z=o=>{c(p=>p&&{...p,state:{...p.state||{},...o}}),m.current={...m.current,...o},clearTimeout(R.current),R.current=setTimeout(j,450)};A(()=>()=>{j()},[t]),D("side:session",o=>{o.id===t&&c(p=>({...p||{},...o,state:{...o.state||p?.state||{},...m.current}}))},[t]),D("side:session:removed",o=>{o.id===t&&x(r?`/side/${r.id}`:"/side",{replace:!0})},[t,r?.id]);const[y,M]=ae(async()=>{const o=await le(`/api/side/sessions/${t}/idea`);c(p=>({...p,ideaId:o.id})),B({ideas:[o,...Re().ideas.filter(p=>p.id!==o.id)]}),re("success"),ne("Sent to your idea inbox",{kind:"success",action:{label:"Open",onClick:()=>x(`/ideas/${o.id}`)}})},[t]),u=async()=>{if(await we({title:"Delete this result?",message:"Timers, scores and edits saved with it are removed too.",confirm:"Delete",danger:!0}))try{await Se(`/api/side/sessions/${t}`),x(r?`/side/${r.id}`:"/side",{replace:!0})}catch(o){q(o)}};if(n)return s`<div class="view"><div class="topbar"><${b} icon="arrow-left" title="Back" onClick=${()=>P("/side")} /><h2 class="grow">Result</h2></div><${Q} icon="circle-alert" title="Result not found">${n.message}</${Q}></div>`;if(l&&!e)return s`<div class="view"><div class="skeleton" style="height:60vh" /></div>`;const N=Be[e.model];return s`<div class="view side-scope" style=${d}>
    <div class="topbar"><${b} icon="arrow-left" title="Back" onClick=${()=>P(`/side/${e.model}`)} />
      ${r?s`<span class="t-ic side-ic"><${k} name=${r.icon} size="s" /></span>`:null}
      <div class="grow" style="min-width:0"><h2 class="ellipsis">${e.title||r?.title}</h2><span class="tiny faint ellipsis" style="display:block">${r?.title||e.model} · ${ce(e.createdAt)}</span></div>
      <${b} icon="trash-2" title="Delete" onClick=${u} />
    </div>
    ${N?s`<${N} session=${e} saveState=${z} update=${o=>c(p=>({...p,...o}))} />`:s`<pre class="code">${JSON.stringify(e.result,null,2)}</pre>`}
    <${Ve} s=${e} />
    ${pe[e.model]?s`<div class="glass pad row gap">
      <${k} name=${e.model==="forge"||e.model==="beats"||e.model==="memory"?"gamepad-2":"app-window"} />
      <span class="grow small">${e.ideaId?"This result is in your idea inbox.":`Turn this into a full ${pe[e.model]} with the main studio.`}</span>
      ${e.ideaId?s`<${h} size="sm" icon="arrow-right" onClick=${()=>x(`/ideas/${e.ideaId}`)}>Open idea</${h}>`:s`<${h} size="sm" icon="wand-sparkles" busy=${M} onClick=${y}>Build it</${h}>`}
    </div>`:null}
    <div class="row"><${h} block icon="plus" onClick=${()=>x(`/side/${e.model}`)}>New ${r?.title||"request"}</${h}></div>
  </div>`}export{is as SideGallery,as as SideModel,ns as SideSession};
