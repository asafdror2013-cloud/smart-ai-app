import{useEffect as N,useState as f}from"preact/hooks";import{html as o,Icon as D,IconButton as G,Button as y,Badge as k,Segmented as O,Field as C,Switch as w,useAsync as F,useAction as x,toast as A,toastError as ee,confirmDialog as te}from"../ui/kit.js";import{get as E,put as oe,patch as P,del as ae}from"../lib/api.js";import{useStore as U,setState as B}from"../lib/store.js";import{back as se}from"../lib/router.js";import{applyLook as ie}from"../lib/live.js";import{MODES as ne}from"../lib/util.js";import{InstallCard as le}from"../ui/install.js";import{fx as L}from"../lib/sound.js";import{IN_BROWSER as M,IN_CLAUDE as Q}from"../lib/base.js";import{loadVoices as re,speakText as de,talkSupport as ce,onDeviceStatus as ue,installOnDevice as pe,voiceOptions as j,addressed as Y,claudeTts as he,claudeVoiceReady as $e,CLAUDE_VOICES as me,isButlerVoice as W,automaticVoice as ge}from"../lib/speech.js";import{toggleArmed as ve}from"../lib/jarvis.js";import{DEFAULT_NAME as J}from"../lib/voice-intents.js";const V=[{id:"anthropic",label:"Claude (Anthropic)",icon:"brain-circuit",uses:"Reasoning, research with web search, architecture, code, reviews \u2014 the default for every role.",placeholder:"sk-ant-\u2026",get:"https://platform.claude.com/keys/api-keys"},{id:"openai",label:"OpenAI",icon:"sparkles",uses:"Can run every step of a build. Also Whisper transcription and image generation for Special Art.",placeholder:"sk-\u2026",get:"https://platform.openai.com/api-keys"},{id:"gemini",label:"Google Gemini",icon:"gem",uses:"Can run every step of a build, with a small free tier. Also image and video generation (Imagen / Veo) for Special Art.",placeholder:"AIza\u2026",get:"https://aistudio.google.com/apikey"}],be=["low","medium","high","xhigh","max"],_=[["","Automatic (browser language)"],["en-US","English (US)"],["en-GB","English (UK)"],["he-IL","\u05E2\u05D1\u05E8\u05D9\u05EA \xB7 Hebrew"],["es-ES","Espa\xF1ol"],["fr-FR","Fran\xE7ais"],["de-DE","Deutsch"],["it-IT","Italiano"],["pt-BR","Portugu\xEAs (BR)"],["ru-RU","\u0420\u0443\u0441\u0441\u043A\u0438\u0439"],["ar-SA","\u0627\u0644\u0639\u0631\u0628\u064A\u0629"],["ja-JP","\u65E5\u672C\u8A9E"],["zh-CN","\u4E2D\u6587"],["ko-KR","\uD55C\uAD6D\uC5B4"],["nl-NL","Nederlands"]];function ye({v:t,save:i}){const r=t.language||navigator.language||"en-US",[n,l]=f("checking"),[c,h]=f(!1),$=()=>ue(r).then(l);N(()=>{$()},[r]);const d=async()=>{h(!0);const p=await pe(r);h(!1),await $(),p?(i({voice:{onDevice:!0}},"Speech is now recognized on this device"),L("success")):A("This browser could not set up on-device speech for that language",{kind:"warn"})},e={checking:"Checking this browser\u2026",available:t.onDevice?"On: what the microphone hears stays on this computer":"Ready on this device. Turn on to keep the audio on this computer",downloadable:"Chrome can download a speech pack for this language, so the audio stays on this computer",downloading:"Chrome is downloading the speech pack\u2026",unavailable:"Not available for this language in this browser, so Chrome's online recognition is used",unsupported:"This browser can't recognize speech on the device, so Chrome's online recognition is used"}[n]||"";return o`<${a} title="On-device speech" hint=${e}>
    ${n==="available"?o`<${w} on=${!!t.onDevice} onChange=${p=>i({voice:{onDevice:p}})} />`:n==="downloadable"||n==="downloading"?o`<${y} size="sm" icon="download" busy=${c||n==="downloading"} onClick=${d}>Set up</${y}>`:o`<${k}>${n==="checking"?"\u2026":"Online"}</${k}>`}
  </${a}>`}function we({v:t,save:i}){const r=U(s=>!!s.jarvis?.armed),[n,l]=f([]),[c,h]=f($e());N(()=>{re().then(l),he().then(s=>h(!!s))},[]);const $=(t.language||navigator.language||"en").split("-")[0].toLowerCase(),d=String(t.assistantName||"").trim()||J,e=j(t,d),p=e.persona==="butler",m=ce(),u=n.length||c?ge(e):null,b=n.filter(W),g=n.filter(s=>!W(s)).sort((s,I)=>I.lang.toLowerCase().startsWith($)-s.lang.toLowerCase().startsWith($)||s.name.localeCompare(I.name)),H=(s={})=>{const I={...t,...s},z=$==="he",T=new Date().getHours(),K=z?T<12?"\u05D1\u05D5\u05E7\u05E8 \u05D8\u05D5\u05D1":T<18?"\u05E6\u05D4\u05E8\u05D9\u05D9\u05DD \u05D8\u05D5\u05D1\u05D9\u05DD":"\u05E2\u05E8\u05D1 \u05D8\u05D5\u05D1":T<12?"Good morning":T<18?"Good afternoon":"Good evening",Z=z?`${K}. \u05D0\u05E0\u05D9 ${d}. \u05D4\u05E1\u05D8\u05D5\u05D3\u05D9\u05D5 \u05DE\u05D5\u05DB\u05DF \u05DC\u05E2\u05D1\u05D5\u05D3\u05D4.`:`${K}. I'm ${d}. The studio is ready when you are.`;de(Y(Z,I),j(I,d))},S=s=>{i({voice:s}),H(s)},q=String(t.voiceName||"").startsWith("claude:"),X=u?.claude?"Claude\u2019s own voice (this device has no British voice)":u?`${u.name}${p&&W(u)?", a calm British voice":""}`:"the device default",R=t.address||"";return o`
    <h4 class="small mt">${d}, your voice assistant</h4>
    <p class="tiny faint">The golden ring beside the dock, on every screen. Tap it (or press J) and speak: it saves ideas, starts builds, opens screens and models, switches the theme and other settings, and starts a round timer in the Martial Arts Coach. It does what you ask straight away and says what it did; “cancel the build” stops a build. Press and hold the ring (or Shift+J) for hands-free.</p>
    <${a} title="Hands-free" hint=${m.listen?`Listens for \u201C${d}\u201D on every screen while the studio is open and in front. The ring circles in gold while it listens; say \u201Cstop listening\u201D to turn it off.`:"Needs Chrome or Edge"}>
      <${w} on=${r} disabled=${!m.listen} onChange=${()=>ve({gesture:!0})} /></${a}>
    ${m.listen?o`<${ye} v=${t} save=${i} />`:null}
    <${a} title="Read replies aloud" hint=${c?"Uses your device\u2019s voices or, inside Claude, Claude\u2019s own voices":"Uses the voices built into your browser and device"}><${w} on=${t.speak!==!1} onChange=${s=>i({voice:{speak:s}})} /></${a}>
    <${a} title="Keep listening in the panel" hint="In the conversation panel it listens again after each reply, so you can keep talking"><${w} on=${t.keepListening!==!1} onChange=${s=>i({voice:{keepListening:s}})} /></${a}>
    <${a} title="Voice style" hint=${p?"Butler: a calm, refined British voice, a touch lower and slower, with courteous replies":"Natural: the most natural voice your device has, at its own pitch"}>
      <${O} class="mini" value=${p?"butler":"natural"} onChange=${s=>S({style:s})} options=${[{value:"butler",label:"Butler"},{value:"natural",label:"Natural"}]} /></${a}>
    <${a} title="Voice" hint=${n.length||c?`Choose one to hear it. Automatic uses ${X}.`:"This browser has no voices to choose from"}>
      <div class="row gap-s">
        <select class="select" style="width:auto;max-width:190px" value=${t.voiceName||""} disabled=${!n.length&&!c} aria-label="Voice"
          onChange=${s=>S({voiceName:s.target.value})}>
          <option value="">Automatic</option>
          ${c?o`<optgroup label="Claude’s voices">${me.map(s=>o`<option key=${s} value=${`claude:${s}`}>Claude · ${s[0].toUpperCase()}${s.slice(1)}</option>`)}</optgroup>`:null}
          ${b.length?o`<optgroup label="British voices">${b.map(s=>o`<option key=${s.name} value=${s.name}>${s.name} (${s.lang})</option>`)}</optgroup>`:null}
          ${g.length?o`<optgroup label="All voices on this device">${g.map(s=>o`<option key=${s.name} value=${s.name}>${s.name} (${s.lang})</option>`)}</optgroup>`:null}
        </select>
        <${G} icon="play" title="Hear this voice" disabled=${!m.speak} onClick=${()=>H()} /></div></${a}>
    <${a} title=${`Tone \xB7 ${e.pitch<.97?"deeper":e.pitch>1.03?"brighter":"natural"}`} hint=${q?"Claude\u2019s voices keep their own tone":"Lower for a deeper voice"}>
      <input type="range" min="0.7" max="1.3" step="0.05" style="width:140px" value=${e.pitch} disabled=${q} aria-label="Tone"
        onChange=${s=>S({pitch:Number(s.target.value)})} /></${a}>
    <${a} title=${`Speaking speed \xB7 ${(Number(t.rate)||1).toFixed(1)}\xD7`}><input type="range" min="0.7" max="1.6" step="0.1" style="width:140px" value=${Number(t.rate)||1} aria-label="Speaking speed" onChange=${s=>S({rate:Number(s.target.value)})} /></${a}>
    <${a} title="Call me" hint=${R?`\u201C${Y("Done.",{...t,address:R})}\u201D Say \u201Ccall me sir\u201D or \u201Cdon\u2019t call me sir\u201D to change it.`:`How ${d} addresses you. You can also say \u201Ccall me sir\u201D.`}>
      <${O} class="mini" value=${R} onChange=${s=>S({address:s})} options=${[{value:"",label:"Nothing"},{value:"sir",label:"Sir"},{value:"maam",label:"Ma\u2019am"},{value:"name",label:"Name"}]} /></${a}>
    ${R==="name"?o`<${a} title="Your name" hint="Only kept on this device"><input class="input" style="width:150px" maxlength="30" placeholder="Your name" value=${t.addressName||""} onChange=${s=>S({addressName:s.target.value})} /></${a}>`:null}
    <${a} title="Its name" hint="What you call it, and the word it listens for hands-free"><input class="input" style="width:150px" maxlength="30" placeholder=${J} value=${t.assistantName||""} onChange=${s=>i({voice:{assistantName:s.target.value}})} /></${a}>
    <div class="row gap-s"><${y} size="sm" icon="volume-2" disabled=${!m.speak} onClick=${()=>H()}>Test the voice</${y}></div>
    <p class="tiny faint">${d} has its own voice: a calm British butler style, built from the voices on your device${c?" or Claude\u2019s voices":""}. It doesn’t imitate any actor or film character.</p>
    <p class="tiny faint">Listening uses your browser's speech recognition. With on-device speech the audio stays on this computer; otherwise Chrome may send it to Google to turn it into text. What you say is then sent to your AI provider like any other request. In Demo mode, or without a key, ${d} understands commands such as “save an idea for…”, “game mode”, “dark theme”, “three rounds of two minutes”, “what’s building?” and “open settings”, in English and Hebrew.</p>`}function v({id:t,title:i,icon:r,children:n,open:l=!1}){const[c,h]=f(l);return o`<section class="glass pad-l" id=${`s-${t}`}>
    <button type="button" class="row gap-s" style="width:100%;background:none;border:0;color:inherit;cursor:pointer;padding:0;text-align:left" onClick=${()=>{L("tap"),h(!c)}} aria-expanded=${c}>
      <${D} name=${r} /><h3 class="grow">${i}</h3><${D} name=${c?"chevron-up":"chevron-down"} size="s" /></button>
    ${c?o`<div class="col gap mt-l">${n}</div>`:null}
  </section>`}function a({title:t,hint:i,children:r}){return o`<div class="setting"><div class="grow" style="min-width:0"><b class="small">${t}</b>${i?o`<div class="tiny faint">${i}</div>`:null}</div>${r}</div>`}function fe({status:t}){const i=!!t?.ai?.providers?.claudeai?.configured;return o`<div class="glass pad col gap-s">
    <div class="row between"><b class="small">Claude — your Claude account</b><${k} kind=${i?"ok":"warn"} icon=${i?"check":"circle-alert"}>${i?"Connected":"Not available here"}</${k}></div>
    <p class="small muted" style="margin:0">${i?"Every step of a build \u2014 research, design, code, tests \u2014 runs on the Claude account you are signed in with, from your Claude usage. No API key. The first build asks you to allow it.":"This view of Claude can\u2019t run the studio\u2019s AI. Open Smart AI Studio from claude.ai in a browser, or turn on Demo mode to try it with built-in templates."}</p>
    <p class="tiny faint" style="margin:0">Your ideas, apps and settings stay in this browser on this device.</p>
  </div>`}function ke({p:t,settings:i,status:r}){const[n,l]=f(""),c=i?.keysSet?.[t.id],h=r?.ai?.providers?.[t.id]?.configured&&!c,$=r?.ai?.providers?.[t.id]?.source==="profile"?"signed in with ant":"from environment",[d,e]=x(async()=>{const m=await oe(`/api/settings/keys/${t.id}`,{key:n});B({settings:m}),l(""),L("success"),A(`${t.label} connected`,{kind:"success"})},[n]),[p]=x(async()=>{await te({title:`Remove the ${t.label} key?`,confirm:"Remove",danger:!0})&&B({settings:await ae(`/api/settings/keys/${t.id}`)})},[]);return o`<div class="glass pad col gap-s">
    <div class="row gap-s"><${D} name=${t.icon} /><b class="small grow">${t.label}</b>
      ${c?o`<${k} kind="ok" icon="check">${i.keys[t.id]}</${k}>`:h?o`<${k} kind="ok" icon="check">${$}</${k}>`:o`<${k}>not set</${k}>`}</div>
    <p class="tiny faint">${t.uses}</p>
    <div class="row gap-s"><input class="input mono grow" type="password" autocomplete="off" placeholder=${c?"Replace key\u2026":t.placeholder} value=${n} onInput=${m=>l(m.target.value)} />
      <${y} kind="primary" busy=${e} disabled=${n.trim().length<12} onClick=${d}>Save</${y}>
      ${c?o`<${G} icon="trash-2" title="Remove key" onClick=${p} />`:null}</div>
    <a class="tiny" href=${t.get} target="_blank" rel="noopener noreferrer">Get a key ↗</a>
  </div>`}function Ce({settings:t,status:i}){const[r,n]=f(t.roles||{}),[l,c]=f({}),[h,$]=f(!1);N(()=>{for(const u of V)i?.ai?.providers?.[u.id]?.configured&&E(`/api/models/${u.id}`).then(b=>c(g=>({...g,[u.id]:b.models||[]}))).catch(()=>{})},[i?.ai]);const d=(u,b)=>{n({...r,[u]:{...r[u],...b}}),$(!0)},[e,p]=x(async()=>{B({settings:await P("/api/settings",{roles:r})}),$(!1),A("Role models saved",{kind:"success"})},[r]),m=i?.roles||{};return o`<div class="col gap-s">
    <p class="tiny faint">Each studio role can run on a different provider and model. A role whose provider has no key runs on the AI you connected, with a model picked for it. Claude calls use server-side model fallbacks, so a run continues on a fallback model if the chosen one is unavailable.</p>
    ${Object.entries(r).map(([u,b])=>o`<div class="glass pad col gap-s" key=${u}>
      <div class="row between"><b class="small">${m[u]?.label||u}</b><span class="tiny faint ellipsis" style="max-width:60%">${m[u]?.description||""}</span></div>
      <div class="row gap-s wrap">
        <select class="select" style="width:auto" value=${b.provider} onChange=${g=>d(u,{provider:g.target.value})}>${V.map(g=>o`<option key=${g.id} value=${g.id}>${g.label}</option>`)}</select>
        <input class="input mono grow" style="min-width:160px" list=${`models-${b.provider}`} value=${b.model} onInput=${g=>d(u,{model:g.target.value})} />
        <select class="select" style="width:auto" value=${b.effort} onChange=${g=>d(u,{effort:g.target.value})}>${be.map(g=>o`<option key=${g} value=${g}>${g}</option>`)}</select>
      </div>
    </div>`)}
    ${V.map(u=>o`<datalist id=${`models-${u.id}`} key=${u.id}>${(l[u.id]||[]).map(b=>o`<option key=${b} value=${b} />`)}</datalist>`)}
    <div class="row"><span class="grow" /><${y} kind="primary" icon="save" busy=${p} disabled=${!h} onClick=${e}>Save role models</${y}></div>
  </div>`}function Se(){const[t]=F(()=>E("/api/phone"),[]);return o`<div class="col gap">
    <p class="small muted">Sharing creations with friends over Wi-Fi needs the desktop version of the studio (<code>npm start</code> on your computer). Here, everything you make lives in this browser.</p>
    <div class="divider" />
    <b class="small">Open the studio on another device</b>
    ${t?.available?o`<div class="col center gap-s"><div class="qr" dangerouslySetInnerHTML=${{__html:t.qr}} /><code class="tiny mono">${t.url}</code><p class="tiny faint center">${t.howTo}</p></div>`:o`<p class="small muted">…</p>`}
  </div>`}function Ae({settings:t}){if(M)return o`<${Se} />`;const[i,{reload:r}]=F(()=>E("/api/share"),[]),[n]=F(()=>E("/api/phone"),[]),[l,c]=f({port:t.share?.port||4302,host:t.share?.host||"",publicBase:t.share?.publicBase||""}),[h,$]=x(async(d={})=>{B({settings:await P("/api/settings",{share:{...l,...d}})}),r(),A("Sharing updated",{kind:"success"})},[l]);return o`<div class="col gap">
    <${a} title="LAN sharing" hint="Friends on your Wi-Fi can scan a QR code to play your creations instantly"><${w} on=${t.share?.lan} onChange=${d=>h({lan:d})} /></${a}>
    ${i?o`<p class="tiny faint">${i.running?`Sharing server running at ${i.base}`:i.enabled?"Starting\u2026":"Off"}${i.https?" \xB7 https (installable)":""}</p>`:null}
    <div class="grid-2">
      <${C} label="Port"><input class="input" type="number" min="1024" max="65535" value=${l.port} onInput=${d=>c({...l,port:Number(d.target.value)})} /></${C}>
      <${C} label="Address override"><input class="input mono" placeholder="auto" value=${l.host} onInput=${d=>c({...l,host:d.target.value})} /></${C}>
    </div>
    <${C} label="Public https base (optional)" hint="An https tunnel to the share port (e.g. Tailscale Serve or a Cloudflare Tunnel) lets friends install shared apps."><input class="input mono" placeholder="https://your-tunnel.example.com" value=${l.publicBase} onInput=${d=>c({...l,publicBase:d.target.value})} /></${C}>
    <div class="row"><span class="grow" /><${y} icon="save" busy=${$} onClick=${()=>h()}>Save</${y}></div>
    <div class="divider" />
    <b class="small">Open the studio on your phone</b>
    ${n?.available?o`<div class="col center gap-s"><div class="qr" dangerouslySetInnerHTML=${{__html:n.qr}} /><code class="tiny mono">${n.url}</code><p class="tiny faint center">${n.howTo}</p></div>`:o`<p class="small muted">${n?.howTo||"\u2026"}</p>`}
  </div>`}function Pe({query:t={}}){const i=U(e=>e.settings),r=U(e=>e.status),n=t.section,l=async(e,p)=>{try{const m=await P("/api/settings",e);B({settings:m}),ie(),p&&A(p,{kind:"success"})}catch(m){ee(m)}};if(N(()=>{n&&setTimeout(()=>document.getElementById(`s-${n}`)?.scrollIntoView({behavior:"smooth",block:"start"}),120)},[n]),!i)return o`<div class="view"><div class="skeleton" style="height:60vh" /></div>`;const c=i.ui||{},h=i.build||{},$=i.voice||{},d=i.media||{};return o`<div class="view">
    <div class="topbar"><${G} icon="arrow-left" title="Back" onClick=${()=>se("/")} /><h1>Settings</h1></div>
    <div class="col gap">
      <${v} id="look" title="Appearance" icon="palette" open=${!n||n==="look"}>
        <div class="grid-2">
          ${[["obsidian","Obsidian","Matte black glass, titanium hairlines","moon"],["alabaster","Alabaster","Gallery white, graphite ink","sun"]].map(([e,p,m,u])=>o`<button type="button" key=${e}
            class=${`theme-card ${e} ${c.theme===e?"on":""}`} onClick=${()=>{L("toggle"),l({ui:{theme:e}})}}>
            <span class="tc-preview"><i /><i /><i /></span><span class="row gap-s"><${D} name=${u} size="s" /><b>${p}</b></span><span class="tiny">${m}</span></button>`)}
        </div>
        <${a} title="Follow the system" hint="Switch between Obsidian and Alabaster with your device’s dark mode"><${w} on=${c.theme==="auto"} onChange=${e=>l({ui:{theme:e?"auto":"obsidian"}})} /></${a}>
        <${a} title="Tactile sounds" hint="Subtle synthesized feedback for taps, recording and finished builds"><${w} on=${c.sound!==!1} onChange=${e=>l({ui:{sound:e}})} /></${a}>
        <${a} title="Haptics" hint="Light vibration on supported phones"><${w} on=${c.haptics!==!1} onChange=${e=>l({ui:{haptics:e}})} /></${a}>
        <${a} title="Reduce motion" hint="Calmer transitions; the Kinetic Core keeps its states but moves less"><${w} on=${!!c.reduceMotion} onChange=${e=>l({ui:{reduceMotion:e}})} /></${a}>
      </${v}>

      <${v} id="ai" title="AI providers" icon="brain-circuit" open=${n==="ai"}>
        ${r?.demo?o`<div class="glass pad small" style="border-color:color-mix(in srgb,var(--warn) 40%,transparent)"><b>Demo mode is on.</b> Builds use built-in templates so you can try the whole studio without a key. To build for real, ${M?"add an AI key below":o`connect an AI below (for Claude you can also run <code>ant auth login</code>)`}, then switch Demo mode off.</div>`:null}
        ${Q?o`<${fe} status=${r} />`:o`        <p class="small muted">Connect any one of them and every step of a build uses it. Claude is the default.</p>
          ${V.map(e=>o`<${ke} key=${e.id} p=${e} settings=${i} status=${r} />`)}
          ${M?o`<p class="tiny faint">Keys are stored only in this browser, on this device, and never sent to generated apps. AI calls go straight from this browser to the provider. Give the studio its own key with a monthly spend limit, and remove it before you hand this device to someone else.</p>`:o`<p class="tiny faint">Keys are stored only on this computer (data/settings.json) and never sent to generated apps. For Claude you can also sign in from a terminal with <code>ant auth login</code> or set ANTHROPIC_API_KEY.</p>`}`}
        <${a} title="Demo mode" hint="Use built-in templates instead of AI calls"><${w} on=${!!i.demoMode} onChange=${e=>l({demoMode:e},e?"Demo mode on":"Demo mode off")} /></${a}>
      </${v}>

      ${Q?null:o`<${v} id="roles" title="Role models" icon="users" open=${n==="roles"}>
        <${Ce} settings=${i} status=${r} />
      </${v}>`}

      <${v} id="build" title="Build quality" icon="shield-check" open=${n==="build"}>
        <${a} title="Research depth" hint="Deep research uses more web searches before designing"><${O} value=${h.researchDepth||"standard"} onChange=${e=>l({build:{researchDepth:e}})} options=${[{value:"standard",label:"Standard"},{value:"deep",label:"Deep"}]} /></${a}>
        <${a} title=${`Self-healing rounds \xB7 ${h.qaRounds??2}`} hint="How many QA → fix loops run before delivery"><input type="range" min="0" max="5" step="1" style="width:140px" value=${h.qaRounds??2} onChange=${e=>l({build:{qaRounds:Number(e.target.value)}})} /></${a}>
        <${a} title="Headless browser QA" hint=${r?.chrome?.inBrowser?"Every build is opened in a hidden sandbox in this tab and clicked through \u2014 keep the studio in front while it builds":r?.chrome?.available?"Chrome found \u2014 every build is clicked through in a real browser":"Chrome not found \u2014 set CHROME_PATH to enable browser QA"}><${w} on=${h.browserQA!==!1} onChange=${e=>l({build:{browserQA:e}})} /></${a}>
        <${a} title="Continue stopped builds by themselves" hint="A build stopped by closing the studio, a locked phone or a dropped connection goes on from where it stopped when you come back to the studio"><${w} on=${h.autoResume!==!1} onChange=${e=>l({build:{autoResume:e}})} /></${a}>
        <${a} title="Default model for new ideas"><select class="select" style="width:auto" value=${h.defaultMode||"app"} onChange=${e=>l({build:{defaultMode:e.target.value}})}>${Object.entries(ne).map(([e,p])=>o`<option key=${e} value=${e}>${p.label}</option>`)}</select></${a}>
      </${v}>

      <${v} id="voice" title="Voice" icon="mic" open=${n==="voice"}>
        <${a} title="Language" hint="The language you speak in, for voice ideas and for Jarvis">
          <select class="select" style="width:auto;max-width:210px" value=${$.language||""} onChange=${e=>l({voice:{language:e.target.value}})}>
            ${(_.some(([e])=>e===($.language||""))?_:[..._,[$.language,$.language]]).map(([e,p])=>o`<option key=${e} value=${e}>${p}</option>`)}</select></${a}>
        <${a} title="Transcription" hint="Browser is instant and free (Chrome may send the audio to Google to turn it into text); Whisper (OpenAI key) is more accurate and works in every browser"><${O} value=${$.transcription||"browser"} onChange=${e=>l({voice:{transcription:e}})} options=${[{value:"browser",label:"Browser"},{value:"whisper",label:"Whisper"}]} /></${a}>
        <${we} v=${$} save=${l} />
      </${v}>

      <${v} id="media" title="Special Art media" icon="clapperboard" open=${n==="media"}>
        <${a} title="Generator" hint="Auto picks Gemini or OpenAI when a key exists; procedural renders shaders and canvas art without any key">
          <select class="select" style="width:auto" value=${d.provider||"auto"} onChange=${e=>l({media:{provider:e.target.value}})}>${[["auto","Auto"],["gemini","Gemini (Imagen/Veo)"],["openai","OpenAI images"],["procedural","Procedural only"]].map(([e,p])=>o`<option key=${e} value=${e}>${p}</option>`)}</select></${a}>
        <div class="grid-2">
          <${C} label="Image model"><input class="input mono" placeholder="default" value=${d.imageModel||""} onChange=${e=>l({media:{imageModel:e.target.value}})} /></${C}>
          <${C} label="Video model"><input class="input mono" placeholder="default" value=${d.videoModel||""} onChange=${e=>l({media:{videoModel:e.target.value}})} /></${C}>
        </div>
        <${a} title=${`Max video length \xB7 ${d.maxVideoSeconds||8}s`}><input type="range" min="2" max="20" step="1" style="width:140px" value=${d.maxVideoSeconds||8} onChange=${e=>l({media:{maxVideoSeconds:Number(e.target.value)}})} /></${a}>
      </${v}>

      <${v} id="share" title="Sharing & phone" icon="share-2" open=${n==="share"}>
        <${Ae} settings=${i} />
      </${v}>

      <${v} id="install" title="Install & about" icon="download" open=${n==="install"}>
        <${le} />
        <dl class="kv small">
          <dt>Version</dt><dd>${r?.version||"\u2014"}</dd>
          ${M?o`<dt>Runs in</dt><dd>this browser (GitHub Pages)</dd><dt>Your data</dt><dd>on this device only</dd>`:o`<dt>Studio</dt><dd class="mono">:${r?.ports?.studio}</dd><dt>Apps host</dt><dd class="mono">:${r?.ports?.apps}</dd>`}
          <dt>Browser QA</dt><dd>${r?.chrome?.inBrowser?"in this browser":r?.chrome?.available?"available":"unavailable"}</dd>
          <dt>Creations</dt><dd>${r?.counts?.projects??"\u2014"} · ideas ${r?.counts?.ideas??"\u2014"}</dd>
        </dl>
        <${y} kind="ghost" icon="sparkles" onClick=${()=>{l({onboarded:!1}),A("The welcome tour will show on the home screen")}}>Show the welcome tour again</${y}>
      </${v}>
    </div>
  </div>`}export{Pe as Settings};
