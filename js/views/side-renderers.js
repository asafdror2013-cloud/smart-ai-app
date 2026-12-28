import{useEffect as T,useMemo as F,useRef as N,useState as k}from"preact/hooks";import{html as s,Icon as C,IconButton as q,Button as u,Badge as w,Chip as I,Segmented as H,Sheet as Y,Markdown as J,useAction as A,toast as V,toastError as cs,confirmDialog as os}from"../ui/kit.js";import{ModelPreview as rs}from"./results.js";import{BeatsView as ds}from"./side-beats.js";import{post as E,del as ps,blobUrl as X,runIdOf as $s}from"../lib/api.js";import{useStore as Q}from"../lib/store.js";import{navigate as W}from"../lib/router.js";import{clock as B,copyText as us,timeAgo as ms}from"../lib/util.js";import{withUrls as gs}from"../lib/live.js";import{fx as R,timerTone as U}from"../lib/sound.js";const j=({items:a,icon:i="dot"})=>a?.length?s`<ul class="plain-list">${a.map(e=>s`<li><${C} name=${i} size="s" /><span>${e}</span></li>`)}</ul>`:null,hs=({colors:a})=>s`<div class="swatches">${a.filter(Boolean).map(i=>s`<i style=${`background:${i}`} title=${i} />`)}</div>`,_=async(a,i="Copied")=>{await us(a)&&V(i,{kind:"success",duration:1600})};function Z({info:a,title:i="Scan to open"}){return a?a.enabled?s`<div class="glass pad-l center col gap">
    <span class="caps">${i}</span>
    <div class="qr" dangerouslySetInnerHTML=${{__html:a.qr}} />
    <button type="button" class="linkish small mono" onClick=${()=>_(a.url,"Link copied")}>${a.url}</button>
    ${a.note?s`<p class="tiny faint">${a.note}</p>`:null}
  </div>`:s`<div class="glass pad small muted row gap"><${C} name="qr-code" size="s" /><span class="grow">${a.reason}</span><${u} size="sm" onClick=${()=>W("/settings?section=share")}>Sharing settings</${u}></div>`:null}function vs(a){T(()=>{if(!a||!navigator.wakeLock)return;let i=null,e=!1;return navigator.wakeLock.request("screen").then(l=>{e?l.release():i=l}).catch(()=>{}),()=>{e=!0,i?.release().catch(()=>{})}},[a])}function ss(a,i){if(!(!i||!a||!window.speechSynthesis))try{speechSynthesis.cancel();const e=new SpeechSynthesisUtterance(a);e.rate=1.05,speechSynthesis.speak(e)}catch{}}function es(a,{onPhase:i,onDone:e}={}){const[l,n]=k(0),[r,d]=k(a[0]?.seconds||0),[o,t]=k(null),[m,g]=k(!1),[,p]=k(0),c=N(""),y=N({});y.current={onPhase:i,onDone:e};const f=o?Math.max(0,(o-Date.now())/1e3):r,$=(x,S)=>{if(x>=a.length){t(null),n(a.length-1),d(0),g(!0),y.current.onDone?.();return}const b=Math.max(0,x);n(b),g(!1),S?t(Date.now()+a[b].seconds*1e3):(t(null),d(a[b].seconds)),y.current.onPhase?.(a[b],b)};T(()=>{if(!o)return;const x=setInterval(()=>{const S=(o-Date.now())/1e3;if(S<=0){U("bell"),$(l+1,!0);return}const b=Math.ceil(S);b<=3&&c.current!==`${l}:${b}`&&(c.current=`${l}:${b}`,U("beep")),p(h=>h+1)},200);return()=>clearInterval(x)},[o,l]),T(()=>{n(0),t(null),g(!1),d(a[0]?.seconds||0)},[a]),vs(!!o);const v=a.reduce((x,S)=>x+S.seconds,0);return{idx:l,left:f,done:m,running:!!o,phase:a[l],total:v,elapsed:a.slice(0,l).reduce((x,S)=>x+S.seconds,0)+((a[l]?.seconds||0)-f),toggle(){if(o){d(f),t(null);return}if(m){$(0,!0);return}l===0&&f>=(a[0]?.seconds||0)-.01&&y.current.onPhase?.(a[0],0),t(Date.now()+f*1e3)},next:()=>$(l+1,!!o),prev:()=>$(l-1,!!o),reset(){t(null),n(0),g(!1),d(a[0]?.seconds||0)}}}function K({value:a,size:i=230,stroke:e=6,children:l,cls:n=""}){const r=(i-e)/2,d=2*Math.PI*r;return s`<div class=${`ring-wrap ${n}`} style=${`width:${i}px;height:${i}px`}>
    <svg width=${i} height=${i} class="ring-progress" aria-hidden="true">
      <circle cx=${i/2} cy=${i/2} r=${r} fill="none" stroke="var(--line)" stroke-width=${e} />
      <circle cx=${i/2} cy=${i/2} r=${r} fill="none" stroke="var(--ring, var(--accent))" stroke-width=${e} stroke-linecap="round"
        stroke-dasharray=${d} stroke-dashoffset=${d*(1-Math.max(0,Math.min(1,a)))} style="transition: stroke-dashoffset .25s linear" />
    </svg>
    <div class="ring-inner">${l}</div>
  </div>`}function bs({session:a}){const i=a.result||{},e=a.extra||{},l=Q(m=>m.projects.find(g=>g.id===e.projectId)),n=gs(l),[r,d]=k(null),[o,t]=A(async()=>d(await E(`/api/projects/${e.projectId}/share`)),[e.projectId]);return T(()=>{l?.share&&o()},[l?.id]),s`<div class="col gap-l">
    <div class="glass pad-l col gap impressive-head">
      <div class="row between wrap gap"><${w} kind="accent" icon="zap">${e.label||i.template}</${w}>${i.vibe?s`<${w}>${i.vibe}</${w}>`:null}</div>
      <b class="display" style="font-size:24px">${i.title}</b>
      ${i.tagline?s`<p class="muted" style="margin:0">${i.tagline}</p>`:null}
      <${hs} colors=${i.palette||[]} />
    </div>
    ${n?.urls?s`<div class="impressive-stage"><iframe src=${n.urls.preview} title=${i.title} allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope" loading="lazy" /></div>`:l===void 0&&e.projectId?s`<div class="glass pad small muted">The project for this showpiece was deleted.</div>`:null}
    ${n?.urls?s`<div class="row">
      <${u} block kind="primary" icon="play" onClick=${()=>window.open(n.urls.live,"_blank","noopener")}>Play full screen</${u}>
      <${u} block icon="sliders-horizontal" onClick=${()=>W(`/projects/${n.id}`)}>Tweak in studio</${u}>
    </div>`:null}
    ${n?.urls&&!r?s`<${u} block icon="qr-code" busy=${t} onClick=${o}>Show a QR code for friends</${u}>`:null}
    <${Z} info=${r} title="Scan to play" />
  </div>`}function fs({session:a,saveState:i}){const e=a.result||{},l=e.quiz||[],n=a.state?.quiz?.answers||{},r=e.steps||[],[d,o]=k(1),[t,m]=k(!1),[g,p]=k({}),c=Object.keys(n).length,y=Object.entries(n).filter(([$,v])=>l[$]?.answer===v).length,f=($,v)=>{if(n[$]!=null)return;const x={...n,[$]:v};R(l[$].answer===v?"success":"error"),i({quiz:{answers:x,correct:Object.entries(x).filter(([S,b])=>l[S]?.answer===b).length,total:l.length,at:new Date().toISOString()}})};return s`<div class="col gap-l">
    <div class="glass pad-l col gap">
      <div class="row gap-s wrap">${e.subject?s`<${w} kind="accent">${e.subject}</${w}>`:null}${e.level?s`<${w}>${e.level}</${w}>`:null}</div>
      ${e.problem?s`<div class="problem"><${J} text=${e.problem} /></div>`:null}
      ${e.concept?s`<p class="small muted" style="margin:0"><${C} name="lightbulb" size="s" /> ${e.concept}</p>`:null}
    </div>

    ${r.length?s`<section class="col gap">
      <div class="row between"><span class="caps">Step by step</span>${d<r.length?s`<button type="button" class="linkish small" onClick=${()=>o(r.length)}>Show all</button>`:null}</div>
      <ol class="steps-list">${r.slice(0,d).map(($,v)=>s`<li class="glass pad step-card" key=${v}>
        <b class="small">${v+1}. ${$.title}</b>
        <p class="small" style="margin:6px 0 0">${$.explanation}</p>
        ${$.work?s`<pre class="work">${$.work}</pre>`:null}
      </li>`)}</ol>
      ${d<r.length?s`<${u} block icon="chevron-down" onClick=${()=>{R("tap"),o(d+1)}}>Next step (${d+1}/${r.length})</${u}>`:null}
    </section>`:null}

    ${e.answer?s`<div class="glass pad col gap answer-card">
      ${t||d>=r.length?s`<span class="caps">Answer</span><div class="small"><${J} text=${e.answer} /></div>${e.check?s`<p class="tiny muted" style="margin:0"><${C} name="check-check" size="s" /> ${e.check}</p>`:null}`:s`<${u} block icon="eye" onClick=${()=>m(!0)}>Reveal the answer</${u}>`}
    </div>`:null}

    ${e.mistakes?.length||e.review?.length?s`<div class="grid-2">
      ${e.mistakes?.length?s`<div class="glass pad"><span class="caps">Watch out for</span><${j} items=${e.mistakes} icon="triangle-alert" /></div>`:null}
      ${e.review?.length?s`<div class="glass pad"><span class="caps">Review</span><${j} items=${e.review} icon="book-open" /></div>`:null}
    </div>`:null}

    ${l.length?s`<section class="col gap">
      <div class="row between"><span class="caps">Quiz</span><span class="small mono">${y}/${l.length}${c===l.length?" \xB7 done":""}</span></div>
      ${l.map(($,v)=>{const x=n[v];return s`<div class="glass pad col gap" key=${v}>
          <b class="small">${v+1}. ${$.q}</b>
          <div class="col gap-s">${$.choices.map((S,b)=>s`<button type="button" key=${b} class=${`btn quiz-choice ${x!=null&&b===$.answer?"right":""} ${x===b&&b!==$.answer?"wrong":""}`}
            disabled=${x!=null} onClick=${()=>f(v,b)}>${S}</button>`)}</div>
          ${x!=null&&$.why?s`<p class="tiny muted" style="margin:0"><${C} name=${x===$.answer?"circle-check":"circle-x"} size="s" /> ${$.why}</p>`:null}
        </div>`})}
      ${c?s`<${u} icon="rotate-ccw" onClick=${()=>i({quiz:null})}>Retake the quiz</${u}>`:null}
    </section>`:null}

    ${e.practice?.length?s`<section class="col gap">
      <span class="caps">Practice</span>
      ${e.practice.map(($,v)=>s`<div class="glass pad col gap-s" key=${v}>
        <b class="small">${$.q}</b>
        <div class="row gap-s">
          <${I} on=${g[`h${v}`]} icon="lightbulb" onClick=${()=>p({...g,[`h${v}`]:!g[`h${v}`]})}>Hint</${I}>
          <${I} on=${g[`a${v}`]} icon="eye" onClick=${()=>p({...g,[`a${v}`]:!g[`a${v}`]})}>Answer</${I}>
        </div>
        ${g[`h${v}`]?s`<p class="small muted" style="margin:0">${$.hint}</p>`:null}
        ${g[`a${v}`]?s`<p class="small" style="margin:0"><b>${$.answer}</b></p>`:null}
      </div>`)}
    </section>`:null}
  </div>`}const ys={warmup:"Warm-up",work:"Work",rest:"Rest",cooldown:"Cool-down"};function ks({timeline:a,onComplete:i,autoStart:e=!1,remote:l=!1}){const n=a?.segments||[],[r,d]=k(!0),t=es(n,{onPhase:y=>ss(y.kind==="work"?`${y.label}.${y.rounds>1?` Round ${y.round} of ${y.rounds}.`:""} ${(y.exercises||[]).map(f=>f.name).join(", ")}`:y.kind==="rest"?"Rest":y.label,r),onDone:()=>{ss("Session complete. Great work.",r),R("success"),i?.()}}),m=N(t);m.current=t;const g=N(!1);if(T(()=>{!e||g.current||!n.length||(g.current=!0,m.current.running||m.current.toggle())},[e,n.length]),T(()=>{if(!l)return;const y=f=>{const $=m.current,v=f.detail;v==="pause"&&$.running||v==="resume"&&!$.running?$.toggle():v==="next"?$.next():v==="prev"?$.prev():v==="restart"&&($.reset(),setTimeout(()=>m.current.toggle(),0))};return addEventListener("smartai:timer",y),()=>removeEventListener("smartai:timer",y)},[l]),!n.length)return null;const p=t.phase,c=n[t.idx+1];return s`<div class="glass pad-l col gap center">
    <div class=${`timer-face ${p.kind==="work"?"work":p.kind==="rest"?"rest":""}`} style=${`--ring:${p.kind==="work"?"var(--accent)":p.kind==="rest"?"var(--text-3)":"var(--text-2)"}`}>
      <${K} value=${p.seconds?1-t.left/p.seconds:0}>
        <span class="caps">${ys[p.kind]}${p.kind==="work"&&p.rounds>1?` \xB7 Round ${p.round}/${p.rounds}`:""}</span>
        <span class="big" role="timer" aria-live="off">${B(Math.ceil(t.left))}</span>
        <b class="small ellipsis" style="max-width:180px">${t.done?"Done!":p.label}</b>
      </${K}>
    </div>
    ${p.kind==="work"&&p.exercises?.length?s`<div class="col gap-s" style="width:100%">${p.exercises.map(y=>s`<div class="row gap small"><b class="grow">${y.name}</b><span class="mono tiny">${y.reps}</span></div>${y.cue?s`<p class="tiny faint" style="margin:-4px 0 4px">${y.cue}</p>`:null}`)}</div>`:p.cue?s`<p class="small muted">${p.cue}</p>`:null}
    <div class="row gap center">
      <${q} icon="skip-back" title="Previous" onClick=${t.prev} disabled=${t.idx===0} />
      <button type="button" class=${`play-btn big ${t.running?"on":""}`} onClick=${t.toggle} aria-label=${t.running?"Pause":"Start"}><${C} name=${t.running?"pause":"play"} size="l" /></button>
      <${q} icon="skip-forward" title="Next" onClick=${t.next} />
    </div>
    <div class="bar" style="width:100%"><i style=${`width:${Math.round(t.elapsed/Math.max(1,t.total)*100)}%`} /></div>
    <div class="row between" style="width:100%">
      <span class="tiny faint">${B(t.elapsed)} / ${B(t.total)}</span>
      <span class="tiny faint">${c?`Next: ${c.kind==="rest"?"Rest":c.label}`:"Last segment"}</span>
    </div>
    <div class="row gap-s">
      <${I} on=${r} icon="megaphone" onClick=${()=>d(!r)}>Voice cues</${I}>
      <${I} icon="rotate-ccw" onClick=${t.reset}>Restart</${I}>
    </div>
  </div>`}function ws({session:a}){const i=a.result||{},e=a.input?.frames||[],[l,n]=k(null),r=t=>{const m=/^(\d+):(\d{1,2})$/.exec(String(t||"").trim());return m?Number(m[1])*60+Number(m[2]):null},d=t=>t==null||!e.length?null:e.reduce((m,g,p)=>Math.abs(g.t-t)<Math.abs(e[m].t-t)?p:m,0),o=Math.max(0,Math.min(10,Number(i.score)||0));return s`<div class="col gap-l">
    <div class="glass pad-l row gap">
      <div class="score-big"><b>${o.toFixed(o%1?1:0)}</b><span class="tiny faint">/10</span></div>
      <div class="col gap-s grow"><b>${i.technique}</b><p class="small muted" style="margin:0">${i.summary}</p></div>
    </div>
    ${e.length?s`<div class="thumbs filmstrip">${e.map((t,m)=>s`<button type="button" key=${m} class=${`thumb-img ${l===m?"on":""}`} onClick=${()=>n(m)}><img src=${X(t.blobId)} alt=${`Frame at ${B(t.t)}`} /><span class="thumb-t">${B(t.t)}</span></button>`)}</div>`:null}
    ${l!=null&&e[l]?s`<img class="frame-focus" src=${X(e[l].blobId)} alt="" />`:null}
    ${i.strengths?.length?s`<div class="glass pad"><span class="caps">Strengths</span><${j} items=${i.strengths} icon="circle-check" /></div>`:null}
    ${i.issues?.length?s`<section class="col gap"><span class="caps">Fix these</span>
      ${i.issues.map((t,m)=>s`<button type="button" class="glass pad col gap-s issue-card" key=${m} onClick=${()=>n(d(r(t.t)))}>
        <div class="row gap"><${w} kind="accent">${t.t||"\u2014"}</${w}><b class="small grow">${t.issue}</b></div>
        <p class="small" style="margin:0"><${C} name="wrench" size="s" /> ${t.fix}</p>
        ${t.drill?s`<p class="tiny muted" style="margin:0"><${C} name="dumbbell" size="s" /> ${t.drill}</p>`:null}
      </button>`)}
    </section>`:null}
    ${i.drills?.length?s`<div class="glass pad"><span class="caps">Drills</span><${j} items=${i.drills} icon="dumbbell" /></div>`:null}
    ${i.limits?s`<p class="tiny faint"><${C} name="info" size="s" /> ${i.limits}</p>`:null}
  </div>`}function xs({session:a,saveState:i}){if(a.extra?.clip||a.mode==="clip")return s`<${ws} session=${a} />`;const e=a.result||{},l=a.state?.completed||[],n=a.extra?.timeline,r=(d,o)=>o?.length?s`<div class="glass pad col gap-s"><span class="caps">${d}</span>${o.map(t=>s`<div class="row gap small"><span class="grow">${t.name}</span><span class="mono tiny">${t.seconds?B(t.seconds):""}</span></div>`)}</div>`:null;return s`<div class="col gap-l">
    <div class="row gap-s wrap">${e.discipline?s`<${w} kind="accent">${e.discipline}</${w}>`:null}${e.focus?s`<${w}>${e.focus}</${w}>`:null}${e.level?s`<${w}>${e.level}</${w}>`:null}${n?s`<${w} icon="timer">${B(n.totalSec)}</${w}>`:null}${l.length?s`<${w} icon="flame">${l.length}× done</${w}>`:null}</div>
    <${ks} timeline=${n} onComplete=${()=>i({completed:[...l,{at:new Date().toISOString(),totalSec:n?.totalSec||0}].slice(-60)})} />
    ${r("Warm-up",e.warmup)}
    ${(e.blocks||[]).map((d,o)=>s`<div class="glass pad col gap-s" key=${o}>
      <div class="row between"><b class="small">${d.name}</b><span class="tiny faint mono">${d.rounds} × ${B(d.workSec)} / ${B(d.restSec)} rest</span></div>
      ${(d.exercises||[]).map(t=>s`<div class="col" style="gap:0"><div class="row gap small"><span class="grow">${t.name}</span><span class="mono tiny">${t.reps}</span></div>${t.cue?s`<span class="tiny faint">${t.cue}</span>`:null}</div>`)}
    </div>`)}
    ${r("Cool-down",e.cooldown)}
    ${e.safety?.length?s`<div class="glass pad"><span class="caps">Safety</span><${j} items=${e.safety} icon="shield-alert" /></div>`:null}
  </div>`}const as={school:"School",training:"Training",gaming:"Gaming",building:"Building",rest:"Rest",meal:"Meals",social:"Social",other:"Other"},ns=a=>{const i=/^(\d{1,2}):(\d{2})$/.exec(String(a||""));return i?Number(i[1])*60+Number(i[2]):null},Cs=()=>{const a=new Date;return`${a.getFullYear()}-${String(a.getMonth()+1).padStart(2,"0")}-${String(a.getDate()).padStart(2,"0")}`};function Ss({sprint:a,sprints:i}){const[e,l]=k(0),n=i[e]?.cycles||a.cycles||4,r=F(()=>{const t=[];for(let m=1;m<=n;m++)t.push({kind:"focus",label:`Focus ${m}/${n}`,seconds:a.focusMin*60}),t.push(m<n?{kind:"break",label:"Short break",seconds:a.breakMin*60}:{kind:"long",label:"Long break",seconds:a.longBreakMin*60});return t},[n,a.focusMin,a.breakMin,a.longBreakMin]),d=es(r,{onDone:()=>R("success")}),o=d.phase;return s`<div class="glass pad-l col gap center">
    <div class="row between" style="width:100%"><span class="caps">Focus sprints</span><span class="tiny faint mono">${a.focusMin}/${a.breakMin} × ${n}</span></div>
    ${i.length?s`<select class="select" value=${e} onChange=${t=>l(Number(t.target.value))} aria-label="Sprint block">${i.map((t,m)=>s`<option value=${m}>${t.title} · ${t.start}–${t.end} (${t.cycles}×)</option>`)}</select>`:null}
    <div class="timer-face" style=${`--ring:${o.kind==="focus"?"var(--accent)":"var(--text-3)"}`}>
      <${K} value=${o.seconds?1-d.left/o.seconds:0} size=${200}>
        <span class="caps">${o.label}</span><span class="big" role="timer" style="font-size:52px">${B(Math.ceil(d.left))}</span>
      </${K}>
    </div>
    <div class="row gap center">
      <${q} icon="rotate-ccw" title="Restart" onClick=${d.reset} />
      <button type="button" class=${`play-btn big ${d.running?"on":""}`} onClick=${d.toggle} aria-label=${d.running?"Pause":"Start"}><${C} name=${d.running?"pause":"play"} size="l" /></button>
      <${q} icon="skip-forward" title="Skip" onClick=${d.next} />
    </div>
  </div>`}function Ms({session:a,saveState:i}){const e=a.result||{},l=a.extra||{},n=new Set(a.state?.done||[]),[,r]=k(0);T(()=>{const p=setInterval(()=>r(c=>c+1),6e4);return()=>clearInterval(p)},[]);const d=!e.date||e.date===Cs(),o=new Date().getHours()*60+new Date().getMinutes(),t=Object.entries(l.totals||{}).sort((p,c)=>c[1]-p[1]),m=Math.max(1,...t.map(([,p])=>p)),g=p=>{const c=new Set(n);c.has(p)?c.delete(p):c.add(p),R("toggle"),i({done:[...c]})};return s`<div class="col gap-l">
    ${e.summary?s`<p class="muted" style="margin:0">${e.summary}</p>`:null}
    ${e.priorities?.length?s`<div class="glass pad"><span class="caps">Top priorities</span><ol class="prio-list">${e.priorities.map(p=>s`<li>${p}</li>`)}</ol></div>`:null}
    ${l.overlaps?.length?s`<div class="glass pad small warn"><${C} name="triangle-alert" size="s" /> Overlaps: ${l.overlaps.join(" \xB7 ")}</div>`:null}
    <section class="col gap-s">
      <div class="row between"><span class="caps">Your day</span><span class="tiny faint">${n.size}/${(e.blocks||[]).length} done</span></div>
      ${(e.blocks||[]).map((p,c)=>{const y=ns(p.start),f=ns(p.end),$=d&&y!=null&&f!=null&&o>=y&&o<f;return s`<div class=${`lane ln-${p.lane} ${n.has(c)?"done":""} ${$?"current":""}`} key=${c}>
          <button type="button" class=${`check ${n.has(c)?"on":""}`} role="checkbox" aria-checked=${n.has(c)?"true":"false"} aria-label=${`Done: ${p.title}`} onClick=${()=>g(c)}><${C} name="check" size="s" /></button>
          <span class="mono tiny lane-time">${p.start}<br />${p.end}</span>
          <span class="grow" style="min-width:0"><b class="small">${p.title}</b>${p.notes?s`<span class="tiny faint" style="display:block">${p.notes}</span>`:null}</span>
          <span class="col" style="gap:4px;align-items:flex-end">
            <span class="tiny faint">${as[p.lane]||p.lane}</span>
            ${p.sprint?s`<${w} icon="timer">sprints</${w}>`:null}${$?s`<${w} kind="live">now</${w}>`:null}
          </span>
        </div>`})}
    </section>
    <${Ss} sprint=${e.sprint||{focusMin:25,breakMin:5,cycles:4,longBreakMin:15}} sprints=${l.sprints||[]} />
    ${t.length?s`<div class="glass pad col gap-s">
      <span class="caps">Balance</span>
      ${t.map(([p,c])=>s`<div class="balance-row ln-${p}"><span class="small">${as[p]||p}</span><span class="bar"><i style=${`width:${c/m*100}%`} /></span><span class="mono tiny">${Math.floor(c/60)}h ${String(c%60).padStart(2,"0")}m</span></div>`)}
    </div>`:null}
    ${e.tips?.length?s`<div class="glass pad"><span class="caps">Tips</span><${j} items=${e.tips} icon="sparkle" /></div>`:null}
  </div>`}function zs({session:a}){const i=a.result||{},e=a.extra?.model,l=e?.spec,n=Object.keys(l?.pivots||{}),r=(l?.parts?.length||0)+n.reduce((o,t)=>o+(l.pivots[t].parts?.length||0),0),d=()=>{const o=new Blob([JSON.stringify(e,null,2)],{type:"application/json"}),t=document.createElement("a");t.href=URL.createObjectURL(o),t.download=`${l?.name||"asset"}.modelkit.json`,t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),3e3)};return s`<div class="col gap-l">
    ${e?s`<${rs} model=${e} height=${340} />`:null}
    <p class="tiny faint center" style="margin-top:-8px">Drag to orbit · scroll to zoom</p>
    ${i.description?s`<p class="muted" style="margin:0">${i.description}</p>`:null}
    <div class="stats">
      <div class="stat"><span class="stat-label">Parts</span><span class="stat-value">${r}</span></div>
      <div class="stat"><span class="stat-label">Pivots</span><span class="stat-value">${n.length}</span></div>
      <div class="stat"><span class="stat-label">Height</span><span class="stat-value">${l?.height??i.height} m</span></div>
      <div class="stat"><span class="stat-label">Budget</span><span class="stat-value">${l?.budget||i.budget}</span></div>
    </div>
    <div class="glass pad col gap">
      <div class="row between"><span class="caps">Material palette</span><span class="tiny faint">${e?.style} · ${e?.lighting} light</span></div>
      <div class="swatch-roles">${Object.entries(e?.palette||{}).map(([o,t])=>s`<span><i style=${`background:${t}`} />${o}</span>`)}</div>
      ${n.length?s`<p class="tiny muted" style="margin:0"><${C} name="bone" size="s" /> Pivots for procedural animation: ${n.join(", ")}</p>`:null}
      <p class="tiny faint" style="margin:0">Built from ModelKit primitives only — one modeling method, clean single-primitive geometry.</p>
    </div>
    <div class="row">
      <${u} block icon="copy" onClick=${()=>_(JSON.stringify(e,null,2),"ModelKit spec copied")}>Copy spec</${u}>
      <${u} block icon="download" onClick=${d}>Download</${u}>
    </div>
    ${e?.shader?s`<details class="glass pad"><summary class="small"><${C} name="sparkles" size="s" /> Material shader (GLSL)</summary>
      <pre class="code mt">${e.shader}</pre><${u} size="sm" icon="copy" onClick=${()=>_(e.shader,"Shader copied")}>Copy shader</${u}></details>`:null}
  </div>`}const Ds={critical:"bad",major:"warn",minor:""};function Rs({session:a,update:i}){const e=a.result||{},l=a.extra||{},n=Q(o=>o.projects.find(t=>t.id===l.projectId)),[r,d]=A(async()=>{const o=await E(`/api/side/sessions/${a.id}/apply`);i({applied:{version:o.version,at:new Date().toISOString()}}),R("success"),V(`Saved as version ${o.version}`,{kind:"success",action:{label:"Open",onClick:()=>W(`/projects/${o.projectId}`)}})},[a.id]);return s`<div class="col gap-l">
    <div class="glass pad-l col gap">
      <div class="row gap-s wrap">${e.language?s`<${w} kind="accent">${e.language}</${w}>`:null}${l.file?s`<${w} icon="file-code">${l.file}</${w}>`:null}${n?s`<${w} icon="box">${n.name}</${w}>`:null}</div>
      <p style="margin:0">${e.summary}</p>
    </div>
    ${e.issues?.length?s`<section class="col gap"><span class="caps">Bugs found</span>
      ${e.issues.map((o,t)=>s`<div class="glass pad col gap-s" key=${t}>
        <div class="row gap"><${w} kind=${Ds[o.severity]||""}>${o.severity}</${w}>${o.line?s`<span class="tiny faint mono">line ${o.line}</span>`:null}</div>
        <b class="small">${o.problem}</b>
        <p class="small muted" style="margin:0"><${C} name="wrench" size="s" /> ${o.fix}</p>
      </div>`)}
    </section>`:s`<div class="glass pad small"><${C} name="circle-check" size="s" /> No bugs found.</div>`}
    ${l.diff?.lines?.length?s`<section class="col gap">
      <div class="row between"><span class="caps">Changes</span><span class="tiny mono"><span class="ok">+${l.diff.added}</span> <span class="bad">−${l.diff.removed}</span></span></div>
      <div class="diff">${l.diff.lines.map(([o,t],m)=>s`<div key=${m} class=${o==="+"?"add":o==="-"?"del":o==="\u2026"?"skip":""}>${o==="\u2026"?`\u22EF ${t}`:`${o} ${t}`}</div>`)}</div>
    </section>`:l.diff?.truncated?s`<p class="tiny faint">The file is too large for a line-by-line diff (${l.diff.added} lines).</p>`:null}
    ${l.projectId&&l.file&&e.fixedCode?s`<div class="glass pad row gap">
      <${C} name="git-commit-horizontal" />
      <span class="grow small">${a.applied?.version?`Applied as version ${a.applied.version} \u2014 the previous version stays a restore point.`:`Write the fix into ${l.file} as a new version (you can roll back any time).`}</span>
      ${a.applied?.version?s`<${u} size="sm" icon="arrow-right" onClick=${()=>W(`/projects/${l.projectId}`)}>Open</${u}>`:s`<${u} size="sm" kind="primary" icon="check" busy=${d} onClick=${r}>Apply fix</${u}>`}
    </div>`:null}
    ${e.fixedCode?s`<details class="glass pad"><summary class="small"><${C} name="code" size="s" /> Fixed code</summary><pre class="code mt">${e.fixedCode}</pre>
      <${u} size="sm" icon="copy" onClick=${()=>_(e.fixedCode,"Fixed code copied")}>Copy</${u}></details>`:null}
    ${e.optimizations?.length?s`<section class="col gap"><span class="caps">Performance</span>
      ${e.optimizations.map((o,t)=>s`<details class="glass pad" key=${t}><summary class="small"><${w} kind=${o.impact==="high"?"accent":""}>${o.impact}</${w}> ${o.title}</summary>
        ${o.before?s`<span class="tiny faint">Before</span><pre class="code">${o.before}</pre>`:null}${o.after?s`<span class="tiny faint">After</span><pre class="code">${o.after}</pre>`:null}
      </details>`)}
    </section>`:null}
    ${e.checks?.length?s`<div class="glass pad"><span class="caps">Verify by running it</span><${j} items=${e.checks} icon="list-checks" /></div>`:null}
  </div>`}const Ls={"single-elimination":"Single elimination","double-elimination":"Double elimination","round-robin":"Round robin",swiss:"Swiss",ladder:"Ladder","challenge-series":"Challenge series"},ls={winners:0,league:0,swiss:0,losers:1,final:2};function js(a){const i=new Map;for(const n of a.matches||[]){if(n.pa===-1&&n.pb===-1)continue;const r=`${n.bracket}:${n.round}`;i.has(r)||i.set(r,{bracket:n.bracket,round:n.round,matches:[]}),i.get(r).matches.push(n)}const e=Math.max(0,...(a.matches||[]).filter(n=>n.bracket==="winners").map(n=>n.round)),l=n=>{if(n.bracket==="final")return n.matches[0]?.label||"Final";if(n.bracket==="losers")return`Losers \xB7 R${n.round}`;if(n.bracket==="winners"&&a.format!=="double-elimination"){const r=e-n.round;return r===0?"Final":r===1?"Semifinals":r===2?"Quarterfinals":`Round ${n.round}`}return`${n.bracket==="winners"?"Winners \xB7 ":""}Round ${n.round}`};return[...i.values()].sort((n,r)=>(ls[n.bracket]??0)-(ls[r.bracket]??0)||n.round-r.round).map(n=>({...n,title:l(n)}))}function Ts({match:a,b:i,onClose:e,onSave:l}){const n=c=>c==null?"TBD":c<0?"bye":i.participants[c]?.name||"?",[r,d]=k(a.scoreA??""),[o,t]=k(a.scoreB??""),m=["single-elimination","double-elimination"].includes(i.format),g=c=>l({action:"result",matchId:a.id,scoreA:r===""?null:Number(r),scoreB:o===""?null:Number(o),winner:c}),p=r!==""&&o!==""&&(!m||Number(r)!==Number(o));return s`<${Y} title="Record result" icon="trophy" onClose=${e}>
    <div class="col gap">
      <div class="score-grid">
        <b class="small ellipsis">${n(a.pa)}</b><input class="input" type="number" inputmode="numeric" min="0" value=${r} onInput=${c=>d(c.target.value)} aria-label=${`${n(a.pa)} score`} />
        <b class="small ellipsis">${n(a.pb)}</b><input class="input" type="number" inputmode="numeric" min="0" value=${o} onInput=${c=>t(c.target.value)} aria-label=${`${n(a.pb)} score`} />
      </div>
      ${p?s`<${u} block kind="primary" icon="check" onClick=${()=>g("auto")}>Save — winner by score</${u}>`:null}
      <div class="row">
        <${u} block icon="crown" onClick=${()=>g("a")}>${n(a.pa)} won</${u}>
        <${u} block icon="crown" onClick=${()=>g("b")}>${n(a.pb)} won</${u}>
      </div>
      ${m?null:s`<${u} block icon="equal" onClick=${()=>g("draw")}>Draw</${u}>`}
      ${a.result||a.winner!=null?s`<${u} block kind="ghost" icon="eraser" onClick=${()=>g(null)}>Clear result</${u}>`:null}
    </div>
  </${Y}>`}function Is({b:a,act:i}){const[e,l]=k(""),[n,r]=k(""),d=a.ladder||[],o=t=>a.participants[t]?.name||"?";return s`<div class="glass pad col gap">
    <span class="caps">Ladder challenge</span>
    <p class="tiny faint" style="margin:0">Beat someone ranked above you to take their place.</p>
    <div class="row gap">
      <select class="select" value=${e} onChange=${t=>l(t.target.value)} aria-label="Challenger"><option value="">Challenger</option>${d.map((t,m)=>s`<option value=${t}>#${m+1} ${o(t)}</option>`)}</select>
      <select class="select" value=${n} onChange=${t=>r(t.target.value)} aria-label="Defender"><option value="">Defender</option>${d.map((t,m)=>s`<option value=${t}>#${m+1} ${o(t)}</option>`)}</select>
    </div>
    ${e!==""&&n!==""&&e!==n?s`<div class="row">
      <${u} block icon="crown" onClick=${()=>i({action:"ladder",challenger:Number(e),defender:Number(n),winner:Number(e)})}>${o(Number(e))} won</${u}>
      <${u} block icon="shield" onClick=${()=>i({action:"ladder",challenger:Number(e),defender:Number(n),winner:Number(n)})}>${o(Number(n))} held</${u}>
    </div>`:null}
  </div>`}function Bs({b:a,act:i}){const e=a.series?.challenges||[];return e.length?s`<div class="glass pad col gap">
    <span class="caps">Challenge points</span>
    <div class="table-wrap"><table class="data-table">
      <thead><tr><th>Player</th>${e.map(l=>s`<th>${l}</th>`)}</tr></thead>
      <tbody>${a.participants.map((l,n)=>s`<tr key=${n}><td>${l.name}</td>${e.map(r=>s`<td><input class="input mini num" type="number" inputmode="numeric" value=${a.series.points?.[n]?.[r]??""}
        aria-label=${`${l.name} \u2014 ${r}`} onChange=${d=>i({action:"points",participant:n,challenge:r,points:Number(d.target.value)||0})} /></td>`)}</tr>`)}</tbody>
    </table></div>
  </div>`:null}function Os({session:a,update:i}){const e=a.result||{},l=a.state?.bracket,[n,r]=k(null),[d,o]=k(null),[t,m]=A(async h=>{const M=await E(`/api/side/sessions/${a.id}/tournament`,h);i({state:M.state}),R(h.action==="result"?"success":"tap")},[a.id]),[g,p]=A(async()=>{const h=await E(`/api/side/sessions/${a.id}/board`);o(h),h.enabled&&i({share:{token:"on"}})},[a.id]),c=async()=>{try{await ps(`/api/side/sessions/${a.id}/board`),o(null),i({share:null}),V("Live board stopped")}catch(h){cs(h)}},y=async()=>{await os({title:"Reset the bracket?",message:"All recorded results are cleared.",confirm:"Reset",danger:!0})&&t({action:"reset"})};if(!l)return s`<div class="glass pad small muted">No bracket yet. <${u} size="sm" onClick=${()=>t({action:"reset"})}>Create it</${u}></div>`;const f=h=>h==null?"TBD":h<0?"bye":l.participants[h]?.name||"?",$=l.champion!=null&&l.champion>=0?f(l.champion):null,v=["ladder","challenge-series"].includes(l.format)?[]:js(l),x=Math.max(0,...(l.matches||[]).map(h=>h.round)),S=l.format==="swiss"&&x<l.rounds&&(l.matches||[]).filter(h=>h.round===x).every(h=>h.winner!=null),b=l.format!=="ladder";return s`<div class="col gap-l">
    <div class="glass pad-l col gap">
      <div class="row gap-s wrap"><${w} kind="accent" icon="trophy">${Ls[l.format]||l.format}</${w}><${w} icon="users">${l.participants.length}</${w}></div>
      ${e.intro?s`<p style="margin:0">${e.intro}</p>`:null}
      ${e.formatWhy?s`<p class="tiny muted" style="margin:0">${e.formatWhy}</p>`:null}
    </div>
    ${$?s`<div class="glass pad-l center col gap champion"><${C} name="crown" size="l" /><span class="caps">Champion</span><b class="display" style="font-size:22px">${$}</b></div>`:null}

    ${v.length?s`<section class="col gap">
      <div class="row between"><span class="caps">Bracket</span><span class="tiny faint">Tap a player to record a result</span></div>
      <div class="bracket">${v.map(h=>s`<div class="round" key=${`${h.bracket}${h.round}`}>
        <span class="tiny faint caps">${h.title}</span>
        ${h.matches.map(M=>{const L=M.pa!=null&&M.pb!=null&&M.pa>=0&&M.pb>=0,O=z=>{const D=z==="a"?M.pa:M.pb,P=M.winner!=null&&M.winner!=="draw"&&M.winner===D&&D>=0,is=M.winner!=null&&M.winner!=="draw"&&M.winner!==D;return s`<button type="button" class=${`${P?"win":""} ${is?"lose":""}`} disabled=${!L||m} onClick=${()=>r(M)}>
              ${P?s`<${C} name="crown" size="s" />`:null}<span class=${`ellipsis ${D==null||D<0?"faint":""}`}>${f(D)}</span>
              <span class="sc">${(z==="a"?M.scoreA:M.scoreB)??(M.winner==="draw"?"\xBD":"")}</span>
            </button>`};return s`<div class="match" key=${M.id}>${O("a")}${O("b")}</div>`})}
      </div>`)}</div>
      ${S?s`<${u} icon="arrow-right" busy=${m} onClick=${()=>t({action:"next-round"})}>Pair the next round</${u}>`:null}
    </section>`:null}

    ${l.format==="ladder"?s`<${Is} b=${l} act=${t} />`:null}
    ${l.format==="challenge-series"?s`<${Bs} b=${l} act=${t} />`:null}

    <section class="col gap">
      <span class="caps">${l.format==="ladder"?"Ladder":"Leaderboard"}</span>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>#</th><th class="l">Player</th>${b&&l.format!=="challenge-series"?s`<th>W</th><th>D</th><th>L</th><th>+/−</th>`:null}${b?s`<th>Pts</th>`:null}</tr></thead>
        <tbody>${(l.standings||[]).map(h=>s`<tr key=${h.index} class=${h.rank===1?"lead":""}><td>${h.rank}</td><td class="l">${h.name}${h.team?s` <span class="tiny faint">${h.team}</span>`:null}</td>
          ${b&&l.format!=="challenge-series"?s`<td>${h.wins}</td><td>${h.draws}</td><td>${h.losses}</td><td>${h.for-h.against}</td>`:null}${b?s`<td><b>${h.points}</b></td>`:null}</tr>`)}</tbody>
      </table></div>
    </section>

    <div class="glass pad col gap">
      <div class="row gap"><${C} name="radio-tower" /><span class="grow small">${a.share?.token?"The live leaderboard is on \u2014 friends on your Wi-Fi see every result as you record it.":"Share a live leaderboard friends can open on their phones."}</span></div>
      <div class="row">
        <${u} block icon="qr-code" busy=${p} onClick=${g}>${a.share?.token?"Show QR":"Share live board"}</${u}>
        ${a.share?.token?s`<${u} icon="circle-stop" onClick=${c}>Stop</${u}>`:null}
      </div>
      <${Z} info=${d} title="Live leaderboard" />
    </div>

    ${e.challenges?.length?s`<section class="col gap"><span class="caps">Challenges</span>
      ${e.challenges.map((h,M)=>s`<div class="glass pad col gap-s" key=${M}><b class="small">${h.title}</b><p class="small" style="margin:0">${h.rules}</p><p class="tiny muted" style="margin:0"><${C} name="calculator" size="s" /> ${h.scoring}</p>${h.fun?s`<p class="tiny faint" style="margin:0">${h.fun}</p>`:null}</div>`)}
    </section>`:null}
    ${e.scoring?.length?s`<div class="glass pad"><span class="caps">Scoring & tiebreaks</span><${j} items=${e.scoring} icon="scale" /></div>`:null}
    ${e.schedule?.length?s`<div class="glass pad"><span class="caps">Schedule</span><${j} items=${e.schedule} icon="clock" /></div>`:null}
    ${e.prizes?.length?s`<div class="glass pad"><span class="caps">Prizes</span><${j} items=${e.prizes} icon="gift" /></div>`:null}
    <${u} kind="ghost" icon="rotate-ccw" onClick=${y}>Reset bracket</${u}>
    ${n?s`<${Ts} match=${n} b=${l} onClose=${()=>r(null)} onSave=${async h=>{r(null),await t(h)}} />`:null}
  </div>`}function Ps({session:a,update:i}){const e=a.result||{},l=a.extra||{},n=e.lessons||[],[r,d]=k(()=>new Set(n.map((b,h)=>h))),[o,t]=k(!1),[m,g]=k(null),p=Q(b=>m?b.runs[m]:null),[c,y]=A(async()=>{const b=await E(`/api/side/sessions/${a.id}/lessons`,{indexes:[...r]});t(!0),R("success"),V(`${b.length} lesson${b.length===1?"":"s"} saved \u2014 every matching build now follows ${b.length===1?"it":"them"}`,{kind:"success",action:{label:"Training",onClick:()=>W("/studio/training?tab=lessons")}})},[a.id,r]),[f,$]=A(async()=>{const b=await E(`/api/side/sessions/${a.id}/playbook`);i({applied:{playbook:b.name,at:new Date().toISOString()}}),R("success"),V(`Playbook \u201C${b.title||b.name}\u201D updated (Reset restores the default)`,{kind:"success"})},[a.id]),[v,x]=A(async()=>{const b=await E(`/api/side/sessions/${a.id}/tests`);g($s(b))},[a.id]),S=p&&["queued","running","waiting"].includes(p.status);return s`<div class="col gap-l">
    <div class="glass pad-l col gap"><span class="caps">Target</span><b>${e.target}</b></div>
    ${e.diagnosis?.length?s`<section class="col gap"><span class="caps">What's holding it back</span>
      ${e.diagnosis.map((b,h)=>s`<div class="glass pad col gap-s" key=${h}><b class="small">${b.problem}</b><p class="small muted" style="margin:0">${b.why}</p></div>`)}
    </section>`:null}
    ${e.improved?s`<section class="col gap">
      <div class="row between"><span class="caps">Improved version</span><${u} size="sm" icon="copy" onClick=${()=>_(e.improved,"Prompt copied")}>Copy</${u}></div>
      <pre class="code prompt-text">${e.improved}</pre>
      ${l.playbook?s`<div class="glass pad row gap"><${C} name="book-open" /><span class="grow small">${a.applied?.playbook?`Applied to the \u201C${a.applied.playbook}\u201D playbook.`:`Replace the \u201C${l.playbook}\u201D playbook with this version.`}</span>
        ${a.applied?.playbook?s`<${u} size="sm" icon="arrow-right" onClick=${()=>W("/studio/training")}>Training</${u}>`:s`<${u} size="sm" kind="primary" icon="check" busy=${$} onClick=${f}>Apply</${u}>`}</div>`:null}
    </section>`:null}
    ${n.length?s`<section class="col gap"><span class="caps">Rules worth keeping</span>
      ${n.map((b,h)=>s`<label class="item" key=${h}>
        <button type="button" class=${`check ${r.has(h)?"on":""}`} role="checkbox" aria-checked=${r.has(h)?"true":"false"} aria-label="Keep this rule" onClick=${M=>{M.preventDefault();const L=new Set(r);L.has(h)?L.delete(h):L.add(h),d(L)}}><${C} name="check" size="s" /></button>
        <span class="grow small">${b.text}</span><${w}>${b.scope}</${w}>
      </label>`)}
      <${u} icon=${o?"check":"graduation-cap"} busy=${y} disabled=${!r.size||o} onClick=${c}>${o?"Saved as lessons":`Save ${r.size} as lessons`}</${u}>
    </section>`:null}
    ${e.tests?.length?s`<section class="col gap">
      <div class="row between"><span class="caps">Test cases</span>${a.tests?s`<span class="small mono">${a.tests.passed}/${a.tests.results.length} passed</span>`:null}</div>
      ${(a.tests?.results||e.tests).map((b,h)=>s`<details class="glass pad" key=${h}>
        <summary class="small">${b.pass===!0?s`<${C} name="circle-check" size="s" class="ok" />`:b.pass===!1?s`<${C} name="circle-x" size="s" class="bad" />`:s`<${C} name="flask-conical" size="s" />`} ${b.input}</summary>
        <p class="tiny muted mt">Expect: ${b.expect}</p>
        ${b.note?s`<p class="tiny" style="margin:0">${b.note}</p>`:null}
        ${b.output?s`<pre class="code mt">${b.output}</pre>`:null}
      </details>`)}
      <${u} icon="play" busy=${x||S} onClick=${v}>${S?`Testing\u2026 ${Math.round((p.progress||0)*100)}%`:a.tests?"Run the tests again":"Run the tests"}</${u}>
      ${p?.status==="failed"?s`<p class="small bad">${p.error||"The test run failed."}</p>`:null}
    </section>`:null}
  </div>`}function Ns(a,i,e){const l=g=>g.children?.length?g.children.reduce((p,c)=>p+l(c),0):1,n=g=>g.children?.length?1+Math.max(...g.children.map(n)):0,r=Math.max(1,n(a)),d=(Math.min(i,e)/2-34)/r,o=[],t=[],m=(g,p,c,y,f,$)=>{const v=(p+c)/2,x=y*d,S={id:g.id||"root",label:g.label,note:g.note,order:g.order,depth:y,a:v,x:i/2+Math.cos(v)*x,y:e/2+Math.sin(v)*x,branch:$};o.push(S),f&&t.push({from:f,to:S});let b=p;const h=l(g);(g.children||[]).forEach((M,L)=>{const O=(c-p)*l(M)/h;m(M,b,b+O,y+1,S,y===0?L:$),b+=O})};return m(a,-Math.PI/2,3*Math.PI/2,0,null,0),{nodes:o,links:t}}function As({tree:a}){const i=N(null),[e,l]=k(640),[n,r]=k(null),[d,o]=k(!1);T(()=>{const c=i.current;if(!c)return;const y=new ResizeObserver(()=>l(Math.max(600,c.clientWidth)));return y.observe(c),()=>y.disconnect()},[d]);const t=Math.round(Math.min(560,Math.max(420,e*.72))),{nodes:m,links:g}=F(()=>Ns(a,e,t),[a,e,t]),p=({n:c})=>s`<li><b class="small">${c.label}</b>${c.note?s` <span class="tiny faint">— ${c.note}</span>`:null}${c.children?.length?s`<ul>${c.children.map(y=>s`<${p} n=${y} />`)}</ul>`:null}</li>`;return s`<div class="col gap">
    <div class="row between"><span class="caps">Mind map</span><${H} value=${d?"outline":"map"} onChange=${c=>o(c==="outline")} options=${[{value:"map",label:"Map",icon:"network"},{value:"outline",label:"Outline",icon:"list-tree"}]} /></div>
    ${d?s`<ul class="outline glass pad">${(a.children||[]).map(c=>s`<${p} n=${c} />`)}</ul>`:s`<div class="mindmap-wrap glass" ref=${i}>
      <svg class="mindmap" width=${e} height=${t} viewBox=${`0 0 ${e} ${t}`} role="img" aria-label=${`Mind map of ${a.label}`}>
        ${g.map((c,y)=>s`<path key=${y} class="mm-link" d=${`M${c.from.x},${c.from.y} Q${(c.from.x+c.to.x)/2+(c.to.y-c.from.y)*.12},${(c.from.y+c.to.y)/2-(c.to.x-c.from.x)*.12} ${c.to.x},${c.to.y}`} style=${`opacity:${1-c.to.depth*.16}`} />`)}
        ${m.map(c=>{if(!c.depth)return s`<g class="root" key="root"><rect x=${c.x-Math.min(150,c.label.length*4.2+22)} y=${c.y-17} width=${Math.min(300,c.label.length*8.4+44)} height="34" rx="17" class="mm-root" /><text x=${c.x} y=${c.y+4.5} text-anchor="middle">${c.label}</text></g>`;const y=Math.cos(c.a)>=0;return s`<g key=${c.id} class=${`mm-node ${n?.id===c.id?"on":""}`} onClick=${()=>r(n?.id===c.id?null:c)} role="button" tabindex="0" onKeyDown=${f=>(f.key==="Enter"||f.key===" ")&&r(c)}>
            <circle cx=${c.x} cy=${c.y} r=${c.depth===1?7:5} class="mm-dot" style=${`opacity:${1-(c.depth-1)*.2}`} />
            <circle cx=${c.x} cy=${c.y} r="16" fill="transparent" />
            <text x=${c.x+(y?11:-11)} y=${c.y+4} text-anchor=${y?"start":"end"} class=${c.depth===1?"b1":""}>${c.order?`${c.order}. `:""}${c.label}</text>
          </g>`})}
      </svg>
    </div>`}
    ${n?.note?s`<div class="glass pad small"><b>${n.label}</b> — ${n.note}</div>`:d?null:s`<p class="tiny faint center" style="margin:0">Tap a node for its note.</p>`}
  </div>`}function Es({cards:a}){const[i,e]=k(()=>a.map((m,g)=>g)),[l,n]=k(!1),[r,d]=k(0);if(!a.length)return null;const o=a[i[0]],t=m=>{R(m?"success":"tap"),n(!1),setTimeout(()=>{m?(d(r+1),e(i.slice(1))):e([...i.slice(1),i[0]])},160)};return i.length?s`<div class="col gap">
    <div class="row between"><span class="caps">Flashcards</span><span class="tiny faint">${r} learned · ${i.length} left</span></div>
    <div class=${`flash ${l?"flipped":""}`} role="button" tabindex="0" aria-label=${l?`Answer: ${o.back}`:`Question: ${o.front}. Tap to flip.`}
      onClick=${()=>{R("tap"),n(!l)}} onKeyDown=${m=>(m.key==="Enter"||m.key===" ")&&(m.preventDefault(),n(!l))}>
      <div class="flash-inner"><div class="flash-face glass">${o.front}</div><div class="flash-face back glass neon">${o.back}</div></div>
    </div>
    ${l?s`<div class="row"><${u} block icon="repeat" onClick=${()=>t(!1)}>Again</${u}><${u} block kind="primary" icon="check" onClick=${()=>t(!0)}>Got it</${u}></div>`:s`<p class="tiny faint center" style="margin:0">Tap the card to flip it.</p>`}
  </div>`:s`<div class="glass pad-l center col gap"><${C} name="party-popper" size="l" /><b>All ${a.length} cards learned</b><${u} icon="rotate-ccw" onClick=${()=>{e(a.map((m,g)=>g)),d(0)}}>Shuffle again</${u}></div>`}const ts=a=>String(a||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}\s]/gu," ").replace(/\s+/g," ").trim();function Fs(a,i){const e=Array.from({length:i.length+1},(l,n)=>n);for(let l=1;l<=a.length;l++){let n=e[0];e[0]=l;for(let r=1;r<=i.length;r++){const d=e[r];e[r]=Math.min(e[r]+1,e[r-1]+1,n+(a[l-1]===i[r-1]?0:1)),n=d}}return e[i.length]}function Ws(a,i){const e=ts(a),l=ts(i);return!e||!l?!1:e===l||l.length>=4&&e.length>=l.length*.6&&(e.includes(l)||l.includes(e))?!0:Fs(e,l)<=Math.max(1,Math.floor(l.length*.2))}const G=a=>{const i=a.slice();for(let e=i.length-1;e>0;e--){const l=Math.floor(Math.random()*(e+1));[i[e],i[l]]=[i[l],i[e]]}return i};function Vs({item:a,onAnswer:i}){const[e,l]=k(""),[n,r]=k([]),[d,o]=k(null),[t,m]=k({}),g=F(()=>a.kind==="order"?a.answer.split(">").map(f=>f.trim()).filter(Boolean):[],[a]),p=F(()=>G(g.map((f,$)=>({t:f,i:$}))),[g]),c=F(()=>a.kind==="match"?a.answer.split(";").map(f=>f.split("=").map($=>$.trim())).filter(f=>f.length===2&&f[0]&&f[1]):[],[a]),y=F(()=>G(c.map((f,$)=>({t:f[1],i:$}))),[c]);if(T(()=>{l(""),r([]),o(null),m({})},[a]),a.kind==="order"&&g.length>1){const f=n.length===g.length;return s`<div class="col gap">
      <b>${a.prompt}</b>
      <div class="order-picked">${n.map(($,v)=>s`<span class="chip on" key=${v}>${v+1}. ${g[$]}</span>`)}</div>
      <div class="chips wrap">${p.filter($=>!n.includes($.i)).map($=>s`<${I} key=${$.i} onClick=${()=>{const v=[...n,$.i];r(v),v.length===g.length&&i(v.every((x,S)=>x===S),a.answer)}}>${$.t}</${I}>`)}</div>
      ${!f&&n.length?s`<button type="button" class="linkish tiny" onClick=${()=>r(n.slice(0,-1))}>Undo</button>`:null}
    </div>`}if(a.kind==="match"&&c.length>1){const f=new Set(Object.values(t));return s`<div class="col gap">
      <b>${a.prompt}</b>
      <div class="match-grid">
        <div class="col gap-s">${c.map(($,v)=>s`<button type="button" key=${v} class=${`btn ${d===v?"on neon":""} ${t[v]!=null?"paired":""}`} disabled=${t[v]!=null} onClick=${()=>o(v)}>${$[0]}</button>`)}</div>
        <div class="col gap-s">${y.map($=>s`<button type="button" key=${$.i} class=${`btn ${f.has($.i)?"paired":""}`} disabled=${d==null||f.has($.i)} onClick=${()=>{const v={...t,[d]:$.i};m(v),o(null),Object.keys(v).length===c.length&&i(Object.entries(v).every(([x,S])=>Number(x)===S),c.map(x=>`${x[0]} = ${x[1]}`).join(" \xB7 "))}}>${$.t}</button>`)}</div>
      </div>
    </div>`}return s`<form class="col gap" onSubmit=${f=>{f.preventDefault(),i(Ws(e,a.answer),a.answer)}}>
    <b>${a.prompt}</b>
    <input class="input" value=${e} onInput=${f=>l(f.target.value)} placeholder="Your answer" autocomplete="off" autoFocus aria-label="Your answer" />
    <div class="row"><${u} block type="submit" kind="primary" icon="corner-down-left" disabled=${!e.trim()}>Check</${u}><${u} icon="skip-forward" onClick=${()=>i(!1,a.answer)}>Skip</${u}></div>
  </form>`}function _s({items:a,best:i,history:e,onFinish:l}){const[n,r]=k("ready"),[d,o]=k([]),[t,m]=k(0),[g,p]=k(0),[c,y]=k(0),[f,$]=k(null),[,v]=k(0),x=N(!1),S=N(0);S.current=g;const b=z=>{x.current||(x.current=!0,r("done"),U("bell"),l({score:S.current,total:z}))};T(()=>{if(n!=="play")return;const z=setInterval(()=>{Date.now()>=c?b(t):v(D=>D+1)},200);return()=>clearInterval(z)},[n,c,t]);const h=()=>{x.current=!1,o(G(a)),m(0),p(0),$(null),y(Date.now()+6e4),r("play"),R("mode")},M=(z,D)=>{R(z?"success":"error");const P=g+(z?1:0);p(P),S.current=P,$({ok:z,correct:D}),setTimeout(()=>{$(null),t+1>=d.length?b(t+1):m(t+1)},z?550:1300)},L=Math.max(0,(c-Date.now())/1e3);if(!a.length)return null;if(n==="ready"||n==="done"){const z=e.at(-1);return s`<div class="glass pad-l center col gap">
      <${C} name=${n==="done"?"medal":"timer"} size="l" />
      <b class="display" style="font-size:20px">${n==="done"?`${g} correct`:"60-second challenge"}</b>
      <p class="small muted" style="margin:0">${n==="done"?g>=(i||0)&&g>0?"New personal best!":`Best: ${i||0}`:`${a.length} rapid questions \u2014 recall, order and match. Beat your best${i?` (${i})`:""}.`}</p>
      ${e.length>1?s`<div class="spark-row">${e.slice(-12).map(D=>s`<i style=${`height:${8+D.score/Math.max(1,...e.map(P=>P.score))*36}px`} title=${`${D.score} on ${new Date(D.at).toLocaleDateString()}`} />`)}</div>`:null}
      ${z&&n==="ready"?s`<p class="tiny faint" style="margin:0">Last run ${ms(z.at)}: ${z.score}/${z.total}</p>`:null}
      <${u} kind="primary" icon="play" onClick=${h}>${n==="done"?"Go again":"Start"}</${u}>
    </div>`}const O=d[t];return s`<div class="glass pad-l col gap challenge">
    <div class="row between"><span class="mono big-time ${L<10?"bad":""}">${Math.ceil(L)}s</span><span class="small">Score <b>${g}</b> · ${t+1}/${d.length}</span></div>
    <div class="bar"><i style=${`width:${L/60*100}%`} /></div>
    ${f?s`<div class=${`answer-flash ${f.ok?"ok":"bad"}`}><${C} name=${f.ok?"circle-check":"circle-x"} size="l" />${f.ok?"Correct":s`<span>Answer: <b>${f.correct}</b></span>`}</div>`:s`<${Vs} item=${O} onAnswer=${M} />`}
  </div>`}function qs({session:a,saveState:i}){const e=a.result||{},l=a.extra?.tree||{label:e.root||e.topic,children:[]},n=a.state||{},[r,d]=k("map");return s`<div class="col gap-l">
    <${H} value=${r} onChange=${d} options=${[{value:"map",label:"Mind map",icon:"network"},{value:"cards",label:"Cards",icon:"layers"},{value:"challenge",label:"60 s",icon:"timer"}]} />
    ${r==="map"?s`<${As} tree=${l} />`:null}
    ${r==="map"&&e.hooks?.length?s`<div class="glass pad"><span class="caps">Memory hooks</span><${j} items=${e.hooks} icon="anchor" /></div>`:null}
    ${r==="cards"?s`<${Es} cards=${e.cards||[]} />`:null}
    ${r==="challenge"?s`<${_s} items=${e.challenge||[]} best=${n.best} history=${n.history||[]}
      onFinish=${({score:o,total:t})=>i({best:Math.max(n.best||0,o),history:[...n.history||[],{at:new Date().toISOString(),score:o,total:t}].slice(-30)})} />`:null}
  </div>`}const ne={impressive:bs,tutor:fs,coach:xs,planner:Ms,forge:zs,beats:ds,debugger:Rs,tournament:Os,prompt:Ps,memory:qs};export{ne as RENDERERS,ks as WorkoutTimer,Ws as closeEnough};
