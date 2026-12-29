import{useEffect as O,useState as k}from"preact/hooks";import{html as e,Icon as y,IconButton as E,Button as i,Badge as d,Empty as M,useAsync as W,useAction as I,toastError as q}from"../ui/kit.js";import{KineticCore as H,CORE_LABELS as K}from"../ui/kinetic.js";import{Mascot as Q,RunMascot as Y}from"../ui/mascot.js";import{ChamberLive as G,FormatResult as J,ScanResult as X,SimulationReport as Z}from"./results.js";import{get as ss,post as w,runIdOf as z}from"../lib/api.js";import{useStore as f,putRun as es}from"../lib/store.js";import{navigate as $,back as ts}from"../lib/router.js";import{isActive as as,useStudioEvent as ns}from"../lib/live.js";import{duration as B}from"../lib/util.js";import{fx as b}from"../lib/sound.js";import{launchProject as is}from"../ui/gallery.js";import{IN_CLAUDE as ls}from"../lib/base.js";import{stoppedBuild as rs}from"../lib/runs.js";const os={done:"circle-check",running:"loader-circle",failed:"circle-x",skipped:"skip-forward"};function cs({run:a}){const t=a.waiting?.questions||[],[r,o]=k({}),[s,p]=I(async l=>{await w(`/api/runs/${a.id}/answer`,{key:"answers",value:l?{}:r}),b("success")},[r]);return e`<div class="col gap-l">
    <div class="glass pad"><div class="caps mb">The clarifier's understanding</div><p class="small">${a.waiting?.summary}</p></div>
    ${t.map(l=>e`<div class="question glass edge" key=${l.id}>
      <b>${l.question}</b><p class="tiny faint" style="margin-top:4px">${l.why}</p>
      <div class="opts">${(l.options||[]).map(c=>e`<button type="button" class=${`chip ${r[l.id]===c?"on":""}`} onClick=${()=>{b("toggle"),o({...r,[l.id]:c})}}>${c}</button>`)}</div>
      <input class="input mt" placeholder="Or type your own answer…" value=${(l.options||[]).includes(r[l.id])?"":r[l.id]||""} onInput=${c=>o({...r,[l.id]:c.target.value})} />
    </div>`)}
    <div class="row"><${i} block disabled=${p} onClick=${()=>s(!0)}>Use sensible defaults</${i}>
      <${i} block kind="primary" icon="send" busy=${p} onClick=${()=>s(!1)}>Answer & continue</${i}></div>
  </div>`}function ds({run:a}){return e`<div class="stages glass pad">${(a.stages||[]).map(t=>e`<div class=${`stage ${t.status}`} key=${t.id}>
    <span class="st">${t.status==="running"?e`<span class="spinner" />`:e`<${y} name=${os[t.status]||"circle"} size="s" />`}</span>
    <span class="grow">${t.label}</span>
    ${t.detail?e`<span class="note ellipsis" title=${t.detail}>${t.detail}</span>`:t.endedAt&&t.startedAt?e`<span class="note">${B(t.endedAt-t.startedAt)}</span>`:null}
  </div>`)}${(a.stages||[]).length?null:e`<div class="stage"><span class="spinner" /> Queued…</div>`}</div>`}function us({run:a}){const[t,r]=k(!1),o=a.log||[];return o.length?e`<div class="glass pad">
    <button type="button" class="row between" style="width:100%;background:none;border:0;color:inherit;cursor:pointer;padding:0" onClick=${()=>r(!t)}>
      <span class="caps">Studio log · ${o.length}</span><${y} name=${t?"chevron-up":"chevron-down"} size="s" /></button>
    <div class="log mt" style=${t?"max-height:420px":"max-height:96px"}>${(t?o:o.slice(-4)).map((s,p)=>e`<div key=${p} class=${s.level}>${s.level==="ai"?"\u2726 ":""}${s.text}</div>`)}</div>
  </div>`:null}function $s({run:a}){const t=a.result||{};return e`<div class="col gap-l">
    ${t.share?.qr?e`<div class="glass pad-l center col"><div class="caps">Scan to play</div><div class="qr" dangerouslySetInnerHTML=${{__html:t.share.qr}} /><p class="small mono">${t.share.url}</p>${t.share.note?e`<p class="tiny faint">${t.share.note}</p>`:null}</div>`:t.share?.reason?e`<div class="glass pad small muted"><${y} name="qr-code" size="s" /> ${t.share.reason}</div>`:null}
    <div class="row">
      ${t.projectId?e`<${i} block icon="sliders-horizontal" onClick=${()=>$(`/projects/${t.projectId}`)}>Open in studio</${i}>`:null}
      ${t.sessionId?e`<${i} block kind="primary" icon="arrow-right" onClick=${()=>$(`/side/s/${t.sessionId}`)}>View result</${i}>`:null}
    </div>
  </div>`}function Rs({id:a}){const t=f(n=>n.runs[a]),[r,{error:o}]=W(()=>ss(`/api/runs/${a}`).then(n=>(es(n),n)),[a]),s=t||r,p=f(n=>n.projects),l=f(n=>n.chamber[a]),c=f(n=>n.streams[a]),C=f(n=>n.thinking[a]),[P,T]=k(null),[_,D]=k(Date.now());ns("simulation",n=>{n.runId===a&&T(n.session)},[a]),O(()=>{const n=setInterval(()=>D(Date.now()),1e3);return()=>clearInterval(n)},[]);const[S,N]=k(null);O(()=>{s&&(S&&S!==s.status&&(s.status==="done"&&b("lock"),s.status==="failed"&&b("error")),N(s.status))},[s?.status]);const[U,V]=I(()=>w(`/api/runs/${a}/cancel`,{}),[a]),[A,j]=I(async()=>{const n=await w(`/api/runs/${a}/resume`,{}),u=z(n);u&&u!==a&&$(`/run/${u}`,{replace:!0})},[a]),g=s?.status==="interrupted"?rs(s):null;if(!s&&o)return e`<div class="view"><${M} icon="circle-alert" title="Run not found">${o.message}</${M}></div>`;if(!s)return e`<div class="view"><div class="theater"><div class="theater-stage"><${Q} id="architect" state="thinking" class="theater-mascot" /></div></div></div>`;const v=as(s),h=p.find(n=>n.id===(s.result?.projectId||s.projectId)),x=s.status==="failed"?"error":s.status==="cancelled"?"idle":s.status==="done"?"done":s.core||"thinking",F=s.startedAt?(s.endedAt||_)-s.startedAt:0,m=s.result?.live,R=s.kind==="chamber"?l||m:null,L=s.kind==="simulate"?P||m:null;return e`<div class="view">
    <div class="topbar"><${E} icon="arrow-left" title="Back" onClick=${()=>ts("/")} /><span class="grow caps" style="text-align:center">${s.kind}</span>
      ${v?e`<${E} icon="square" title="Cancel" disabled=${V} onClick=${U} />`:e`<span style="width:44px" />`}</div>
    <div class="theater">
      <div class="theater-stage">
        <${H} state=${s.status==="waiting"?"waiting":x} class="theater-core" quality=${.8} zoom=${1.3} label=${!1} />
        <${Y} run=${s} avatar=${!1} class="theater-mascot" />
      </div>
      <div class="state-label">${s.status==="waiting"?"Waiting for you":s.status==="done"?"Ready":s.status==="failed"?"Stopped":s.status==="cancelled"?"Cancelled":s.status==="interrupted"?"Paused":K[x]}
        <small>${s.title}</small></div>
      <div class="row gap-s center wrap">
        ${s.strategy?.label?e`<${d} kind="accent" icon="git-branch">${s.strategy.label}</${d}>`:null}
        <${d} icon="clock">${B(F)}</${d}>
        ${v?e`<${d}>${Math.round((s.progress||0)*100)}%</${d}>`:null}
        ${s.usage?.calls?e`<${d} icon="cpu">${s.usage.calls} AI call${s.usage.calls===1?"":"s"}${s.usage.input||s.usage.output?` \xB7 ${Math.round(((s.usage.input||0)+(s.usage.output||0))/1e3)}k tokens`:""}${s.usage.cost?` \xB7 about $${s.usage.cost<.01?"0.01":s.usage.cost.toFixed(2)}`:""}</${d}>`:null}
      </div>
      ${v?e`<div class="bar"><i style=${`width:${Math.round((s.progress||0)*100)}%;transition:width .6s var(--ease)`} /></div>`:null}

      ${s.status==="waiting"&&s.waiting?.key==="answers"?e`<${cs} run=${s} />`:null}

      ${s.status==="interrupted"?e`<div class="glass pad">
        <b>Paused · your work is saved</b><p class="small mt">${s.error}</p>
        ${g?.kept?e`<p class="small muted mt">${g.kept} finished step${g.kept===1?"":"s"} kept${g.at?` \xB7 goes on at ${g.at}`:""}</p>`:null}
        <div class="row mt">${["build","iterate","evolve"].includes(s.kind)?e`<${i} kind="primary" icon="play" busy=${j} onClick=${A}>Resume now</${i}>`:null}</div></div>`:null}

      ${s.status==="failed"?e`<div class="glass pad" style="border-color:color-mix(in srgb,var(--bad) 40%,transparent)">
        <b style="color:var(--bad)">Something went wrong</b><p class="small mt">${s.error}</p>
        <div class="row mt">${["build","iterate","evolve"].includes(s.kind)?e`<${i} kind="primary" icon="refresh-cw" busy=${j} onClick=${A}>Resume</${i}>`:null}
          ${/key|credential|Settings/i.test(s.error||"")?e`<${i} icon="settings" onClick=${()=>$("/settings?section=ai")}>Settings</${i}>`:null}</div></div>`:null}

      ${s.status==="done"&&["build","iterate","evolve"].includes(s.kind)&&h?e`<div class="glass pad-l edge neon col center">
        <div class="caps">Your standalone app is ready</div><h2>${h.name}</h2>
        <p class="small muted">v${h.currentVersion} · packaged as an installable Chrome PWA with offline support</p>
        <div class="row" style="width:100%"><${i} block icon="sliders-horizontal" onClick=${()=>$(`/projects/${h.id}`)}>Live editor</${i}>
          <${i} block kind="primary" icon="play" onClick=${()=>is(h)}>Open app</${i}></div>
        <p class="tiny faint">${ls?"It plays full screen right here, and it remembers where you were each time you come back.":'In Chrome, use the install icon in the address bar (or "Install app" in the menu) for a one-click standalone app.'}</p>
      </div>`:null}

      ${R||s.kind==="chamber"?e`<${G} session=${R} running=${v} />`:null}
      ${s.kind==="format"&&s.status==="done"&&m?e`<${J} session=${m} />`:null}
      ${s.kind==="scan"&&s.status==="done"&&m?e`<${X} session=${m} />`:null}
      ${L?e`<${Z} session=${L} projectId=${s.projectId}
        onApplyTweak=${async n=>{try{const u=await w(`/api/projects/${s.projectId}/iterate`,{instruction:n});$(`/run/${z(u)}`)}catch(u){q(u)}}} />`:null}
      ${["side","impressive"].includes(s.kind)&&s.status==="done"?e`<${$s} run=${s} />`:null}
      ${["venture","venture-review"].includes(s.kind)&&s.meta?.ventureId?e`<${i} block kind=${s.status==="done"?"primary":""} icon="rocket" onClick=${()=>$(`/studio/venture/${s.meta.ventureId}`)}>Open the venture</${i}>`:null}

      <${ds} run=${s} />
      ${v&&c?.tail?e`<div class="glass pad"><div class="row between"><span class="caps">${c.role} is writing</span><span class="tiny faint mono">${c.chars?.toLocaleString()} chars</span></div><div class="stream-tail mt">${c.tail}</div></div>`:null}
      ${v&&C?e`<div class="glass pad"><div class="caps">Reasoning</div><div class="stream-tail mt">${C}</div></div>`:null}
      <${us} run=${s} />
    </div>
  </div>`}export{Rs as RunView};
