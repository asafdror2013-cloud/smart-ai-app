import{useEffect as F,useMemo as ee,useState as k}from"preact/hooks";import{html as s,Emblem as B,Icon as U,IconButton as C,Button as d,Badge as g,Chip as z,Segmented as G,Field as h,Switch as L,Empty as I,Sheet as J,useAsync as A,useAction as w,toast as N,toastError as E,confirmDialog as q}from"../ui/kit.js";import{get as S,post as R,put as X,patch as K,del as O,download as se}from"../lib/api.js";import{useStore as Y,setState as H}from"../lib/store.js";import{navigate as j,back as D}from"../lib/router.js";import{useStudioEvent as W}from"../lib/live.js";import{MODES as Q,timeAgo as T,copyText as Z,compact as ae,duration as te}from"../lib/util.js";import{fx as P}from"../lib/sound.js";const oe={http:"globe",ai:"brain-circuit",extract:"scan-line",transform:"shuffle",condition:"split",map:"repeat",delay:"hourglass",eco:"network",notify:"bell-ring",hub:"layout-dashboard",log:"notebook-pen"},ie={success:"ok",failed:"bad",approval:"warn",running:"live",queued:"",cancelled:"",rejected:"bad",interrupted:"warn"};function ne({a:e}){const[a,o]=w(async $=>{await R(`/api/automations/${e.id}/active`,{active:$}),P("toggle")},[e.id]);return s`<div class="item" role="button" tabindex="0" onClick=${()=>j(`/studio/automations/${e.id}`)}>
    <${B} icon=${e.running?"loader-circle":"workflow"} size="m" />
    <span class="grow" style="min-width:0"><b class="small ellipsis" style="display:block">${e.name}</b>
      <span class="tiny faint ellipsis" style="display:block">${e.triggerLabel} · ${e.stats?.runs||0} runs${e.stats?.failed?` \xB7 ${e.stats.failed} failed`:""}</span></span>
    ${e.approved?s`<span onClick=${$=>$.stopPropagation()}><${L} on=${e.active} onChange=${a} label=${e.active?"On":"Off"} /></span>`:s`<${g} kind="warn" icon="shield-alert">Needs approval</${g}>`}
    ${o?s`<span class="spinner" />`:null}
  </div>`}function le({run:e,automation:a,onChange:o}){const[$,u]=k(e.status==="approval"||e.status==="running"),[p,i]=w(async(t,m=!1)=>{await R(`/api/autoruns/${e.id}/decide`,{approve:t,trust:m}),P(t?"success":"close"),o?.()},[e.id]);return s`<div class="glass pad">
    <button type="button" class="row gap-s" style="width:100%;background:none;border:0;color:inherit;cursor:pointer;padding:0;text-align:left" onClick=${()=>u(!$)}>
      <${g} kind=${ie[e.status]||""}>${e.status==="approval"?"waiting for you":e.status}</${g}>
      <span class="small grow">${e.dryRun?"Dry run":e.trigger}</span>
      <span class="tiny faint">${T(e.startedAt)}${e.endedAt?` \xB7 ${te(new Date(e.endedAt)-new Date(e.startedAt))}`:""}</span>
      <${U} name=${$?"chevron-up":"chevron-down"} size="s" />
    </button>
    ${$?s`<div class="col gap-s mt">
      ${(e.steps||[]).map(t=>s`<div class="row gap-s small" key=${t.id+t.startedAt} style="align-items:flex-start">
        <${U} name=${t.status==="success"?"circle-check":t.status==="failed"?"circle-x":t.status==="running"?"loader-circle":t.status==="simulated"?"flask-conical":"circle"} size="s" class=${t.status==="success"?"ok":t.status==="failed"?"bad":""} />
        <div class="grow" style="min-width:0"><div>${t.name} <span class="tiny faint">${t.kind}${t.ms!=null?` \xB7 ${t.ms} ms`:""}</span></div>
          ${t.error?s`<div class="tiny bad">${t.error}</div>`:t.preview?s`<pre class="tiny faint" style="white-space:pre-wrap;margin:2px 0 0;max-height:96px;overflow:auto">${t.preview}</pre>`:null}</div>
      </div>`)}
      ${e.status==="approval"&&e.pending?s`<div class="glass pad col gap-s" style="border-color:color-mix(in srgb,var(--warn) 45%,transparent)">
        <b class="small">Next step needs your OK: ${e.pending.name}</b>
        <pre class="code-area tiny" style="min-height:0;max-height:180px;overflow:auto;white-space:pre-wrap">${e.pending.preview}</pre>
        <div class="row gap-s wrap"><${d} size="sm" kind="danger" icon="x" disabled=${i} onClick=${()=>p(!1)}>Decline</${d}><span class="grow" />
          <${d} size="sm" icon="shield-check" disabled=${i} onClick=${()=>p(!0,!0)}>Approve & always trust</${d}>
          <${d} size="sm" kind="primary" icon="check" busy=${i} onClick=${()=>p(!0)}>Approve once</${d}></div>
      </div>`:null}
      ${e.status==="running"?s`<div class="row"><span class="grow" /><${d} size="sm" icon="square" onClick=${()=>R(`/api/autoruns/${a.id}/cancel`,{}).catch(E)}>Stop</${d}></div>`:null}
      ${e.error?s`<p class="tiny bad">${e.error}</p>`:e.note?s`<p class="tiny faint">${e.note}</p>`:null}
    </div>`:null}
  </div>`}function re({a:e,onSaved:a}){const[o,$]=k({type:e.trigger?.type||"manual",cron:e.trigger?.cron||"0 9 * * *",topic:e.trigger?.topic||"",timezone:e.trigger?.timezone||Intl.DateTimeFormat().resolvedOptions().timeZone}),[u,p]=w(async()=>{const i=await K(`/api/automations/${e.id}`,{trigger:o});N(i.approved?"Trigger saved":"Trigger saved \u2014 approve the worker again to switch it on",{kind:"success"}),a(i)},[o]);return s`<div class="col gap">
    <${G} value=${o.type} onChange=${i=>$({...o,type:i})} options=${[{value:"manual",label:"Manual",icon:"mouse-pointer-click"},{value:"cron",label:"Schedule",icon:"calendar-clock"},{value:"webhook",label:"Webhook",icon:"webhook"},{value:"eco",label:"App event",icon:"network"}]} />
    ${o.type==="cron"?s`<div class="grid-2"><${h} label="Cron (min hour day month weekday)"><input class="input mono" value=${o.cron} onInput=${i=>$({...o,cron:i.target.value})} /></${h}>
      <${h} label="Time zone"><input class="input" value=${o.timezone} onInput=${i=>$({...o,timezone:i.target.value})} /></${h}></div>
      <div class="chips">${[["Every morning 9:00","0 9 * * *"],["Hourly","0 * * * *"],["Weekdays 8:30","30 8 * * 1-5"],["Every 15 min","*/15 * * * *"],["Mondays 10:00","0 10 * * 1"]].map(([i,t])=>s`<${z} key=${t} on=${o.cron===t} onClick=${()=>$({...o,cron:t})}>${i}</${z}>`)}</div>`:null}
    ${o.type==="eco"?s`<${h} label="Topic (e.g. hub:my-shop:orders)"><input class="input mono" value=${o.topic} onInput=${i=>$({...o,topic:i.target.value})} /></${h}>`:null}
    ${o.type==="webhook"&&e.webhookPath?s`<div class="row gap-s"><code class="small mono grow ellipsis">${location.origin}${e.webhookPath}</code><${C} icon="copy" title="Copy" onClick=${()=>Z(`${location.origin}${e.webhookPath}`).then(()=>N("Webhook URL copied"))} /></div>
      <p class="tiny faint">POST JSON to this secret URL to start the worker; the body becomes its payload. Keep it private.</p>`:null}
    <div class="row"><span class="grow" /><${d} kind="primary" icon="save" busy=${p} onClick=${u}>Save trigger</${d}></div>
  </div>`}function ce({id:e}){const[a,{error:o,reload:$,set:u}]=A(()=>S(`/api/automations/${e}`),[e]),[p,i]=k(null);W("autorun",r=>{r.automationId===e&&$()},[e]),W("automation",r=>{r.id===e&&$()},[e]),F(()=>{a&&!p&&i({...a.values||{}})},[a]);const[t,m]=w(async r=>{const l=await R(`/api/automations/${e}/approve`,{approve:r});u({...a,...l}),P(r?"success":"close")},[a]),[y]=w(async r=>{const l=await R(`/api/automations/${e}/active`,{active:r});u({...a,...l}),P("toggle")},[a]),[f,n]=w(async r=>{await R(`/api/automations/${e}/run`,{test:r}),N(r?"Dry run started \u2014 external calls are simulated":"Worker started",{kind:"success"}),setTimeout($,400)},[e]),[c,x]=w(async()=>{const r=await K(`/api/automations/${e}`,{values:p});u({...a,...r}),N("Saved",{kind:"success"})},[p]),[_]=w(async(r,l)=>{const v=new Set(a.trustedSteps||[]);l?v.add(r):v.delete(r);const b=await K(`/api/automations/${e}`,{trustedSteps:[...v]});u({...a,...b})},[a]),M=r=>se(`/api/automations/${e}/export/${r}`,{},`${a.slug||"worker"}-${r}.zip`,{method:"GET"}).then(l=>N(`Saved ${l}`,{kind:"success"}),l=>{l.quiet||E(l)}),[V]=w(async()=>{await q({title:`Delete ${a.name}?`,message:"Stops the worker and removes its run history.",confirm:"Delete",danger:!0})&&(await O(`/api/automations/${e}`),j("/studio/automations",{replace:!0}))},[a]);return o?s`<${I} icon="circle-alert" title="Worker not found">${o.message}</${I}>`:a?s`<div class="col gap-l">
    <section class="glass pad-l edge col gap-s">
      <div class="row between"><${g} kind=${a.approved?"ok":"warn"} icon=${a.approved?"shield-check":"shield-alert"}>${a.approved?"Approved":"Not approved"}</${g}>
        ${a.approved?s`<${L} on=${a.active} onChange=${y} label=${a.active?"Running on its trigger":"Off"} />`:null}</div>
      <h2 style="margin-top:6px">${a.name}</h2>
      <p class="small muted">${a.description}</p>
      <div class="row wrap gap-s"><${g} icon="clock">${a.triggerLabel}</${g}><${g}>${a.stats?.runs||0} runs · ${a.stats?.success||0} ok · ${a.stats?.failed||0} failed</${g}>
        ${a.projectId?s`<${d} size="sm" kind="ghost" icon="layout-dashboard" onClick=${()=>j(`/projects/${a.projectId}`)}>Control panel app</${d}>`:null}</div>
      <div class="row gap-s mt">
        <${d} icon="flask-conical" busy=${n} disabled=${a.running} onClick=${()=>f(!0)}>Dry run</${d}>
        <${d} kind="primary" icon="play" disabled=${!a.approved||a.running||n} onClick=${()=>f(!1)}>Run now</${d}>
      </div>
    </section>

    ${a.approved?null:s`<section class="glass pad-l col gap" style="border-color:color-mix(in srgb,var(--warn) 40%,transparent)">
      <h3>Review before it can run on its own</h3>
      <p class="small muted">Check every step and connection below. Steps marked <b>asks first</b> always pause for your OK unless you trust them. Changing the trigger or steps requires approving again.</p>
      ${a.safety?.length?s`<ul class="small" style="padding-left:18px;margin:0">${a.safety.map(r=>s`<li key=${r}>${r}</li>`)}</ul>`:null}
      <div class="row"><span class="grow" /><${d} kind="primary" icon="shield-check" busy=${m} onClick=${()=>t(!0)}>Approve this worker</${d}></div>
    </section>`}

    <section class="glass pad-l">
      <div class="section-head"><h3>Steps</h3><span class="tiny faint">${a.steps?.length||0}</span></div>
      ${(a.steps||[]).map((r,l)=>s`<div class="setting" key=${r.id}>
        <${B} icon=${oe[r.kind]||"circle"} size="m" />
        <div class="grow" style="min-width:0"><b class="small">${l+1}. ${r.name}</b><div class="tiny faint">${r.kind}${r.needsApproval?" \xB7 asks first":""}</div></div>
        ${r.needsApproval?s`<${L} on=${(a.trustedSteps||[]).includes(r.id)} onChange=${v=>_(r.id,v)} label="Trusted" />`:null}
      </div>`)}
    </section>

    ${a.inputs?.length&&p?s`<section class="glass pad-l col gap">
      <div class="section-head"><h3>Settings</h3></div>
      ${a.inputs.map(r=>s`<${h} key=${r.key} label=${r.label||r.key}><input class="input" placeholder=${r.example||""} value=${p[r.key]??""} onInput=${l=>i({...p,[r.key]:l.target.value})} /></${h}>`)}
      <div class="row"><span class="grow" /><${d} kind="primary" icon="save" busy=${x} onClick=${c}>Save settings</${d}></div>
    </section>`:null}

    <section class="glass pad-l"><div class="section-head"><h3>Trigger</h3></div><${re} a=${a} onSaved=${r=>u({...a,...r})} /></section>

    ${a.connectors?.length?s`<section class="glass pad-l">
      <div class="section-head"><h3>Connections</h3><${d} size="sm" kind="ghost" icon="plug" onClick=${()=>j("/studio/connections")}>Manage</${d}></div>
      ${a.connectors.map(r=>s`<div class="setting" key=${r.id}><div class="grow"><b class="small">${r.label}</b>${r.purpose?s`<div class="tiny faint">${r.purpose}</div>`:null}</div>
        <${g} kind=${r.connected?"ok":"warn"}>${r.connected?"Connected":"Add key"}</${g}></div>`)}
    </section>`:null}

    <section class="col gap-s">
      <div class="section-head"><h3>Runs</h3></div>
      ${a.runs?.length?a.runs.map(r=>s`<${le} key=${r.id} run=${r} automation=${a} onChange=${$} />`):s`<p class="small muted">No runs yet. Start with a dry run — external calls are simulated.</p>`}
    </section>

    <section class="glass pad-l">
      <div class="section-head"><h3>Export</h3></div>
      <p class="tiny faint mb">Run it anywhere as a standalone worker (Node.js or Python with LangChain-style steps, webhook server and cron).</p>
      <div class="row gap-s wrap">
        <${d} icon="download" onClick=${()=>M("node")}>Node.js</${d}>
        <${d} icon="download" onClick=${()=>M("python")}>Python</${d}>
        <span class="grow" />
        ${a.approved?s`<${d} kind="ghost" icon="shield-alert" onClick=${()=>t(!1)}>Revoke approval</${d}>`:null}
        <${d} kind="danger" icon="trash-2" onClick=${V}>Delete</${d}>
      </div>
    </section>
  </div>`:s`<div class="skeleton" style="height:50vh" />`}function fe({id:e}){const[a,{reload:o}]=A(()=>e?Promise.resolve(null):S("/api/automations"),[e]);W("automation",()=>{e||o()},[e]),W("automation:removed",()=>{e||o()},[e]);const $=a?.automations||[];return s`<div class="view">
    <div class="topbar"><${C} icon="arrow-left" title="Back" onClick=${()=>D(e?"/studio/automations":"/studio")} /><h1>${e?"Worker":"Automations"}</h1></div>
    ${e?s`<${ce} id=${e} />`:s`<div class="col gap-l">
      <p class="small muted">Digital workers built by the Automation & Agent model. They run on a schedule, a webhook or an event from your apps; anything that touches the outside world waits for your approval.</p>
      ${$.length?s`<div class="list">${$.map(u=>s`<${ne} key=${u.id} a=${u} />`)}</div>`:s`<${I} icon="workflow" title="No workers yet" action=${s`<${d} kind="primary" icon="plus" onClick=${()=>{H({mode:"automation"}),j("/?capture=text")}}>Describe a worker</${d}>`}>
            Capture an idea in the Automation model — e.g. “every morning, summarize new orders from my shop and post them to Slack”.</${I}>`}
    </div>`}
  </div>`}function de({initial:e,catalog:a,projects:o,onClose:$}){const u=a[e.preset]?e.preset:"custom",p=a[u]||{},[i,t]=k({id:e.id||(u!=="custom"?u:""),label:e.label||p.label||"",baseUrl:e.baseUrl??p.baseUrl??"",auth:e.auth||p.auth||"bearer",authName:e.authName??p.authName??"",username:e.username||"",secret:"",grants:e.grants||["*"],allowPrivate:!!e.allowPrivate,headers:JSON.stringify(e.headers||p.headers||{},null,0)==="{}"?"":JSON.stringify(e.headers||p.headers||{})}),m=c=>t(x=>({...x,...c})),[y,f]=w(async()=>{let c;if(i.headers.trim())try{c=JSON.parse(i.headers)}catch{throw new Error('Headers must be valid JSON, e.g. {"X-Team": "abc"}')}await X("/api/connections",{...i,preset:u,headers:c,secret:i.secret||void 0}),P("success"),N("Connection saved \u2014 the key stays on this computer",{kind:"success"}),$(!0)},[i]),n=i.grants.includes("*");return s`<${J} title=${e.id?`Edit ${i.label}`:`Connect ${p.label||"an API"}`} icon="plug-zap" tall onClose=${()=>$(!1)}
    footer=${s`<div class="row"><span class="grow" /><${d} kind="primary" icon="save" busy=${f} onClick=${y}>Save connection</${d}></div>`}>
    <div class="col gap">
      ${p.note?s`<p class="small muted">${p.note}</p>`:null}
      ${p.docs?s`<a class="tiny" href=${p.docs} target="_blank" rel="noopener noreferrer">API documentation ↗</a>`:null}
      <div class="grid-2"><${h} label="Id"><input class="input mono" value=${i.id} disabled=${!!e.id} onInput=${c=>m({id:c.target.value.toLowerCase()})} /></${h}>
        <${h} label="Name"><input class="input" value=${i.label} onInput=${c=>m({label:c.target.value})} /></${h}></div>
      ${i.auth!=="url"?s`<${h} label="Base URL"><input class="input mono" value=${i.baseUrl} placeholder="https://api.example.com/v1" onInput=${c=>m({baseUrl:c.target.value})} /></${h}>`:null}
      <${h} label="Authentication"><select class="select" value=${i.auth} onChange=${c=>m({auth:c.target.value})}>
        ${[["bearer","Bearer token"],["header","API key header"],["query","API key in query"],["basic","Username + password"],["path","Token in path"],["url","Secret webhook URL"],["none","None"]].map(([c,x])=>s`<option key=${c} value=${c}>${x}</option>`)}</select></${h}>
      ${["header","query"].includes(i.auth)?s`<${h} label=${i.auth==="header"?"Header name":"Query parameter"}><input class="input mono" value=${i.authName} onInput=${c=>m({authName:c.target.value})} /></${h}>`:null}
      ${i.auth==="basic"?s`<${h} label="Username"><input class="input" value=${i.username} onInput=${c=>m({username:c.target.value})} /></${h}>`:null}
      ${i.auth!=="none"?s`<${h} label=${i.auth==="url"?"Webhook URL":i.auth==="basic"?"Password":"Secret / API key"} hint=${e.hasSecret?`Saved: ${e.secret} \u2014 leave empty to keep it`:"Stored only in this studio, never sent to apps or the browser again"}>
        <input class="input mono" type="password" autocomplete="off" value=${i.secret} onInput=${c=>m({secret:c.target.value})} /></${h}>`:null}
      <${h} label="Extra headers (JSON)"><input class="input mono" value=${i.headers} placeholder='{"X-Team": "abc"}' onInput=${c=>m({headers:c.target.value})} /></${h}>
      <div class="setting"><div class="grow"><b class="small">All my apps may use it</b><div class="tiny faint">Apps call it through the studio proxy; the key never reaches them</div></div>
        <${L} on=${n} onChange=${c=>m({grants:c?["*"]:[]})} /></div>
      ${n?null:s`<div class="chips">${o.map(c=>s`<${z} key=${c.id} on=${i.grants.includes(c.id)} onClick=${()=>m({grants:i.grants.includes(c.id)?i.grants.filter(x=>x!==c.id):[...i.grants,c.id]})}>${c.name}</${z}>`)}</div>`}
      <div class="setting"><div class="grow"><b class="small">Allow local network address</b><div class="tiny faint">Only for services on your own network (http allowed)</div></div><${L} on=${i.allowPrivate} onChange=${c=>m({allowPrivate:c})} /></div>
    </div>
  </${J}>`}function Ce(){const[e,{reload:a}]=A(()=>S("/api/connections"),[]),o=Y(n=>n.projects),[$,u]=k(null),[p,i]=k(""),t=e?.connectors||[],m=e?.catalog||{},y=async n=>{i(n.id);try{const c=await R(`/api/connections/${n.id}/test`,{});N(c.note,{kind:c.ok?"success":"error"})}catch(c){E(c)}finally{i("")}},f=async n=>{await q({title:`Remove ${n.label}?`,message:"Apps and workers that use it will stop reaching this service.",confirm:"Remove",danger:!0})&&(await O(`/api/connections/${n.id}`).catch(E),a())};return s`<div class="view">
    <div class="topbar"><${C} icon="arrow-left" title="Back" onClick=${()=>D("/studio")} /><h1>Connections</h1></div>
    <p class="small muted mb">API keys for the services your apps, hubs and workers use. Keys live only in this studio (data/secrets.json); generated apps call services through the studio’s secure edge proxy, so no key ever ships inside an app.</p>
    ${t.length?s`<section class="section" style="margin-top:8px"><div class="section-head"><h3>Connected</h3></div>
      <div class="list">${t.map(n=>s`<div class="glass pad row gap" key=${n.id}>
        <${B} icon="plug" size="m" />
        <div class="grow" style="min-width:0"><b class="small">${n.label}</b><div class="tiny faint ellipsis">${n.baseUrl||n.presetInfo?.label} · ${n.hasSecret?n.secret:"no key"}${n.uses?` \xB7 ${ae(n.uses)} calls`:""}${n.lastUsedAt?` \xB7 used ${T(n.lastUsedAt)}`:""}</div>
          ${n.lastError?s`<div class="tiny bad ellipsis">${n.lastError}</div>`:null}</div>
        <${C} icon="activity" title="Test" disabled=${p===n.id} onClick=${()=>y(n)} />
        <${C} icon="pencil" title="Edit" onClick=${()=>u(n)} />
        <${C} icon="trash-2" title="Remove" onClick=${()=>f(n)} />
      </div>`)}</div></section>`:null}
    <section class="section"><div class="section-head"><h3>Add a connection</h3></div>
      <div class="grid-tiles">${Object.entries(m).map(([n,c])=>s`<button type="button" class="tool glass" key=${n} style="min-height:96px" onClick=${()=>u({preset:n})}>
        <b>${c.label}</b><span class="ellipsis" style="max-width:100%">${t.some(x=>x.preset===n)?"Connected \u2014 add another":c.auth==="url"?"Webhook URL":c.baseUrl?new URL(c.baseUrl).host:"Any https API"}</span></button>`)}</div></section>
    ${$?s`<${de} initial=${$} catalog=${m} projects=${o} onClose=${n=>{u(null),n&&a()}} />`:null}
  </div>`}function xe(){const[e,{reload:a}]=A(()=>S("/api/eco"),[]),[o,$]=k(null),[u,{reload:p}]=A(()=>o?S(`/api/eco/c/${encodeURIComponent(o)}?limit=100`):Promise.resolve(null),[o]);W("eco",()=>a(),[]);const i=async t=>{await O(`/api/eco/c/${encodeURIComponent(o)}/${encodeURIComponent(t.id)}`).catch(E),p(),a()};return s`<div class="view">
    <div class="topbar"><${C} icon="arrow-left" title="Back" onClick=${()=>D("/studio")} /><h1>Ecosystem</h1></div>
    <p class="small muted mb">Cross-app connectivity: your apps, Command Centers and workers publish events and share collections here, so an order in a shop hub can trigger a worker or show up in another app.</p>
    ${e?s`<div class="col gap-l">
      <section class="glass pad-l"><div class="section-head"><h3>Shared collections</h3><span class="tiny faint">${e.collections.length}</span></div>
        ${e.collections.length?e.collections.map(t=>s`<button type="button" class=${`setting ${o===t.name?"on":""}`} style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);color:inherit;cursor:pointer;text-align:left" key=${t.name} onClick=${()=>$(o===t.name?null:t.name)}>
          <div class="grow"><b class="small mono">${t.name}</b><div class="tiny faint">${t.count} records · updated ${T(t.updatedAt)}</div></div><${U} name=${o===t.name?"chevron-up":"chevron-down"} size="s" /></button>`):s`<p class="small muted">No shared data yet. Business hubs and workers write here as they run.</p>`}
        ${o&&u?s`<div class="col gap-s mt">${u.records.length?[...u.records].reverse().map(t=>s`<div class="glass pad row gap-s" key=${t.id} style="align-items:flex-start">
          <pre class="tiny grow" style="white-space:pre-wrap;margin:0;max-height:120px;overflow:auto">${JSON.stringify(Object.fromEntries(Object.entries(t).filter(([m])=>!m.startsWith("_"))),null,1)}</pre>
          <div class="col" style="align-items:flex-end;gap:4px"><span class="tiny faint">${t._from} · ${T(t._at)}</span><${C} icon="trash-2" size="s" title="Delete record" onClick=${()=>i(t)} /></div></div>`):s`<p class="small muted">Empty.</p>`}</div>`:null}
      </section>
      <section class="glass pad-l"><div class="section-head"><h3>Topics</h3></div>
        ${e.topics.length?e.topics.slice(0,30).map(t=>s`<div class="setting" key=${t.topic}><div class="grow" style="min-width:0"><b class="small mono ellipsis" style="display:block" title=${t.topic}>${t.topic}</b><div class="tiny faint ellipsis">from ${t.from.join(", ")}</div></div><span class="tiny faint">${t.count} · ${T(t.last)}</span></div>`):s`<p class="small muted">No events yet.</p>`}
      </section>
      <section class="glass pad-l"><div class="section-head"><h3>Live events</h3></div>
        <div class="log" style="max-height:320px">${e.events.map(t=>s`<div key=${t.id}><span class="faint">${new Date(t.at).toLocaleTimeString()}</span> <b>${t.topic}</b> <span class="faint">← ${t.from}</span> ${JSON.stringify(t.data).slice(0,140)}</div>`)}</div>
      </section>
    </div>`:s`<div class="skeleton" style="height:240px" />`}
  </div>`}function pe({name:e,onBack:a}){const[o,{reload:$}]=A(()=>S(`/api/training/playbooks/${e}`),[e]),[u,p]=k(null);F(()=>{o&&p(o.body)},[o]);const[i,t]=w(async()=>{await X(`/api/training/playbooks/${e}`,{body:u}),P("success"),N("Playbook saved \u2014 every future run of this role uses it",{kind:"success"}),$()},[u]),[m,y]=w(async()=>{await q({title:"Reset to the default playbook?",message:"Your edits to this playbook are removed.",confirm:"Reset",danger:!0})&&(await O(`/api/training/playbooks/${e}`),$())},[e]);return!o||u===null?s`<div class="skeleton" style="height:50vh" />`:s`<div class="col gap">
    <div class="row gap-s"><${C} icon="arrow-left" title="All playbooks" onClick=${a} /><div class="grow" style="min-width:0"><b>${o.title}</b><div class="tiny faint">${o.role}${o.mode?` \xB7 ${o.mode}`:""} · ${o.description}</div></div>
      ${o.modified?s`<${g} kind="accent">edited</${g}>`:null}</div>
    <textarea class="code-area textarea" spellcheck="false" style="min-height:60vh" value=${u} onInput=${f=>p(f.target.value)} />
    <div class="row gap-s">${o.modified?s`<${d} kind="ghost" icon="rotate-ccw" busy=${y} onClick=${m}>Reset to default</${d}>`:null}<span class="grow" />
      <${d} kind="primary" icon="save" busy=${t} disabled=${u===o.body} onClick=${i}>Save playbook</${d}></div>
  </div>`}function Ae({query:e}={}){const[a,o]=k(["playbooks","lessons","roles"].includes(e?.tab)?e.tab:"playbooks"),[$,u]=k(null),[p]=A(()=>S("/api/training/playbooks"),[]),[i,{reload:t}]=A(()=>S("/api/training/lessons"),[]),[m]=A(()=>S("/api/training/roles"),[]),[y,f]=k(""),[n,c]=k("all"),[x,_]=w(async()=>{await R("/api/training/lessons",{text:y,scope:n,source:"studio"}),f(""),P("success"),t()},[y,n]),M=async(l,v)=>{await K(`/api/training/lessons/${l.id}`,v).catch(E),t()},V=async l=>{await O(`/api/training/lessons/${l.id}`).catch(E),t()},r=ee(()=>{const l={Core:[],Apps:[],Games:[],Art:[],Automation:[],Signature:[],"Side Models":[]};for(const v of p?.playbooks||[]){const b=v.name.startsWith("side-")?"Side Models":["dreamer","chamber-critic","synthesizer","simulator","strategist","venture-manager","scanner","format-maker"].includes(v.name)?"Signature":v.mode==="game"||/game|model-standard|sprite/.test(v.name)?"Games":v.mode==="art"||/art|creative/.test(v.name)?"Art":v.mode==="automation"||/automation|operator/.test(v.name)?"Automation":/app|business|judge/.test(v.name)?"Apps":"Core";l[b].push(v)}return Object.entries(l).filter(([,v])=>v.length)},[p]);return s`<div class="view">
    <div class="topbar"><${C} icon="arrow-left" title="Back" onClick=${()=>D("/studio")} /><h1>Training</h1></div>
    <p class="small muted mb">How the AI is “trained” here: every role follows an editable playbook (its rules, standards and method), lessons from your feedback apply to every future build, and QA-verified components feed the library. Edit them and the next run behaves differently.</p>
    <div class="tabs">${[["playbooks","Playbooks","book-open"],["lessons","Lessons","graduation-cap"],["roles","Roles & models","users"]].map(([l,v,b])=>s`<button type="button" key=${l} class=${a===l?"on":""} onClick=${()=>{o(l),u(null)}}><${U} name=${b} size="s" />${v}</button>`)}</div>
    ${a==="playbooks"?$?s`<${pe} name=${$} onBack=${()=>u(null)} />`:s`<div class="col gap-l">
      ${r.map(([l,v])=>s`<section key=${l}><div class="caps mb">${l}</div><div class="list">${v.map(b=>s`<button type="button" class="item" key=${b.name} onClick=${()=>u(b.name)}>
        <span class="grow" style="min-width:0"><b class="small">${b.title}</b><span class="tiny faint ellipsis" style="display:block">${b.description}</span></span>
        ${b.modified?s`<${g} kind="accent">edited</${g}>`:null}<${U} name="chevron-right" size="s" /></button>`)}</div></section>`)}
    </div>`:null}
    ${a==="lessons"?s`<div class="col gap-l">
      <section class="glass pad-l col gap">
        <textarea class="textarea" rows="2" placeholder="e.g. Always add haptic feedback to game buttons on mobile." value=${y} onInput=${l=>f(l.target.value)} />
        <div class="row gap-s wrap"><${G} value=${n} onChange=${c} options=${[{value:"all",label:"All"},...Object.entries(Q).map(([l,v])=>({value:l,label:v.label.replace("Special ","")}))]} />
          <span class="grow" /><${d} kind="primary" icon="plus" busy=${_} disabled=${!y.trim()} onClick=${x}>Add lesson</${d}></div>
      </section>
      ${(i?.lessons||[]).length?s`<div class="list">${[...i.lessons].reverse().map(l=>s`<div class="glass pad row gap" key=${l.id}>
        <div class="grow" style="min-width:0"><div class=${`small ${l.enabled?"":"faint"}`}>${l.text}</div><div class="tiny faint">${l.scope==="all"?"All models":Q[l.scope]?.label||l.scope}${l.source?` \xB7 from ${l.source}`:""} · ${T(l.createdAt)}</div></div>
        <${L} on=${l.enabled} onChange=${v=>M(l,{enabled:v})} /><${C} icon="trash-2" size="s" title="Delete" onClick=${()=>V(l)} /></div>`)}</div>`:s`<${I} icon="graduation-cap" title="No lessons yet">Lessons are short rules learned from your feedback — the AI applies them to every future build.</${I}>`}
    </div>`:null}
    ${a==="roles"?m?s`<div class="col gap-l">
      <div class="list">${Object.entries(m.roles||{}).map(([l,v])=>s`<div class="glass pad" key=${l}>
        <div class="row between"><b class="small">${v.label}</b><${g}>${m.assigned?.[l]?.model||"default model"} · ${m.assigned?.[l]?.effort||v.effort||"auto"}</${g}></div>
        <div class="tiny faint mt">${v.description}</div></div>`)}</div>
      <p class="tiny faint">Choose a provider and model per role in Settings → AI.</p>
      ${m.checklists?s`<section class="glass pad-l"><div class="section-head"><h3>What the Idea Clarifier checks</h3></div>
        ${Object.entries(m.checklists).map(([l,v])=>s`<div key=${l} class="mb"><div class="caps mb">${Q[l]?.label||l}</div><ul class="small" style="padding-left:18px;margin:0">${v.map(b=>s`<li key=${b}>${b}</li>`)}</ul></div>`)}</section>`:null}
    </div>`:s`<div class="skeleton" style="height:40vh" />`:null}
  </div>`}function Se({id:e}){const[a,o]=k(""),[$,{reload:u}]=A(()=>S(`/api/library${a?`?kind=${a}`:""}`),[a]),[p,i]=k(e||null),[t]=A(()=>p?S(`/api/library/${p}`):Promise.resolve(null),[p]),m=$?.components||[],y=[...new Set(m.map(n=>n.kind))],f=async n=>{await q({title:"Remove this component?",message:"Future builds will no longer reuse it.",confirm:"Remove",danger:!0})&&(await O(`/api/library/${n.id}`).catch(E),i(null),u())};return s`<div class="view">
    <div class="topbar"><${C} icon="arrow-left" title="Back" onClick=${()=>D("/studio")} /><h1>Component Library</h1></div>
    <p class="small muted mb">Self-improving: every UI module, physics rig, ModelKit model or connector that passes Auto-QA is saved here as a verified building block, and the architect reuses the best match in future projects.</p>
    <div class="chips mb"><${z} on=${!a} onClick=${()=>o("")}>All</${z}>${y.map(n=>s`<${z} key=${n} on=${a===n} onClick=${()=>o(n)}>${n}</${z}>`)}</div>
    ${m.length?s`<div class="list">${m.map(n=>s`<button type="button" class="item" key=${n.id} onClick=${()=>i(n.id)}>
      <${B} mode=${n.mode} icon="blocks" size="m" />
      <span class="grow" style="min-width:0"><b class="small ellipsis" style="display:block">${n.title}</b><span class="tiny faint ellipsis" style="display:block">${n.kind} · ${n.path} · ${Math.round(n.size/1024)||"<1"}k${n.uses?` \xB7 reused ${n.uses}\xD7`:""}</span></span>
      <${U} name="chevron-right" size="s" /></button>`)}</div>`:s`<${I} icon="blocks" title="The library is empty">Verified components are added automatically after builds pass QA.</${I}>`}
    ${p&&t?s`<${J} title=${t.title} icon="blocks" tall onClose=${()=>i(null)}
        footer=${s`<div class="row"><${d} kind="danger" icon="trash-2" onClick=${()=>f(t)}>Remove</${d}><span class="grow" /><${d} icon="copy" onClick=${()=>Z(t.code).then(()=>N("Code copied"))}>Copy code</${d}></div>`}>
      <p class="small muted">${t.description}</p>
      <p class="tiny faint mt">${t.kind} · ${t.path} · from ${t.mode}${t.purpose&&t.purpose!=="standard"?` (${t.purpose})`:""}</p>
      <pre class="code-area mt" style="min-height:0;max-height:55vh;overflow:auto">${t.code}</pre>
    </${J}>`:null}
  </div>`}const $e={info:"info",success:"circle-check",warn:"triangle-alert",error:"circle-x",action:"bell-ring"};function ue(e=""){return e?(e.startsWith("#")?e.slice(1):e).replace(/^\/automations\//,"/studio/automations/").replace(/^\/ventures\//,"/studio/venture/"):""}function Ie(){const e=Y(o=>o.notices);F(()=>{e.some(o=>!o.read)&&R("/api/notices/read",{ids:"all"}).then(o=>H({notices:o.notices})).catch(()=>{})},[]);const[a]=w(async()=>{const o=await O("/api/notices");H({notices:o.notices})},[]);return s`<div class="view">
    <div class="topbar"><${C} icon="arrow-left" title="Back" onClick=${()=>D("/studio")} /><h1>Notices</h1>
      ${e.length?s`<${d} size="sm" kind="ghost" icon="trash-2" onClick=${a}>Clear</${d}>`:null}</div>
    ${e.length?s`<div class="list">${e.map(o=>s`<button type="button" class="item" key=${o.id} style="align-items:flex-start" disabled=${!o.url} onClick=${()=>o.url&&j(ue(o.url))}>
      <${B} icon=${$e[o.level]||"bell"} size="m" />
      <span class="grow" style="min-width:0"><b class="small" style="display:block">${o.title}</b>${o.body?s`<span class="tiny muted" style="display:block;white-space:pre-wrap">${o.body.slice(0,400)}</span>`:null}
        <span class="tiny faint">${o.source} · ${T(o.at)}</span></span>
      ${o.read?null:s`<span class="dot-mark" />`}
    </button>`)}</div>`:s`<${I} icon="bell" title="All quiet">Finished builds, approvals and venture updates appear here.</${I}>`}
  </div>`}export{fe as Automations,Ce as Connections,xe as Eco,Se as Library,Ie as Notices,Ae as Training,ue as noticeTarget};
