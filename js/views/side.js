import{useEffect as x,useMemo as Q,useRef as ae,useState as R}from"preact/hooks";import{html as t,Icon as I,IconButton as v,Button as g,Chip as oe,Segmented as Ce,Field as j,Empty as Z,Emblem as V,useAsync as B,useAction as le,useKept as z,forgetKept as xe,noteRecent as Se,forgetRecent as Te,toast as ne,toastError as W,confirmDialog as Re}from"../ui/kit.js";import{VoiceCapture as Ie}from"../ui/capture.js";import{get as S,post as ce,patch as je,del as ze,blobUrl as re,runIdOf as Ae}from"../lib/api.js";import{useStore as _,setState as P,getState as Ee}from"../lib/store.js";import{navigate as w,back as F}from"../lib/router.js";import{timeAgo as de,clock as D,localNow as Oe,debounce as Be}from"../lib/util.js";import{applyLook as Pe,useStudioEvent as M}from"../lib/live.js";import{fx as pe}from"../lib/sound.js";import{pickFiles as me,uploadImage as Fe,sampleVideoFrames as De,uploadFrames as Me}from"../lib/media.js";import{RENDERERS as Ne,WorkoutTimer as Le}from"./side-renderers.js";import{roundsTimeline as Ue,DEFAULT_NAME as qe}from"../lib/voice-intents.js";const Ve=[{id:"",label:"Surprise me",icon:"sparkles"},{id:"neon-orbit",label:"Neon Orbit",icon:"orbit"},{id:"crystal-cavern",label:"Crystal Cavern",icon:"gem"},{id:"sky-dash",label:"Sky Dash",icon:"footprints"},{id:"drone-arena",label:"Drone Arena",icon:"plane"},{id:"aurora-silk",label:"Aurora Silk",icon:"waves"}],ue={tutor:"study app",coach:"training app",planner:"planner app",forge:"game",beats:"rhythm game",tournament:"tournament hub",memory:"memory game"};function X(){const s=_(a=>a.sideCatalog);return x(()=>{s?.length||S("/api/side").then(a=>P({sideCatalog:a.models||[]})).catch(()=>{})},[]),s||[]}function $e(s){return x(()=>{if(s)return document.documentElement.dataset.mood=s.mood==="energetic"?"vibrant":"calm",()=>Pe()},[s?.id]),""}function We({m:s}){return t`<button type="button" class="side-tile" onClick=${()=>w(`/side/${s.id}`)}>
    <span class="row between" style="position:relative;z-index:1"><${V} icon=${s.icon} size="l" class="tile-em" />${s.sessions?t`<span class="tiny faint mono">${s.sessions}</span>`:null}</span>
    <b>${s.title}</b><span>${s.tagline}</span>
  </button>`}function fe({sessions:s,catalog:a,empty:e}){if(!s?.length)return e||null;const n=Object.fromEntries(a.map(o=>[o.id,o]));return t`<div class="list">${s.map(o=>{const r=n[o.model]||{};return t`<button type="button" class="item" key=${o.id} onClick=${()=>w(`/side/s/${o.id}`)}>
      <${V} icon=${r.icon||"sparkles"} size="m" />
      <span class="grow" style="min-width:0"><b class="small ellipsis" style="display:block">${o.title||r.title}</b><span class="tiny faint">${r.title||o.model} · ${de(o.createdAt)}</span></span>
      <${I} name="chevron-right" size="s" />
    </button>`})}</div>`}function cs(){const s=X(),[a,{reload:e}]=B(()=>S("/api/side/sessions?limit=12"),[]),n=Q(()=>Be(()=>{e(),S("/api/side").then(o=>P({sideCatalog:o.models||[]})).catch(()=>{})},500),[e]);return M("side:session",n,[n]),M("side:session:removed",n,[n]),t`<div class="view">
    <div class="topbar"><${v} icon="arrow-left" title="Back" onClick=${()=>F("/")} /><h2 class="grow">Side Models</h2></div>
    <p class="muted small" style="margin:-6px 0 24px;max-width:52ch">Ten personal assistants for the rest of your day — study, train, plan, build assets, make beats, fix code, run tournaments and learn faster.</p>
    ${s.length?t`<div class="grid-tiles">${s.map(o=>t`<${We} key=${o.id} m=${o} />`)}</div>`:t`<div class="skeleton" style="height:40vh" />`}
    <section class="section">
      <div class="section-head"><h3>Recent</h3></div>
      <${fe} sessions=${a?.sessions} catalog=${s} empty=${t`<p class="small faint">Results you create with the assistants appear here.</p>`} />
    </section>
  </div>`}function Y({items:s,onRemove:a}){return s.length?t`<div class="thumbs">${s.map((e,n)=>t`<div class="thumb-img" key=${e.id||n}>
    <img src=${e.url} alt="" />${e.t!=null?t`<span class="thumb-t">${D(e.t)}</span>`:null}
    ${a?t`<button type="button" aria-label="Remove" onClick=${()=>a(n)}><${I} name="x" size="s" /></button>`:null}
  </div>`)}</div>`:null}function _e({projectId:s,file:a,onProject:e,onFile:n}){const o=_(c=>c.projects).filter(c=>c.status!=="building"&&c.mode!=="automation"),[r]=B(()=>s?S(`/api/projects/${s}/files`):Promise.resolve(null),[s]),d=(r?.files||[]).filter(c=>c.text&&/\.(js|mjs|css|html)$/.test(c.path));return t`<div class="col gap">
    <${j} label="Or diagnose one of your projects">
      <select class="select" value=${s} onChange=${c=>{e(c.target.value),n("")}}>
        <option value="">— None (use the code above) —</option>
        ${o.map(c=>t`<option value=${c.id}>${c.name}</option>`)}
      </select>
    </${j}>
    ${s?t`<${j} label="File" hint="Auto picks the file the latest QA flagged most.">
      <select class="select" value=${a} onChange=${c=>n(c.target.value)}>
        <option value="">Auto</option>
        ${d.map(c=>t`<option value=${c.path}>${c.path}</option>`)}
      </select>
    </${j}>`:null}
  </div>`}function Ke({value:s,onChange:a}){const[e]=B(()=>S("/api/training/playbooks"),[]),n=Q(()=>{const o={};for(const r of e?.playbooks||[])(o[r.mode||"core"]||=[]).push(r);return o},[e]);return t`<${j} label="Playbook to improve" hint="Optional — leave empty to get general advice or a brand-new rule.">
    <select class="select" value=${s} onChange=${o=>a(o.target.value)}>
      <option value="">— None —</option>
      ${Object.entries(n).map(([o,r])=>t`<optgroup label=${o}>${r.map(d=>t`<option value=${d.name}>${d.title}</option>`)}</optgroup>`)}
    </select>
  </${j}>`}function rs({model:s}){const a=X(),e=a.find(i=>i.id===s),n=$e(e),[o,r]=z(`side:${s}:mode`,null),[d,c]=z(`side:${s}:text`,""),[u,T]=R(null),[A,E]=R(!1),[b,N]=R([]),[m,L]=R(null),[l,p]=R(0),[C,ge]=z(`side:${s}:project`,""),[K,he]=z(`side:${s}:file`,""),[O,ve]=z(`side:${s}:playbook`,""),[U,be]=z(`side:${s}:template`,""),[G,ee]=R(!1),[H,{reload:se}]=B(()=>S(`/api/side/sessions?model=${s}&limit=20`),[s]);M("side:session",i=>{i.model===s&&se()},[s,se]);const q=_(i=>i.timer);x(()=>s==="coach"?()=>P({timer:null}):void 0,[s]),x(()=>{e&&(r(i=>i&&e.modes?.some($=>$.id===i)?i:e.modes?.[0]?.id||null),E(e.inputs[0]==="voice"))},[e?.id]),x(()=>()=>m?.frames.forEach(i=>URL.revokeObjectURL(i.url)),[m]);const te=async i=>{const $=await me({accept:"image/*",multiple:!i,capture:i?"environment":void 0});if($.length){ee(!0);try{const f=Math.max(0,4-b.length),y=[];for(const J of $.slice(0,f))y.push(await Fe(J));N(J=>[...J,...y].slice(0,4)),$.length>f&&ne("Up to 4 images per request",{kind:"warn"})}catch(f){W(f)}finally{ee(!1)}}},ie=async i=>{const[$]=await me({accept:"video/*",capture:i?"environment":void 0});if($){p(.01);try{const f=await De($,{count:12,max:960,onProgress:y=>p(Math.max(.01,y))});L({name:$.name,duration:f.duration,frames:f.frames.map(y=>({...y,url:URL.createObjectURL(y.blob)}))})}catch(f){W(f)}finally{p(0)}}},k=e?.id==="coach"&&o==="clip",ye=!!(d.trim()||u?.transcript||b.length||k&&m||C||O)&&(!k||m),[ke,we]=le(async()=>{const i={mode:o,text:d.trim()};u?.transcript&&(i.voice={transcript:u.transcript,emphasis:u.emphasis||[],pauses:u.pauses||0}),b.length&&(i.images=b.map(f=>f.id)),k&&m&&(i.frames=await Me(m.frames),i.clipSeconds=m.duration),e.id==="debugger"&&C&&Object.assign(i,{projectId:C,file:K||void 0}),e.id==="prompt"&&O&&(i.playbook=O),e.id==="planner"&&Object.assign(i,{now:Oe(),tz:Intl.DateTimeFormat().resolvedOptions().timeZone}),e.id==="impressive"&&U&&(i.template=U);const $=await ce(`/api/side/${e.id}/run`,i);c(""),pe("whoosh"),w(`/run/${Ae($)}`)},[e,o,d,u,b,m,C,K,O,U,k]);if(!e)return t`<div class="view"><div class="topbar"><${v} icon="arrow-left" title="Back" onClick=${()=>F("/side")} /><h2 class="grow">Side Models</h2></div>
      ${a.length?t`<${Z} icon="circle-alert" title="Unknown assistant" />`:t`<div class="skeleton" style="height:40vh" />`}</div>`;const h=i=>e.inputs.includes(i);return t`<div class="view side-scope" style=${n}>
    <div class="topbar"><${v} icon="arrow-left" title="Back" onClick=${()=>F("/side")} />
      <${V} icon=${e.icon} size="m" /><h2 class="grow ellipsis">${e.title}</h2></div>
    <p class="muted small" style="margin-top:-6px">${e.tagline}</p>
    ${e.id==="coach"&&q?t`<${Ge} key=${q.key} spec=${q} />`:null}

    ${e.modes?t`<${Ce} value=${o} onChange=${r} options=${e.modes.map(i=>({value:i.id,label:i.label,icon:i.id==="clip"?"video":"dumbbell"}))} />`:null}

    ${e.id==="impressive"?t`<div class="col gap">
      <span class="caps">Template</span>
      <div class="chips">${Ve.map(i=>t`<${oe} key=${i.id} on=${U===i.id} icon=${i.icon} onClick=${()=>be(i.id)}>${i.label}</${oe}>`)}</div>
    </div>`:null}

    ${k?t`<div class="glass pad col gap">
      <div class="row between"><b class="small">Training clip</b>${m?t`<span class="tiny faint">${m.frames.length} frames · ${D(m.duration)}</span>`:null}</div>
      <p class="tiny faint">Film the full movement from the side, whole body in frame. The coach reviews 12 frames sampled across the clip.</p>
      ${l?t`<div class="bar"><i style=${`width:${Math.round(l*100)}%`} /></div>`:null}
      ${m?t`<${Y} items=${m.frames} />`:null}
      <div class="row">
        <${g} block icon="video" onClick=${()=>ie(!0)} disabled=${!!l}>Record</${g}>
        <${g} block icon="upload" onClick=${()=>ie(!1)} disabled=${!!l}>${m?"Replace clip":"Pick a clip"}</${g}>
      </div>
    </div>`:null}

    ${h("text")||h("playbook")?t`<textarea class="textarea" rows=${e.id==="debugger"?9:4} placeholder=${k?"What technique is this? Anything to focus on? (optional)":e.placeholder}
      value=${d} onInput=${i=>c(i.target.value)} spellcheck=${e.id!=="debugger"} style=${e.id==="debugger"?"font-family:var(--mono);font-size:12.5px":""} />`:null}

    ${h("voice")&&!k?t`<div class="col gap">
      ${u?.transcript?t`<div class="glass pad row gap" style="align-items:flex-start"><${I} name="mic" size="s" /><p class="small grow" style="margin:0">${u.transcript}</p><${v} icon="x" size="s" title="Clear recording" onClick=${()=>T(null)} /></div>`:null}
      ${A?t`<${Ie} analyze=${!1} compact onResult=${i=>{T(i),E(!1)}} />`:null}
    </div>`:null}

    ${h("camera")||h("image")?t`<div class="col gap">
      <${Y} items=${b} onRemove=${i=>N($=>$.filter((f,y)=>y!==i))} />
    </div>`:null}

    ${h("project")?t`<${_e} projectId=${C} file=${K} onProject=${ge} onFile=${he} />`:null}
    ${h("playbook")?t`<${Ke} value=${O} onChange=${ve} />`:null}

    <div class=${`side-actions${e.id==="coach"&&q?" in-flow":""}`}>
      ${h("voice")&&!k?t`<${v} icon="mic" title="Speak" on=${A} onClick=${()=>E(i=>!i)} />`:null}
      ${h("camera")?t`<${v} icon="camera" title="Snap a photo" disabled=${G||b.length>=4} onClick=${()=>te(!0)} />`:null}
      ${h("image")||h("camera")?t`<${v} icon="image-plus" title="Add images" disabled=${G||b.length>=4} onClick=${()=>te(!1)} />`:null}
      <${g} kind="primary" class="grow" icon=${e.id==="impressive"?"zap":"sparkles"} busy=${we||G} disabled=${!ye} onClick=${ke}>${e.action}</${g}>
    </div>

    <section class="section">
      <div class="section-head"><h3>History</h3>${H?.sessions?.length?t`<span class="tiny faint">${H.sessions.length}</span>`:null}</div>
      <${fe} sessions=${H?.sessions} catalog=${a} empty=${t`<p class="small faint">Nothing yet — your ${e.title} results will collect here.</p>`} />
    </section>
  </div>`}function Ge({spec:s}){const a=_(r=>String(r.settings?.voice?.assistantName||"").trim()||qe),e=Q(()=>Ue(s),[s.key]),n=e.rounds===1&&!e.rest,o=n?`${D(e.work)} countdown`:`${e.rounds} rounds \xB7 ${D(e.work)} work${e.rest?` \xB7 ${D(e.rest)} rest`:""}`;return t`<section class="glass round-timer" aria-label="Round timer">
    <header class="round-timer-head">
      <span class="col" style="gap:2px;min-width:0"><b class="ellipsis">${s.label||(n?"Timer":"Round timer")}</b><span class="tiny faint">${o} · say “${a}, pause”, “next” or “stop”</span></span>
      <${v} icon="x" title="Close the timer" onClick=${()=>P({timer:null})} />
    </header>
    <${Le} timeline=${e} autoStart=${s.go!==!1} remote=${!0} />
  </section>`}function He({s}){const a=s.input||{},e=[...(a.images||[]).map(n=>({id:n,url:re(n)})),...(a.frames||[]).map(n=>({id:n.blobId,url:re(n.blobId),t:n.t}))];return!a.text&&!a.voice?.transcript&&!e.length&&!a.playbook&&!a.projectId?null:t`<details class="glass pad asked">
    <summary class="small"><${I} name="message-square-quote" size="s" /> What you asked</summary>
    <div class="col gap mt">
      ${a.voice?.transcript?t`<p class="small"><${I} name="mic" size="s" /> ${a.voice.transcript}</p>`:null}
      ${a.text?t`<p class="small pre-wrap">${a.text.length>900?`${a.text.slice(0,900)}\u2026`:a.text}</p>`:null}
      ${a.playbook?t`<p class="tiny faint">Playbook: ${a.playbook}</p>`:null}
      ${a.file?t`<p class="tiny faint">File: ${a.file}</p>`:null}
      <${Y} items=${e} />
    </div>
  </details>`}function ds({id:s}){const a=X(),[e,{loading:n,error:o,set:r}]=B(()=>S(`/api/side/sessions/${s}`),[s]),d=a.find(l=>l.id===e?.model),c=$e(d);x(()=>{e?.id&&Se({kind:"side",id:e.id,title:e.title||"",model:e.model})},[e?.id]);const u=ae({}),T=ae(0),A=async()=>{clearTimeout(T.current);const l=u.current;if(u.current={},!!Object.keys(l).length)try{const p=await je(`/api/side/sessions/${s}/state`,l);r(C=>({...C||{},state:{...p.state||{},...u.current}}))}catch(p){W(p)}},E=l=>{r(p=>p&&{...p,state:{...p.state||{},...l}}),u.current={...u.current,...l},clearTimeout(T.current),T.current=setTimeout(A,450)};x(()=>()=>{A()},[s]),M("side:session",l=>{l.id===s&&r(p=>({...p||{},...l,state:{...l.state||p?.state||{},...u.current}}))},[s]),M("side:session:removed",l=>{l.id===s&&w(d?`/side/${d.id}`:"/side",{replace:!0})},[s,d?.id]);const[b,N]=le(async()=>{const l=await ce(`/api/side/sessions/${s}/idea`);r(p=>({...p,ideaId:l.id})),P({ideas:[l,...Ee().ideas.filter(p=>p.id!==l.id)]}),pe("success"),ne("Sent to your idea inbox",{kind:"success",action:{label:"Open",onClick:()=>w(`/ideas/${l.id}`)}})},[s]),m=async()=>{if(await Re({title:"Delete this result?",message:"Timers, scores and edits saved with it are removed too.",confirm:"Delete",danger:!0}))try{await ze(`/api/side/sessions/${s}`);for(const l of[`tutor:${s}:`,`memory:${s}:`])xe(l);try{localStorage.removeItem(`smartai.timer:${s}`)}catch{}Te("side",s),w(d?`/side/${d.id}`:"/side",{replace:!0})}catch(l){W(l)}};if(o)return t`<div class="view"><div class="topbar"><${v} icon="arrow-left" title="Back" onClick=${()=>F("/side")} /><h2 class="grow">Result</h2></div><${Z} icon="circle-alert" title="Result not found">${o.message}</${Z}></div>`;if(n&&!e)return t`<div class="view"><div class="skeleton" style="height:60vh" /></div>`;const L=Ne[e.model];return t`<div class="view side-scope" style=${c}>
    <div class="topbar"><${v} icon="arrow-left" title="Back" onClick=${()=>F(`/side/${e.model}`)} />
      ${d?t`<${V} icon=${d.icon} size="m" />`:null}
      <div class="grow" style="min-width:0"><h2 class="ellipsis">${e.title||d?.title}</h2><span class="tiny faint ellipsis" style="display:block">${d?.title||e.model} · ${de(e.createdAt)}</span></div>
      <${v} icon="trash-2" title="Delete" onClick=${m} />
    </div>
    ${L?t`<${L} session=${e} saveState=${E} update=${l=>r(p=>({...p,...l}))} />`:t`<pre class="code">${JSON.stringify(e.result,null,2)}</pre>`}
    <${He} s=${e} />
    ${ue[e.model]?t`<div class="glass pad row gap">
      <${I} name=${e.model==="forge"||e.model==="beats"||e.model==="memory"?"gamepad-2":"app-window"} />
      <span class="grow small">${e.ideaId?"This result is in your idea inbox.":`Turn this into a full ${ue[e.model]} with the main studio.`}</span>
      ${e.ideaId?t`<${g} size="sm" icon="arrow-right" onClick=${()=>w(`/ideas/${e.ideaId}`)}>Open idea</${g}>`:t`<${g} size="sm" icon="wand-sparkles" busy=${N} onClick=${b}>Build it</${g}>`}
    </div>`:null}
    <div class="row"><${g} block icon="plus" onClick=${()=>w(`/side/${e.model}`)}>New ${d?.title||"request"}</${g}></div>
  </div>`}export{cs as SideGallery,rs as SideModel,ds as SideSession};
