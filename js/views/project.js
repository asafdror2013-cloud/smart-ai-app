import{useEffect as X,useMemo as pe,useRef as Z,useState as y}from"preact/hooks";import{html as s,Emblem as Re,Icon as C,IconButton as I,Button as d,Badge as w,Chip as $e,Segmented as ee,Field as V,Switch as ue,Empty as R,Sheet as ve,useAsync as _,useAction as z,useKept as Ne,toast as A,toastError as se,confirmDialog as me,promptDialog as he,ModeDot as ge,forgetRecent as Te,forgetKept as je}from"../ui/kit.js";import{PurposePicker as De}from"../ui/capture.js";import{launchProject as B}from"../ui/gallery.js";import{RunMascot as Me}from"../ui/mascot.js";import{ProjectChat as qe}from"./chat.js";import{api as Le,get as N,post as j,put as Fe,patch as fe,del as ye,download as Ve,runIdOf as We,blobUrl as He,apiUrl as Qe}from"../lib/api.js";import{useStore as te,upsert as W,removeFrom as _e}from"../lib/store.js";import{navigate as E,back as be,setQuery as H}from"../lib/router.js";import{withUrls as D,isActive as Be}from"../lib/live.js";import{MODES as we,timeAgo as K,copyText as ke,compact as Ke,pct as Ue}from"../lib/util.js";import{fx as T}from"../lib/sound.js";import{pickFiles as Ge}from"../lib/media.js";import{IN_CLAUDE as ie}from"../lib/base.js";const ae=e=>e?.mode==="app"&&e.purpose&&e.purpose!=="standard",Ce=e=>ae(e)?"Command Center":we[e?.mode]?.label||"App",Ye=[["all","All","layers"],["app","Apps","app-window"],["hub","Hubs","briefcase-business"],["game","Games","gamepad-2"],["art","Art","palette"],["automation","Workers","workflow"],["fav","Favorites","star"],["archived","Archived","archive"]];function Je(e,i,p){return!((i==="archived"?!e.archived:e.archived)||i==="fav"&&!e.favorite||i==="hub"&&!ae(e)||i==="app"&&(e.mode!=="app"||ae(e))||["game","art","automation"].includes(i)&&e.mode!==i||p&&!`${e.name} ${e.description||""} ${(e.tags||[]).join(" ")}`.toLowerCase().includes(p))}function Xe({p:e}){const i=e.coverPhone||e.cover;return s`<div class="p-card glass" role="button" tabindex="0" onClick=${()=>E(`/projects/${e.id}`)}
      onKeyDown=${p=>p.key==="Enter"&&E(`/projects/${e.id}`)}>
    <div class="p-cover">
      ${i?s`<img src=${He(i)} alt="" loading="lazy" />`:s`<div class="p-ph"><${C} name=${we[e.mode]?.icon||"sparkles"} size="xl" /></div>`}
      ${e.currentVersion?s`<img class="p-icon" src=${Qe(`/api/projects/${e.id}/icon?size=192&v=${e.currentVersion}`)} alt="" loading="lazy" onError=${p=>{p.target.style.display="none"}} />`:null}
      ${e.status==="building"?s`<span class="p-state"><span class="spinner" /> Building</span>`:e.status==="failed"?s`<span class="p-state bad">Needs attention</span>`:null}
    </div>
    <div class="p-body">
      <div class="row gap-s"><${ge} mode=${e.mode} purpose=${e.purpose} /><b class="grow ellipsis">${e.name}</b>${e.favorite?s`<${C} name="star" size="s" />`:null}</div>
      <div class="tiny faint row between mt"><span>${Ce(e)}${e.currentVersion?` \xB7 v${e.currentVersion}`:""}</span><span>${K(e.updatedAt||e.createdAt)}</span></div>
    </div>
    ${e.currentVersion?s`<button type="button" class="p-launch" title="Launch" onClick=${p=>{p.stopPropagation(),B(e)}}><${C} name="play" size="s" /></button>`:null}
  </div>`}function Ss(){const e=te(l=>l.projects),[i,p]=y("all"),[a,v]=y(""),m=pe(()=>e.filter(l=>Je(l,i,a.trim().toLowerCase())),[e,i,a]),[r,c]=z(async()=>{const[l]=await Ge({accept:".zip,application/zip"});if(!l)return;const f=await Le(`/api/projects/import?name=${encodeURIComponent(l.name.replace(/\.zip$/i,""))}`,{method:"POST",body:l,headers:{"Content-Type":"application/zip"}});W("projects",D(f)),A(`Imported \u201C${f.name}\u201D \u2014 you can now inject new features into it`,{kind:"success"}),E(`/projects/${f.id}?tab=edit`)},[]);return s`<div class="view">
    <div class="topbar"><${I} icon="arrow-left" title="Back" onClick=${()=>be("/")} /><h1>Creations</h1>
      <${d} size="sm" icon="import" busy=${c} onClick=${r} title="Import an existing PWA (.zip) to evolve it">Import</${d}></div>
    <div class="field"><input class="input" type="search" placeholder="Search creations…" value=${a} onInput=${l=>v(l.target.value)} /></div>
    <div class="chips mb">${Ye.map(([l,f,o])=>s`<${$e} on=${i===l} icon=${o} onClick=${()=>p(l)}>${f}</${$e}>`)}</div>
    ${m.length?s`<div class="p-grid">${m.map(l=>s`<${Xe} key=${l.id} p=${l} />`)}</div>`:s`<${R} icon="sparkles" title=${e.length?"Nothing matches":"No creations yet"}
          action=${s`<${d} kind="primary" icon="mic" onClick=${()=>E("/?capture=voice")}>Capture an idea</${d}>`}>
          ${e.length?"Try another filter.":"Capture an idea and build it \u2014 every creation lands here as an installable app."}</${R}>`}
  </div>`}function ne(e){const i=String(e||"").trim();let p=/^#([0-9a-f]{3,8})$/i.exec(i);if(p){const a=p[1];return a.length===3||a.length===4?`#${[...a.slice(0,3)].map(v=>v+v).join("")}`.toLowerCase():a.length===6||a.length===8?`#${a.slice(0,6)}`.toLowerCase():null}return p=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(i),p?`#${p.slice(1,4).map(a=>Math.max(0,Math.min(255,Math.round(Number(a)))).toString(16).padStart(2,"0")).join("")}`:null}const Ze=(e,i)=>/color|^--c-|^--art-/.test(e)||ne(i)!==null;function es({tokens:e,edits:i,onChange:p}){const a=Object.keys(e||{}),v=a.filter(c=>Ze(c,e[c])),m=a.filter(c=>!v.includes(c));if(!a.length)return s`<p class="small muted">This creation exposes no design tokens. Ask the AI to “move the colors into css/tokens.css” to unlock live styling.</p>`;const r=c=>c in i?i[c]:e[c];return s`<div>
    ${v.length?s`<div class="caps mb">Colors</div>`:null}
    ${v.map(c=>s`<div class="token-row" key=${c}>
      <label title=${c}>${c.replace(/^--/,"")}</label>
      ${ne(r(c))?s`<input type="color" class="swatch-input" value=${ne(r(c))} onInput=${l=>p(c,l.target.value)} />`:null}
      <input class="input mono" style="width:132px;padding:6px 9px;font-size:12px" value=${r(c)} onChange=${l=>p(c,l.target.value)} />
    </div>`)}
    ${m.length?s`<div class="caps mb mt-l">Type, shape & motion</div>`:null}
    ${m.map(c=>s`<div class="token-row" key=${c}>
      <label title=${c}>${c.replace(/^--/,"")}</label>
      <input class="input mono" style="width:180px;padding:6px 9px;font-size:12px" value=${r(c)} onChange=${l=>p(c,l.target.value)} />
    </div>`)}
  </div>`}function ss({tuning:e,edits:i,onChange:p}){return e?.schema?.length?s`<div class="col gap-s">${e.schema.map(a=>{const v=a.key in i?i[a.key]:e.values?.[a.key]??a.value;return s`<div class="range-row" key=${a.key}>
      <div class="row between"><span class="small">${a.label||a.key}</span><b class="mono small">${Number(v).toFixed(String(a.step||1).includes(".")?String(a.step).split(".")[1].length:0)}</b></div>
      <input type="range" min=${a.min} max=${a.max} step=${a.step||.1} value=${v} onInput=${m=>p(a.key,Number(m.target.value))} />
    </div>`})}</div>`:s`<p class="small muted">No live tuning values. Games expose theirs in js/tuning.js — speed, gravity, spawn rates and more.</p>`}function ts({logs:e,onClear:i}){return e.length?s`<div>
    <div class="row between mb"><span class="caps">${e.length} message${e.length===1?"":"s"}</span><${d} size="sm" kind="ghost" icon="eraser" onClick=${i}>Clear</${d}></div>
    <div class="console">${e.map((p,a)=>s`<div key=${a} class=${p.level}>${p.level==="error"?"\u2715 ":p.level==="warn"?"! ":"\u203A "}${p.text}</div>`)}</div>
  </div>`:s`<p class="small muted">No console output yet. Errors from the running app appear here instantly.</p>`}function is({project:e,version:i,onAsk:p}){const a=Z(null),[v,m]=y(()=>innerWidth<760||e.mode==="app"?"phone":"desktop"),[r,c]=y(0),[l,f]=y(null),[o,h]=y({}),[$,n]=y({}),[u,P]=y([]),[x,M]=y(!1),[t,b]=y(null),[O,q]=y("design"),re=e.urls?.preview||"",L=i&&i!==e.currentVersion?re.replace(/(\/|#!)__preview\/([^/@]+)(@\d+)?\//,`$1__preview/$2@${i}/`):re,U=pe(()=>{try{return new URL(L,location.href).origin}catch{return""}},[L]),F=g=>{try{a.current?.contentWindow?.postMessage({__smartai:!0,...g},U)}catch{}};X(()=>{const g=k=>{if(k.source!==a.current?.contentWindow||k.origin!==U||!k.data?.__smartai)return;const S=k.data;S.type==="ready"?(f(S),Object.keys(G.current).length&&F({type:"tokens",vars:G.current}),Object.keys(Y.current).length&&F({type:"tuning",values:Y.current})):S.type==="console"?P(Q=>[...Q.slice(-199),{level:S.level,text:S.text}]):S.type==="picked"?(M(!1),S.cancelled||(b(S),q("inspect"),T("success"))):S.type==="route"&&f(Q=>Q&&{...Q,hash:S.hash})};return addEventListener("message",g),()=>removeEventListener("message",g)},[U]);const G=Z(o);G.current=o;const Y=Z($);Y.current=$;const Se=(g,k)=>{h(S=>({...S,[g]:k})),F({type:"tokens",vars:{[g]:k}})},Ae=(g,k)=>{n(S=>({...S,[g]:k})),F({type:"tuning",values:{[g]:k}})},J=Object.keys(o).length+Object.keys($).length,ce=u.filter(g=>g.level==="error").length,de=i&&i!==e.currentVersion,[Pe,Ie]=z(async()=>{const g=await j(`/api/projects/${e.id}/tweaks`,{tokens:o,tuning:$,label:"Live tweaks"});h({}),n({}),T("success"),A(`Saved as version ${g.version?.n} \u2014 the previous version stays as a restore point`,{kind:"success"})},[o,$]),ze=()=>{h({}),n({}),c(g=>g+1)},Ee=()=>{const g=!x;M(g),F({type:"pick",on:g}),g&&A("Tap any element in the preview",{icon:"mouse-pointer-click",duration:2200})},Oe=[{value:"design",label:"Design",icon:"palette"},...l?.tuning?[{value:"tuning",label:"Tuning",icon:"sliders-horizontal"}]:[],{value:"inspect",label:"Inspect",icon:"scan-eye"},{value:"console",label:ce?`Console \xB7 ${ce}`:"Console",icon:"terminal"}];return s`<div class="studio-layout">
    <div class="col gap-s">
      <div class="row gap-s wrap">
        <${ee} value=${v} onChange=${m} options=${[{value:"phone",label:"Phone",icon:"smartphone"},{value:"desktop",label:"Desktop",icon:"monitor"}]} />
        <span class="grow" />
        ${l?.hash?s`<${w} icon="link">${l.hash}</${w}>`:null}
        <${I} icon="mouse-pointer-click" title="Pick an element" on=${x} onClick=${Ee} disabled=${!l} />
        <${I} icon="refresh-cw" title="Reload" onClick=${()=>{f(null),c(g=>g+1)}} />
        <${I} icon="external-link" title="Open the live app" onClick=${()=>B(e)} />
      </div>
      ${de?s`<div class="glass pad row gap-s small"><${C} name="history" size="s" /><span class="grow">Previewing version ${i} (current is v${e.currentVersion})</span>
        <${d} size="sm" onClick=${()=>H({v:void 0})}>Back to current</${d}></div>`:null}
      <div class=${`preview-shell ${v}`}>
        ${L?s`<iframe key=${`${L}#${r}`} ref=${a} src=${L} title=${`${e.name} preview`}
          allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope; clipboard-write; microphone; camera"
          onLoad=${()=>F({type:"hello"})} />`:s`<${R} icon="eye-off" title="No preview" />`}
      </div>
    </div>
    <div class="glass pad col gap" style="min-width:0">
      <${ee} value=${O} onChange=${q} options=${Oe} />
      ${O==="design"?s`<${es} tokens=${l?.tokens} edits=${o} onChange=${Se} />`:null}
      ${O==="tuning"?s`<${ss} tuning=${l?.tuning} edits=${$} onChange=${Ae} />`:null}
      ${O==="console"?s`<${ts} logs=${u} onClear=${()=>P([])} />`:null}
      ${O==="inspect"?s`<div class="col gap-s">
        ${t?s`<div class="col gap-s">
          <div class="caps">Selected element</div>
          <code class="small mono" style="word-break:break-all">${t.selector}</code>
          ${t.text?s`<p class="small muted">“${t.text.slice(0,160)}”</p>`:null}
          <dl class="kv small">${Object.entries(t.styles||{}).map(([g,k])=>s`<dt key=${`t${g}`}>${g}</dt><dd key=${`d${g}`} class="mono tiny" style="word-break:break-all">${k}</dd>`)}</dl>
          <${d} kind="primary" icon="wand-sparkles" onClick=${()=>p(t)}>Ask the AI to change this</${d}>
        </div>`:s`<p class="small muted">Tap <${C} name="mouse-pointer-click" size="s" /> then any element in the preview to inspect it and send it to the AI with a change request.</p>`}
        ${l?.modelkit?s`<div class="glass pad small"><div class="caps mb">ModelKit report</div>
          ${Object.entries(l.modelkit).slice(0,8).map(([g,k])=>s`<div class="row between" key=${g}><span class="muted">${g}</span><b class="mono">${typeof k=="object"?JSON.stringify(k).slice(0,60):String(k)}</b></div>`)}</div>`:null}
      </div>`:null}
      ${J&&!de?s`<div class="row gap-s mt">
        <${d} block kind="ghost" icon="rotate-ccw" onClick=${ze}>Discard</${d}>
        <${d} block kind="primary" icon="save" busy=${Ie} onClick=${Pe}>Save ${J} tweak${J===1?"":"s"}</${d}>
      </div>`:null}
      ${!l&&L?s`<p class="tiny faint row gap-s"><span class="spinner" /> Connecting to the preview…</p>`:null}
    </div>
  </div>`}function as({project:e}){const[i,p]=y(""),[a,v]=y(e.purpose||"standard"),[m,r]=y(null),[c,l]=y(""),[f,o]=z(async()=>{await j(`/api/projects/${e.id}/evolve`,{feature:i,purpose:a!==(e.purpose||"standard")?a:void 0}),p(""),H({tab:void 0})},[i,a]),[h,$]=z(async()=>{r(await N(`/api/projects/${e.id}/memory?q=${encodeURIComponent(c)}`))},[c]),[n]=_(()=>N(`/api/projects/${e.id}/memory`),[e.id,e.currentVersion]);return s`<div class="col gap-l">
    <section class="glass pad-l col gap">
      <div class="section-head"><h3>Inject a feature or module</h3><${w} icon="git-merge">Modular Code Evolution</${w}></div>
      <p class="small muted">Adds a new capability into the existing app without losing stored data: the AI maps the architecture, writes additive changes with safe data migrations, and QA replays your old data against the new version.</p>
      <textarea class="textarea" rows="3" placeholder="e.g. Add a loyalty-points module for returning customers" value=${i} onInput=${u=>p(u.target.value)} />
      ${e.mode==="app"?s`<div><div class="caps mb">Upgrade purpose (optional)</div><${De} value=${a} onChange=${v} /></div>`:null}
      <div class="row"><span class="grow" /><${d} kind="primary" icon="git-merge" busy=${o} disabled=${!i.trim()&&a===(e.purpose||"standard")} onClick=${f}>Evolve</${d}></div>
    </section>

    <section class="glass pad-l col gap">
      <div class="section-head"><h3>Project memory</h3><${w} icon="brain">Vector + AST map</${w}></div>
      ${n?s`<div class="grid-2">
        <div class="metric glass"><b>${n.files?.length||0}</b><span>files mapped</span></div>
        <div class="metric glass"><b>${n.chunks||0}</b><span>indexed code chunks</span></div>
      </div>
      ${n.collections?.length?s`<p class="small"><span class="muted">Protected data collections:</span> ${n.collections.join(", ")}</p>`:null}
      ${n.hubEntities?.length?s`<p class="small"><span class="muted">Hub entities:</span> ${n.hubEntities.join(", ")}</p>`:null}`:null}
      <div class="row gap-s"><input class="input grow" placeholder="Ask the memory: “where is the score saved?”" value=${c} onInput=${u=>l(u.target.value)} onKeyDown=${u=>u.key==="Enter"&&c.trim()&&h()} />
        <${I} icon="search" title="Search" disabled=${!c.trim()||$} onClick=${h} /></div>
      ${m?.hits?s`<div class="list">${m.hits.length?m.hits.map((u,P)=>s`<div class="glass pad" key=${P}>
        <div class="row between small"><b class="mono">${u.file}${u.line?`:${u.line}`:""}</b><span class="faint">${u.name||""} · ${u.score.toFixed(2)}</span></div>
        <pre class="code-area tiny mt" style="max-height:140px;overflow:auto;white-space:pre-wrap">${(u.text||"").slice(0,600)}</pre></div>`):s`<p class="small muted">No matches.</p>`}</div>`:null}
    </section>
  </div>`}function ns({project:e}){const[i,{loading:p,reload:a}]=_(()=>N(`/api/projects/${e.id}/versions`),[e.id,e.currentVersion]),[v,m]=y(null),[r,c]=z(async o=>{if(!await me({title:`Restore version ${o}?`,message:"The app returns to that snapshot. Nothing is lost \u2014 the current version stays in history and you can come back to it.",confirm:"Restore"}))return;const h=await j(`/api/projects/${e.id}/rollback`,{version:o});W("projects",D(h.project)),T("lock"),A(`Restored \u2014 now on version ${h.project.currentVersion}`,{kind:"success"}),a()},[e.id]),l=async o=>{try{m({n:o,...await N(`/api/projects/${e.id}/diff?from=${o-1}&to=${o}`)})}catch(h){se(h)}};if(p&&!i)return s`<div class="skeleton" style="height:240px" />`;const f=i?.versions||[];return f.length?s`<div class="glass pad-l">
    <div class="section-head"><h3>Snapshots</h3><span class="tiny faint">${f.length} restore point${f.length===1?"":"s"}</span></div>
    ${f.map(o=>s`<div class=${`version ${o.n===i.current?"current":""}`} key=${o.n}>
      <span class="vn">v${o.n}</span>
      <div class="grow" style="min-width:0">
        <div class="small ellipsis"><b>${o.label}</b></div>
        <div class="tiny faint">${o.kind} · ${K(o.at)} · ${o.files} files${o.score?` \xB7 review ${o.score}/10`:""}${o.qa?` \xB7 QA ${o.qa.critical?`${o.qa.critical} critical`:o.qa.major?`${o.qa.major} major`:"clean"}`:""}</div>
      </div>
      ${o.n>1?s`<${I} icon="git-commit-horizontal" title="What changed" size="s" onClick=${()=>l(o.n)} />`:null}
      <${I} icon="eye" title="Preview this version" size="s" onClick=${()=>H({tab:"preview",v:o.n})} />
      ${o.n!==i.current?s`<${d} size="sm" icon="rotate-ccw" busy=${c} onClick=${()=>r(o.n)}>Restore</${d}>`:s`<${w} kind="ok">live</${w}>`}
    </div>`)}
    ${v?s`<div class="glass pad mt-l">
      <div class="row between mb"><b class="small">Changes in v${v.n}</b><${I} icon="x" size="s" title="Close" onClick=${()=>m(null)} /></div>
      <div class="diff">
        ${v.added.map(o=>s`<div class="add" key=${`a${o}`}>+ ${o}</div>`)}
        ${v.changed.map(o=>s`<div key=${`c${o}`}>~ ${o}</div>`)}
        ${v.removed.map(o=>s`<div class="del" key=${`r${o}`}>− ${o}</div>`)}
        ${!v.added.length&&!v.changed.length&&!v.removed.length?s`<div>No file changes</div>`:null}
      </div></div>`:null}
  </div>`:s`<${R} icon="history" title="No versions yet">Versions appear after the first build.</${R}>`}function ls({project:e}){const[i,{reload:p}]=_(()=>N(`/api/projects/${e.id}/files`),[e.id,e.currentVersion]),[a,v]=y("index.html"),[m,r]=y({}),[c,l]=y(null),[f,o]=y(!1),h=i?.files||[];X(()=>{if(!a||a in m){l(null);return}let t=!0;return o(!0),N(`/api/projects/${e.id}/file?path=${encodeURIComponent(a)}`).then(b=>t&&l(b)).catch(b=>t&&l({path:a,error:b.message})).finally(()=>t&&o(!1)),()=>{t=!1}},[a,e.id,e.currentVersion]);const $=a in m?m[a]:c?.text??"",n=Object.keys(m),[u,P]=z(async()=>{const t=await Fe(`/api/projects/${e.id}/files`,{files:m,label:`Edited ${n.length===1?n[0]:`${n.length} files`}`});r({}),W("projects",D(t.project)),T("success"),A(`Saved as version ${t.version.n}`,{kind:"success"}),p()},[m]),x=async()=>{const t=await he({title:"New file",label:"Path",placeholder:"js/feature.js"});t&&(r(b=>({...b,[t.trim()]:""})),v(t.trim()))},M=h.filter(t=>t.text);return s`<div class="code-layout">
    <div class="glass pad file-list">
      <div class="row between mb"><span class="caps">${h.length} files</span><${I} icon="plus" size="s" title="New file" onClick=${x} /></div>
      <select class="select only-mobile" value=${a} onChange=${t=>v(t.target.value)}>
        ${[...new Set([...M.map(t=>t.path),...n])].map(t=>s`<option value=${t} key=${t}>${n.includes(t)?"\u25CF ":""}${t}</option>`)}
      </select>
      <div class="only-desktop col">${h.map(t=>s`<button type="button" key=${t.path} class=${`file-btn ${t.path===a?"on":""}`} disabled=${!t.text} onClick=${()=>v(t.path)} title=${t.text?t.path:"Binary file"}>
        <${C} name=${/\.(png|jpg|webp|gif|svg|ico)$/.test(t.path)?"image":/\.css$/.test(t.path)?"palette":/\.html?$/.test(t.path)?"code-xml":/\.json|manifest/.test(t.path)?"file-text":"file-code"} size="s" />
        <span class="ellipsis grow">${t.path}</span>${n.includes(t.path)?s`<span class="dot-mark" />`:s`<span class="tiny faint">${t.size>1024?`${Math.round(t.size/1024)}k`:`${t.size}b`}</span>`}</button>`)}
        ${n.filter(t=>!h.some(b=>b.path===t)).map(t=>s`<button type="button" key=${t} class=${`file-btn ${t===a?"on":""}`} onClick=${()=>v(t)}><${C} name="file-plus" size="s" /><span class="ellipsis grow">${t}</span><span class="dot-mark" /></button>`)}
      </div>
    </div>
    <div class="col gap-s" style="min-width:0">
      <div class="row gap-s"><b class="mono small grow ellipsis">${a}</b>
        ${a in m?s`<${d} size="sm" kind="ghost" icon="undo-2" onClick=${()=>{const t={...m};delete t[a],r(t)}}>Revert file</${d}>`:null}</div>
      ${c?.error&&!(a in m)?s`<div class="glass pad small muted">${c.error}</div>`:s`<textarea class="code-area" spellcheck="false" style="min-height:58vh" value=${f?"Loading\u2026":$} disabled=${f}
            onInput=${t=>r(b=>({...b,[a]:t.target.value}))}
            onKeyDown=${t=>{if(t.key==="Tab"){t.preventDefault();const b=t.target,O=b.selectionStart;b.setRangeText("  ",O,b.selectionEnd,"end"),r(q=>({...q,[a]:b.value}))}(t.metaKey||t.ctrlKey)&&t.key==="s"&&(t.preventDefault(),n.length&&u())}} />`}
      <div class="row gap-s"><span class="tiny faint grow">${n.length?`${n.length} unsaved file${n.length===1?"":"s"} \xB7 saving creates a new version`:"Edits are saved as a new version; the old one stays restorable."}</span>
        <${d} kind="primary" icon="save" busy=${P} disabled=${!n.length} onClick=${u}>Save version</${d}></div>
    </div>
  </div>`}const le={loadMs:["Load time",e=>`${e} ms`],consoleErrors:["Console errors",String],pageErrors:["Page errors",String],failedRequests:["Failed requests",String],externalRequests:["External requests",String],serviceWorker:["Service worker",e=>e?"Active":"Missing"],installable:["Installable",e=>e?"Yes":"No"],offline:["Works offline",e=>e?"Yes":"No"]};function os({project:e}){const i=e.qa,[p,a]=y(24),[v,m]=y(""),[r,c]=z(async()=>{const n=await j(`/api/projects/${e.id}/simulate`,{personas:p,focus:v});E(`/run/${We(n)}`)},[p,v]),l=i?.issues||[],f={critical:0,major:1,minor:2},o=Object.entries(i?.metrics||{}).filter(([n,u])=>le[n]&&u!==void 0&&u!==null),h=e.lastSimulation,$=(e.versions||[]).find(n=>n.n===e.currentVersion);return s`<div class="col gap-l">
    <section class="glass pad-l">
      <div class="section-head"><h3>Auto-QA & Self-Healing</h3>${i?s`<${w} kind=${l.some(n=>n.severity==="critical")?"bad":l.some(n=>n.severity==="major")?"warn":"ok"} icon="shield-check">${i.browser?i.metrics?.inBrowser?"Checked in this browser":"Headless browser checked":"Static checks"}</${w}>`:null}</div>
      ${i?s`
        ${o.length?s`<div class="grid-tiles mb">${o.map(([n,u])=>s`<div class="metric glass" key=${n}><b>${le[n][1](u)}</b><span>${le[n][0]}</span></div>`)}
          ${i.metrics?.game?s`<div class="metric glass"><b>${i.metrics.game.fps?`${Math.round(i.metrics.game.fps)} fps`:"\u2713"}</b><span>Game loop${i.metrics.game.models?` \xB7 ${i.metrics.game.models} models`:""}</span></div>`:null}</div>`:null}
        ${l.length?[...l].sort((n,u)=>f[n.severity]-f[u.severity]).map((n,u)=>s`<div class="qa-issue" key=${u}>
            <span class=${`sev ${n.severity}`}>${n.severity}</span>
            <div class="grow" style="min-width:0"><div>${n.message}</div>${n.file?s`<div class="tiny faint mono">${n.file}${n.source?` \xB7 ${n.source}`:""}</div>`:null}</div></div>`):s`<p class="small row gap-s"><${C} name="circle-check" size="s" class="ok" /> No open issues — every check passed.</p>`}
        ${l.length?s`<div class="row mt"><${d} icon="wand-sparkles" onClick=${()=>H({tab:"edit",fix:1})}>Ask the AI to fix these</${d}></div>`:null}`:s`<p class="small muted">QA results appear after the next build or edit.</p>`}
      ${$?.qa?s`<p class="tiny faint mt">Current version: ${$.qa.critical} critical · ${$.qa.major} major · ${$.qa.minor} minor${$.qa.installable!==null?` \xB7 ${$.qa.installable?"installable":"not installable"}`:""}</p>`:null}
    </section>

    <section class="glass pad-l col gap">
      <div class="section-head"><h3>Market & Player Simulator</h3><${w} icon="users">Synthetic audience</${w}></div>
      <p class="small muted">Spawns distinct AI personas — tough customers, casual players, busy executives — who walk through ${e.name} and report friction, drop-off moments and fixes. Predictive, not real users.</p>
      <div class="range-row"><div class="row between"><span class="small">Personas</span><b class="mono small">${p}</b></div>
        <input type="range" min="6" max="60" step="1" value=${p} onInput=${n=>a(Number(n.target.value))} /></div>
      <input class="input" placeholder="Focus (optional): e.g. first-time checkout, level 1 difficulty" value=${v} onInput=${n=>m(n.target.value)} />
      <div class="row gap-s">
        ${h?s`<span class="small grow">Last run ${K(h.at)} · score <b>${h.score??"\u2013"}</b> · ${Ue(h.completion)} completed</span>`:s`<span class="grow" />`}
        <${d} kind="primary" icon="users" busy=${c} onClick=${r}>Run simulation</${d}>
      </div>
    </section>
  </div>`}const xe=[["zip","Installable PWA","The packaged app with manifest, service worker and icons \u2014 host it anywhere.","package","download"],["source","Clean source","Readable project source with a README, ready for your own repo.","file-code","download"],["native","Native & store packaging","Capacitor (Android/iOS), Trusted Web Activity and desktop wrapper projects.","smartphone","download"],["supabase","Supabase backend","SQL schema with row-level security and edge functions generated from the app\u2019s data.","database","download"],["edge","Edge proxy","A Cloudflare Worker / Supabase function that keeps API keys off the client.","shield-check","download"],["github","Push to GitHub","Creates or updates a repository (needs a GitHub connection).","git-branch","remote"],["netlify","Deploy to Netlify","Publishes the PWA on https so anyone can install it (needs a Netlify connection).","globe","remote"]];function rs({project:e}){const[i,p]=y(null),[a]=_(()=>N(`/api/projects/${e.id}/connectors`),[e.id]),[v,m]=y(""),[r,c]=z(async()=>{const $=await j(`/api/projects/${e.id}/share`,{});p($),$.enabled&&T("success")},[e.id]),[l]=z(async()=>{await ye(`/api/projects/${e.id}/share`),p(null),A("Sharing stopped")},[e.id]),f=async($,n)=>{m($);try{if(n==="download"){const u=await Ve(`/api/projects/${e.id}/export/${$}`,{},`${e.slug}-${$}.zip`);A(`Saved ${u}`,{kind:"success"})}else if($==="github"){const u=await he({title:"Push to GitHub",label:"Repository name",value:e.exports?.github?.repo?.split("/")[1]||e.slug});if(!u)return;const P=await j(`/api/projects/${e.id}/export/github`,{repo:u,private:!0});A(`Pushed to ${P.repo}`,{kind:"success",action:{label:"Open",onClick:()=>open(P.url,"_blank","noopener")}})}else if($==="netlify"){const u=await j(`/api/projects/${e.id}/export/netlify`,{});A(`Deployed \u2014 ${u.url}`,{kind:"success",duration:9e3,action:{label:"Open",onClick:()=>open(u.url,"_blank","noopener")}})}T("success")}catch(u){u.quiet||se(u),u.status===424&&A("Add the connection in Studio \u2192 Connections",{action:{label:"Open",onClick:()=>E("/studio/connections")}})}finally{m("")}},o=e.urls?.live,h=ie?xe.filter(([,,,,$])=>$==="download"):xe;return s`<div class="col gap-l">
    ${ie?s`<section class="glass pad-l edge col gap">
      <div class="section-head"><h3>Play and install</h3><${w} kind="ok" icon="check">PWA packaged</${w}></div>
      <p class="small muted" style="margin:0">Here it plays full screen inside the studio. To install it in Chrome as its own app, save <b>Installable PWA</b> below and host the folder on https (for example GitHub Pages), then open it in Chrome and choose Install.</p>
      <div class="row"><${d} kind="primary" icon="play" onClick=${()=>B(e)}>Play full screen</${d}></div>
    </section>`:s`<section class="glass pad-l edge col gap">
      <div class="section-head"><h3>Install as a standalone app</h3><${w} kind="ok" icon="check">PWA packaged</${w}></div>
      <ol class="small steps-list">
        <li>Open the live app in Google Chrome.</li>
        <li>Click the install icon <${C} name="download" size="s" /> in the address bar (or ⋮ → <i>Install app</i>; on Android: <i>Add to Home screen</i>).</li>
        <li>It launches in its own window, works offline and keeps its own data.</li>
      </ol>
      <div class="row gap-s wrap"><code class="mono small grow ellipsis">${o}</code>
        <${I} icon="copy" title="Copy link" onClick=${()=>ke(o).then(()=>A("Link copied"))} />
        <${d} kind="primary" icon="play" onClick=${()=>B(e)}>Open</${d}></div>
    </section>`}

    ${ie?null:s`<section class="glass pad-l col gap">
      <div class="section-head"><h3>Share with friends</h3><${C} name="qr-code" /></div>
      ${i?.enabled?s`<div class="col center gap-s"><div class="qr" dangerouslySetInnerHTML=${{__html:i.qr}} /><code class="small mono">${i.url}</code><p class="tiny faint">${i.note}</p>
          <div class="row gap-s"><${d} size="sm" icon="copy" onClick=${()=>ke(i.url).then(()=>A("Link copied"))}>Copy</${d}><${d} size="sm" kind="danger" icon="x" onClick=${l}>Stop sharing</${d}></div></div>`:i&&!i.enabled?s`<p class="small muted">${i.reason}</p><div class="row"><${d} size="sm" icon="settings" onClick=${()=>E("/settings?section=share")}>Sharing settings</${d}></div>`:s`<p class="small muted">Creates a private link and QR code that friends on your Wi-Fi can scan to play instantly.</p><div class="row"><${d} icon="qr-code" busy=${c} onClick=${r}>Show QR code</${d}></div>`}
    </section>`}

    <section class="glass pad-l">
      <div class="section-head"><h3>One-click export</h3></div>
      <div class="list">${h.map(([$,n,u,P,x])=>s`<button type="button" class="item" key=${$} disabled=${!!v} onClick=${()=>f($,x)}>
        <${Re} icon=${P} size="m" />
        <span class="grow" style="min-width:0"><b class="small">${n}</b><span class="tiny faint" style="display:block">${u}</span>
          ${$==="github"&&e.exports?.github?s`<span class="tiny muted">Last push: ${e.exports.github.repo}</span>`:null}
          ${$==="netlify"&&e.exports?.netlify?s`<span class="tiny muted">${e.exports.netlify.url}</span>`:null}</span>
        ${v===$?s`<span class="spinner" />`:s`<${C} name=${x==="download"?"download":"arrow-up-right"} size="s" />`}
      </button>`)}</div>
    </section>

    ${a?.connectors?.length?s`<section class="glass pad-l">
      <div class="section-head"><h3>Connected services</h3><${d} size="sm" kind="ghost" icon="plug" onClick=${()=>E("/studio/connections")}>Manage</${d}></div>
      <p class="tiny faint mb">Calls go through the studio’s secure proxy — keys never reach the browser.</p>
      ${a.connectors.map($=>s`<div class="setting" key=${$.id}><div class="grow"><b class="small">${$.label}</b>${$.purpose?s`<div class="tiny faint">${$.purpose}</div>`:null}</div>
        <${w} kind=${$.connected?"ok":"warn"}>${$.connected?"Connected":"Not connected"}</${w}></div>`)}
    </section>`:null}
  </div>`}function cs({project:e}){const[i,p]=y(e.name),[a,v]=y(e.description||""),[m,r]=y((e.tags||[]).join(", ")),[c,l]=z(async(h={})=>{const $=await fe(`/api/projects/${e.id}`,{name:i,description:a,tags:m.split(",").map(n=>n.trim()).filter(Boolean),...h});W("projects",D($)),A("Saved",{kind:"success"})},[i,a,m]),[f,o]=z(async()=>{await me({title:`Delete ${e.name}?`,message:"Removes it from everywhere: every version, its chat and build history, the idea it came from, its saved data, share link and automations. A running build is stopped first. Copies already installed on a device stay until you uninstall them there. This cannot be undone.",confirm:"Delete forever",danger:!0})&&(await ye(`/api/projects/${e.id}`),_e("projects",e.id),Te("creation",e.id),je(`project:${e.id}`),A("Deleted everywhere"),E("/projects",{replace:!0}))},[e.id]);return s`<div class="col gap-l">
    <section class="glass pad-l col gap">
      <${V} label="Name"><input class="input" value=${i} maxlength="80" onInput=${h=>p(h.target.value)} /></${V}>
      <${V} label="Description"><textarea class="textarea" rows="3" value=${a} onInput=${h=>v(h.target.value)} /></${V}>
      <${V} label="Tags" hint="Comma separated"><input class="input" value=${m} onInput=${h=>r(h.target.value)} /></${V}>
      <div class="row"><span class="grow" /><${d} kind="primary" icon="save" busy=${l} onClick=${()=>c()}>Save</${d}></div>
    </section>
    <section class="glass pad-l">
      <div class="setting"><div class="grow"><b class="small">Favorite</b><div class="tiny faint">Pinned first in the gallery</div></div><${ue} on=${e.favorite} onChange=${h=>c({favorite:h})} /></div>
      <div class="setting"><div class="grow"><b class="small">Archived</b><div class="tiny faint">Hidden from the gallery, still installable</div></div><${ue} on=${e.archived} onChange=${h=>c({archived:h})} /></div>
      <div class="setting"><div class="grow"><b class="small">Origin</b><div class="tiny faint">${e.origin?.kind==="import"?"Imported PWA":e.ideaId?"Built from an idea":"Studio creation"} · created ${K(e.createdAt)}</div></div>
        ${e.ideaId?s`<${d} size="sm" kind="ghost" icon="lightbulb" onClick=${()=>E(`/ideas/${e.ideaId}`)}>Idea</${d}>`:null}</div>
      <div class="setting"><div class="grow"><b class="small">Launches</b><div class="tiny faint">From the gallery</div></div><b>${Ke(e.launches||0)}</b></div>
    </section>
    <section class="glass pad-l" style="border-color:color-mix(in srgb,var(--bad) 30%,transparent)">
      <div class="row gap"><div class="grow"><b class="small">Delete creation</b><div class="tiny faint">Removes all versions and data from the studio</div></div>
        <${d} kind="danger" icon="trash-2" busy=${o} onClick=${f}>Delete</${d}></div>
    </section>
  </div>`}const oe=[["evolve","Evolve & memory","git-merge","Add a module without losing data; search what the AI knows about the code"],["versions","Versions","history","A restore point before every change, with one-tap rollback"],["code","Code","code-xml","Every file, with an editor"],["qa","QA & Simulate","shield-check","Auto-QA results and the Market & Player Simulator"],["ship","Ship","rocket","Install, share and export"],["settings","Settings","settings","Name, archive and delete"]],ds={edit:"evolve",preview:"preview",chat:"chat"};function As({id:e,query:i={}}){const p=te(t=>t.projects.find(b=>b.id===e)),a=te(t=>t.runs),[v,{error:m}]=_(()=>p?Promise.resolve(null):N(`/api/projects/${e}`).then(t=>(W("projects",D(t)),t)),[e]),r=p||v&&D(v),c=ds[i.tab]||i.tab,l=c==="preview"||oe.some(([t])=>t===c)?c:"chat",[f,o]=Ne(`project:${e}:draft`,""),[h,$]=y(!1),n=t=>{T("tap"),H({tab:t==="chat"?void 0:t,v:t==="preview"?i.v:void 0})};if(X(()=>{i.fix&&r?.qa?.issues?.length&&(o(`Fix these QA findings:
${r.qa.issues.filter(t=>t.severity!=="minor").slice(0,8).map(t=>`- ${t.message}${t.file?` (${t.file})`:""}`).join(`
`)}`),H({fix:void 0,tab:void 0}))},[i.fix,r?.id]),!r&&m)return s`<div class="view"><${R} icon="circle-alert" title="Creation not found"
    action=${s`<${d} onClick=${()=>E("/projects")}>All creations</${d}>`}>${m.message}</${R}></div>`;if(!r)return s`<div class="view"><div class="skeleton" style="height:60vh" /></div>`;const u=Object.values(a).find(t=>Be(t)&&t.projectId===r.id),P=t=>{o(`On the element \`${t.selector}\`${t.text?` (\u201C${t.text.slice(0,80)}\u201D)`:""}: `),n("chat")},x=oe.find(([t])=>t===l),M=l!=="chat"&&l!=="settings"&&!r.currentVersion;return s`<div class=${`view wide project-view ${l==="chat"?"is-chat":""}`}>
    <div class="topbar">
      <${I} icon="arrow-left" title="Back" onClick=${()=>be("/projects")} />
      <div class="grow" style="min-width:0">
        <h2 class="ellipsis">${r.name}</h2>
        <div class="tiny faint row gap-s"><${ge} mode=${r.mode} purpose=${r.purpose} /> ${Ce(r)}${r.currentVersion?` \xB7 v${r.currentVersion}`:""}</div>
      </div>
      <${I} icon="star" title=${r.favorite?"Unfavorite":"Favorite"} on=${r.favorite}
        onClick=${()=>fe(`/api/projects/${r.id}`,{favorite:!r.favorite}).then(t=>W("projects",D(t))).catch(se)} />
      ${r.currentVersion?s`<${d} kind="primary" size="sm" icon="play" onClick=${()=>B(r)}>Open</${d}>`:null}
    </div>

    <div class="studio-nav">
      <${ee} value=${x?"":l} onChange=${n} options=${[{value:"chat",label:"Chat",icon:"messages-square"},{value:"preview",label:"Preview",icon:"eye"}]} />
      <button type="button" class=${`more-btn ${x?"on":""}`} aria-haspopup="dialog" onClick=${()=>{T("tap"),$(!0)}}>
        <${C} name=${x?x[2]:"ellipsis"} size="s" /><span>${x?x[1]:"More"}</span>${x?null:s`<${C} name="chevron-down" size="s" class="faint" />`}</button>
    </div>

    ${u&&l!=="chat"?s`<button type="button" class="live-strip glass" onClick=${()=>n("chat")}>
      <span class="live-strip-mascot"><${Me} run=${u} /></span>
      <span class="grow ellipsis small">${u.status==="waiting"?"Waiting for your answers":u.now?.text||"Working on it\u2026"}</span>
      <span class="tiny faint">Chat</span><${C} name="chevron-right" size="s" /></button>`:null}

    ${l==="chat"?s`<${qe} project=${r} draft=${f} setDraft=${o} onPreview=${()=>n("preview")} />`:M?s`<${R} icon="hammer" title=${r.status==="building"?"First build in progress":"Not built yet"}
          action=${s`<${d} icon="messages-square" onClick=${()=>n("chat")}>Open the chat</${d}>`}>
          ${r.status==="building"?"This opens as soon as the first version is ready. Follow every step in the chat.":"Write in the chat to build it."}</${R}>`:l==="preview"?s`<${is} project=${r} version=${Number(i.v)||null} onAsk=${P} />`:l==="evolve"?s`<${as} project=${r} />`:l==="versions"?s`<${ns} project=${r} />`:l==="code"?s`<${ls} project=${r} />`:l==="qa"?s`<${os} project=${r} />`:l==="ship"?s`<${rs} project=${r} />`:s`<${cs} project=${r} key=${r.id} />`}

    ${h?s`<${ve} title="More" icon="ellipsis" onClose=${()=>$(!1)}>
      <div class="col gap-s">${oe.map(([t,b,O,q])=>s`<button type="button" key=${t} class=${`more-item glass ${l===t?"on":""}`}
        onClick=${()=>{$(!1),n(t)}}>
        <${C} name=${O} /><span class="grow"><b class="small">${b}</b><span class="tiny faint" style="display:block">${q}</span></span><${C} name="chevron-right" size="s" class="faint" /></button>`)}</div>
    </${ve}>`:null}
  </div>`}export{As as ProjectStudio,Ss as ProjectsGrid};
