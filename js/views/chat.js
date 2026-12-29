import{useEffect as O,useMemo as V,useRef as D,useState as C}from"preact/hooks";import{html as s,Icon as y,IconButton as U,Button as k,Chip as F,useAction as E,toast as Y,Markdown as j}from"../ui/kit.js";import{RunMascot as G}from"../ui/mascot.js";import{launchProject as q}from"../ui/gallery.js";import{get as X,post as N,runIdOf as Z,blobUrl as K}from"../lib/api.js";import{useStore as ee,putRun as W}from"../lib/store.js";import{navigate as se}from"../lib/router.js";import{isActive as R,useStudioEvent as te}from"../lib/live.js";import{duration as _}from"../lib/util.js";import{fx as T}from"../lib/sound.js";import{pickFiles as ne,uploadImage as ae}from"../lib/media.js";import{Recognition as ie,listenOnce as le}from"../lib/speech.js";import{stoppedBuild as oe}from"../lib/runs.js";const P=["build","iterate","evolve"],ce={done:"circle-check",failed:"circle-alert",skipped:"skip-forward",cancelled:"circle-slash",pending:"circle-dashed"},L={warn:"triangle-alert",error:"circle-alert",success:"check",thought:"sparkles",ai:"message-square-quote"},Q=e=>e.kind==="warn"||e.kind==="error",re=(e,r)=>{const l=String(e||"");return l.length>r?`${l.slice(0,r-1).trimEnd()}\u2026`:l},J={app:["Make it feel more premium","Improve the mobile layout","Add search and filters","Add an onboarding tour","Add data export/import"],hub:["Add a weekly revenue report","Add a low-stock alert","Add a staff role with limited access","Add a customer timeline"],game:["Make the difficulty ramp smoother","Add a boss encounter","Juicier hit effects","Add a combo system","Add a pause menu"],art:["Make the palette warmer","Slower, calmer motion","Add an export button for stills","Add an audio-reactive mode"],automation:["Add a retry with backoff","Send a daily summary","Add a dry-run mode"]},de=e=>e?.mode==="app"&&e.purpose&&e.purpose!=="standard";function ue({run:e}){const r=e.waiting?.questions||[],[l,p]=C({}),[d,o]=E(async a=>{await N(`/api/runs/${e.id}/answer`,{key:"answers",value:a?{}:l}),T("success")},[l]);return s`<div class="col gap">
    ${e.waiting?.summary?s`<p class="small muted">${e.waiting.summary}</p>`:null}
    ${r.map(a=>s`<div class="question" key=${a.id}>
      <b class="small">${a.question}</b>${a.why?s`<p class="tiny faint" style="margin-top:2px">${a.why}</p>`:null}
      <div class="opts">${(a.options||[]).map($=>s`<button type="button" class=${`chip ${l[a.id]===$?"on":""}`} onClick=${()=>{T("toggle"),p({...l,[a.id]:$})}}>${$}</button>`)}</div>
      <input class="input mt-s" placeholder="Or type your own answer…" value=${(a.options||[]).includes(l[a.id])?"":l[a.id]||""} onInput=${$=>p({...l,[a.id]:$.target.value})} />
    </div>`)}
    <div class="row gap-s"><${k} size="sm" disabled=${o} onClick=${()=>d(!0)}>Use sensible defaults</${k}>
      <${k} size="sm" kind="primary" icon="send" busy=${o} onClick=${()=>d(!1)}>Answer & continue</${k}></div>
  </div>`}function pe({st:e,run:r,open:l,onToggle:p,mascot:d}){const o=e.status==="running"&&R(r),a=e.notes||[],$=a.filter(Q).length,h=l?a:[],w=e.endedAt&&e.startedAt?_(e.endedAt-e.startedAt):"";return s`<li class=${`act-step ${e.status}${o?" now":""}`}>
    <button type="button" class="act-step-head" aria-expanded=${l?"true":"false"} onClick=${p}>
      <span class="act-step-ic">${o?s`<span class="spinner" />`:s`<${y} name=${ce[e.status]||"circle-dashed"} size="s" />`}</span>
      <span class="grow act-step-label">${e.label}${e.detail&&!o?s`<span class="act-step-detail"> · ${re(e.detail,l?400:64)}</span>`:null}</span>
      ${$?s`<span class="act-flag" title=${`${$} issue${$===1?"":"s"} in this step`}><${y} name="triangle-alert" size="s" />${$}</span>`:null}
      ${w?s`<span class="tiny faint">${w}</span>`:null}
      ${o&&d?s`<span class="act-step-mascot">${d}</span>`:null}
      ${a.length?s`<${y} name=${l?"chevron-up":"chevron-down"} size="s" class="faint" />`:null}
    </button>
    ${h.length?s`<ul class="act-notes">${h.map((v,m)=>s`<li key=${m} class=${`note-${v.kind||"say"}`}>
      ${L[v.kind]?s`<${y} name=${L[v.kind]} size="s" />`:s`<i class="dot" />`}<span>${v.text}</span></li>`)}</ul>`:null}
  </li>`}function $e(e,r){const l=r?.name||e.title||"your creation",p=e.result?.version;return e.kind==="build"?e.status==="done"?`Built ${l}${p?` \xB7 v${p}`:""}`:`Building ${l}`:e.kind==="iterate"?e.status==="done"?e.result?.unchanged?"No change was needed":`Changed${p?` \xB7 v${p}`:""}`:"Making your change":e.kind==="evolve"?e.status==="done"?`Feature added${p?` \xB7 v${p}`:""}`:"Adding the feature":e.kind==="simulate"?e.status==="done"?"Audience simulation":"Simulating the audience":e.title||e.kind}function me({run:e,project:r,defaultOpen:l=!1,onPreview:p,cardRef:d}){const[o,a]=C(l),[$,h]=C({}),[w,v]=C(Date.now()),m=R(e);O(()=>{if(!m)return;const c=setInterval(()=>v(Date.now()),1e3);return()=>clearInterval(c)},[m]);const[x,M]=E(async()=>{const c=await N(`/api/runs/${e.id}/resume`,{}),z=Z(c);c?.run&&W(c.run),z&&z!==e.id&&Y("Going on in a new step",{kind:"info"})},[e.id]),[B,b]=E(()=>N(`/api/runs/${e.id}/cancel`,{}),[e.id]),g=(e.stages||[]).filter(c=>c.id!=="route"||c.status!=="done"||o),A=g.find(c=>c.status==="running"),I=g.reduce((c,z)=>c+(z.notes||[]).filter(Q).length,0),i=g.filter(c=>c.status==="done").length,f=e.startedAt?(e.endedAt||w)-e.startedAt:0,u=e.status==="interrupted"?oe(e):null,S=P.includes(e.kind)&&["interrupted","failed","cancelled"].includes(e.status),H=m?e.status==="waiting"?"Waiting for your answers":e.now?.text||A?.label||"Starting\u2026":e.status==="done"?e.reply||(e.kind==="build"?"Packaged as an installable app that works offline.":""):e.status==="interrupted"?"Paused \xB7 your work is saved":e.status==="failed"?e.error||"It stopped.":e.status==="cancelled"?"Cancelled":"",t=s`<${G} run=${e} />`,n=c=>h(z=>({...z,[c]:!(z[c]??c===A?.id)}));return s`<article ref=${d} class=${`act glass ${e.status}${o?" open":""}`} aria-live=${m?"polite":"off"}>
    <button type="button" class="act-head" aria-expanded=${o?"true":"false"} onClick=${()=>{T("tap"),a(!o)}}>
      ${!o||!A?s`<span class="act-mascot">${m||e.status==="done"||e.status==="waiting"?t:s`<${y} name=${e.status==="interrupted"?"pause":e.status==="cancelled"?"circle-slash":"circle-alert"} />`}</span>`:null}
      <span class="grow act-main">
        <span class="row between gap-s"><b class="small ellipsis">${$e(e,r)}</b>
          <span class="tiny faint nowrap">${_(f)}</span></span>
        <span class=${`act-line ${m?"live":""} ${e.status==="failed"?"bad":""}`}>${H}${m&&e.status!=="waiting"?s`<i class="typing"><i /><i /><i /></i>`:null}</span>
        <span class="act-meta tiny faint">
          ${i?s`<span>${i} step${i===1?"":"s"} done</span>`:null}
          ${I?s`<span class="act-flag"><${y} name="triangle-alert" size="s" />${I} issue${I===1?"":"s"}${e.status==="done"?" handled":""}</span>`:null}
          ${e.usage?.calls?s`<span>${e.usage.calls} AI call${e.usage.calls===1?"":"s"}</span>`:null}
        </span>
        ${m?s`<span class="bar act-bar"><i style=${`width:${Math.round((e.progress||0)*100)}%`} /></span>`:null}
      </span>
      <${y} name=${o?"chevron-up":"chevron-down"} size="s" class="faint" />
    </button>

    ${e.status==="waiting"&&e.waiting?.key==="answers"?s`<div class="act-body"><${ue} run=${e} /></div>`:null}

    ${o?s`<ol class="act-steps">${g.map(c=>s`<${pe} key=${c.id} st=${c} run=${e} mascot=${t}
      open=${$[c.id]??c.id===A?.id} onToggle=${()=>n(c.id)} />`)}
      ${g.length?null:s`<li class="act-step"><span class="spinner" /> Queued…</li>`}</ol>`:null}

    ${u||e.status==="failed"||e.status==="cancelled"?s`<div class="act-body col gap-s">
      ${u?.kept?s`<p class="tiny faint">${u.kept} finished step${u.kept===1?"":"s"} kept${u.at?` \xB7 goes on at ${u.at}`:""}</p>`:null}
      ${e.status==="interrupted"&&e.error?s`<p class="small muted">${e.error}</p>`:null}
      <div class="row gap-s">${S?s`<${k} size="sm" kind="primary" icon="play" busy=${M} onClick=${x}>${e.status==="interrupted"?"Resume now":"Resume"}</${k}>`:null}
        ${/key|credential|Settings|sign in/i.test(e.error||"")?s`<${k} size="sm" icon="settings" onClick=${()=>se("/settings?section=ai")}>AI settings</${k}>`:null}</div>
    </div>`:null}

    ${e.status==="done"&&P.includes(e.kind)&&r?.currentVersion?s`<div class="act-body row gap-s">
      <${k} size="sm" kind="primary" icon="play" onClick=${()=>q(r)}>Open app</${k}>
      ${p?s`<${k} size="sm" icon="eye" onClick=${p}>Preview</${k}>`:null}
    </div>`:null}

    ${m?s`<div class="act-foot"><button type="button" class="linkish tiny" disabled=${b} onClick=${B}><${y} name="square" size="s" /> Stop</button></div>`:null}
  </article>`}function ge({m:e}){const r={note:"Note for the build",answer:"Answer",resume:"Continue",change:"Change",question:"Question",build:"Build",idea:"Idea"}[e.kind];return e.role==="ai"?s`<div class="msg ai"><span class="msg-av" aria-hidden="true"><${y} name="sparkles" size="s" /></span>
      <div class="msg-body">${e.kind==="answer"?s`<${j} text=${e.text} />`:s`<p class="small">${e.text}</p>`}</div></div>`:s`<div class=${`msg user ${e.kind||""}`}>
    <div class="msg-bubble">
      ${r?s`<span class="msg-kind tiny">${r}</span>`:null}
      ${e.text?s`<p class="small">${e.text}</p>`:null}
      ${e.features?.length?s`<ul class="msg-feats tiny">${e.features.slice(0,6).map((l,p)=>s`<li key=${p}><b>${l.priority}</b> ${l.text}</li>`)}</ul>`:null}
      ${e.images?.length?s`<div class="thumbs">${e.images.map(l=>s`<div class="thumb-img" key=${l}><img src=${K(l)} alt="" /></div>`)}</div>`:null}
    </div>
  </div>`}function fe({project:e,live:r,stopped:l,onSent:p,text:d,setText:o}){const[a,$]=C([]),[h,w]=C(null),v=D(null),m=!!e.currentVersion,x=r?.status==="waiting"?"Answer, or write your own reply\u2026":r?"Send a note to the AI\u2026":l?"Write \u201Ccontinue\u201D or a change\u2026":m?"Ask or describe a change\u2026":"Describe what to build\u2026";O(()=>{const i=v.current;i&&(i.style.height="auto",i.style.height=`${Math.min(160,i.scrollHeight)}px`)},[d]);const[M,B]=E(async()=>{const i=await ne({accept:"image/*",multiple:!0}),f=[];for(const u of i.slice(0,4-a.length))f.push(await ae(u));$(u=>[...u,...f.map(S=>S.id)].slice(0,4))},[a]),[b,g]=E(async i=>{const f=(i??d).trim();if(!f&&!a.length)return;const u=await N(`/api/projects/${e.id}/thread`,{text:f,images:a});o(""),$([]),T("send"),u?.run&&W(u.run),p?.(u)},[d,a,e.id]),A=()=>{if(h){h.stop();return}const i=d.trim()?`${d.trim()} `:"",f=le({onWords:u=>o(i+u)});w(f),f.promise.then(({text:u})=>{w(null),u&&o(i+u)})},I=m&&!r&&!l?J[de(e)?"hub":e.mode]||J.app:l?["Continue"]:[];return s`<div class="composer glass">
    ${I.length&&!d?s`<div class="chips composer-chips">${I.map(i=>s`<${F} key=${i} onClick=${()=>i==="Continue"?b("Continue"):o(i)}>${i}</${F}>`)}</div>`:null}
    ${a.length?s`<div class="thumbs">${a.map(i=>s`<div class="thumb-img" key=${i}><img src=${K(i)} alt="" />
      <button type="button" onClick=${()=>$(a.filter(f=>f!==i))} title="Remove"><${y} name="x" size="s" /></button></div>`)}</div>`:null}
    <div class="composer-row">
      <${U} icon="image-plus" title="Add a picture" disabled=${B||a.length>=4} onClick=${M} />
      <textarea ref=${v} class="composer-input" rows="1" placeholder=${x} value=${d} aria-label="Message"
        onInput=${i=>o(i.target.value)}
        onKeyDown=${i=>{i.key==="Enter"&&!i.shiftKey&&!matchMedia("(pointer: coarse)").matches&&(i.preventDefault(),b())}} />
      ${ie()?s`<${U} icon=${h?"mic-off":"mic"} title=${h?"Stop listening":"Speak"} on=${!!h} onClick=${A} />`:null}
      <${U} icon="arrow-up" class="composer-send" title="Send" disabled=${g||!d.trim()&&!a.length} onClick=${()=>b()} />
    </div>
  </div>`}function he(e,r){return e.t-r.t}function xe({project:e,onPreview:r,draft:l="",setDraft:p}){const d=e.id,[o,a]=C(null),[$,h]=C(null),w=ee(t=>Object.values(t.runs).filter(n=>n.projectId===d)),v=D(null),m=D(null),[x,M]=C(!0),B=()=>X(`/api/projects/${d}/thread`).then(t=>{a(t),h(null);for(const n of t.runs)R(n)&&W(n)}).catch(h);O(()=>{a(null),B()},[d]),te("thread",t=>{t.projectId===d&&a(n=>n&&{...n,messages:[...n.messages.filter(c=>c.id!==t.message.id),t.message]})},[d]);const b=V(()=>{const t=new Map((o?.runs||[]).map(n=>[n.id,n]));for(const n of w)t.set(n.id,{...t.get(n.id)||{},...n});return[...t.values()]},[o,w]),g=b.find(t=>R(t)&&P.includes(t.kind))||b.find(t=>R(t)),A=[...b].filter(t=>P.includes(t.kind)).sort((t,n)=>(n.startedAt||0)-(t.startedAt||0))[0],I=!g&&A&&["interrupted","failed","cancelled"].includes(A.status)?A:null,i=V(()=>{const t={};for(const n of o?.messages||[])n.runId&&["change","build","resume"].includes(n.kind)&&(t[n.runId]=Math.max(t[n.runId]||0,(n.at||0)+1));return[...(o?.messages||[]).map(n=>({type:"msg",key:n.id,t:n.at||0,m:n})),...b.map(n=>({type:"run",key:n.id,t:Math.max(Number(n.startedAt)||Date.parse(n.createdAt||"")||0,t[n.id]||0),r:n}))].sort(he)},[o,b]),f=i.length,u=g?.now?.text,S=D(!1);if(O(()=>{S.current=!1},[d]),O(()=>{if(!o)return;if(!S.current){S.current=!0;const n=()=>scrollTo({top:document.documentElement.scrollHeight});requestAnimationFrame(n),setTimeout(n,350);return}innerHeight+scrollY>document.documentElement.scrollHeight-320&&v.current?.scrollIntoView({block:"end",behavior:"smooth"})},[f,u,!!o]),O(()=>{if(!g||!m.current||!("IntersectionObserver"in window)){M(!0);return}const t=new IntersectionObserver(([n])=>M(n.isIntersecting),{threshold:.15});return t.observe(m.current),()=>t.disconnect()},[g?.id,f]),$&&!o)return s`<div class="glass pad small">${$.message} <button type="button" class="linkish" onClick=${B}>Try again</button></div>`;if(!o)return s`<div class="chat"><div class="skeleton" style="height:120px" /><div class="skeleton mt" style="height:80px" /></div>`;const H=[...i].reverse().find(t=>t.type==="run")?.key;return s`<div class="chat">
    ${i.length?null:s`<div class="empty"><${y} name="message-circle" /><b>Start the conversation</b><p class="small">Ask for a change or a question about ${e.name}.</p></div>`}
    ${i.map(t=>t.type==="msg"?s`<${ge} key=${t.key} m=${t.m} />`:s`<${me} key=${t.key} run=${t.r} project=${e} onPreview=${r}
          defaultOpen=${!1} cardRef=${t.r.id===g?.id?m:void 0} />`)}
    <div ref=${v} class="chat-end" data-last=${H||""} />
    ${g&&!x?s`<button type="button" class="chat-live glass" onClick=${()=>m.current?.scrollIntoView({block:"center",behavior:"smooth"})}>
      <span class="chat-live-mascot"><${G} run=${g} /></span><span class="grow ellipsis small">${g.status==="waiting"?"Waiting for your answers":g.now?.text||"Working\u2026"}</span>
      <${y} name="chevron-up" size="s" /></button>`:null}
    <${fe} project=${e} live=${g} stopped=${I} text=${l} setText=${p} onSent=${t=>{(t?.reply||t?.message)&&a(n=>n&&{...n,messages:[...n.messages.filter(c=>c.id!==t.message?.id&&c.id!==t.reply?.id),...[t.message,t.reply].filter(Boolean)]})}} />
  </div>`}export{me as Activity,ue as Clarifier,xe as ProjectChat,J as SUGGESTIONS};
