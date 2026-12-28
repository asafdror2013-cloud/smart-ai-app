import{useEffect as te,useMemo as pe,useRef as ie,useState as y}from"preact/hooks";import{html as s,Icon as x,IconButton as I,Button as $,Badge as k,Chip as J,Segmented as $e,Field as Q,Switch as ue,Empty as O,useAsync as K,useAction as E,toast as P,toastError as ae,confirmDialog as ve,promptDialog as me,ModeDot as he}from"../ui/kit.js";import{VoiceCapture as Ne,PurposePicker as Oe}from"../ui/capture.js";import{launchProject as Y}from"../ui/gallery.js";import{RunMascot as De}from"../ui/mascot.js";import{api as Le,get as L,post as M,put as Me,patch as ge,del as ye,download as je,runIdOf as ne,blobUrl as fe,apiUrl as Ve}from"../lib/api.js";import{useStore as le,upsert as _,removeFrom as qe}from"../lib/store.js";import{navigate as A,back as be,setQuery as H}from"../lib/router.js";import{withUrls as V,isActive as Fe}from"../lib/live.js";import{MODES as we,timeAgo as X,copyText as ke,compact as We,pct as Be}from"../lib/util.js";import{fx as q}from"../lib/sound.js";import{pickFiles as Ce,uploadImage as Qe}from"../lib/media.js";const Z=e=>e?.mode==="app"&&e.purpose&&e.purpose!=="standard",xe=e=>Z(e)?"Command Center":we[e?.mode]?.label||"App",_e=[["all","All","layers"],["app","Apps","app-window"],["hub","Hubs","briefcase-business"],["game","Games","gamepad-2"],["art","Art","palette"],["automation","Workers","workflow"],["fav","Favorites","star"],["archived","Archived","archive"]];function He(e,t,u){return!((t==="archived"?!e.archived:e.archived)||t==="fav"&&!e.favorite||t==="hub"&&!Z(e)||t==="app"&&(e.mode!=="app"||Z(e))||["game","art","automation"].includes(t)&&e.mode!==t||u&&!`${e.name} ${e.description||""} ${(e.tags||[]).join(" ")}`.toLowerCase().includes(u))}function Ge({p:e}){const t=e.coverPhone||e.cover;return s`<div class="p-card glass" role="button" tabindex="0" onClick=${()=>A(`/projects/${e.id}`)}
      onKeyDown=${u=>u.key==="Enter"&&A(`/projects/${e.id}`)}>
    <div class="p-cover">
      ${t?s`<img src=${fe(t)} alt="" loading="lazy" />`:s`<div class="p-ph"><${x} name=${we[e.mode]?.icon||"sparkles"} size="xl" /></div>`}
      ${e.currentVersion?s`<img class="p-icon" src=${Ve(`/api/projects/${e.id}/icon?size=192&v=${e.currentVersion}`)} alt="" loading="lazy" onError=${u=>{u.target.style.display="none"}} />`:null}
      ${e.status==="building"?s`<span class="p-state"><span class="spinner" /> Building</span>`:e.status==="failed"?s`<span class="p-state bad">Needs attention</span>`:null}
    </div>
    <div class="p-body">
      <div class="row gap-s"><${he} mode=${e.mode} purpose=${e.purpose} /><b class="grow ellipsis">${e.name}</b>${e.favorite?s`<${x} name="star" size="s" />`:null}</div>
      <div class="tiny faint row between mt"><span>${xe(e)}${e.currentVersion?` \xB7 v${e.currentVersion}`:""}</span><span>${X(e.updatedAt||e.createdAt)}</span></div>
    </div>
    ${e.currentVersion?s`<button type="button" class="p-launch" title="Launch" onClick=${u=>{u.stopPropagation(),Y(e)}}><${x} name="play" size="s" /></button>`:null}
  </div>`}function ys(){const e=le(p=>p.projects),[t,u]=y("all"),[i,v]=y(""),h=pe(()=>e.filter(p=>He(p,t,i.trim().toLowerCase())),[e,t,i]),[o,c]=E(async()=>{const[p]=await Ce({accept:".zip,application/zip"});if(!p)return;const g=await Le(`/api/projects/import?name=${encodeURIComponent(p.name.replace(/\.zip$/i,""))}`,{method:"POST",body:p,headers:{"Content-Type":"application/zip"}});_("projects",V(g)),P(`Imported \u201C${g.name}\u201D \u2014 you can now inject new features into it`,{kind:"success"}),A(`/projects/${g.id}?tab=edit`)},[]);return s`<div class="view">
    <div class="topbar"><${I} icon="arrow-left" title="Back" onClick=${()=>be("/")} /><h1>Creations</h1>
      <${$} size="sm" icon="import" busy=${c} onClick=${o} title="Import an existing PWA (.zip) to evolve it">Import</${$}></div>
    <div class="field"><input class="input" type="search" placeholder="Search creations…" value=${i} onInput=${p=>v(p.target.value)} /></div>
    <div class="chips mb">${_e.map(([p,g,l])=>s`<${J} on=${t===p} icon=${l} onClick=${()=>u(p)}>${g}</${J}>`)}</div>
    ${h.length?s`<div class="p-grid">${h.map(p=>s`<${Ge} key=${p.id} p=${p} />`)}</div>`:s`<${O} icon="sparkles" title=${e.length?"Nothing matches":"No creations yet"}
          action=${s`<${$} kind="primary" icon="mic" onClick=${()=>A("/?capture=voice")}>Capture an idea</${$}>`}>
          ${e.length?"Try another filter.":"Capture an idea and build it \u2014 every creation lands here as an installable app."}</${O}>`}
  </div>`}function oe(e){const t=String(e||"").trim();let u=/^#([0-9a-f]{3,8})$/i.exec(t);if(u){const i=u[1];return i.length===3||i.length===4?`#${[...i.slice(0,3)].map(v=>v+v).join("")}`.toLowerCase():i.length===6||i.length===8?`#${i.slice(0,6)}`.toLowerCase():null}return u=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(t),u?`#${u.slice(1,4).map(i=>Math.max(0,Math.min(255,Math.round(Number(i)))).toString(16).padStart(2,"0")).join("")}`:null}const Ue=(e,t)=>/color|^--c-|^--art-/.test(e)||oe(t)!==null;function Ke({tokens:e,edits:t,onChange:u}){const i=Object.keys(e||{}),v=i.filter(c=>Ue(c,e[c])),h=i.filter(c=>!v.includes(c));if(!i.length)return s`<p class="small muted">This creation exposes no design tokens. Ask the AI to “move the colors into css/tokens.css” to unlock live styling.</p>`;const o=c=>c in t?t[c]:e[c];return s`<div>
    ${v.length?s`<div class="caps mb">Colors</div>`:null}
    ${v.map(c=>s`<div class="token-row" key=${c}>
      <label title=${c}>${c.replace(/^--/,"")}</label>
      ${oe(o(c))?s`<input type="color" class="swatch-input" value=${oe(o(c))} onInput=${p=>u(c,p.target.value)} />`:null}
      <input class="input mono" style="width:132px;padding:6px 9px;font-size:12px" value=${o(c)} onChange=${p=>u(c,p.target.value)} />
    </div>`)}
    ${h.length?s`<div class="caps mb mt-l">Type, shape & motion</div>`:null}
    ${h.map(c=>s`<div class="token-row" key=${c}>
      <label title=${c}>${c.replace(/^--/,"")}</label>
      <input class="input mono" style="width:180px;padding:6px 9px;font-size:12px" value=${o(c)} onChange=${p=>u(c,p.target.value)} />
    </div>`)}
  </div>`}function Je({tuning:e,edits:t,onChange:u}){return e?.schema?.length?s`<div class="col gap-s">${e.schema.map(i=>{const v=i.key in t?t[i.key]:e.values?.[i.key]??i.value;return s`<div class="range-row" key=${i.key}>
      <div class="row between"><span class="small">${i.label||i.key}</span><b class="mono small">${Number(v).toFixed(String(i.step||1).includes(".")?String(i.step).split(".")[1].length:0)}</b></div>
      <input type="range" min=${i.min} max=${i.max} step=${i.step||.1} value=${v} onInput=${h=>u(i.key,Number(h.target.value))} />
    </div>`})}</div>`:s`<p class="small muted">No live tuning values. Games expose theirs in js/tuning.js — speed, gravity, spawn rates and more.</p>`}function Ye({logs:e,onClear:t}){return e.length?s`<div>
    <div class="row between mb"><span class="caps">${e.length} message${e.length===1?"":"s"}</span><${$} size="sm" kind="ghost" icon="eraser" onClick=${t}>Clear</${$}></div>
    <div class="console">${e.map((u,i)=>s`<div key=${i} class=${u.level}>${u.level==="error"?"\u2715 ":u.level==="warn"?"! ":"\u203A "}${u.text}</div>`)}</div>
  </div>`:s`<p class="small muted">No console output yet. Errors from the running app appear here instantly.</p>`}function Xe({project:e,version:t,onAsk:u}){const i=ie(null),[v,h]=y(()=>innerWidth<760||e.mode==="app"?"phone":"desktop"),[o,c]=y(0),[p,g]=y(null),[l,r]=y({}),[d,a]=y({}),[b,T]=y([]),[F,W]=y(!1),[n,w]=y(null),[N,B]=y("design"),G=e.urls?.preview||"",D=t&&t!==e.currentVersion?G.replace(/\/__preview\/([^/@]+)(@\d+)?\//,`/__preview/$1@${t}/`):G,R=pe(()=>{try{return new URL(D,location.href).origin}catch{return""}},[D]),m=f=>{try{i.current?.contentWindow?.postMessage({__smartai:!0,...f},R)}catch{}};te(()=>{const f=C=>{if(C.source!==i.current?.contentWindow||C.origin!==R||!C.data?.__smartai)return;const S=C.data;S.type==="ready"?(g(S),Object.keys(z.current).length&&m({type:"tokens",vars:z.current}),Object.keys(j.current).length&&m({type:"tuning",values:j.current})):S.type==="console"?T(U=>[...U.slice(-199),{level:S.level,text:S.text}]):S.type==="picked"?(W(!1),S.cancelled||(w(S),B("inspect"),q("success"))):S.type==="route"&&g(U=>U&&{...U,hash:S.hash})};return addEventListener("message",f),()=>removeEventListener("message",f)},[R]);const z=ie(l);z.current=l;const j=ie(d);j.current=d;const ee=(f,C)=>{r(S=>({...S,[f]:C})),m({type:"tokens",vars:{[f]:C}})},Ie=(f,C)=>{a(S=>({...S,[f]:C})),m({type:"tuning",values:{[f]:C}})},se=Object.keys(l).length+Object.keys(d).length,ce=b.filter(f=>f.level==="error").length,de=t&&t!==e.currentVersion,[Pe,ze]=E(async()=>{const f=await M(`/api/projects/${e.id}/tweaks`,{tokens:l,tuning:d,label:"Live tweaks"});r({}),a({}),q("success"),P(`Saved as version ${f.version?.n} \u2014 the previous version stays as a restore point`,{kind:"success"})},[l,d]),Ee=()=>{r({}),a({}),c(f=>f+1)},Re=()=>{const f=!F;W(f),m({type:"pick",on:f}),f&&P("Tap any element in the preview",{icon:"mouse-pointer-click",duration:2200})},Te=[{value:"design",label:"Design",icon:"palette"},...p?.tuning?[{value:"tuning",label:"Tuning",icon:"sliders-horizontal"}]:[],{value:"inspect",label:"Inspect",icon:"scan-eye"},{value:"console",label:ce?`Console \xB7 ${ce}`:"Console",icon:"terminal"}];return s`<div class="studio-layout">
    <div class="col gap-s">
      <div class="row gap-s wrap">
        <${$e} value=${v} onChange=${h} options=${[{value:"phone",label:"Phone",icon:"smartphone"},{value:"desktop",label:"Desktop",icon:"monitor"}]} />
        <span class="grow" />
        ${p?.hash?s`<${k} icon="link">${p.hash}</${k}>`:null}
        <${I} icon="mouse-pointer-click" title="Pick an element" on=${F} onClick=${Re} disabled=${!p} />
        <${I} icon="refresh-cw" title="Reload" onClick=${()=>{g(null),c(f=>f+1)}} />
        <${I} icon="external-link" title="Open the live app" onClick=${()=>Y(e)} />
      </div>
      ${de?s`<div class="glass pad row gap-s small"><${x} name="history" size="s" /><span class="grow">Previewing version ${t} (current is v${e.currentVersion})</span>
        <${$} size="sm" onClick=${()=>H({v:void 0})}>Back to current</${$}></div>`:null}
      <div class=${`preview-shell ${v}`}>
        ${D?s`<iframe key=${`${D}#${o}`} ref=${i} src=${D} title=${`${e.name} preview`}
          allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope; clipboard-write; microphone; camera"
          onLoad=${()=>m({type:"hello"})} />`:s`<${O} icon="eye-off" title="No preview" />`}
      </div>
    </div>
    <div class="glass pad col gap" style="min-width:0">
      <${$e} value=${N} onChange=${B} options=${Te} />
      ${N==="design"?s`<${Ke} tokens=${p?.tokens} edits=${l} onChange=${ee} />`:null}
      ${N==="tuning"?s`<${Je} tuning=${p?.tuning} edits=${d} onChange=${Ie} />`:null}
      ${N==="console"?s`<${Ye} logs=${b} onClear=${()=>T([])} />`:null}
      ${N==="inspect"?s`<div class="col gap-s">
        ${n?s`<div class="col gap-s">
          <div class="caps">Selected element</div>
          <code class="small mono" style="word-break:break-all">${n.selector}</code>
          ${n.text?s`<p class="small muted">“${n.text.slice(0,160)}”</p>`:null}
          <dl class="kv small">${Object.entries(n.styles||{}).map(([f,C])=>s`<dt key=${`t${f}`}>${f}</dt><dd key=${`d${f}`} class="mono tiny" style="word-break:break-all">${C}</dd>`)}</dl>
          <${$} kind="primary" icon="wand-sparkles" onClick=${()=>u(n)}>Ask the AI to change this</${$}>
        </div>`:s`<p class="small muted">Tap <${x} name="mouse-pointer-click" size="s" /> then any element in the preview to inspect it and send it to the AI with a change request.</p>`}
        ${p?.modelkit?s`<div class="glass pad small"><div class="caps mb">ModelKit report</div>
          ${Object.entries(p.modelkit).slice(0,8).map(([f,C])=>s`<div class="row between" key=${f}><span class="muted">${f}</span><b class="mono">${typeof C=="object"?JSON.stringify(C).slice(0,60):String(C)}</b></div>`)}</div>`:null}
      </div>`:null}
      ${se&&!de?s`<div class="row gap-s mt">
        <${$} block kind="ghost" icon="rotate-ccw" onClick=${Ee}>Discard</${$}>
        <${$} block kind="primary" icon="save" busy=${ze} onClick=${Pe}>Save ${se} tweak${se===1?"":"s"}</${$}>
      </div>`:null}
      ${!p&&D?s`<p class="tiny faint row gap-s"><span class="spinner" /> Connecting to the preview…</p>`:null}
    </div>
  </div>`}const Ae={app:["Make it feel more premium","Improve the mobile layout","Add search and filters","Add an onboarding tour","Add data export/import"],hub:["Add a weekly revenue report","Add a low-stock workflow alert","Add a staff role with limited access","Add a customer timeline"],game:["Make the difficulty ramp smoother","Add a boss encounter","Juicier hit effects and screen shake","Add a combo system","Add a pause menu with settings"],art:["Make the palette warmer","Slow, calmer motion","Add an export button for stills","Add audio-reactive mode"],automation:["Add a retry with backoff","Send a daily summary","Add a dry-run mode"]};function Ze({project:e,draft:t,setDraft:u}){const[i,v]=y([]),[h,o]=y(!1),[c,p]=y(""),[g,l]=y(e.purpose||"standard"),[r,d]=y(null),[a,b]=y(""),T=Ae[Z(e)?"hub":e.mode]||Ae.app,[F,W]=E(async()=>{const m=await Ce({accept:"image/*",multiple:!0}),z=[];for(const j of m.slice(0,4-i.length))z.push(await Qe(j));v(j=>[...j,...z.map(ee=>ee.id)].slice(0,4))},[i]),[n,w]=E(async()=>{const m=await M(`/api/projects/${e.id}/iterate`,{instruction:t,images:i});u(""),v([]),A(`/run/${ne(m)}`)},[t,i]),[N,B]=E(async()=>{const m=await M(`/api/projects/${e.id}/evolve`,{feature:c,purpose:g!==(e.purpose||"standard")?g:void 0});p(""),A(`/run/${ne(m)}`)},[c,g]),[G,D]=E(async()=>{d(await L(`/api/projects/${e.id}/memory?q=${encodeURIComponent(a)}`))},[a]),[R]=K(()=>L(`/api/projects/${e.id}/memory`),[e.id,e.currentVersion]);return s`<div class="col gap-l">
    <section class="glass pad-l col gap">
      <div class="section-head"><h3>Ask for a change</h3><${k} icon="history">Snapshot first</${k}></div>
      <p class="small muted">Describe what to change. A restore point is saved before every edit, and Auto-QA re-checks the result.</p>
      <textarea class="textarea" rows="4" placeholder="e.g. Make the header sticky and add a dark/light toggle…" value=${t} onInput=${m=>u(m.target.value)} />
      <div class="chips">${T.map(m=>s`<${J} key=${m} onClick=${()=>u(t?`${t.trim()}
${m}`:m)}>${m}</${J}>`)}</div>
      ${h?s`<${Ne} compact analyze=${!1} mode=${e.mode} autoStart
          onResult=${m=>{u(z=>z?`${z.trim()} ${m.transcript}`:m.transcript),o(!1)}} />`:null}
      ${i.length?s`<div class="thumbs">${i.map(m=>s`<div class="thumb-img" key=${m}><img src=${fe(m)} alt="" />
        <button type="button" onClick=${()=>v(i.filter(z=>z!==m))} title="Remove"><${x} name="x" size="s" /></button></div>`)}</div>`:null}
      <div class="row gap-s">
        <${I} icon="mic" title="Dictate" on=${h} onClick=${()=>o(!h)} />
        <${I} icon="image" title="Attach a reference or screenshot" disabled=${W||i.length>=4} onClick=${F} />
        <span class="grow" />
        <${$} kind="primary" icon="wand-sparkles" busy=${w} disabled=${!t.trim()} onClick=${n}>Apply with AI</${$}>
      </div>
    </section>

    <section class="glass pad-l col gap">
      <div class="section-head"><h3>Inject a feature or module</h3><${k} icon="git-merge">Modular Code Evolution</${k}></div>
      <p class="small muted">Adds a new capability into the existing app without losing stored data: the AI maps the architecture, writes additive changes with safe data migrations, and QA replays your old data against the new version.</p>
      <textarea class="textarea" rows="3" placeholder="e.g. Add a loyalty-points module for returning customers" value=${c} onInput=${m=>p(m.target.value)} />
      ${e.mode==="app"?s`<div><div class="caps mb">Upgrade purpose (optional)</div><${Oe} value=${g} onChange=${l} /></div>`:null}
      <div class="row"><span class="grow" /><${$} kind="primary" icon="git-merge" busy=${B} disabled=${!c.trim()&&g===(e.purpose||"standard")} onClick=${N}>Evolve</${$}></div>
    </section>

    <section class="glass pad-l col gap">
      <div class="section-head"><h3>Project memory</h3><${k} icon="brain">Vector + AST map</${k}></div>
      ${R?s`<div class="grid-2">
        <div class="metric glass"><b>${R.files?.length||0}</b><span>files mapped</span></div>
        <div class="metric glass"><b>${R.chunks||0}</b><span>indexed code chunks</span></div>
      </div>
      ${R.collections?.length?s`<p class="small"><span class="muted">Protected data collections:</span> ${R.collections.join(", ")}</p>`:null}
      ${R.hubEntities?.length?s`<p class="small"><span class="muted">Hub entities:</span> ${R.hubEntities.join(", ")}</p>`:null}`:null}
      <div class="row gap-s"><input class="input grow" placeholder="Ask the memory: “where is the score saved?”" value=${a} onInput=${m=>b(m.target.value)} onKeyDown=${m=>m.key==="Enter"&&a.trim()&&G()} />
        <${I} icon="search" title="Search" disabled=${!a.trim()||D} onClick=${G} /></div>
      ${r?.hits?s`<div class="list">${r.hits.length?r.hits.map((m,z)=>s`<div class="glass pad" key=${z}>
        <div class="row between small"><b class="mono">${m.file}${m.line?`:${m.line}`:""}</b><span class="faint">${m.name||""} · ${m.score.toFixed(2)}</span></div>
        <pre class="code-area tiny mt" style="max-height:140px;overflow:auto;white-space:pre-wrap">${(m.text||"").slice(0,600)}</pre></div>`):s`<p class="small muted">No matches.</p>`}</div>`:null}
    </section>
  </div>`}function es({project:e}){const[t,{loading:u,reload:i}]=K(()=>L(`/api/projects/${e.id}/versions`),[e.id,e.currentVersion]),[v,h]=y(null),[o,c]=E(async l=>{if(!await ve({title:`Restore version ${l}?`,message:"The app returns to that snapshot. Nothing is lost \u2014 the current version stays in history and you can come back to it.",confirm:"Restore"}))return;const r=await M(`/api/projects/${e.id}/rollback`,{version:l});_("projects",V(r.project)),q("lock"),P(`Restored \u2014 now on version ${r.project.currentVersion}`,{kind:"success"}),i()},[e.id]),p=async l=>{try{h({n:l,...await L(`/api/projects/${e.id}/diff?from=${l-1}&to=${l}`)})}catch(r){ae(r)}};if(u&&!t)return s`<div class="skeleton" style="height:240px" />`;const g=t?.versions||[];return g.length?s`<div class="glass pad-l">
    <div class="section-head"><h3>Snapshots</h3><span class="tiny faint">${g.length} restore point${g.length===1?"":"s"}</span></div>
    ${g.map(l=>s`<div class=${`version ${l.n===t.current?"current":""}`} key=${l.n}>
      <span class="vn">v${l.n}</span>
      <div class="grow" style="min-width:0">
        <div class="small ellipsis"><b>${l.label}</b></div>
        <div class="tiny faint">${l.kind} · ${X(l.at)} · ${l.files} files${l.score?` \xB7 review ${l.score}/10`:""}${l.qa?` \xB7 QA ${l.qa.critical?`${l.qa.critical} critical`:l.qa.major?`${l.qa.major} major`:"clean"}`:""}</div>
      </div>
      ${l.n>1?s`<${I} icon="git-commit-horizontal" title="What changed" size="s" onClick=${()=>p(l.n)} />`:null}
      <${I} icon="eye" title="Preview this version" size="s" onClick=${()=>H({tab:"preview",v:l.n})} />
      ${l.n!==t.current?s`<${$} size="sm" icon="rotate-ccw" busy=${c} onClick=${()=>o(l.n)}>Restore</${$}>`:s`<${k} kind="ok">live</${k}>`}
    </div>`)}
    ${v?s`<div class="glass pad mt-l">
      <div class="row between mb"><b class="small">Changes in v${v.n}</b><${I} icon="x" size="s" title="Close" onClick=${()=>h(null)} /></div>
      <div class="diff">
        ${v.added.map(l=>s`<div class="add" key=${`a${l}`}>+ ${l}</div>`)}
        ${v.changed.map(l=>s`<div key=${`c${l}`}>~ ${l}</div>`)}
        ${v.removed.map(l=>s`<div class="del" key=${`r${l}`}>− ${l}</div>`)}
        ${!v.added.length&&!v.changed.length&&!v.removed.length?s`<div>No file changes</div>`:null}
      </div></div>`:null}
  </div>`:s`<${O} icon="history" title="No versions yet">Versions appear after the first build.</${O}>`}function ss({project:e}){const[t,{reload:u}]=K(()=>L(`/api/projects/${e.id}/files`),[e.id,e.currentVersion]),[i,v]=y("index.html"),[h,o]=y({}),[c,p]=y(null),[g,l]=y(!1),r=t?.files||[];te(()=>{if(!i||i in h){p(null);return}let n=!0;return l(!0),L(`/api/projects/${e.id}/file?path=${encodeURIComponent(i)}`).then(w=>n&&p(w)).catch(w=>n&&p({path:i,error:w.message})).finally(()=>n&&l(!1)),()=>{n=!1}},[i,e.id,e.currentVersion]);const d=i in h?h[i]:c?.text??"",a=Object.keys(h),[b,T]=E(async()=>{const n=await Me(`/api/projects/${e.id}/files`,{files:h,label:`Edited ${a.length===1?a[0]:`${a.length} files`}`});o({}),_("projects",V(n.project)),q("success"),P(`Saved as version ${n.version.n}`,{kind:"success"}),u()},[h]),F=async()=>{const n=await me({title:"New file",label:"Path",placeholder:"js/feature.js"});n&&(o(w=>({...w,[n.trim()]:""})),v(n.trim()))},W=r.filter(n=>n.text);return s`<div class="code-layout">
    <div class="glass pad file-list">
      <div class="row between mb"><span class="caps">${r.length} files</span><${I} icon="plus" size="s" title="New file" onClick=${F} /></div>
      <select class="select only-mobile" value=${i} onChange=${n=>v(n.target.value)}>
        ${[...new Set([...W.map(n=>n.path),...a])].map(n=>s`<option value=${n} key=${n}>${a.includes(n)?"\u25CF ":""}${n}</option>`)}
      </select>
      <div class="only-desktop col">${r.map(n=>s`<button type="button" key=${n.path} class=${`file-btn ${n.path===i?"on":""}`} disabled=${!n.text} onClick=${()=>v(n.path)} title=${n.text?n.path:"Binary file"}>
        <${x} name=${/\.(png|jpg|webp|gif|svg|ico)$/.test(n.path)?"image":/\.css$/.test(n.path)?"palette":/\.html?$/.test(n.path)?"code-xml":/\.json|manifest/.test(n.path)?"file-text":"file-code"} size="s" />
        <span class="ellipsis grow">${n.path}</span>${a.includes(n.path)?s`<span class="dot-mark" />`:s`<span class="tiny faint">${n.size>1024?`${Math.round(n.size/1024)}k`:`${n.size}b`}</span>`}</button>`)}
        ${a.filter(n=>!r.some(w=>w.path===n)).map(n=>s`<button type="button" key=${n} class=${`file-btn ${n===i?"on":""}`} onClick=${()=>v(n)}><${x} name="file-plus" size="s" /><span class="ellipsis grow">${n}</span><span class="dot-mark" /></button>`)}
      </div>
    </div>
    <div class="col gap-s" style="min-width:0">
      <div class="row gap-s"><b class="mono small grow ellipsis">${i}</b>
        ${i in h?s`<${$} size="sm" kind="ghost" icon="undo-2" onClick=${()=>{const n={...h};delete n[i],o(n)}}>Revert file</${$}>`:null}</div>
      ${c?.error&&!(i in h)?s`<div class="glass pad small muted">${c.error}</div>`:s`<textarea class="code-area" spellcheck="false" style="min-height:58vh" value=${g?"Loading\u2026":d} disabled=${g}
            onInput=${n=>o(w=>({...w,[i]:n.target.value}))}
            onKeyDown=${n=>{if(n.key==="Tab"){n.preventDefault();const w=n.target,N=w.selectionStart;w.setRangeText("  ",N,w.selectionEnd,"end"),o(B=>({...B,[i]:w.value}))}(n.metaKey||n.ctrlKey)&&n.key==="s"&&(n.preventDefault(),a.length&&b())}} />`}
      <div class="row gap-s"><span class="tiny faint grow">${a.length?`${a.length} unsaved file${a.length===1?"":"s"} \xB7 saving creates a new version`:"Edits are saved as a new version; the old one stays restorable."}</span>
        <${$} kind="primary" icon="save" busy=${T} disabled=${!a.length} onClick=${b}>Save version</${$}></div>
    </div>
  </div>`}const re={loadMs:["Load time",e=>`${e} ms`],consoleErrors:["Console errors",String],pageErrors:["Page errors",String],failedRequests:["Failed requests",String],externalRequests:["External requests",String],serviceWorker:["Service worker",e=>e?"Active":"Missing"],installable:["Installable",e=>e?"Yes":"No"],offline:["Works offline",e=>e?"Yes":"No"]};function ts({project:e}){const t=e.qa,[u,i]=y(24),[v,h]=y(""),[o,c]=E(async()=>{const a=await M(`/api/projects/${e.id}/simulate`,{personas:u,focus:v});A(`/run/${ne(a)}`)},[u,v]),p=t?.issues||[],g={critical:0,major:1,minor:2},l=Object.entries(t?.metrics||{}).filter(([a,b])=>re[a]&&b!==void 0&&b!==null),r=e.lastSimulation,d=(e.versions||[]).find(a=>a.n===e.currentVersion);return s`<div class="col gap-l">
    <section class="glass pad-l">
      <div class="section-head"><h3>Auto-QA & Self-Healing</h3>${t?s`<${k} kind=${p.some(a=>a.severity==="critical")?"bad":p.some(a=>a.severity==="major")?"warn":"ok"} icon="shield-check">${t.browser?t.metrics?.inBrowser?"Checked in this browser":"Headless browser checked":"Static checks"}</${k}>`:null}</div>
      ${t?s`
        ${l.length?s`<div class="grid-tiles mb">${l.map(([a,b])=>s`<div class="metric glass" key=${a}><b>${re[a][1](b)}</b><span>${re[a][0]}</span></div>`)}
          ${t.metrics?.game?s`<div class="metric glass"><b>${t.metrics.game.fps?`${Math.round(t.metrics.game.fps)} fps`:"\u2713"}</b><span>Game loop${t.metrics.game.models?` \xB7 ${t.metrics.game.models} models`:""}</span></div>`:null}</div>`:null}
        ${p.length?[...p].sort((a,b)=>g[a.severity]-g[b.severity]).map((a,b)=>s`<div class="qa-issue" key=${b}>
            <span class=${`sev ${a.severity}`}>${a.severity}</span>
            <div class="grow" style="min-width:0"><div>${a.message}</div>${a.file?s`<div class="tiny faint mono">${a.file}${a.source?` \xB7 ${a.source}`:""}</div>`:null}</div></div>`):s`<p class="small row gap-s"><${x} name="circle-check" size="s" class="ok" /> No open issues — every check passed.</p>`}
        ${p.length?s`<div class="row mt"><${$} icon="wand-sparkles" onClick=${()=>H({tab:"edit",fix:1})}>Ask the AI to fix these</${$}></div>`:null}`:s`<p class="small muted">QA results appear after the next build or edit.</p>`}
      ${d?.qa?s`<p class="tiny faint mt">Current version: ${d.qa.critical} critical · ${d.qa.major} major · ${d.qa.minor} minor${d.qa.installable!==null?` \xB7 ${d.qa.installable?"installable":"not installable"}`:""}</p>`:null}
    </section>

    <section class="glass pad-l col gap">
      <div class="section-head"><h3>Market & Player Simulator</h3><${k} icon="users">Synthetic audience</${k}></div>
      <p class="small muted">Spawns distinct AI personas — tough customers, casual players, busy executives — who walk through ${e.name} and report friction, drop-off moments and fixes. Predictive, not real users.</p>
      <div class="range-row"><div class="row between"><span class="small">Personas</span><b class="mono small">${u}</b></div>
        <input type="range" min="6" max="60" step="1" value=${u} onInput=${a=>i(Number(a.target.value))} /></div>
      <input class="input" placeholder="Focus (optional): e.g. first-time checkout, level 1 difficulty" value=${v} onInput=${a=>h(a.target.value)} />
      <div class="row gap-s">
        ${r?s`<span class="small grow">Last run ${X(r.at)} · score <b>${r.score??"\u2013"}</b> · ${Be(r.completion)} completed</span>`:s`<span class="grow" />`}
        <${$} kind="primary" icon="users" busy=${c} onClick=${o}>Run simulation</${$}>
      </div>
    </section>
  </div>`}const is=[["zip","Installable PWA","The packaged app with manifest, service worker and icons \u2014 host it anywhere.","package","download"],["source","Clean source","Readable project source with a README, ready for your own repo.","file-code","download"],["native","Native & store packaging","Capacitor (Android/iOS), Trusted Web Activity and desktop wrapper projects.","smartphone","download"],["supabase","Supabase backend","SQL schema with row-level security and edge functions generated from the app\u2019s data.","database","download"],["edge","Edge proxy","A Cloudflare Worker / Supabase function that keeps API keys off the client.","shield-check","download"],["github","Push to GitHub","Creates or updates a repository (needs a GitHub connection).","git-branch","remote"],["netlify","Deploy to Netlify","Publishes the PWA on https so anyone can install it (needs a Netlify connection).","globe","remote"]];function as({project:e}){const[t,u]=y(null),[i]=K(()=>L(`/api/projects/${e.id}/connectors`),[e.id]),[v,h]=y(""),[o,c]=E(async()=>{const r=await M(`/api/projects/${e.id}/share`,{});u(r),r.enabled&&q("success")},[e.id]),[p]=E(async()=>{await ye(`/api/projects/${e.id}/share`),u(null),P("Sharing stopped")},[e.id]),g=async(r,d)=>{h(r);try{if(d==="download"){const a=await je(`/api/projects/${e.id}/export/${r}`,{},`${e.slug}-${r}.zip`);P(`Downloaded ${a}`,{kind:"success"})}else if(r==="github"){const a=await me({title:"Push to GitHub",label:"Repository name",value:e.exports?.github?.repo?.split("/")[1]||e.slug});if(!a)return;const b=await M(`/api/projects/${e.id}/export/github`,{repo:a,private:!0});P(`Pushed to ${b.repo}`,{kind:"success",action:{label:"Open",onClick:()=>open(b.url,"_blank","noopener")}})}else if(r==="netlify"){const a=await M(`/api/projects/${e.id}/export/netlify`,{});P(`Deployed \u2014 ${a.url}`,{kind:"success",duration:9e3,action:{label:"Open",onClick:()=>open(a.url,"_blank","noopener")}})}q("success")}catch(a){ae(a),a.status===424&&P("Add the connection in Studio \u2192 Connections",{action:{label:"Open",onClick:()=>A("/studio/connections")}})}finally{h("")}},l=e.urls?.live;return s`<div class="col gap-l">
    <section class="glass pad-l edge col gap">
      <div class="section-head"><h3>Install as a standalone app</h3><${k} kind="ok" icon="check">PWA packaged</${k}></div>
      <ol class="small steps-list">
        <li>Open the live app in Google Chrome.</li>
        <li>Click the install icon <${x} name="download" size="s" /> in the address bar (or ⋮ → <i>Install app</i>; on Android: <i>Add to Home screen</i>).</li>
        <li>It launches in its own window, works offline and keeps its own data.</li>
      </ol>
      <div class="row gap-s wrap"><code class="mono small grow ellipsis">${l}</code>
        <${I} icon="copy" title="Copy link" onClick=${()=>ke(l).then(()=>P("Link copied"))} />
        <${$} kind="primary" icon="play" onClick=${()=>Y(e)}>Open</${$}></div>
    </section>

    <section class="glass pad-l col gap">
      <div class="section-head"><h3>Share with friends</h3><${x} name="qr-code" /></div>
      ${t?.enabled?s`<div class="col center gap-s"><div class="qr" dangerouslySetInnerHTML=${{__html:t.qr}} /><code class="small mono">${t.url}</code><p class="tiny faint">${t.note}</p>
          <div class="row gap-s"><${$} size="sm" icon="copy" onClick=${()=>ke(t.url).then(()=>P("Link copied"))}>Copy</${$}><${$} size="sm" kind="danger" icon="x" onClick=${p}>Stop sharing</${$}></div></div>`:t&&!t.enabled?s`<p class="small muted">${t.reason}</p><div class="row"><${$} size="sm" icon="settings" onClick=${()=>A("/settings?section=share")}>Sharing settings</${$}></div>`:s`<p class="small muted">Creates a private link and QR code that friends on your Wi-Fi can scan to play instantly.</p><div class="row"><${$} icon="qr-code" busy=${c} onClick=${o}>Show QR code</${$}></div>`}
    </section>

    <section class="glass pad-l">
      <div class="section-head"><h3>One-click export</h3></div>
      <div class="list">${is.map(([r,d,a,b,T])=>s`<button type="button" class="item" key=${r} disabled=${!!v} onClick=${()=>g(r,T)}>
        <span class="t-ic"><${x} name=${b} /></span>
        <span class="grow" style="min-width:0"><b class="small">${d}</b><span class="tiny faint" style="display:block">${a}</span>
          ${r==="github"&&e.exports?.github?s`<span class="tiny muted">Last push: ${e.exports.github.repo}</span>`:null}
          ${r==="netlify"&&e.exports?.netlify?s`<span class="tiny muted">${e.exports.netlify.url}</span>`:null}</span>
        ${v===r?s`<span class="spinner" />`:s`<${x} name=${T==="download"?"download":"arrow-up-right"} size="s" />`}
      </button>`)}</div>
    </section>

    ${i?.connectors?.length?s`<section class="glass pad-l">
      <div class="section-head"><h3>Connected services</h3><${$} size="sm" kind="ghost" icon="plug" onClick=${()=>A("/studio/connections")}>Manage</${$}></div>
      <p class="tiny faint mb">Calls go through the studio’s secure proxy — keys never reach the browser.</p>
      ${i.connectors.map(r=>s`<div class="setting" key=${r.id}><div class="grow"><b class="small">${r.label}</b>${r.purpose?s`<div class="tiny faint">${r.purpose}</div>`:null}</div>
        <${k} kind=${r.connected?"ok":"warn"}>${r.connected?"Connected":"Not connected"}</${k}></div>`)}
    </section>`:null}
  </div>`}function ns({project:e}){const[t,u]=y(e.name),[i,v]=y(e.description||""),[h,o]=y((e.tags||[]).join(", ")),[c,p]=E(async(r={})=>{const d=await ge(`/api/projects/${e.id}`,{name:t,description:i,tags:h.split(",").map(a=>a.trim()).filter(Boolean),...r});_("projects",V(d)),P("Saved",{kind:"success"})},[t,i,h]),[g,l]=E(async()=>{await ve({title:`Delete ${e.name}?`,message:"Removes every version, its share link and automations. Installed copies keep working offline until uninstalled. This cannot be undone.",confirm:"Delete forever",danger:!0})&&(await ye(`/api/projects/${e.id}`),qe("projects",e.id),P("Deleted"),A("/projects",{replace:!0}))},[e.id]);return s`<div class="col gap-l">
    <section class="glass pad-l col gap">
      <${Q} label="Name"><input class="input" value=${t} maxlength="80" onInput=${r=>u(r.target.value)} /></${Q}>
      <${Q} label="Description"><textarea class="textarea" rows="3" value=${i} onInput=${r=>v(r.target.value)} /></${Q}>
      <${Q} label="Tags" hint="Comma separated"><input class="input" value=${h} onInput=${r=>o(r.target.value)} /></${Q}>
      <div class="row"><span class="grow" /><${$} kind="primary" icon="save" busy=${p} onClick=${()=>c()}>Save</${$}></div>
    </section>
    <section class="glass pad-l">
      <div class="setting"><div class="grow"><b class="small">Favorite</b><div class="tiny faint">Pinned first in the gallery</div></div><${ue} on=${e.favorite} onChange=${r=>c({favorite:r})} /></div>
      <div class="setting"><div class="grow"><b class="small">Archived</b><div class="tiny faint">Hidden from the gallery, still installable</div></div><${ue} on=${e.archived} onChange=${r=>c({archived:r})} /></div>
      <div class="setting"><div class="grow"><b class="small">Origin</b><div class="tiny faint">${e.origin?.kind==="import"?"Imported PWA":e.ideaId?"Built from an idea":"Studio creation"} · created ${X(e.createdAt)}</div></div>
        ${e.ideaId?s`<${$} size="sm" kind="ghost" icon="lightbulb" onClick=${()=>A(`/ideas/${e.ideaId}`)}>Idea</${$}>`:null}</div>
      <div class="setting"><div class="grow"><b class="small">Launches</b><div class="tiny faint">From the gallery</div></div><b>${We(e.launches||0)}</b></div>
    </section>
    <section class="glass pad-l" style="border-color:color-mix(in srgb,var(--bad) 30%,transparent)">
      <div class="row gap"><div class="grow"><b class="small">Delete creation</b><div class="tiny faint">Removes all versions and data from the studio</div></div>
        <${$} kind="danger" icon="trash-2" busy=${l} onClick=${g}>Delete</${$}></div>
    </section>
  </div>`}const Se=[["preview","Preview","play"],["edit","AI edit","wand-sparkles"],["versions","Versions","history"],["code","Code","code-xml"],["qa","QA & Simulate","shield-check"],["ship","Ship","rocket"],["settings","Settings","settings"]];function fs({id:e,query:t={}}){const u=le(d=>d.projects.find(a=>a.id===e)),i=le(d=>d.runs),[v,{error:h}]=K(()=>u?Promise.resolve(null):L(`/api/projects/${e}`).then(d=>(_("projects",V(d)),d)),[e]),o=u||v&&V(v),c=Se.some(([d])=>d===t.tab)?t.tab:"preview",[p,g]=y("");if(te(()=>{t.fix&&o?.qa?.issues?.length&&(g(`Fix these QA findings:
${o.qa.issues.filter(d=>d.severity!=="minor").slice(0,8).map(d=>`- ${d.message}${d.file?` (${d.file})`:""}`).join(`
`)}`),H({fix:void 0}))},[t.fix,o?.id]),!o&&h)return s`<div class="view"><${O} icon="circle-alert" title="Creation not found"
    action=${s`<${$} onClick=${()=>A("/projects")}>All creations</${$}>`}>${h.message}</${O}></div>`;if(!o)return s`<div class="view"><div class="skeleton" style="height:60vh" /></div>`;const l=Object.values(i).find(d=>Fe(d)&&d.projectId===o.id),r=d=>{g(`On the element \`${d.selector}\`${d.text?` (\u201C${d.text.slice(0,80)}\u201D)`:""}: `),H({tab:"edit"})};return s`<div class="view wide">
    <div class="topbar">
      <${I} icon="arrow-left" title="Back" onClick=${()=>be("/projects")} />
      <div class="grow" style="min-width:0">
        <h2 class="ellipsis">${o.name}</h2>
        <div class="tiny faint row gap-s"><${he} mode=${o.mode} purpose=${o.purpose} /> ${xe(o)}${o.currentVersion?` \xB7 v${o.currentVersion}`:""}</div>
      </div>
      <${I} icon="star" title=${o.favorite?"Unfavorite":"Favorite"} on=${o.favorite}
        onClick=${()=>ge(`/api/projects/${o.id}`,{favorite:!o.favorite}).then(d=>_("projects",V(d))).catch(ae)} />
      ${o.currentVersion?s`<${$} kind="primary" size="sm" icon="play" onClick=${()=>Y(o)}>Launch</${$}>`:null}
    </div>

    ${l?s`<button type="button" class="glass pad row gap item mb" onClick=${()=>A(`/run/${l.id}`)}>
      <div class="mascot-slot"><${De} run=${l} /></div>
      <span class="grow" style="min-width:0"><b class="small">${l.status==="waiting"?"Waiting for your answers":"Working on it\u2026"}</b><span class="tiny faint ellipsis" style="display:block">${l.title}</span></span>
      <${x} name="chevron-right" size="s" /></button>`:null}
    ${o.status==="failed"&&!l?s`<div class="glass pad small mb row gap-s" style="border-color:color-mix(in srgb,var(--bad) 40%,transparent)">
      <${x} name="circle-alert" size="s" /><span class="grow">The last run stopped before finishing.${o.currentVersion?" The previous version is still live.":""}</span>
      ${o.lastRunId?s`<${$} size="sm" onClick=${()=>A(`/run/${o.lastRunId}`)}>Details</${$}>`:null}</div>`:null}

    <div class="tabs" role="tablist">${Se.map(([d,a,b])=>s`<button type="button" role="tab" key=${d} class=${c===d?"on":""} aria-selected=${c===d}
      onClick=${()=>{q("tap"),H({tab:d==="preview"?void 0:d,v:d==="preview"?t.v:void 0})}}><${x} name=${b} size="s" />${a}</button>`)}</div>

    ${!o.currentVersion&&!["settings"].includes(c)?s`<${O} icon="hammer" title=${o.status==="building"?"First build in progress":"Not built yet"}>
        ${o.status==="building"?"The live editor opens as soon as the first version is published.":"Build the idea to get a first version."}</${O}>`:c==="preview"?s`<${Xe} project=${o} version=${Number(t.v)||null} onAsk=${r} />`:c==="edit"?s`<${Ze} project=${o} draft=${p} setDraft=${g} />`:c==="versions"?s`<${es} project=${o} />`:c==="code"?s`<${ss} project=${o} />`:c==="qa"?s`<${ts} project=${o} />`:c==="ship"?s`<${as} project=${o} />`:s`<${ns} project=${o} key=${o.id} />`}
  </div>`}export{fs as ProjectStudio,ys as ProjectsGrid};
