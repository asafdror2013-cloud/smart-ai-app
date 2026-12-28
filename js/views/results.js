import{useEffect as J,useRef as Z,useState as A}from"preact/hooks";import{html as e,Icon as _,Button as m,Badge as d,Chip as W,Empty as ee,toast as se,useAction as te}from"../ui/kit.js";import{post as ie,blobUrl as le,runIdOf as H}from"../lib/api.js";import{navigate as T}from"../lib/router.js";import{at as ae}from"../lib/base.js";import{MODES as v,mdBlocks as ne,inlineParts as de,pct as S}from"../lib/util.js";function V({text:i}){return e`${de(i).map(s=>typeof s=="string"?s:s.b?e`<b>${s.b}</b>`:e`<code>${s.c}</code>`)}`}function oe({text:i}){return e`<div class="col gap-s md">${ne(i).map(s=>{if(s.t==="ul")return e`<ul class="small" style="margin:0;padding-left:18px">${s.items.map(a=>e`<li style="margin:3px 0"><${V} text=${a} /></li>`)}</ul>`;if(s.t==="code")return e`<pre class="console" style="white-space:pre-wrap">${s.text}</pre>`;if(s.t==="p")return e`<p class="small"><${V} text=${s.text} /></p>`;const n=s.t;return e`<${n} style="margin-top:8px">${s.text}</${n}>`})}</div>`}const Y=(i={})=>e`<div class="row wrap gap-s">${["originality","feasibility","market","delight"].filter(s=>i[s]!=null).map(s=>e`<${d}>${s} ${Math.round(i[s]*10)/10}</${d}>`)}</div>`;function z(i){return te(async(s,n={})=>{const a=await ie(`/api/sessions/${i}/idea`,{build:s,...n});return s&&H(a.run||a)?T(`/run/${H(a.run||a)}`):(a.idea?.id||a.id)&&se("Added to your inbox",{kind:"success",action:{label:"Open",onClick:()=>T(`/ideas/${a.idea?.id||a.id}`)}}),a},[i])}function fe({session:i,running:s}){return i?e`<div class="col gap-l">
    ${i.rounds.map(n=>e`<div key=${n.n}>
      <div class="row between mb"><span class="caps">Round ${n.n} · ${n.pitches.length} pitches</span>${n.critiques?.length?e`<${d} kind="accent" icon="swords">critiqued</${d}>`:s?e`<${d} icon="loader-circle">critics thinking</${d}>`:null}</div>
      <div class="grid">${n.pitches.map(a=>{const l=(n.critiques||[]).find(c=>c.pitch===a.title);return e`<div class="pitch glass" key=${a.title}>
          <div class="angle">${a.dreamer}</div>
          <h3 style="margin-top:4px">${a.title}</h3>
          <p class="small muted mt" style="margin-top:6px">${a.hook}</p>
          <p class="tiny faint mt" style="margin-top:6px">${a.core}</p>
          ${l?e`<div class="divider" />${Y(l.scores)}
            ${l.flaws?.length?e`<p class="tiny mt" style="margin-top:8px"><b style="color:var(--bad)">Flaws:</b> ${l.flaws.slice(0,2).join(" \xB7 ")}</p>`:null}
            ${l.fixes?.length?e`<p class="tiny" style="margin-top:4px"><b style="color:var(--ok)">Fix:</b> ${l.fixes.slice(0,2).join(" \xB7 ")}</p>`:null}`:null}
        </div>`})}</div>
    </div>`)}
    ${i.blueprint?e`<${re} bp=${i.blueprint} sessionId=${i.id} />`:s?e`<div class="glass pad small muted row"><span class="spinner" /> The debate continues…</div>`:null}
  </div>`:e`<div class="glass pad small muted row"><span class="spinner" /> Dreamers are drafting their pitches…</div>`}function re({bp:i,sessionId:s}){const[n,a]=z(s);return e`<div class="blueprint glass edge neon">
    <div class="row between"><span class="caps">Synthesized blueprint</span><${d} kind="accent" icon=${v[i.mode]?.icon}>${v[i.mode]?.label}${i.mode==="app"&&i.purpose!=="standard"?` \xB7 ${i.purpose}`:""}</${d}></div>
    <h2 class="mt" style="margin-top:8px">${i.title}</h2>
    <p class="muted mt" style="margin-top:6px">${i.oneLiner}</p>
    <div class="mt">${Y(i.scores)}</div>
    <dl class="kv mt-l"><dt>Audience</dt><dd>${i.audience}</dd><dt>Value</dt><dd>${i.monetization}</dd><dt>Edge</dt><dd>${i.differentiation}</dd></dl>
    ${i.pillars?.length?e`<div class="row wrap gap-s mt">${i.pillars.map(l=>e`<${d}>${l}</${d}>`)}</div>`:null}
    <div class="caps mt-l mb">Features</div>
    ${(i.features||[]).map(l=>e`<div class="feature-row"><span class=${`prio ${l.priority}`}>${l.priority}</span><div class="grow small">${l.text}${l.from?e`<div class="evidence">from ${l.from}</div>`:null}</div></div>`)}
    ${i.risks?.length?e`<div class="caps mt-l mb">Risks</div><ul class="small" style="padding-left:18px;margin:0">${i.risks.map(l=>e`<li><b>${l.risk}</b> — ${l.mitigation}</li>`)}</ul>`:null}
    <div class="row mt-l"><${m} block icon="inbox" disabled=${a} onClick=${()=>n(!1)}>Save to inbox</${m}><${m} block kind="primary" icon="rocket" busy=${a} onClick=${()=>n(!0)}>Build it</${m}></div>
  </div>`}function ye({session:i}){const s=i.result,[n,a]=A({}),[l,c]=z(i.id),o={...s,...n};return e`<div class="col gap-l">
    <div class="blueprint glass edge">
      <div class="row between"><span class="caps">Formatted blueprint</span><${d} kind=${s.confidence>=.7?"ok":"warn"}>${S(s.confidence)} confident</${d}></div>
      <input class="input mt" style="font-family:var(--display);font-size:20px;font-weight:600" value=${o.title} onInput=${t=>a({...n,title:t.target.value})} aria-label="Title" />
      <p class="small muted mt">${s.intent}</p>
      <div class="chips mt">${Object.keys(v).map(t=>e`<${W} on=${o.mode===t} icon=${v[t].icon} onClick=${()=>a({...n,mode:t})}>${v[t].label}</${W}>`)}</div>
      ${o.mode==="app"&&s.purpose!=="standard"?e`<p class="tiny muted mt"><${_} name="layout-dashboard" size="s" /> Purpose: <b>${s.purpose}</b> — builds a management hub.</p>`:null}
      <div class="caps mt-l mb">Features</div>
      ${(s.features||[]).map(t=>e`<div class="feature-row"><span class=${`prio ${t.priority}`}>${t.priority}</span><div class="grow small">${t.text}${t.evidence?e`<div class="evidence">${t.evidence}</div>`:null}</div></div>`)}
      ${s.designRules?.length?e`<div class="caps mt-l mb">Design rules</div><ul class="small" style="padding-left:18px;margin:0">${s.designRules.map(t=>e`<li>${t}</li>`)}</ul>`:null}
      ${s.openQuestions?.length?e`<div class="caps mt-l mb">To confirm</div><ul class="small muted" style="padding-left:18px;margin:0">${s.openQuestions.map(t=>e`<li>${t}</li>`)}</ul>`:null}
    </div>
    <details class="glass pad"><summary class="caps" style="cursor:pointer">Full specification</summary><div class="mt"><${oe} text=${s.blueprint} /></div></details>
    <div class="row"><${m} block icon="inbox" disabled=${c} onClick=${()=>l(!1,{edits:n})}>Review in inbox</${m}><${m} block kind="primary" icon="rocket" busy=${c} onClick=${()=>l(!0,{edits:n})}>Send to build</${m}></div>
  </div>`}function ce({model:i,height:s=320}){const n=Z(null),[a,l]=A("");return J(()=>{let c=!1,o=()=>{};return(async()=>{try{const t=await import("three"),{ModelKit:u}=await import(ae("/runtime/modelkit.js"));if(c)return;const r=n.current,$=new t.WebGLRenderer({antialias:!0,alpha:!0});$.setPixelRatio(Math.min(2,window.devicePixelRatio||1)),$.setSize(r.clientWidth,r.clientHeight),r.appendChild($.domElement);const b=new u({style:i.style||"smooth",detail:"medium",palette:i.palette||{}});b.setupRenderer($,{shadows:!0,exposure:1.05});const x=new t.Scene,F={studio:["#dfe8ff","#3a3430"],sunset:["#ffcfa0","#402a30"],night:["#6d7ad8","#141626"],neon:["#ff6fd8","#1a1040"]}[i.lighting||"studio"];b.addLights(x,{sky:F[0],ground:F[1]});const G=b.build(i.spec),R=b.instance(G),j=new t.Box3().setFromObject(R),h=j.getSize(new t.Vector3),P=j.getCenter(new t.Vector3),k=Math.max(h.x,h.y,h.z)||1,I=new t.Group;R.position.sub(new t.Vector3(P.x,0,P.z)),I.add(R),x.add(I);const C=new t.Mesh(new t.CircleGeometry(k*1.4,48),new t.ShadowMaterial({opacity:.25}));C.rotation.x=-Math.PI/2,C.receiveShadow=!0,x.add(C);const f=new t.PerspectiveCamera(35,r.clientWidth/r.clientHeight,.01,500);let M=.6,y=.25,w=k*1.75,L=!0;const X=()=>{f.position.set(Math.sin(M)*Math.cos(y)*w,h.y*.5+Math.sin(y)*w,Math.cos(M)*Math.cos(y)*w),f.lookAt(0,h.y*.45,0)};let g=null;const K=p=>{g={x:p.clientX,y:p.clientY},L=!1,r.setPointerCapture(p.pointerId)},Q=p=>{g&&(M-=(p.clientX-g.x)*.01,y=Math.max(-.2,Math.min(1.2,y+(p.clientY-g.y)*.006)),g={x:p.clientX,y:p.clientY})},N=()=>{g=null},q=p=>{p.preventDefault(),w=Math.max(k*.8,Math.min(k*6,w*(1+Math.sign(p.deltaY)*.08)))};r.addEventListener("pointerdown",K),r.addEventListener("pointermove",Q),r.addEventListener("pointerup",N),r.addEventListener("wheel",q,{passive:!1});const B=new ResizeObserver(()=>{$.setSize(r.clientWidth,r.clientHeight),f.aspect=r.clientWidth/r.clientHeight,f.updateProjectionMatrix()});B.observe(r);let E=0,D=performance.now();const O=p=>{E=requestAnimationFrame(O);const U=Math.min(.05,(p-D)/1e3);D=p,L&&(M+=U*.4),X(),$.render(x,f)};E=requestAnimationFrame(O),o=()=>{cancelAnimationFrame(E),B.disconnect(),r.removeEventListener("wheel",q),$.dispose(),$.domElement.remove()}}catch(t){l(t.message||String(t))}})(),()=>{c=!0,o()}},[i]),e`<div class="forge-view" ref=${n} style=${`height:${s}px`}>${a?e`<div class="pad small muted">3D preview unavailable: ${a}</div>`:null}</div>`}function we({session:i}){const s=i.result,[n,a]=z(i.id);return e`<div class="col gap-l">
    <div class="glass pad-l">
      <div class="row between"><span class="caps">${s.kind}</span><span class="tiny faint">${s.geometry?.length||0} primitives</span></div>
      <h2 class="mt" style="margin-top:6px">${s.subject}</h2>
      <p class="small muted mt">${s.description}</p>
      ${s.palette?.length?e`<div class="palette mt">${s.palette.map(l=>e`<i style=${`background:${l}`} title=${l} />`)}</div>`:null}
      ${s.materials?.length?e`<div class="row wrap gap-s mt">${s.materials.map(l=>e`<${d}>${l}</${d}>`)}</div>`:null}
    </div>
    ${i.images?.length?e`<div class="thumbs">${i.images.map(l=>e`<div class="thumb-img"><img src=${le(l)} alt="" /></div>`)}</div>`:null}
    ${i.model?.parts?.length?e`<div><div class="caps mb">Instant 3D (single-method ModelKit)</div><${ce} model=${{spec:i.model,style:i.model.shading,palette:i.model.palette}} height=${280} /></div>`:null}
    ${s.workflow?.process?e`<div class="glass pad"><div class="caps mb">Business logic spotted</div><p class="small">${s.workflow.process}</p>
      ${s.workflow.steps?.length?e`<ol class="small muted" style="padding-left:18px">${s.workflow.steps.map(l=>e`<li>${l}</li>`)}</ol>`:null}
      ${s.workflow.entities?.length?e`<div class="row wrap gap-s">${s.workflow.entities.map(l=>e`<${d}>${l}</${d}>`)}</div>`:null}</div>`:null}
    <div><div class="caps mb">Transform it into…</div><div class="list">${(s.suggestions||[]).map((l,c)=>e`<div class="glass pad">
      <div class="row between"><${d} kind="accent" icon=${v[l.mode]?.icon}>${v[l.mode]?.label}${l.purpose&&l.purpose!=="standard"?` \xB7 ${l.purpose}`:""}</${d}></div>
      <h3 class="mt" style="margin-top:8px">${l.title}</h3><p class="small muted mt" style="margin-top:4px">${l.pitch}</p>
      <div class="row mt"><${m} size="sm" icon="inbox" disabled=${a} onClick=${()=>n(!1,{suggestion:c})}>Inbox</${m}><${m} size="sm" kind="primary" icon="rocket" disabled=${a} onClick=${()=>n(!0,{suggestion:c})}>Build</${m}></div>
    </div>`)}</div></div>
  </div>`}function be({session:i,projectId:s,onApplyTweak:n}){if(!i)return null;const{personas:a=[],journeys:l=[],stats:c,report:o}=i;return e`<div class="col gap-l">
    ${o?e`<div class="grid-2">
      <div class="metric glass"><b>${Math.round(o.score)}</b><span>Readiness /100</span></div>
      <div class="metric glass"><b>${S(c?.completion)}</b><span>Completed their goal</span></div>
      <div class="metric glass"><b>${c?.dropped??0}</b><span>Dropped off</span></div>
      <div class="metric glass"><b>${S(c?.wouldReturn)}</b><span>Would return</span></div>
    </div>
    <div class="glass pad"><div class="caps mb">Executive summary</div><p class="small">${o.summary}</p></div>`:null}
    ${a.length?e`<div><div class="caps mb">${a.length} personas${l.length?` \xB7 ${l.length} journeys`:""}</div>
      <div class="chips" style="flex-wrap:wrap">${a.slice(0,60).map(t=>{const u=l.find($=>$.persona===t.id),r=u?u.outcome==="completed"?"var(--ok)":u.outcome==="dropped"?"var(--bad)":"var(--warn)":"var(--text-3)";return e`<span class="chip" title=${`${t.archetype} \u2014 ${t.goal}${u?`
\u201C${u.quote}\u201D`:""}`}><i style=${`width:8px;height:8px;border-radius:50%;background:${r}`} />${t.name} · ${t.archetype}</span>`})}</div></div>`:null}
    ${o?.friction?.length?e`<div class="glass pad"><div class="caps mb">Friction points</div>${o.friction.map(t=>e`<div class="qa-issue"><span class=${`sev ${t.severity}`}>${t.severity}</span>
      <div class="grow"><b>${t.title}</b> <span class="tiny faint">· ${t.affected} personas</span><p class="tiny muted" style="margin-top:3px">${t.evidence}</p><p class="tiny" style="margin-top:3px;color:var(--ok)">Fix: ${t.fix}</p></div></div>`)}</div>`:null}
    ${o?.dropOffs?.length?e`<div class="glass pad"><div class="caps mb">Drop-off moments</div>${o.dropOffs.map(t=>e`<div class="row" style="padding:6px 0"><div class="grow small"><b>${t.moment}</b><br /><span class="tiny muted">${t.why}</span></div><div style="width:90px" class="bar"><i style=${`width:${Math.round((t.share||0)*100)}%;background:var(--bad)`} /></div></div>`)}</div>`:null}
    ${o?.delights?.length?e`<div class="glass pad"><div class="caps mb">What they loved</div><ul class="small" style="padding-left:18px;margin:0">${o.delights.map(t=>e`<li>${t}</li>`)}</ul></div>`:null}
    ${o?.recommendations?.length?e`<div class="glass pad"><div class="caps mb">Recommended improvements</div>${o.recommendations.map(t=>e`<div class="qa-issue"><div class="grow"><b>${t.title}</b><div class="row gap-s" style="margin-top:4px"><${d}>impact ${t.impact}</${d}><${d}>effort ${t.effort}</${d}></div></div>
      ${s&&n?e`<${m} size="sm" icon="wand-sparkles" onClick=${()=>n(t.tweak)}>Apply</${m}>`:null}</div>`)}</div>`:null}
    ${!o&&!a.length?e`<${ee} icon="users" title="No simulation yet" />`:null}
  </div>`}export{re as BlueprintCard,fe as ChamberLive,ye as FormatResult,V as Inline,oe as Markdown,ce as ModelPreview,we as ScanResult,be as SimulationReport,z as useSessionToIdea};
