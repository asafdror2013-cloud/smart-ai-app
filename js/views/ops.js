import{useEffect as F,useMemo as ee,useState as b}from"preact/hooks";import{html as s,Icon as f,IconButton as C,Button as d,Badge as g,Chip as z,Segmented as Q,Field as h,Switch as j,Empty as R,Sheet as M,useAsync as I,useAction as k,toast as T,toastError as E,confirmDialog as J}from"../ui/kit.js";import{get as N,post as O,put as G,patch as K,del as P,apiUrl as X}from"../lib/api.js";import{useStore as Y,setState as H}from"../lib/store.js";import{navigate as D,back as B}from"../lib/router.js";import{useStudioEvent as W}from"../lib/live.js";import{MODES as _,timeAgo as U,copyText as Z,compact as se,duration as ae}from"../lib/util.js";import{fx as L}from"../lib/sound.js";const te={http:"globe",ai:"brain-circuit",extract:"scan-line",transform:"shuffle",condition:"split",map:"repeat",delay:"hourglass",eco:"network",notify:"bell-ring",hub:"layout-dashboard",log:"notebook-pen"},oe={success:"ok",failed:"bad",approval:"warn",running:"live",queued:"",cancelled:"",rejected:"bad",interrupted:"warn"};function ie({a:e}){const[a,o]=k(async $=>{await O(`/api/automations/${e.id}/active`,{active:$}),L("toggle")},[e.id]);return s`<div class="item" role="button" tabindex="0" onClick=${()=>D(`/studio/automations/${e.id}`)}>
    <span class="t-ic"><${f} name=${e.running?"loader-circle":"workflow"} /></span>
    <span class="grow" style="min-width:0"><b class="small ellipsis" style="display:block">${e.name}</b>
      <span class="tiny faint ellipsis" style="display:block">${e.triggerLabel} · ${e.stats?.runs||0} runs${e.stats?.failed?` \xB7 ${e.stats.failed} failed`:""}</span></span>
    ${e.approved?s`<span onClick=${$=>$.stopPropagation()}><${j} on=${e.active} onChange=${a} label=${e.active?"On":"Off"} /></span>`:s`<${g} kind="warn" icon="shield-alert">Needs approval</${g}>`}
    ${o?s`<span class="spinner" />`:null}
  </div>`}function ne({run:e,automation:a,onChange:o}){const[$,u]=b(e.status==="approval"||e.status==="running"),[p,i]=k(async(t,v=!1)=>{await O(`/api/autoruns/${e.id}/decide`,{approve:t,trust:v}),L(t?"success":"close"),o?.()},[e.id]);return s`<div class="glass pad">
    <button type="button" class="row gap-s" style="width:100%;background:none;border:0;color:inherit;cursor:pointer;padding:0;text-align:left" onClick=${()=>u(!$)}>
      <${g} kind=${oe[e.status]||""}>${e.status==="approval"?"waiting for you":e.status}</${g}>
      <span class="small grow">${e.dryRun?"Dry run":e.trigger}</span>
      <span class="tiny faint">${U(e.startedAt)}${e.endedAt?` \xB7 ${ae(new Date(e.endedAt)-new Date(e.startedAt))}`:""}</span>
      <${f} name=${$?"chevron-up":"chevron-down"} size="s" />
    </button>
    ${$?s`<div class="col gap-s mt">
      ${(e.steps||[]).map(t=>s`<div class="row gap-s small" key=${t.id+t.startedAt} style="align-items:flex-start">
        <${f} name=${t.status==="success"?"circle-check":t.status==="failed"?"circle-x":t.status==="running"?"loader-circle":t.status==="simulated"?"flask-conical":"circle"} size="s" class=${t.status==="success"?"ok":t.status==="failed"?"bad":""} />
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
      ${e.status==="running"?s`<div class="row"><span class="grow" /><${d} size="sm" icon="square" onClick=${()=>O(`/api/autoruns/${a.id}/cancel`,{}).catch(E)}>Stop</${d}></div>`:null}
      ${e.error?s`<p class="tiny bad">${e.error}</p>`:e.note?s`<p class="tiny faint">${e.note}</p>`:null}
    </div>`:null}
  </div>`}function le({a:e,onSaved:a}){const[o,$]=b({type:e.trigger?.type||"manual",cron:e.trigger?.cron||"0 9 * * *",topic:e.trigger?.topic||"",timezone:e.trigger?.timezone||Intl.DateTimeFormat().resolvedOptions().timeZone}),[u,p]=k(async()=>{const i=await K(`/api/automations/${e.id}`,{trigger:o});T(i.approved?"Trigger saved":"Trigger saved \u2014 approve the worker again to switch it on",{kind:"success"}),a(i)},[o]);return s`<div class="col gap">
    <${Q} value=${o.type} onChange=${i=>$({...o,type:i})} options=${[{value:"manual",label:"Manual",icon:"mouse-pointer-click"},{value:"cron",label:"Schedule",icon:"calendar-clock"},{value:"webhook",label:"Webhook",icon:"webhook"},{value:"eco",label:"App event",icon:"network"}]} />
    ${o.type==="cron"?s`<div class="grid-2"><${h} label="Cron (min hour day month weekday)"><input class="input mono" value=${o.cron} onInput=${i=>$({...o,cron:i.target.value})} /></${h}>
      <${h} label="Time zone"><input class="input" value=${o.timezone} onInput=${i=>$({...o,timezone:i.target.value})} /></${h}></div>
      <div class="chips">${[["Every morning 9:00","0 9 * * *"],["Hourly","0 * * * *"],["Weekdays 8:30","30 8 * * 1-5"],["Every 15 min","*/15 * * * *"],["Mondays 10:00","0 10 * * 1"]].map(([i,t])=>s`<${z} key=${t} on=${o.cron===t} onClick=${()=>$({...o,cron:t})}>${i}</${z}>`)}</div>`:null}
    ${o.type==="eco"?s`<${h} label="Topic (e.g. hub:my-shop:orders)"><input class="input mono" value=${o.topic} onInput=${i=>$({...o,topic:i.target.value})} /></${h}>`:null}
    ${o.type==="webhook"&&e.webhookPath?s`<div class="row gap-s"><code class="small mono grow ellipsis">${location.origin}${e.webhookPath}</code><${C} icon="copy" title="Copy" onClick=${()=>Z(`${location.origin}${e.webhookPath}`).then(()=>T("Webhook URL copied"))} /></div>
      <p class="tiny faint">POST JSON to this secret URL to start the worker; the body becomes its payload. Keep it private.</p>`:null}
    <div class="row"><span class="grow" /><${d} kind="primary" icon="save" busy=${p} onClick=${u}>Save trigger</${d}></div>
  </div>`}function re({id:e}){const[a,{error:o,reload:$,set:u}]=I(()=>N(`/api/automations/${e}`),[e]),[p,i]=b(null);W("autorun",l=>{l.automationId===e&&$()},[e]),W("automation",l=>{l.id===e&&$()},[e]),F(()=>{a&&!p&&i({...a.values||{}})},[a]);const[t,v]=k(async l=>{const S=await O(`/api/automations/${e}/approve`,{approve:l});u({...a,...S}),L(l?"success":"close")},[a]),[y]=k(async l=>{const S=await O(`/api/automations/${e}/active`,{active:l});u({...a,...S}),L("toggle")},[a]),[w,n]=k(async l=>{await O(`/api/automations/${e}/run`,{test:l}),T(l?"Dry run started \u2014 external calls are simulated":"Worker started",{kind:"success"}),setTimeout($,400)},[e]),[r,A]=k(async()=>{const l=await K(`/api/automations/${e}`,{values:p});u({...a,...l}),T("Saved",{kind:"success"})},[p]),[q]=k(async(l,S)=>{const c=new Set(a.trustedSteps||[]);S?c.add(l):c.delete(l);const m=await K(`/api/automations/${e}`,{trustedSteps:[...c]});u({...a,...m})},[a]),[V]=k(async()=>{await J({title:`Delete ${a.name}?`,message:"Stops the worker and removes its run history.",confirm:"Delete",danger:!0})&&(await P(`/api/automations/${e}`),D("/studio/automations",{replace:!0}))},[a]);return o?s`<${R} icon="circle-alert" title="Worker not found">${o.message}</${R}>`:a?s`<div class="col gap-l">
    <section class="glass pad-l edge col gap-s">
      <div class="row between"><${g} kind=${a.approved?"ok":"warn"} icon=${a.approved?"shield-check":"shield-alert"}>${a.approved?"Approved":"Not approved"}</${g}>
        ${a.approved?s`<${j} on=${a.active} onChange=${y} label=${a.active?"Running on its trigger":"Off"} />`:null}</div>
      <h2 style="margin-top:6px">${a.name}</h2>
      <p class="small muted">${a.description}</p>
      <div class="row wrap gap-s"><${g} icon="clock">${a.triggerLabel}</${g}><${g}>${a.stats?.runs||0} runs · ${a.stats?.success||0} ok · ${a.stats?.failed||0} failed</${g}>
        ${a.projectId?s`<${d} size="sm" kind="ghost" icon="layout-dashboard" onClick=${()=>D(`/projects/${a.projectId}`)}>Control panel app</${d}>`:null}</div>
      <div class="row gap-s mt">
        <${d} icon="flask-conical" busy=${n} disabled=${a.running} onClick=${()=>w(!0)}>Dry run</${d}>
        <${d} kind="primary" icon="play" disabled=${!a.approved||a.running||n} onClick=${()=>w(!1)}>Run now</${d}>
      </div>
    </section>

    ${a.approved?null:s`<section class="glass pad-l col gap" style="border-color:color-mix(in srgb,var(--warn) 40%,transparent)">
      <h3>Review before it can run on its own</h3>
      <p class="small muted">Check every step and connection below. Steps marked <b>asks first</b> always pause for your OK unless you trust them. Changing the trigger or steps requires approving again.</p>
      ${a.safety?.length?s`<ul class="small" style="padding-left:18px;margin:0">${a.safety.map(l=>s`<li key=${l}>${l}</li>`)}</ul>`:null}
      <div class="row"><span class="grow" /><${d} kind="primary" icon="shield-check" busy=${v} onClick=${()=>t(!0)}>Approve this worker</${d}></div>
    </section>`}

    <section class="glass pad-l">
      <div class="section-head"><h3>Steps</h3><span class="tiny faint">${a.steps?.length||0}</span></div>
      ${(a.steps||[]).map((l,S)=>s`<div class="setting" key=${l.id}>
        <span class="t-ic" style="width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:var(--glass-2);flex:none"><${f} name=${te[l.kind]||"circle"} size="s" /></span>
        <div class="grow" style="min-width:0"><b class="small">${S+1}. ${l.name}</b><div class="tiny faint">${l.kind}${l.needsApproval?" \xB7 asks first":""}</div></div>
        ${l.needsApproval?s`<${j} on=${(a.trustedSteps||[]).includes(l.id)} onChange=${c=>q(l.id,c)} label="Trusted" />`:null}
      </div>`)}
    </section>

    ${a.inputs?.length&&p?s`<section class="glass pad-l col gap">
      <div class="section-head"><h3>Settings</h3></div>
      ${a.inputs.map(l=>s`<${h} key=${l.key} label=${l.label||l.key}><input class="input" placeholder=${l.example||""} value=${p[l.key]??""} onInput=${S=>i({...p,[l.key]:S.target.value})} /></${h}>`)}
      <div class="row"><span class="grow" /><${d} kind="primary" icon="save" busy=${A} onClick=${r}>Save settings</${d}></div>
    </section>`:null}

    <section class="glass pad-l"><div class="section-head"><h3>Trigger</h3></div><${le} a=${a} onSaved=${l=>u({...a,...l})} /></section>

    ${a.connectors?.length?s`<section class="glass pad-l">
      <div class="section-head"><h3>Connections</h3><${d} size="sm" kind="ghost" icon="plug" onClick=${()=>D("/studio/connections")}>Manage</${d}></div>
      ${a.connectors.map(l=>s`<div class="setting" key=${l.id}><div class="grow"><b class="small">${l.label}</b>${l.purpose?s`<div class="tiny faint">${l.purpose}</div>`:null}</div>
        <${g} kind=${l.connected?"ok":"warn"}>${l.connected?"Connected":"Add key"}</${g}></div>`)}
    </section>`:null}

    <section class="col gap-s">
      <div class="section-head"><h3>Runs</h3></div>
      ${a.runs?.length?a.runs.map(l=>s`<${ne} key=${l.id} run=${l} automation=${a} onChange=${$} />`):s`<p class="small muted">No runs yet. Start with a dry run — external calls are simulated.</p>`}
    </section>

    <section class="glass pad-l">
      <div class="section-head"><h3>Export</h3></div>
      <p class="tiny faint mb">Run it anywhere as a standalone worker (Node.js or Python with LangChain-style steps, webhook server and cron).</p>
      <div class="row gap-s wrap">
        <a class="btn" href=${X(`/api/automations/${a.id}/export/node`)} download><${f} name="download" size="s" /> Node.js</a>
        <a class="btn" href=${X(`/api/automations/${a.id}/export/python`)} download><${f} name="download" size="s" /> Python</a>
        <span class="grow" />
        ${a.approved?s`<${d} kind="ghost" icon="shield-alert" onClick=${()=>t(!1)}>Revoke approval</${d}>`:null}
        <${d} kind="danger" icon="trash-2" onClick=${V}>Delete</${d}>
      </div>
    </section>
  </div>`:s`<div class="skeleton" style="height:50vh" />`}function we({id:e}){const[a,{reload:o}]=I(()=>e?Promise.resolve(null):N("/api/automations"),[e]);W("automation",()=>{e||o()},[e]),W("automation:removed",()=>{e||o()},[e]);const $=a?.automations||[];return s`<div class="view">
    <div class="topbar"><${C} icon="arrow-left" title="Back" onClick=${()=>B(e?"/studio/automations":"/studio")} /><h1>${e?"Worker":"Automations"}</h1></div>
    ${e?s`<${re} id=${e} />`:s`<div class="col gap-l">
      <p class="small muted">Digital workers built by the Automation & Agent model. They run on a schedule, a webhook or an event from your apps; anything that touches the outside world waits for your approval.</p>
      ${$.length?s`<div class="list">${$.map(u=>s`<${ie} key=${u.id} a=${u} />`)}</div>`:s`<${R} icon="workflow" title="No workers yet" action=${s`<${d} kind="primary" icon="plus" onClick=${()=>{H({mode:"automation"}),D("/?capture=text")}}>Describe a worker</${d}>`}>
            Capture an idea in the Automation model — e.g. “every morning, summarize new orders from my shop and post them to Slack”.</${R}>`}
    </div>`}
  </div>`}function ce({initial:e,catalog:a,projects:o,onClose:$}){const u=a[e.preset]?e.preset:"custom",p=a[u]||{},[i,t]=b({id:e.id||(u!=="custom"?u:""),label:e.label||p.label||"",baseUrl:e.baseUrl??p.baseUrl??"",auth:e.auth||p.auth||"bearer",authName:e.authName??p.authName??"",username:e.username||"",secret:"",grants:e.grants||["*"],allowPrivate:!!e.allowPrivate,headers:JSON.stringify(e.headers||p.headers||{},null,0)==="{}"?"":JSON.stringify(e.headers||p.headers||{})}),v=r=>t(A=>({...A,...r})),[y,w]=k(async()=>{let r;if(i.headers.trim())try{r=JSON.parse(i.headers)}catch{throw new Error('Headers must be valid JSON, e.g. {"X-Team": "abc"}')}await G("/api/connections",{...i,preset:u,headers:r,secret:i.secret||void 0}),L("success"),T("Connection saved \u2014 the key stays on this computer",{kind:"success"}),$(!0)},[i]),n=i.grants.includes("*");return s`<${M} title=${e.id?`Edit ${i.label}`:`Connect ${p.label||"an API"}`} icon="plug-zap" tall onClose=${()=>$(!1)}
    footer=${s`<div class="row"><span class="grow" /><${d} kind="primary" icon="save" busy=${w} onClick=${y}>Save connection</${d}></div>`}>
    <div class="col gap">
      ${p.note?s`<p class="small muted">${p.note}</p>`:null}
      ${p.docs?s`<a class="tiny" href=${p.docs} target="_blank" rel="noopener noreferrer">API documentation ↗</a>`:null}
      <div class="grid-2"><${h} label="Id"><input class="input mono" value=${i.id} disabled=${!!e.id} onInput=${r=>v({id:r.target.value.toLowerCase()})} /></${h}>
        <${h} label="Name"><input class="input" value=${i.label} onInput=${r=>v({label:r.target.value})} /></${h}></div>
      ${i.auth!=="url"?s`<${h} label="Base URL"><input class="input mono" value=${i.baseUrl} placeholder="https://api.example.com/v1" onInput=${r=>v({baseUrl:r.target.value})} /></${h}>`:null}
      <${h} label="Authentication"><select class="select" value=${i.auth} onChange=${r=>v({auth:r.target.value})}>
        ${[["bearer","Bearer token"],["header","API key header"],["query","API key in query"],["basic","Username + password"],["path","Token in path"],["url","Secret webhook URL"],["none","None"]].map(([r,A])=>s`<option key=${r} value=${r}>${A}</option>`)}</select></${h}>
      ${["header","query"].includes(i.auth)?s`<${h} label=${i.auth==="header"?"Header name":"Query parameter"}><input class="input mono" value=${i.authName} onInput=${r=>v({authName:r.target.value})} /></${h}>`:null}
      ${i.auth==="basic"?s`<${h} label="Username"><input class="input" value=${i.username} onInput=${r=>v({username:r.target.value})} /></${h}>`:null}
      ${i.auth!=="none"?s`<${h} label=${i.auth==="url"?"Webhook URL":i.auth==="basic"?"Password":"Secret / API key"} hint=${e.hasSecret?`Saved: ${e.secret} \u2014 leave empty to keep it`:"Stored only in this studio, never sent to apps or the browser again"}>
        <input class="input mono" type="password" autocomplete="off" value=${i.secret} onInput=${r=>v({secret:r.target.value})} /></${h}>`:null}
      <${h} label="Extra headers (JSON)"><input class="input mono" value=${i.headers} placeholder='{"X-Team": "abc"}' onInput=${r=>v({headers:r.target.value})} /></${h}>
      <div class="setting"><div class="grow"><b class="small">All my apps may use it</b><div class="tiny faint">Apps call it through the studio proxy; the key never reaches them</div></div>
        <${j} on=${n} onChange=${r=>v({grants:r?["*"]:[]})} /></div>
      ${n?null:s`<div class="chips">${o.map(r=>s`<${z} key=${r.id} on=${i.grants.includes(r.id)} onClick=${()=>v({grants:i.grants.includes(r.id)?i.grants.filter(A=>A!==r.id):[...i.grants,r.id]})}>${r.name}</${z}>`)}</div>`}
      <div class="setting"><div class="grow"><b class="small">Allow local network address</b><div class="tiny faint">Only for services on your own network (http allowed)</div></div><${j} on=${i.allowPrivate} onChange=${r=>v({allowPrivate:r})} /></div>
    </div>
  </${M}>`}function fe(){const[e,{reload:a}]=I(()=>N("/api/connections"),[]),o=Y(n=>n.projects),[$,u]=b(null),[p,i]=b(""),t=e?.connectors||[],v=e?.catalog||{},y=async n=>{i(n.id);try{const r=await O(`/api/connections/${n.id}/test`,{});T(r.note,{kind:r.ok?"success":"error"})}catch(r){E(r)}finally{i("")}},w=async n=>{await J({title:`Remove ${n.label}?`,message:"Apps and workers that use it will stop reaching this service.",confirm:"Remove",danger:!0})&&(await P(`/api/connections/${n.id}`).catch(E),a())};return s`<div class="view">
    <div class="topbar"><${C} icon="arrow-left" title="Back" onClick=${()=>B("/studio")} /><h1>Connections</h1></div>
    <p class="small muted mb">API keys for the services your apps, hubs and workers use. Keys live only in this studio (data/secrets.json); generated apps call services through the studio’s secure edge proxy, so no key ever ships inside an app.</p>
    ${t.length?s`<section class="section" style="margin-top:8px"><div class="section-head"><h3>Connected</h3></div>
      <div class="list">${t.map(n=>s`<div class="glass pad row gap" key=${n.id}>
        <span class="t-ic" style="width:40px;height:40px;border-radius:13px;display:grid;place-items:center;background:var(--glass-2);flex:none"><${f} name="plug" /></span>
        <div class="grow" style="min-width:0"><b class="small">${n.label}</b><div class="tiny faint ellipsis">${n.baseUrl||n.presetInfo?.label} · ${n.hasSecret?n.secret:"no key"}${n.uses?` \xB7 ${se(n.uses)} calls`:""}${n.lastUsedAt?` \xB7 used ${U(n.lastUsedAt)}`:""}</div>
          ${n.lastError?s`<div class="tiny bad ellipsis">${n.lastError}</div>`:null}</div>
        <${C} icon="activity" title="Test" disabled=${p===n.id} onClick=${()=>y(n)} />
        <${C} icon="pencil" title="Edit" onClick=${()=>u(n)} />
        <${C} icon="trash-2" title="Remove" onClick=${()=>w(n)} />
      </div>`)}</div></section>`:null}
    <section class="section"><div class="section-head"><h3>Add a connection</h3></div>
      <div class="grid-tiles">${Object.entries(v).map(([n,r])=>s`<button type="button" class="tool glass" key=${n} style="min-height:96px" onClick=${()=>u({preset:n})}>
        <b>${r.label}</b><span class="ellipsis" style="max-width:100%">${t.some(A=>A.preset===n)?"Connected \u2014 add another":r.auth==="url"?"Webhook URL":r.baseUrl?new URL(r.baseUrl).host:"Any https API"}</span></button>`)}</div></section>
    ${$?s`<${ce} initial=${$} catalog=${v} projects=${o} onClose=${n=>{u(null),n&&a()}} />`:null}
  </div>`}function Ce(){const[e,{reload:a}]=I(()=>N("/api/eco"),[]),[o,$]=b(null),[u,{reload:p}]=I(()=>o?N(`/api/eco/c/${encodeURIComponent(o)}?limit=100`):Promise.resolve(null),[o]);W("eco",()=>a(),[]);const i=async t=>{await P(`/api/eco/c/${encodeURIComponent(o)}/${encodeURIComponent(t.id)}`).catch(E),p(),a()};return s`<div class="view">
    <div class="topbar"><${C} icon="arrow-left" title="Back" onClick=${()=>B("/studio")} /><h1>Ecosystem</h1></div>
    <p class="small muted mb">Cross-app connectivity: your apps, Command Centers and workers publish events and share collections here, so an order in a shop hub can trigger a worker or show up in another app.</p>
    ${e?s`<div class="col gap-l">
      <section class="glass pad-l"><div class="section-head"><h3>Shared collections</h3><span class="tiny faint">${e.collections.length}</span></div>
        ${e.collections.length?e.collections.map(t=>s`<button type="button" class=${`setting ${o===t.name?"on":""}`} style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);color:inherit;cursor:pointer;text-align:left" key=${t.name} onClick=${()=>$(o===t.name?null:t.name)}>
          <div class="grow"><b class="small mono">${t.name}</b><div class="tiny faint">${t.count} records · updated ${U(t.updatedAt)}</div></div><${f} name=${o===t.name?"chevron-up":"chevron-down"} size="s" /></button>`):s`<p class="small muted">No shared data yet. Business hubs and workers write here as they run.</p>`}
        ${o&&u?s`<div class="col gap-s mt">${u.records.length?[...u.records].reverse().map(t=>s`<div class="glass pad row gap-s" key=${t.id} style="align-items:flex-start">
          <pre class="tiny grow" style="white-space:pre-wrap;margin:0;max-height:120px;overflow:auto">${JSON.stringify(Object.fromEntries(Object.entries(t).filter(([v])=>!v.startsWith("_"))),null,1)}</pre>
          <div class="col" style="align-items:flex-end;gap:4px"><span class="tiny faint">${t._from} · ${U(t._at)}</span><${C} icon="trash-2" size="s" title="Delete record" onClick=${()=>i(t)} /></div></div>`):s`<p class="small muted">Empty.</p>`}</div>`:null}
      </section>
      <section class="glass pad-l"><div class="section-head"><h3>Topics</h3></div>
        ${e.topics.length?e.topics.slice(0,30).map(t=>s`<div class="setting" key=${t.topic}><div class="grow" style="min-width:0"><b class="small mono ellipsis" style="display:block" title=${t.topic}>${t.topic}</b><div class="tiny faint ellipsis">from ${t.from.join(", ")}</div></div><span class="tiny faint">${t.count} · ${U(t.last)}</span></div>`):s`<p class="small muted">No events yet.</p>`}
      </section>
      <section class="glass pad-l"><div class="section-head"><h3>Live events</h3></div>
        <div class="log" style="max-height:320px">${e.events.map(t=>s`<div key=${t.id}><span class="faint">${new Date(t.at).toLocaleTimeString()}</span> <b>${t.topic}</b> <span class="faint">← ${t.from}</span> ${JSON.stringify(t.data).slice(0,140)}</div>`)}</div>
      </section>
    </div>`:s`<div class="skeleton" style="height:240px" />`}
  </div>`}function de({name:e,onBack:a}){const[o,{reload:$}]=I(()=>N(`/api/training/playbooks/${e}`),[e]),[u,p]=b(null);F(()=>{o&&p(o.body)},[o]);const[i,t]=k(async()=>{await G(`/api/training/playbooks/${e}`,{body:u}),L("success"),T("Playbook saved \u2014 every future run of this role uses it",{kind:"success"}),$()},[u]),[v,y]=k(async()=>{await J({title:"Reset to the default playbook?",message:"Your edits to this playbook are removed.",confirm:"Reset",danger:!0})&&(await P(`/api/training/playbooks/${e}`),$())},[e]);return!o||u===null?s`<div class="skeleton" style="height:50vh" />`:s`<div class="col gap">
    <div class="row gap-s"><${C} icon="arrow-left" title="All playbooks" onClick=${a} /><div class="grow" style="min-width:0"><b>${o.title}</b><div class="tiny faint">${o.role}${o.mode?` \xB7 ${o.mode}`:""} · ${o.description}</div></div>
      ${o.modified?s`<${g} kind="accent">edited</${g}>`:null}</div>
    <textarea class="code-area textarea" spellcheck="false" style="min-height:60vh" value=${u} onInput=${w=>p(w.target.value)} />
    <div class="row gap-s">${o.modified?s`<${d} kind="ghost" icon="rotate-ccw" busy=${y} onClick=${v}>Reset to default</${d}>`:null}<span class="grow" />
      <${d} kind="primary" icon="save" busy=${t} disabled=${u===o.body} onClick=${i}>Save playbook</${d}></div>
  </div>`}function xe({query:e}={}){const[a,o]=b(["playbooks","lessons","roles"].includes(e?.tab)?e.tab:"playbooks"),[$,u]=b(null),[p]=I(()=>N("/api/training/playbooks"),[]),[i,{reload:t}]=I(()=>N("/api/training/lessons"),[]),[v]=I(()=>N("/api/training/roles"),[]),[y,w]=b(""),[n,r]=b("all"),[A,q]=k(async()=>{await O("/api/training/lessons",{text:y,scope:n,source:"studio"}),w(""),L("success"),t()},[y,n]),V=async(c,m)=>{await K(`/api/training/lessons/${c.id}`,m).catch(E),t()},l=async c=>{await P(`/api/training/lessons/${c.id}`).catch(E),t()},S=ee(()=>{const c={Core:[],Apps:[],Games:[],Art:[],Automation:[],Signature:[],"Side Models":[]};for(const m of p?.playbooks||[]){const x=m.name.startsWith("side-")?"Side Models":["dreamer","chamber-critic","synthesizer","simulator","strategist","venture-manager","scanner","format-maker"].includes(m.name)?"Signature":m.mode==="game"||/game|model-standard|sprite/.test(m.name)?"Games":m.mode==="art"||/art|creative/.test(m.name)?"Art":m.mode==="automation"||/automation|operator/.test(m.name)?"Automation":/app|business|judge/.test(m.name)?"Apps":"Core";c[x].push(m)}return Object.entries(c).filter(([,m])=>m.length)},[p]);return s`<div class="view">
    <div class="topbar"><${C} icon="arrow-left" title="Back" onClick=${()=>B("/studio")} /><h1>Training</h1></div>
    <p class="small muted mb">How the AI is “trained” here: every role follows an editable playbook (its rules, standards and method), lessons from your feedback apply to every future build, and QA-verified components feed the library. Edit them and the next run behaves differently.</p>
    <div class="tabs">${[["playbooks","Playbooks","book-open"],["lessons","Lessons","graduation-cap"],["roles","Roles & models","users"]].map(([c,m,x])=>s`<button type="button" key=${c} class=${a===c?"on":""} onClick=${()=>{o(c),u(null)}}><${f} name=${x} size="s" />${m}</button>`)}</div>
    ${a==="playbooks"?$?s`<${de} name=${$} onBack=${()=>u(null)} />`:s`<div class="col gap-l">
      ${S.map(([c,m])=>s`<section key=${c}><div class="caps mb">${c}</div><div class="list">${m.map(x=>s`<button type="button" class="item" key=${x.name} onClick=${()=>u(x.name)}>
        <span class="grow" style="min-width:0"><b class="small">${x.title}</b><span class="tiny faint ellipsis" style="display:block">${x.description}</span></span>
        ${x.modified?s`<${g} kind="accent">edited</${g}>`:null}<${f} name="chevron-right" size="s" /></button>`)}</div></section>`)}
    </div>`:null}
    ${a==="lessons"?s`<div class="col gap-l">
      <section class="glass pad-l col gap">
        <textarea class="textarea" rows="2" placeholder="e.g. Always add haptic feedback to game buttons on mobile." value=${y} onInput=${c=>w(c.target.value)} />
        <div class="row gap-s wrap"><${Q} value=${n} onChange=${r} options=${[{value:"all",label:"All"},...Object.entries(_).map(([c,m])=>({value:c,label:m.label.replace("Special ","")}))]} />
          <span class="grow" /><${d} kind="primary" icon="plus" busy=${q} disabled=${!y.trim()} onClick=${A}>Add lesson</${d}></div>
      </section>
      ${(i?.lessons||[]).length?s`<div class="list">${[...i.lessons].reverse().map(c=>s`<div class="glass pad row gap" key=${c.id}>
        <div class="grow" style="min-width:0"><div class=${`small ${c.enabled?"":"faint"}`}>${c.text}</div><div class="tiny faint">${c.scope==="all"?"All models":_[c.scope]?.label||c.scope}${c.source?` \xB7 from ${c.source}`:""} · ${U(c.createdAt)}</div></div>
        <${j} on=${c.enabled} onChange=${m=>V(c,{enabled:m})} /><${C} icon="trash-2" size="s" title="Delete" onClick=${()=>l(c)} /></div>`)}</div>`:s`<${R} icon="graduation-cap" title="No lessons yet">Lessons are short rules learned from your feedback — the AI applies them to every future build.</${R}>`}
    </div>`:null}
    ${a==="roles"?v?s`<div class="col gap-l">
      <div class="list">${Object.entries(v.roles||{}).map(([c,m])=>s`<div class="glass pad" key=${c}>
        <div class="row between"><b class="small">${m.label}</b><${g}>${v.assigned?.[c]?.model||"default model"} · ${v.assigned?.[c]?.effort||m.effort||"auto"}</${g}></div>
        <div class="tiny faint mt">${m.description}</div></div>`)}</div>
      <p class="tiny faint">Choose a provider and model per role in Settings → AI.</p>
      ${v.checklists?s`<section class="glass pad-l"><div class="section-head"><h3>What the Idea Clarifier checks</h3></div>
        ${Object.entries(v.checklists).map(([c,m])=>s`<div key=${c} class="mb"><div class="caps mb">${_[c]?.label||c}</div><ul class="small" style="padding-left:18px;margin:0">${m.map(x=>s`<li key=${x}>${x}</li>`)}</ul></div>`)}</section>`:null}
    </div>`:s`<div class="skeleton" style="height:40vh" />`:null}
  </div>`}function Ae({id:e}){const[a,o]=b(""),[$,{reload:u}]=I(()=>N(`/api/library${a?`?kind=${a}`:""}`),[a]),[p,i]=b(e||null),[t]=I(()=>p?N(`/api/library/${p}`):Promise.resolve(null),[p]),v=$?.components||[],y=[...new Set(v.map(n=>n.kind))],w=async n=>{await J({title:"Remove this component?",message:"Future builds will no longer reuse it.",confirm:"Remove",danger:!0})&&(await P(`/api/library/${n.id}`).catch(E),i(null),u())};return s`<div class="view">
    <div class="topbar"><${C} icon="arrow-left" title="Back" onClick=${()=>B("/studio")} /><h1>Component Library</h1></div>
    <p class="small muted mb">Self-improving: every UI module, physics rig, ModelKit model or connector that passes Auto-QA is saved here as a verified building block, and the architect reuses the best match in future projects.</p>
    <div class="chips mb"><${z} on=${!a} onClick=${()=>o("")}>All</${z}>${y.map(n=>s`<${z} key=${n} on=${a===n} onClick=${()=>o(n)}>${n}</${z}>`)}</div>
    ${v.length?s`<div class="list">${v.map(n=>s`<button type="button" class="item" key=${n.id} onClick=${()=>i(n.id)}>
      <span class="t-ic"><${f} name=${_[n.mode]?.icon||"blocks"} /></span>
      <span class="grow" style="min-width:0"><b class="small ellipsis" style="display:block">${n.title}</b><span class="tiny faint ellipsis" style="display:block">${n.kind} · ${n.path} · ${Math.round(n.size/1024)||"<1"}k${n.uses?` \xB7 reused ${n.uses}\xD7`:""}</span></span>
      <${f} name="chevron-right" size="s" /></button>`)}</div>`:s`<${R} icon="blocks" title="The library is empty">Verified components are added automatically after builds pass QA.</${R}>`}
    ${p&&t?s`<${M} title=${t.title} icon="blocks" tall onClose=${()=>i(null)}
        footer=${s`<div class="row"><${d} kind="danger" icon="trash-2" onClick=${()=>w(t)}>Remove</${d}><span class="grow" /><${d} icon="copy" onClick=${()=>Z(t.code).then(()=>T("Code copied"))}>Copy code</${d}></div>`}>
      <p class="small muted">${t.description}</p>
      <p class="tiny faint mt">${t.kind} · ${t.path} · from ${t.mode}${t.purpose&&t.purpose!=="standard"?` (${t.purpose})`:""}</p>
      <pre class="code-area mt" style="min-height:0;max-height:55vh;overflow:auto">${t.code}</pre>
    </${M}>`:null}
  </div>`}const pe={info:"info",success:"circle-check",warn:"triangle-alert",error:"circle-x",action:"bell-ring"};function $e(e=""){return e?(e.startsWith("#")?e.slice(1):e).replace(/^\/automations\//,"/studio/automations/").replace(/^\/ventures\//,"/studio/venture/"):""}function Se(){const e=Y(o=>o.notices);F(()=>{e.some(o=>!o.read)&&O("/api/notices/read",{ids:"all"}).then(o=>H({notices:o.notices})).catch(()=>{})},[]);const[a]=k(async()=>{const o=await P("/api/notices");H({notices:o.notices})},[]);return s`<div class="view">
    <div class="topbar"><${C} icon="arrow-left" title="Back" onClick=${()=>B("/studio")} /><h1>Notices</h1>
      ${e.length?s`<${d} size="sm" kind="ghost" icon="trash-2" onClick=${a}>Clear</${d}>`:null}</div>
    ${e.length?s`<div class="list">${e.map(o=>s`<button type="button" class="item" key=${o.id} style="align-items:flex-start" disabled=${!o.url} onClick=${()=>o.url&&D($e(o.url))}>
      <span class="t-ic"><${f} name=${pe[o.level]||"bell"} /></span>
      <span class="grow" style="min-width:0"><b class="small" style="display:block">${o.title}</b>${o.body?s`<span class="tiny muted" style="display:block;white-space:pre-wrap">${o.body.slice(0,400)}</span>`:null}
        <span class="tiny faint">${o.source} · ${U(o.at)}</span></span>
      ${o.read?null:s`<span class="dot-mark" />`}
    </button>`)}</div>`:s`<${R} icon="bell" title="All quiet">Finished builds, approvals and venture updates appear here.</${R}>`}
  </div>`}export{we as Automations,fe as Connections,Ce as Eco,Ae as Library,Se as Notices,xe as Training,$e as noticeTarget};
