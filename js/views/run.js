import{useEffect as x,useState as h}from"preact/hooks";import{html as t,Icon as b,IconButton as R,Button as i,Badge as d,Empty as L,useAsync as W,useAction as y,toastError as q}from"../ui/kit.js";import{KineticCore as F,CORE_LABELS as H}from"../ui/kinetic.js";import{Mascot as K,RunMascot as Q}from"../ui/mascot.js";import{ChamberLive as Y,FormatResult as G,ScanResult as J,SimulationReport as X}from"./results.js";import{get as Z,post as f,runIdOf as O}from"../lib/api.js";import{useStore as k,putRun as ss}from"../lib/store.js";import{navigate as $,back as ts}from"../lib/router.js";import{isActive as es,useStudioEvent as as}from"../lib/live.js";import{duration as M}from"../lib/util.js";import{fx as w}from"../lib/sound.js";const ns={done:"circle-check",running:"loader-circle",failed:"circle-x",skipped:"skip-forward"};function is({run:a}){const e=a.waiting?.questions||[],[r,o]=h({}),[s,p]=y(async l=>{await f(`/api/runs/${a.id}/answer`,{key:"answers",value:l?{}:r}),w("success")},[r]);return t`<div class="col gap-l">
    <div class="glass pad"><div class="caps mb">The clarifier's understanding</div><p class="small">${a.waiting?.summary}</p></div>
    ${e.map(l=>t`<div class="question glass edge" key=${l.id}>
      <b>${l.question}</b><p class="tiny faint" style="margin-top:4px">${l.why}</p>
      <div class="opts">${(l.options||[]).map(c=>t`<button type="button" class=${`chip ${r[l.id]===c?"on":""}`} onClick=${()=>{w("toggle"),o({...r,[l.id]:c})}}>${c}</button>`)}</div>
      <input class="input mt" placeholder="Or type your own answer…" value=${(l.options||[]).includes(r[l.id])?"":r[l.id]||""} onInput=${c=>o({...r,[l.id]:c.target.value})} />
    </div>`)}
    <div class="row"><${i} block disabled=${p} onClick=${()=>s(!0)}>Use sensible defaults</${i}>
      <${i} block kind="primary" icon="send" busy=${p} onClick=${()=>s(!1)}>Answer & continue</${i}></div>
  </div>`}function ls({run:a}){return t`<div class="stages glass pad">${(a.stages||[]).map(e=>t`<div class=${`stage ${e.status}`} key=${e.id}>
    <span class="st">${e.status==="running"?t`<span class="spinner" />`:t`<${b} name=${ns[e.status]||"circle"} size="s" />`}</span>
    <span class="grow">${e.label}</span>
    ${e.detail?t`<span class="note ellipsis" title=${e.detail}>${e.detail}</span>`:e.endedAt&&e.startedAt?t`<span class="note">${M(e.endedAt-e.startedAt)}</span>`:null}
  </div>`)}${(a.stages||[]).length?null:t`<div class="stage"><span class="spinner" /> Queued…</div>`}</div>`}function rs({run:a}){const[e,r]=h(!1),o=a.log||[];return o.length?t`<div class="glass pad">
    <button type="button" class="row between" style="width:100%;background:none;border:0;color:inherit;cursor:pointer;padding:0" onClick=${()=>r(!e)}>
      <span class="caps">Studio log · ${o.length}</span><${b} name=${e?"chevron-up":"chevron-down"} size="s" /></button>
    <div class="log mt" style=${e?"max-height:420px":"max-height:96px"}>${(e?o:o.slice(-4)).map((s,p)=>t`<div key=${p} class=${s.level}>${s.level==="ai"?"\u2726 ":""}${s.text}</div>`)}</div>
  </div>`:null}function os({run:a}){const e=a.result||{};return t`<div class="col gap-l">
    ${e.share?.qr?t`<div class="glass pad-l center col"><div class="caps">Scan to play</div><div class="qr" dangerouslySetInnerHTML=${{__html:e.share.qr}} /><p class="small mono">${e.share.url}</p>${e.share.note?t`<p class="tiny faint">${e.share.note}</p>`:null}</div>`:e.share?.reason?t`<div class="glass pad small muted"><${b} name="qr-code" size="s" /> ${e.share.reason}</div>`:null}
    <div class="row">
      ${e.projectId?t`<${i} block icon="sliders-horizontal" onClick=${()=>$(`/projects/${e.projectId}`)}>Open in studio</${i}>`:null}
      ${e.sessionId?t`<${i} block kind="primary" icon="arrow-right" onClick=${()=>$(`/side/s/${e.sessionId}`)}>View result</${i}>`:null}
    </div>
  </div>`}function ys({id:a}){const e=k(n=>n.runs[a]),[r,{error:o}]=W(()=>Z(`/api/runs/${a}`).then(n=>(ss(n),n)),[a]),s=e||r,p=k(n=>n.projects),l=k(n=>n.chamber[a]),c=k(n=>n.streams[a]),I=k(n=>n.thinking[a]),[z,E]=h(null),[B,T]=h(Date.now());as("simulation",n=>{n.runId===a&&E(n.session)},[a]),x(()=>{const n=setInterval(()=>T(Date.now()),1e3);return()=>clearInterval(n)},[]);const[C,_]=h(null);x(()=>{s&&(C&&C!==s.status&&(s.status==="done"&&w("lock"),s.status==="failed"&&w("error")),_(s.status))},[s?.status]);const[D,V]=y(()=>f(`/api/runs/${a}/cancel`,{}),[a]),[N,P]=y(async()=>{const n=await f(`/api/runs/${a}/resume`,{}),u=O(n);u&&u!==a&&$(`/run/${u}`,{replace:!0})},[a]);if(!s&&o)return t`<div class="view"><${L} icon="circle-alert" title="Run not found">${o.message}</${L}></div>`;if(!s)return t`<div class="view"><div class="theater"><div class="theater-stage"><${K} id="architect" state="thinking" class="theater-mascot" /></div></div></div>`;const v=es(s),g=p.find(n=>n.id===(s.result?.projectId||s.projectId)),S=s.status==="failed"?"error":s.status==="cancelled"?"idle":s.status==="done"?"done":s.core||"thinking",U=s.startedAt?(s.endedAt||B)-s.startedAt:0,m=s.result?.live,A=s.kind==="chamber"?l||m:null,j=s.kind==="simulate"?z||m:null;return t`<div class="view">
    <div class="topbar"><${R} icon="arrow-left" title="Back" onClick=${()=>ts("/")} /><span class="grow caps" style="text-align:center">${s.kind}</span>
      ${v?t`<${R} icon="square" title="Cancel" disabled=${V} onClick=${D} />`:t`<span style="width:44px" />`}</div>
    <div class="theater">
      <div class="theater-stage">
        <${F} state=${s.status==="waiting"?"waiting":S} class="theater-core" quality=${.8} zoom=${1.3} label=${!1} />
        <${Q} run=${s} avatar=${!1} class="theater-mascot" />
      </div>
      <div class="state-label">${s.status==="waiting"?"Waiting for you":s.status==="done"?"Ready":s.status==="failed"?"Stopped":s.status==="cancelled"?"Cancelled":s.status==="interrupted"?"Interrupted":H[S]}
        <small>${s.title}</small></div>
      <div class="row gap-s center wrap">
        ${s.strategy?.label?t`<${d} kind="accent" icon="git-branch">${s.strategy.label}</${d}>`:null}
        <${d} icon="clock">${M(U)}</${d}>
        ${v?t`<${d}>${Math.round((s.progress||0)*100)}%</${d}>`:null}
        ${s.usage?.calls?t`<${d} icon="cpu">${s.usage.calls} AI call${s.usage.calls===1?"":"s"}${s.usage.input||s.usage.output?` \xB7 ${Math.round(((s.usage.input||0)+(s.usage.output||0))/1e3)}k tokens`:""}</${d}>`:null}
      </div>
      ${v?t`<div class="bar"><i style=${`width:${Math.round((s.progress||0)*100)}%;transition:width .6s var(--ease)`} /></div>`:null}

      ${s.status==="waiting"&&s.waiting?.key==="answers"?t`<${is} run=${s} />`:null}

      ${s.status==="failed"||s.status==="interrupted"?t`<div class="glass pad" style="border-color:color-mix(in srgb,var(--bad) 40%,transparent)">
        <b style="color:var(--bad)">${s.status==="interrupted"?"Interrupted":"Something went wrong"}</b><p class="small mt">${s.error}</p>
        <div class="row mt">${["build","iterate","evolve"].includes(s.kind)?t`<${i} kind="primary" icon="refresh-cw" busy=${P} onClick=${N}>Resume</${i}>`:null}
          ${/key|credential|Settings/i.test(s.error||"")?t`<${i} icon="settings" onClick=${()=>$("/settings?section=ai")}>Settings</${i}>`:null}</div></div>`:null}

      ${s.status==="done"&&["build","iterate","evolve"].includes(s.kind)&&g?t`<div class="glass pad-l edge neon col center">
        <div class="caps">Your standalone app is ready</div><h2>${g.name}</h2>
        <p class="small muted">v${g.currentVersion} · packaged as an installable Chrome PWA with offline support</p>
        <div class="row" style="width:100%"><${i} block icon="sliders-horizontal" onClick=${()=>$(`/projects/${g.id}`)}>Live editor</${i}>
          <${i} block kind="primary" icon="play" href=${g.urls?.live} target="_blank">Open app</${i}></div>
        <p class="tiny faint">In Chrome, use the install icon in the address bar (or "Install app" in the menu) for a one-click standalone app.</p>
      </div>`:null}

      ${A||s.kind==="chamber"?t`<${Y} session=${A} running=${v} />`:null}
      ${s.kind==="format"&&s.status==="done"&&m?t`<${G} session=${m} />`:null}
      ${s.kind==="scan"&&s.status==="done"&&m?t`<${J} session=${m} />`:null}
      ${j?t`<${X} session=${j} projectId=${s.projectId}
        onApplyTweak=${async n=>{try{const u=await f(`/api/projects/${s.projectId}/iterate`,{instruction:n});$(`/run/${O(u)}`)}catch(u){q(u)}}} />`:null}
      ${["side","impressive"].includes(s.kind)&&s.status==="done"?t`<${os} run=${s} />`:null}
      ${["venture","venture-review"].includes(s.kind)&&s.meta?.ventureId?t`<${i} block kind=${s.status==="done"?"primary":""} icon="rocket" onClick=${()=>$(`/studio/venture/${s.meta.ventureId}`)}>Open the venture</${i}>`:null}

      <${ls} run=${s} />
      ${v&&c?.tail?t`<div class="glass pad"><div class="row between"><span class="caps">${c.role} is writing</span><span class="tiny faint mono">${c.chars?.toLocaleString()} chars</span></div><div class="stream-tail mt">${c.tail}</div></div>`:null}
      ${v&&I?t`<div class="glass pad"><div class="caps">Reasoning</div><div class="stream-tail mt">${I}</div></div>`:null}
      <${rs} run=${s} />
    </div>
  </div>`}export{ys as RunView};
