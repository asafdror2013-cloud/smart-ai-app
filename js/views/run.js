import{useEffect as $,useState as p}from"preact/hooks";import{html as e,Icon as O,IconButton as I,Button as o,Badge as i,Empty as b,useAsync as _,useAction as z,toastError as F}from"../ui/kit.js";import{KineticCore as K,CORE_LABELS as N}from"../ui/kinetic.js";import{Mascot as P,RunMascot as T}from"../ui/mascot.js";import{ChamberLive as V,FormatResult as H,ScanResult as U,SimulationReport as W}from"./results.js";import{get as G,post as y,runIdOf as J}from"../lib/api.js";import{useStore as v,putRun as Q}from"../lib/store.js";import{navigate as c,back as X}from"../lib/router.js";import{isActive as Y,useStudioEvent as Z}from"../lib/live.js";import{duration as tt}from"../lib/util.js";import{fx as j}from"../lib/sound.js";import{Activity as et}from"./chat.js";const st=["build","iterate","evolve"];function at({run:n}){const a=n.result||{};return e`<div class="col gap-l">
    ${a.share?.qr?e`<div class="glass pad-l center col"><div class="caps">Scan to play</div><div class="qr" dangerouslySetInnerHTML=${{__html:a.share.qr}} /><p class="small mono">${a.share.url}</p>${a.share.note?e`<p class="tiny faint">${a.share.note}</p>`:null}</div>`:a.share?.reason?e`<div class="glass pad small muted"><${O} name="qr-code" size="s" /> ${a.share.reason}</div>`:null}
    <div class="row">
      ${a.projectId?e`<${o} block icon="sliders-horizontal" onClick=${()=>c(`/projects/${a.projectId}`)}>Open in studio</${o}>`:null}
      ${a.sessionId?e`<${o} block kind="primary" icon="arrow-right" onClick=${()=>c(`/side/s/${a.sessionId}`)}>View result</${o}>`:null}
    </div>
  </div>`}function ft({id:n}){const a=v(s=>s.runs[n]),[S,{error:m}]=_(()=>G(`/api/runs/${n}`).then(s=>(Q(s),s)),[n]),t=a||S,f=v(s=>s.projects),C=v(s=>s.chamber[n]),[A,R]=p(null),[x,q]=p(Date.now());Z("simulation",s=>{s.runId===n&&R(s.session)},[n]),$(()=>{const s=setInterval(()=>q(Date.now()),1e3);return()=>clearInterval(s)},[]);const[h,B]=p(null);$(()=>{t&&(h&&h!==t.status&&(t.status==="done"&&j("lock"),t.status==="failed"&&j("error")),B(t.status))},[t?.status]);const[E,L]=z(()=>y(`/api/runs/${n}/cancel`,{}),[n]),u=t&&st.includes(t.kind)&&t.projectId&&f.some(s=>s.id===t.projectId);if($(()=>{u&&c(`/projects/${t.projectId}`,{replace:!0})},[u]),!t&&m)return e`<div class="view"><${b} icon="circle-alert" title="Run not found">${m.message}</${b}></div>`;if(!t||u)return e`<div class="view"><div class="theater"><div class="theater-stage"><${P} id="architect" state="thinking" class="theater-mascot" /></div></div></div>`;const l=Y(t),M=f.find(s=>s.id===(t.result?.projectId||t.projectId)),g=t.status==="failed"?"error":t.status==="cancelled"?"idle":t.status==="done"?"done":t.core||"thinking",D=t.startedAt?(t.endedAt||x)-t.startedAt:0,r=t.result?.live,k=t.kind==="chamber"?C||r:null,w=t.kind==="simulate"?A||r:null;return e`<div class="view">
    <div class="topbar"><${I} icon="arrow-left" title="Back" onClick=${()=>X("/")} /><span class="grow caps" style="text-align:center">${t.kind}</span>
      ${l?e`<${I} icon="square" title="Cancel" disabled=${L} onClick=${E} />`:e`<span style="width:44px" />`}</div>
    <div class="theater">
      <div class="theater-stage">
        <${K} state=${t.status==="waiting"?"waiting":g} class="theater-core" quality=${.8} zoom=${1.3} label=${!1} />
        <${T} run=${t} avatar=${!1} class="theater-mascot" />
      </div>
      <div class="state-label">${t.status==="waiting"?"Waiting for you":t.status==="done"?"Ready":t.status==="failed"?"Stopped":t.status==="cancelled"?"Cancelled":t.status==="interrupted"?"Paused":N[g]}
        <small>${t.title}</small></div>
      ${l&&t.now?.text?e`<p class="now-line" aria-live="polite">${t.now.text}<i class="typing"><i /><i /><i /></i></p>`:null}
      <div class="row gap-s center wrap">
        ${t.strategy?.label?e`<${i} kind="accent" icon="git-branch">${t.strategy.label}</${i}>`:null}
        <${i} icon="clock">${tt(D)}</${i}>
        ${l?e`<${i}>${Math.round((t.progress||0)*100)}%</${i}>`:null}
        ${t.usage?.calls?e`<${i} icon="cpu">${t.usage.calls} AI call${t.usage.calls===1?"":"s"}${t.usage.input||t.usage.output?` \xB7 ${Math.round(((t.usage.input||0)+(t.usage.output||0))/1e3)}k tokens`:""}${t.usage.cost?` \xB7 about $${t.usage.cost<.01?"0.01":t.usage.cost.toFixed(2)}`:""}</${i}>`:null}
      </div>
      ${l?e`<div class="bar"><i style=${`width:${Math.round((t.progress||0)*100)}%;transition:width .6s var(--ease)`} /></div>`:null}

      ${k||t.kind==="chamber"?e`<${V} session=${k} running=${l} />`:null}
      ${t.kind==="format"&&t.status==="done"&&r?e`<${H} session=${r} />`:null}
      ${t.kind==="scan"&&t.status==="done"&&r?e`<${U} session=${r} />`:null}
      ${w?e`<${W} session=${w} projectId=${t.projectId}
        onApplyTweak=${async s=>{try{const d=await y(`/api/projects/${t.projectId}/iterate`,{instruction:s});c(`/run/${J(d)}`)}catch(d){F(d)}}} />`:null}
      ${["side","impressive"].includes(t.kind)&&t.status==="done"?e`<${at} run=${t} />`:null}
      ${["venture","venture-review"].includes(t.kind)&&t.meta?.ventureId?e`<${o} block kind=${t.status==="done"?"primary":""} icon="rocket" onClick=${()=>c(`/studio/venture/${t.meta.ventureId}`)}>Open the venture</${o}>`:null}

      <${et} run=${t} project=${M} defaultOpen />
    </div>
  </div>`}export{ft as RunView};
