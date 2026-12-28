import{useEffect as N,useMemo as X,useRef as E,useState as F}from"preact/hooks";import{html as o}from"./kit.js";const I=e=>{try{return new Intl.NumberFormat(void 0,{style:"currency",currency:"USD",notation:"compact",maximumFractionDigits:e>=1e3?1:0}).format(e||0)}catch{return`$${Math.round(e||0)}`}},m=e=>{try{return new Intl.NumberFormat(void 0,{style:"currency",currency:"USD",maximumFractionDigits:Math.abs(e)>=100?0:2}).format(e||0)}catch{return`$${(e||0).toFixed(2)}`}},L=e=>new Intl.NumberFormat(void 0,{notation:"compact",maximumFractionDigits:1}).format(e||0);function U(e,p=4){if(!(e>0))return[0,1];const $=e/p,r=10**Math.floor(Math.log10($)),i=[1,2,2.5,5,10].map(l=>l*r).find(l=>l>=$)||$,a=[];for(let l=0;l<=e+i*.001;l+=i)a.push(Math.round(l*1e6)/1e6);return a[a.length-1]<e&&a.push(a[a.length-1]+i),a}function W({forecast:e,height:p=220,label:$="Projected cumulative revenue"}){const r=E(null),[i,a]=F(null),[l,b]=F(!1),[h,g]=F(640);N(()=>{if(!r.current||typeof ResizeObserver>"u")return;const t=new ResizeObserver(([y])=>g(Math.max(260,Math.round(y.contentRect.width))));return t.observe(r.current),()=>t.disconnect()},[]);const n=X(()=>[{day:0,traffic:0,revenue:0},...e?.series||[]],[e]),c=e?.next90?.base?Math.max(0,(e.next90.high-e.next90.base)/e.next90.base):0,v=p,u={l:52,r:18,t:22,b:28},M=n[n.length-1]?.day||90,j=Math.max(1,...n.map(t=>t.revenue*(1+c))),w=U(j),S=w[w.length-1],d=t=>u.l+t/M*(h-u.l-u.r),f=t=>v-u.b-t/S*(v-u.t-u.b),T=n.map((t,y)=>`${y?"L":"M"}${d(t.day).toFixed(1)},${f(t.revenue).toFixed(1)}`).join(""),C=`${n.map((t,y)=>`${y?"L":"M"}${d(t.day).toFixed(1)},${f(t.revenue*(1+c)).toFixed(1)}`).join("")}${[...n].reverse().map(t=>`L${d(t.day).toFixed(1)},${f(Math.max(0,t.revenue*(1-c))).toFixed(1)}`).join("")}Z`,x=n[n.length-1],P=[0,30,60,90].filter(t=>t<=M),D=t=>{const y=r.current?.getBoundingClientRect();if(!y)return;const R=(t-y.left)/y.width*h;let k=0;n.forEach((B,H)=>{Math.abs(d(B.day)-R)<Math.abs(d(n[k].day)-R)&&(k=H)}),a(k)},A=t=>{t.key==="ArrowRight"||t.key==="ArrowLeft"?(t.preventDefault(),a(y=>Math.max(0,Math.min(n.length-1,(y??n.length-1)+(t.key==="ArrowRight"?1:-1))))):t.key==="Escape"&&a(null)},s=i!=null?n[i]:null;return!n.length||!e?null:o`<div class="chart-block">
    <div class="chart-wrap" ref=${r} tabindex="0" role="img" aria-label=${`${$}: ${m(x.revenue)} after ${x.day} days (range ${m(x.revenue*(1-c))} to ${m(x.revenue*(1+c))}). Use the arrow keys to read values.`}
      onPointerMove=${t=>D(t.clientX)} onPointerDown=${t=>D(t.clientX)} onPointerLeave=${()=>a(null)} onKeyDown=${A} onFocus=${()=>a(t=>t??n.length-1)} onBlur=${()=>a(null)}>
      <svg class="chart" viewBox=${`0 0 ${h} ${v}`} width=${h} height=${v} style=${`height:${v}px`} aria-hidden="true">
        ${w.map(t=>o`<g key=${t}><line x1=${u.l} x2=${h-u.r} y1=${f(t)} y2=${f(t)} class="grid" /><text x=${u.l-8} y=${f(t)+3} text-anchor="end">${I(t)}</text></g>`)}
        ${P.map(t=>o`<text key=${t} x=${d(t)} y=${v-8} text-anchor=${t===0?"start":t===M?"end":"middle"}>${t===0?"Today":`+${t}d`}</text>`)}
        ${c>0?o`<path d=${C} class="band" />`:null}
        <path d=${T} class="line" />
        ${s?o`<line x1=${d(s.day)} x2=${d(s.day)} y1=${u.t} y2=${v-u.b} class="crosshair" />`:null}
        ${s?o`<circle cx=${d(s.day)} cy=${f(s.revenue)} r="4" class="dot" />`:o`<circle cx=${d(x.day)} cy=${f(x.revenue)} r="4" class="dot" />`}
      </svg>
      ${s?null:o`<div class="chart-end" style=${`right:${u.r/h*100}%;top:${Math.max(0,f(x.revenue)/v*100-16)}%`}><b>${m(x.revenue)}</b></div>`}
      ${s?o`<div class="chart-tip" style=${`left:${d(s.day)/h*100}%;${d(s.day)>h*.6?"transform:translateX(calc(-100% - 12px))":"transform:translateX(12px)"}`}>
        <b>${m(s.revenue)}</b>
        <span>${s.day===0?"Today":`After ${s.day} days`}</span>
        ${c>0&&s.day?o`<span>Range ${m(s.revenue*(1-c))} – ${m(s.revenue*(1+c))}</span>`:null}
        ${s.traffic?o`<span>${L(s.traffic)} daily traffic</span>`:null}
      </div>`:null}
    </div>
    <button type="button" class="linkish tiny" onClick=${()=>b(!l)}>${l?"Hide table":"Show as table"}</button>
    ${l?o`<div class="table-wrap"><table class="data-table"><thead><tr><th>Day</th><th>Projected</th><th>Low</th><th>High</th><th>Daily traffic</th></tr></thead>
      <tbody>${n.slice(1).map(t=>o`<tr key=${t.day}><td>+${t.day}</td><td>${m(t.revenue)}</td><td>${m(t.revenue*(1-c))}</td><td>${m(t.revenue*(1+c))}</td><td>${L(t.traffic)}</td></tr>`)}</tbody></table></div>`:null}
  </div>`}function z({values:e=[],width:p=96,height:$=28}){const r=e.filter(n=>Number.isFinite(n)).slice(-12);if(r.length<2)return null;const i=Math.max(...r),a=Math.min(...r),l=i-a||1,b=n=>2+n/(r.length-1)*(p-6),h=n=>$-3-(n-a)/l*($-6),g=r.map((n,c)=>`${c?"L":"M"}${b(c).toFixed(1)},${h(n).toFixed(1)}`).join("");return o`<svg class="spark" width=${p} height=${$} viewBox=${`0 0 ${p} ${$}`} aria-hidden="true">
    <path d=${g} /><circle cx=${b(r.length-1)} cy=${h(r[r.length-1])} r="3" />
  </svg>`}function Y({label:e,value:p,sub:$,trend:r,delta:i,good:a="up"}){const l=i>0?"up":i<0?"down":"",b=l?l===a?"ok":"bad":"";return o`<div class="stat glass">
    <span class="stat-label">${e}</span>
    <div class="row between" style="align-items:flex-end;gap:8px"><b class="stat-value">${p}</b>${r?o`<${z} values=${r} />`:null}</div>
    ${i!=null&&l?o`<span class=${`tiny ${b}`}>${i>0?"\u25B2":"\u25BC"} ${Math.abs(Math.round(i*100))}%</span>`:null}
    ${$?o`<span class="tiny faint">${$}</span>`:null}
  </div>`}export{W as ForecastChart,z as Sparkline,Y as StatTile,m as fmtMoney};
