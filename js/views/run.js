import{useEffect as x,useState as h}from"preact/hooks";import{html as e,Icon as b,IconButton as R,Button as i,Badge as d,Empty as L,useAsync as q,useAction as y,useWakeLock as F,toastError as H}from"../ui/kit.js";import{KineticCore as K,CORE_LABELS as Q}from"../ui/kinetic.js";import{Mascot as Y,RunMascot as G}from"../ui/mascot.js";import{ChamberLive as J,FormatResult as X,ScanResult as Z,SimulationReport as ss}from"./results.js";import{get as es,post as f,runIdOf as O}from"../lib/api.js";import{useStore as k,putRun as ts}from"../lib/store.js";import{navigate as $,back as as}from"../lib/router.js";import{isActive as E,useStudioEvent as ns}from"../lib/live.js";import{duration as M}from"../lib/util.js";import{fx as w}from"../lib/sound.js";import{launchProject as is}from"../ui/gallery.js";import{IN_CLAUDE as ls}from"../lib/base.js";const rs={done:"circle-check",running:"loader-circle",failed:"circle-x",skipped:"skip-forward"};function os({run:a}){const t=a.waiting?.questions||[],[r,o]=h({}),[s,p]=y(async l=>{await f(`/api/runs/${a.id}/answer`,{key:"answers",value:l?{}:r}),w("success")},[r]);return e`<div class="col gap-l">
    <div class="glass pad"><div class="caps mb">The clarifier's understanding</div><p class="small">${a.waiting?.summary}</p></div>
    ${t.map(l=>e`<div class="question glass edge" key=${l.id}>
      <b>${l.question}</b><p class="tiny faint" style="margin-top:4px">${l.why}</p>
      <div class="opts">${(l.options||[]).map(c=>e`<button type="button" class=${`chip ${r[l.id]===c?"on":""}`} onClick=${()=>{w("toggle"),o({...r,[l.id]:c})}}>${c}</button>`)}</div>
      <input class="input mt" placeholder="Or type your own answer…" value=${(l.options||[]).includes(r[l.id])?"":r[l.id]||""} onInput=${c=>o({...r,[l.id]:c.target.value})} />
    </div>`)}
    <div class="row"><${i} block disabled=${p} onClick=${()=>s(!0)}>Use sensible defaults</${i}>
      <${i} block kind="primary" icon="send" busy=${p} onClick=${()=>s(!1)}>Answer & continue</${i}></div>
  </div>`}function cs({run:a}){return e`<div class="stages glass pad">${(a.stages||[]).map(t=>e`<div class=${`stage ${t.status}`} key=${t.id}>
    <span class="st">${t.status==="running"?e`<span class="spinner" />`:e`<${b} name=${rs[t.status]||"circle"} size="s" />`}</span>
    <span class="grow">${t.label}</span>
    ${t.detail?e`<span class="note ellipsis" title=${t.detail}>${t.detail}</span>`:t.endedAt&&t.startedAt?e`<span class="note">${M(t.endedAt-t.startedAt)}</span>`:null}
  </div>`)}${(a.stages||[]).length?null:e`<div class="stage"><span class="spinner" /> Queued…</div>`}</div>`}function ds({run:a}){const[t,r]=h(!1),o=a.log||[];return o.length?e`<div class="glass pad">
    <button type="button" class="row between" style="width:100%;background:none;border:0;color:inherit;cursor:pointer;padding:0" onClick=${()=>r(!t)}>
      <span class="caps">Studio log · ${o.length}</span><${b} name=${t?"chevron-up":"chevron-down"} size="s" /></button>
    <div class="log mt" style=${t?"max-height:420px":"max-height:96px"}>${(t?o:o.slice(-4)).map((s,p)=>e`<div key=${p} class=${s.level}>${s.level==="ai"?"\u2726 ":""}${s.text}</div>`)}</div>
  </div>`:null}function us({run:a}){const t=a.result||{};return e`<div class="col gap-l">
    ${t.share?.qr?e`<div class="glass pad-l center col"><div class="caps">Scan to play</div><div class="qr" dangerouslySetInnerHTML=${{__html:t.share.qr}} /><p class="small mono">${t.share.url}</p>${t.share.note?e`<p class="tiny faint">${t.share.note}</p>`:null}</div>`:t.share?.reason?e`<div class="glass pad small muted"><${b} name="qr-code" size="s" /> ${t.share.reason}</div>`:null}
    <div class="row">
      ${t.projectId?e`<${i} block icon="sliders-horizontal" onClick=${()=>$(`/projects/${t.projectId}`)}>Open in studio</${i}>`:null}
      ${t.sessionId?e`<${i} block kind="primary" icon="arrow-right" onClick=${()=>$(`/side/s/${t.sessionId}`)}>View result</${i}>`:null}
    </div>
  </div>`}function js({id:a}){const t=k(n=>n.runs[a]),[r,{error:o}]=q(()=>es(`/api/runs/${a}`).then(n=>(ts(n),n)),[a]),s=t||r,p=k(n=>n.projects),l=k(n=>n.chamber[a]),c=k(n=>n.streams[a]),I=k(n=>n.thinking[a]),[z,B]=h(null),[T,_]=h(Date.now());ns("simulation",n=>{n.runId===a&&B(n.session)},[a]),x(()=>{const n=setInterval(()=>_(Date.now()),1e3);return()=>clearInterval(n)},[]);const[C,D]=h(null);x(()=>{s&&(C&&C!==s.status&&(s.status==="done"&&w("lock"),s.status==="failed"&&w("error")),D(s.status))},[s?.status]);const[N,P]=y(()=>f(`/api/runs/${a}/cancel`,{}),[a]),[U,V]=y(async()=>{const n=await f(`/api/runs/${a}/resume`,{}),u=O(n);u&&u!==a&&$(`/run/${u}`,{replace:!0})},[a]);if(F(!!(s&&E(s)&&s.status!=="waiting")),!s&&o)return e`<div class="view"><${L} icon="circle-alert" title="Run not found">${o.message}</${L}></div>`;if(!s)return e`<div class="view"><div class="theater"><div class="theater-stage"><${Y} id="architect" state="thinking" class="theater-mascot" /></div></div></div>`;const v=E(s),g=p.find(n=>n.id===(s.result?.projectId||s.projectId)),S=s.status==="failed"?"error":s.status==="cancelled"?"idle":s.status==="done"?"done":s.core||"thinking",W=s.startedAt?(s.endedAt||T)-s.startedAt:0,m=s.result?.live,A=s.kind==="chamber"?l||m:null,j=s.kind==="simulate"?z||m:null;return e`<div class="view">
    <div class="topbar"><${R} icon="arrow-left" title="Back" onClick=${()=>as("/")} /><span class="grow caps" style="text-align:center">${s.kind}</span>
      ${v?e`<${R} icon="square" title="Cancel" disabled=${P} onClick=${N} />`:e`<span style="width:44px" />`}</div>
    <div class="theater">
      <div class="theater-stage">
        <${K} state=${s.status==="waiting"?"waiting":S} class="theater-core" quality=${.8} zoom=${1.3} label=${!1} />
        <${G} run=${s} avatar=${!1} class="theater-mascot" />
      </div>
      <div class="state-label">${s.status==="waiting"?"Waiting for you":s.status==="done"?"Ready":s.status==="failed"?"Stopped":s.status==="cancelled"?"Cancelled":s.status==="interrupted"?"Interrupted":Q[S]}
        <small>${s.title}</small></div>
      <div class="row gap-s center wrap">
        ${s.strategy?.label?e`<${d} kind="accent" icon="git-branch">${s.strategy.label}</${d}>`:null}
        <${d} icon="clock">${M(W)}</${d}>
        ${v?e`<${d}>${Math.round((s.progress||0)*100)}%</${d}>`:null}
        ${s.usage?.calls?e`<${d} icon="cpu">${s.usage.calls} AI call${s.usage.calls===1?"":"s"}${s.usage.input||s.usage.output?` \xB7 ${Math.round(((s.usage.input||0)+(s.usage.output||0))/1e3)}k tokens`:""}</${d}>`:null}
      </div>
      ${v?e`<div class="bar"><i style=${`width:${Math.round((s.progress||0)*100)}%;transition:width .6s var(--ease)`} /></div>`:null}

      ${s.status==="waiting"&&s.waiting?.key==="answers"?e`<${os} run=${s} />`:null}

      ${s.status==="failed"||s.status==="interrupted"?e`<div class="glass pad" style="border-color:color-mix(in srgb,var(--bad) 40%,transparent)">
        <b style="color:var(--bad)">${s.status==="interrupted"?"Interrupted":"Something went wrong"}</b><p class="small mt">${s.error}</p>
        <div class="row mt">${["build","iterate","evolve"].includes(s.kind)?e`<${i} kind="primary" icon="refresh-cw" busy=${V} onClick=${U}>Resume</${i}>`:null}
          ${/key|credential|Settings/i.test(s.error||"")?e`<${i} icon="settings" onClick=${()=>$("/settings?section=ai")}>Settings</${i}>`:null}</div></div>`:null}

      ${s.status==="done"&&["build","iterate","evolve"].includes(s.kind)&&g?e`<div class="glass pad-l edge neon col center">
        <div class="caps">Your standalone app is ready</div><h2>${g.name}</h2>
        <p class="small muted">v${g.currentVersion} · packaged as an installable Chrome PWA with offline support</p>
        <div class="row" style="width:100%"><${i} block icon="sliders-horizontal" onClick=${()=>$(`/projects/${g.id}`)}>Live editor</${i}>
          <${i} block kind="primary" icon="play" onClick=${()=>is(g)}>Open app</${i}></div>
        <p class="tiny faint">${ls?"It plays full screen right here, and it remembers where you were each time you come back.":'In Chrome, use the install icon in the address bar (or "Install app" in the menu) for a one-click standalone app.'}</p>
      </div>`:null}

      ${A||s.kind==="chamber"?e`<${J} session=${A} running=${v} />`:null}
      ${s.kind==="format"&&s.status==="done"&&m?e`<${X} session=${m} />`:null}
      ${s.kind==="scan"&&s.status==="done"&&m?e`<${Z} session=${m} />`:null}
      ${j?e`<${ss} session=${j} projectId=${s.projectId}
        onApplyTweak=${async n=>{try{const u=await f(`/api/projects/${s.projectId}/iterate`,{instruction:n});$(`/run/${O(u)}`)}catch(u){H(u)}}} />`:null}
      ${["side","impressive"].includes(s.kind)&&s.status==="done"?e`<${us} run=${s} />`:null}
      ${["venture","venture-review"].includes(s.kind)&&s.meta?.ventureId?e`<${i} block kind=${s.status==="done"?"primary":""} icon="rocket" onClick=${()=>$(`/studio/venture/${s.meta.ventureId}`)}>Open the venture</${i}>`:null}

      <${cs} run=${s} />
      ${v&&c?.tail?e`<div class="glass pad"><div class="row between"><span class="caps">${c.role} is writing</span><span class="tiny faint mono">${c.chars?.toLocaleString()} chars</span></div><div class="stream-tail mt">${c.tail}</div></div>`:null}
      ${v&&I?e`<div class="glass pad"><div class="caps">Reasoning</div><div class="stream-tail mt">${I}</div></div>`:null}
      <${ds} run=${s} />
    </div>
  </div>`}export{js as RunView};
