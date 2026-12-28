import{useState as S}from"preact/hooks";import{html as s,Icon as R,IconButton as G,Button as r,Badge as $,Empty as f,useAsync as E,useAction as z,toast as te,toastError as H,confirmDialog as ae}from"../ui/kit.js";import{CORE_LABELS as ne}from"../ui/kinetic.js";import{RunMascot as ie}from"../ui/mascot.js";import{ForecastChart as le,StatTile as M,fmtMoney as b}from"../ui/charts.js";import{Markdown as W}from"./results.js";import{get as N,post as j,patch as oe,del as ce,runIdOf as V}from"../lib/api.js";import{useStore as Y}from"../lib/store.js";import{navigate as k,back as re}from"../lib/router.js";import{isActive as de,useStudioEvent as U}from"../lib/live.js";import{MODES as J,timeAgo as B,compact as K,pct as O}from"../lib/util.js";import{fx as P}from"../lib/sound.js";const Q={researching:["Researching","telescope"],planning:["Planning","compass"],building:["Building","hammer"],live:["Live","activity"],paused:["Paused","pause"]},q={app:"app-window",game:"gamepad-2",content:"clapperboard",automation:"workflow",any:"sparkles"};function pe({onDone:a}){const[h]=E(()=>N("/api/ventures/discovery"),[]),i=h?.questions||[],[n,o]=S(0),[d,p]=S({constraints:[]}),[y,g]=z(async()=>{const l=await j("/api/ventures",{answers:d});P("whoosh"),a(l)},[d]);if(!i.length)return s`<div class="skeleton" style="height:320px" />`;const c=i[n],C=d[c.key],D=l=>{if(P("toggle"),c.multi){const w=d[c.key]||[];p({...d,[c.key]:w.includes(l)?w.filter(u=>u!==l):[...w,l]})}else p({...d,[c.key]:l}),n<i.length-1&&setTimeout(()=>o(n+1),220)},T=c.options&&!c.multi?!!C:!0,t=n===i.length-1;return s`<section class="glass pad-l edge col gap-l">
    <div class="row between"><div class="dots-progress">${i.map((l,w)=>s`<i key=${w} class=${w<=n?"on":""} />`)}</div><span class="tiny faint">${n+1} / ${i.length}</span></div>
    <div class="wizard-q">${c.question}</div>
    ${c.options?s`<div class="col gap-s">${c.options.map(l=>{const w=c.multi?(C||[]).includes(l.value):C===l.value;return s`<button type="button" key=${l.value} class=${`option-btn ${w?"on":""}`} onClick=${()=>D(l.value)}>
        <div class="row gap-s">${c.key==="vehicle"?s`<${R} name=${q[l.value]||"circle"} size="s" />`:null}${l.label}</div>${l.hint?s`<span>${l.hint}</span>`:null}</button>`})}</div>`:null}
    ${c.free?s`<textarea class="textarea" rows="3" placeholder=${c.free} value=${(c.options?d[`${c.key}Note`]:d[c.key])||""}
        onInput=${l=>p({...d,[c.options?`${c.key}Note`:c.key]:l.target.value})} />`:null}
    <div class="row gap-s">
      ${n>0?s`<${r} icon="arrow-left" onClick=${()=>o(n-1)}>Back</${r}>`:null}
      <span class="grow" />
      ${t?s`<${r} kind="primary" size="lg" icon="rocket" busy=${g} onClick=${y}>Research & build</${r}>`:s`<${r} kind="primary" icon="arrow-right" disabled=${!T} onClick=${()=>o(n+1)}>Next</${r}>`}
    </div>
    ${t?s`<p class="tiny faint">Research agents look at demand, trends and competitor gaps first. Nothing public happens without your approval — launch steps that touch outside services wait in a checklist.</p>`:null}
  </section>`}function $e({v:a}){const[h,i]=Q[a.status]||[a.status,"circle"];return s`<button type="button" class="item" onClick=${()=>k(`/studio/venture/${a.id}`)}>
    <span class="t-ic"><${R} name=${q[a.plan?.vehicle||a.answers?.vehicle]||"rocket"} /></span>
    <span class="grow" style="min-width:0"><b class="small ellipsis" style="display:block">${a.name}</b>
      <span class="tiny faint ellipsis" style="display:block">${a.plan?.tagline||"Researching the market\u2026"}</span></span>
    <span class="col" style="align-items:flex-end;gap:4px"><${$} icon=${i}>${h}</${$}>
      ${a.forecast?.next30?s`<span class="tiny faint">${b(a.forecast.next30.base)} / 30d est.</span>`:null}</span>
  </button>`}const L=[["views","Views"],["subscribers","Subscribers"],["installs","Installs"],["visitors","Visitors"],["customers","Customers"],["revenue","Revenue ($)"],["ctr","CTR (%)"],["retention","Retention (%)"]];function ue({venture:a,onSaved:h}){const[i,n]=S({date:new Date().toISOString().slice(0,10)}),[o,d]=z(async()=>{const p={date:i.date};for(const[g]of L)i[g]===void 0||i[g]===""||(p[g]=g==="ctr"||g==="retention"?Number(i[g])/100:Number(i[g]));const y=await j(`/api/ventures/${a.id}/metrics`,{row:p});P("success"),te("Metrics recorded \u2014 forecast updated",{kind:"success"}),n({date:i.date}),h(y)},[i]);return s`<div class="col gap">
    <div class="row gap-s"><span class="small grow">Record a day</span><input class="input" type="date" style="width:auto" value=${i.date} onInput=${p=>n({...i,date:p.target.value})} /></div>
    <div class="grid-2">${L.map(([p,y])=>s`<label class="col" key=${p} style="gap:4px"><span class="tiny faint">${y}</span>
      <input class="input" type="number" inputmode="decimal" min="0" step="any" value=${i[p]??""} onInput=${g=>n({...i,[p]:g.target.value})} /></label>`)}</div>
    <div class="row"><span class="tiny faint grow">Connected workers (e.g. the YouTube metrics worker) record these automatically.</span>
      <${r} kind="primary" icon="save" busy=${d} onClick=${o}>Save</${r}></div>
  </div>`}function ve({rows:a}){if(!a.length)return s`<p class="small muted">No metrics yet. Add today’s numbers or approve the metrics worker — the forecast switches from plan targets to your real growth after 3 days of data.</p>`;const h=L.filter(([n])=>a.some(o=>o[n]!=null)),i=(n,o)=>o==null?"\u2013":n==="revenue"?b(o):n==="ctr"||n==="retention"?O(o):K(o);return s`<div class="table-wrap"><table class="data-table"><thead><tr><th>Date</th>${h.map(([n,o])=>s`<th key=${n}>${o.replace(/ \(.*\)/,"")}</th>`)}<th>Source</th></tr></thead>
    <tbody>${[...a].reverse().slice(0,30).map(n=>s`<tr key=${n.date}><td>${n.date}</td>${h.map(([o])=>s`<td key=${o}>${i(o,n[o])}</td>`)}<td class="faint">${n.source||""}</td></tr>`)}</tbody></table></div>`}function me({id:a}){const[h,{error:i,reload:n,set:o}]=E(()=>N(`/api/ventures/${a}`),[a]),d=Y(e=>e.runs),p=Y(e=>e.projects),[y,g]=S("overview");U("venture",e=>{e.id===a&&n()},[a]);const[c,C]=z(async()=>{const e=await j(`/api/ventures/${a}/review`,{});k(`/run/${V(e)}`)},[a]),[D]=z(async()=>{await ae({title:"Delete this venture?",message:"Removes the plan, metrics and reviews. Projects it built stay in your Creations.",confirm:"Delete",danger:!0})&&(await ce(`/api/ventures/${a}`),k("/studio/venture",{replace:!0}))},[a]),T=async(e,m)=>{try{o(await oe(`/api/ventures/${a}/tasks/${e.id}`,m)),P("toggle")}catch(v){H(v)}};if(i)return s`<${f} icon="circle-alert" title="Venture not found">${i.message}</${f}>`;if(!h)return s`<div class="skeleton" style="height:60vh" />`;const t=h,l=t.runId?d[t.runId]:null,w=l&&de(l),u=t.forecast,x=t.metrics||[],F=x.map(e=>e.views??e.visitors??e.installs??0),_=x.map(e=>e.revenue??0),[X,Z]=Q[t.status]||[t.status,"circle"],I=t.reviews?.[t.reviews.length-1],ee=[["overview","Overview","gauge"],["plan","Plan","compass"],["research","Research","telescope"],["metrics","Metrics","chart-line"],["reviews","Reviews","brain"]];return s`<div class="col gap-l">
    <div class="glass pad-l edge col gap-s">
      <div class="row between"><${$} icon=${Z} kind=${t.status==="live"?"live":"accent"}>${X}</${$}><span class="tiny faint">started ${B(t.createdAt)}</span></div>
      <h1 style="margin-top:6px">${t.name}</h1>
      ${t.plan?.tagline?s`<p class="muted">${t.plan.tagline}</p>`:null}
      ${w?s`<button type="button" class="item mt" onClick=${()=>k(`/run/${l.id}`)}>
        <div class="mascot-slot"><${ie} run=${l} /></div>
        <span class="grow" style="min-width:0"><b class="small">${ne[l.core]||"Working"}</b><span class="tiny faint ellipsis" style="display:block">${l.stages?.find(e=>e.status==="running")?.label||l.title}</span></span>
        <${R} name="chevron-right" size="s" /></button>`:null}
    </div>

    <div class="tabs">${ee.map(([e,m,v])=>s`<button type="button" key=${e} class=${y===e?"on":""} onClick=${()=>{P("tap"),g(e)}}><${R} name=${v} size="s" />${m}</button>`)}</div>

    ${y==="overview"?s`<div class="col gap-l">
      ${u?s`<section class="col gap">
        <div class="stats">
          <${M} label="Earned · last 30 days" value=${b(u.actual30||0)} trend=${_.length>1?_:null} sub=${x.length?`${x.length} day${x.length===1?"":"s"} of data`:"No revenue recorded yet"} />
          <${M} label="Projected · next 30 days" value=${b(u.next30.base)} sub=${`${b(u.next30.low)} \u2013 ${b(u.next30.high)}`} />
          <${M} label="Projected · 90 days" value=${b(u.next90.base)} sub=${`${b(u.next90.low)} \u2013 ${b(u.next90.high)}`} />
          <${M} label="Daily growth" value=${`${(u.dailyGrowth*100).toFixed(1)}%`} trend=${F.length>1?F:null} sub=${`quality \xD7${u.quality} \xB7 RPM ${b(u.effectiveRpm)}`} />
        </div>
        <div class="glass pad-l col gap-s">
          <div class="section-head"><h3>Projected cumulative revenue</h3><${$}>${u.basis==="metrics"?"From your metrics":"From plan targets"}</${$}></div>
          <${le} forecast=${u} />
          <p class="tiny faint">${u.note} Growth is fitted on recent traffic and adjusted by CTR and retention against the plan’s targets.</p>
        </div>
      </section>`:null}

      ${t.builds?.length?s`<section class="glass pad-l">
        <div class="section-head"><h3>What the studio built</h3><span class="tiny faint">${t.builds.length} builds</span></div>
        <div class="list">${t.builds.map((e,m)=>{const v=p.find(se=>se.id===e.projectId),A=e.runId?d[e.runId]:null;return s`<button type="button" class="item" key=${m} onClick=${()=>k(v?`/projects/${v.id}`:A?`/run/${A.id}`:`/ideas/${e.ideaId}`)}>
            <span class="t-ic"><${R} name=${e.hub?"layout-dashboard":J[e.mode]?.icon||"box"} /></span>
            <span class="grow" style="min-width:0"><b class="small ellipsis" style="display:block">${e.title}</b><span class="tiny faint">${e.role} · ${e.hub?"Command Center":J[e.mode]?.label}</span></span>
            <${$} kind=${v?.status==="ready"?"ok":v?.status==="failed"?"bad":""}>${v?v.status==="ready"?`v${v.currentVersion}`:v.status:A?A.status:"queued"}</${$}>
          </button>`})}</div>
      </section>`:null}

      ${t.launch?.length?s`<section class="glass pad-l">
        <div class="section-head"><h3>Launch checklist</h3><span class="tiny faint">${t.launch.filter(e=>e.done).length}/${t.launch.length} done</span></div>
        ${t.launch.map(e=>s`<div class="setting" key=${e.id}>
          <button type="button" class=${`check ${e.done?"on":""}`} aria-label=${e.done?"Mark not done":"Mark done"} onClick=${()=>T(e,{done:!e.done})}>${e.done?s`<${R} name="check" size="s" />`:null}</button>
          <div class="grow" style="min-width:0"><div class=${`small ${e.done?"faint":""}`} style=${e.done?"text-decoration:line-through":""}>${e.task}</div>
            <div class="tiny faint">${e.owner==="you"?"You":"Studio"}${e.approval?e.approvedAt?" \xB7 approved":" \xB7 needs your approval":""}</div></div>
          ${e.approval&&!e.approvedAt?s`<${r} size="sm" icon="check-check" onClick=${()=>T(e,{approved:!0})}>Approve</${r}>`:null}
        </div>`)}
      </section>`:null}

      <div class="row gap-s">
        <${r} block icon="brain" busy=${C} disabled=${!t.plan} onClick=${c}>Run management review</${r}>
        <${G} icon="trash-2" title="Delete venture" onClick=${D} />
      </div>
    </div>`:null}

    ${y==="plan"?t.plan?s`<div class="col gap-l">
      <section class="glass pad-l"><div class="caps mb">Thesis</div><p>${t.plan.thesis}</p>
        <div class="row wrap gap-s mt"><${$} icon=${q[t.plan.vehicle]}>${t.plan.vehicle}</${$}>${t.chosen?s`<${$} kind="accent">Opportunity score ${t.chosen.score}</${$}>`:null}</div></section>
      ${t.plan.kpis?.length?s`<section class="glass pad-l"><div class="section-head"><h3>30-day targets</h3></div>
        <div class="stats">${t.plan.kpis.map(e=>s`<${M} key=${e.name} label=${e.name} value=${e.target30d<1&&e.target30d>0?O(e.target30d):K(e.target30d)} />`)}</div></section>`:null}
      ${t.plan.revenue?s`<section class="glass pad-l"><div class="section-head"><h3>Revenue model</h3></div>
        ${(t.plan.revenue.streams||[]).map(e=>s`<div class="setting" key=${e.name}><div class="grow"><b class="small">${e.name}</b><div class="tiny faint">${e.assumption}</div></div><${$}>${e.type.replace("_"," ")}</${$}></div>`)}
        <dl class="kv mt">${t.plan.revenue.rpm?s`<dt>RPM</dt><dd>${b(t.plan.revenue.rpm)} per 1,000 views</dd>`:null}${t.plan.revenue.conversion?s`<dt>Conversion</dt><dd>${O(t.plan.revenue.conversion)}</dd>`:null}${t.plan.revenue.arpu?s`<dt>ARPU</dt><dd>${b(t.plan.revenue.arpu)} / month</dd>`:null}</dl></section>`:null}
      ${t.plan.contentPlan?.length?s`<section class="glass pad-l"><div class="section-head"><h3>Content & release plan</h3></div>
        ${t.plan.contentPlan.map((e,m)=>s`<div class="setting" key=${m}><div class="grow"><b class="small">${e.title}</b><div class="tiny faint">${e.format} · ${e.cadence}</div><div class="tiny muted">Hook: ${e.hook}</div></div></div>`)}</section>`:null}
      ${t.plan.connectors?.length?s`<section class="glass pad-l"><div class="section-head"><h3>Official connectors</h3><${r} size="sm" kind="ghost" icon="plug" onClick=${()=>k("/studio/connections")}>Connect</${r}></div>
        ${t.plan.connectors.map(e=>s`<div class="setting" key=${e.id}><div class="grow"><b class="small">${e.official||e.id}</b><div class="tiny faint">${e.purpose}</div></div></div>`)}</section>`:null}
    </div>`:s`<${f} icon="compass" title="Planning…">The strategist writes the plan right after research.</${f}>`:null}

    ${y==="research"?t.research?s`<div class="col gap-l">
      <section class="glass pad-l"><div class="caps mb">Market summary</div><p class="small">${t.research.summary}</p></section>
      <section class="glass pad-l"><div class="section-head"><h3>Opportunities</h3></div>
        ${[...t.research.opportunities||[]].sort((e,m)=>m.score-e.score).map(e=>s`<div class="col gap-s" style="padding:10px 0;border-bottom:1px solid var(--line)" key=${e.title}>
          <div class="row between"><b class="small">${e.title}</b><span class="small mono">${e.score}</span></div>
          <div class="bar"><i style=${`width:${Math.max(4,Math.min(100,e.score))}%`} /></div>
          <div class="tiny muted">${e.why}</div><div class="tiny faint">${e.vehicle} · ${e.revenueModel} · difficulty ${e.difficulty}/10</div></div>`)}</section>
      ${t.research.trends?.length?s`<section class="glass pad-l"><div class="section-head"><h3>Trends</h3></div>
        ${t.research.trends.map(e=>s`<div class="setting" key=${e.name}><div class="grow"><b class="small">${e.name}</b><div class="tiny faint">${e.evidence}</div></div><${$} kind=${e.momentum==="rising"?"ok":e.momentum==="declining"?"bad":""}>${e.momentum}</${$}></div>`)}</section>`:null}
      ${t.research.competitors?.length?s`<section class="glass pad-l"><div class="section-head"><h3>Competitors & gaps</h3></div>
        ${t.research.competitors.map(e=>s`<div class="setting" key=${e.name}><div class="grow"><b class="small">${e.name}</b><div class="tiny faint">Strength: ${e.strength}</div><div class="tiny" style="margin-top:2px">Gap · ${e.gap}</div></div></div>`)}</section>`:null}
      ${t.research.formats?.length?s`<section class="glass pad-l"><div class="section-head"><h3>High-retention formats</h3></div><div class="row wrap gap-s">${t.research.formats.map(e=>s`<${$} key=${e}>${e}</${$}>`)}</div></section>`:null}
      ${t.research.sources?.length?s`<section class="glass pad-l"><div class="section-head"><h3>Sources</h3></div>
        ${t.research.sources.slice(0,20).map((e,m)=>s`<a class="tiny" style="display:block;padding:4px 0" key=${m} href=${e.url} target="_blank" rel="noopener noreferrer">${e.title||e.url}</a>`)}</section>`:null}
    </div>`:s`<${f} icon="telescope" title="Researching…">Research agents are analyzing demand, trends and competitor gaps.</${f}>`:null}

    ${y==="metrics"?s`<div class="col gap-l">
      <section class="glass pad-l"><${ue} venture=${t} onSaved=${e=>o({...e,forecast:e.forecast})} /></section>
      <section class="glass pad-l"><div class="section-head"><h3>Recorded metrics</h3></div><${ve} rows=${x} /></section>
    </div>`:null}

    ${y==="reviews"?s`<div class="col gap-l">
      ${I?s`<section class="glass pad-l"><div class="section-head"><h3>Latest review</h3><span class="tiny faint">${B(I.at)}</span></div>
        <${W} text=${I.text} />
        ${I.actions?.length?s`<div class="caps mt-l mb">Proposed project changes</div>${I.actions.map((e,m)=>s`<div class="setting" key=${m}>
          <div class="grow small">${e.instruction}</div>
          <${r} size="sm" icon="wand-sparkles" onClick=${async()=>{try{const v=await j(`/api/projects/${e.projectId}/iterate`,{instruction:e.instruction});k(`/run/${V(v)}`)}catch(v){H(v)}}}>Apply</${r}></div>`)}`:null}
      </section>`:s`<${f} icon="brain" title="No reviews yet">The venture manager reviews performance weekly once metrics arrive — or run one now.</${f}>`}
      <${r} block icon="brain" busy=${C} disabled=${!t.plan} onClick=${c}>Run management review now</${r}>
      ${(t.reviews||[]).length>1?s`<details class="glass pad"><summary class="caps" style="cursor:pointer">Earlier reviews (${t.reviews.length-1})</summary>
        ${t.reviews.slice(0,-1).reverse().map((e,m)=>s`<div key=${m} class="mt"><div class="tiny faint mb">${B(e.at)}</div><${W} text=${e.text} /></div>`)}</details>`:null}
    </div>`:null}
  </div>`}function Pe({id:a}){const[h,{reload:i}]=E(()=>a?Promise.resolve(null):N("/api/ventures"),[a]);U("venture",()=>{a||i()},[a]);const[n,o]=S(!1),d=h?.ventures||[];return s`<div class="view">
    <div class="topbar"><${G} icon="arrow-left" title="Back" onClick=${()=>re(a?"/studio/venture":"/studio")} /><h1 class="grow">${a?"Venture":"Venture Builder"}</h1>
      ${!a&&d.length&&!n?s`<${r} size="sm" kind="primary" icon="plus" onClick=${()=>o(!0)}>New</${r}>`:null}</div>
    ${a?s`<${me} id=${a} />`:s`<div class="col gap-l">
      ${!d.length||n?s`<div class="col gap">
        <p class="small muted">No idea needed. Tell the studio how you want to work — it researches the market, picks the strongest opportunity, builds the product and the operations hub, and keeps managing it with live metrics.</p>
        <${pe} onDone=${p=>k(`/run/${V(p)}`)} />
      </div>`:null}
      ${d.length?s`<section class="section"><div class="section-head"><h3>Your ventures</h3></div>
        <div class="list">${d.map(p=>s`<${$e} key=${p.id} v=${p} />`)}</div></section>`:null}
    </div>`}
  </div>`}export{Pe as Venture};
