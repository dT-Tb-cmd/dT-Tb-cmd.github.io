/* Quick counter summary (from the old Counter cards page). Used by Draft check and the jungler playbooks.
   window.counterCard(c, {build:true}) returns HTML. Styles are injected once. */
(function(){
 const css=`.qc{border:1px solid #c8aa6e55;border-radius:12px;padding:12px 14px;background:linear-gradient(180deg,#151b24,#0f141b);font:14px/1.45 "IBM Plex Sans",Inter,system-ui,sans-serif;color:#e8e2d2}
.qc .qt{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px}.qc .qk{font:700 12px/1 "Barlow Condensed",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#c8aa6e}
.qc .qn{font:800 20px/1 "Barlow Condensed",sans-serif;color:#f0d79a}.qc .qb{font-size:12.5px;border-radius:999px;padding:2px 9px;background:#3a1d20;color:#ffb0b0}
.qc ol{margin:8px 0 4px;padding-left:20px}.qc li{margin:4px 0}.qc li small{display:block;color:#9aa6b6;font-size:12.5px}
.qc svg{width:100%;height:auto;display:block;margin-top:4px}.qc .ql{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;color:#9aa6b6}.qc .ql i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:-1px}
.qc .qbd{font-size:13px;color:#c9c3b4;margin-top:6px}.qc .qbd b{color:#e8c98a}.qc .qs{font-size:11.5px;color:#7d8899;margin-top:4px}`;
 if(!document.getElementById('qc-css')){const st=document.createElement('style');st.id='qc-css';st.textContent=css;document.head.appendChild(st);}
 const COL={fight:'#2fae6b',avoid:'#c0464a',even:'#b8962e',nodata:'#3a4250'};
 function strip(c){const W=680,X0=20,X1=660,s=m=>X0+(X1-X0)*m/30;let g=`<svg viewBox="0 0 ${W} 92" role="img" aria-label="Fight windows vs ${c.name}">`;
  for(const [a,b,k] of c.zones)g+=`<rect x="${s(a)}" y="30" width="${s(b)-s(a)}" height="24" fill="${COL[k]}" rx="3"/>`;
  for(let m=0;m<=30;m+=5)g+=`<text x="${s(m)}" y="72" fill="#9aa4b2" font-size="13" text-anchor="middle">${m}</text>`;
  const tick=(m,col,up,lab)=>{g+=`<line x1="${s(m)}" x2="${s(m)}" y1="${up?20:54}" y2="${up?30:64}" stroke="${col}" stroke-width="3"/><text x="${s(m)}" y="${up?16:90}" fill="${col}" font-size="13" font-weight="700" text-anchor="middle">${lab}</text>`};
  if(c.lv&&c.lv.length)tick(c.lv[0],'#58a6ff',true,'6');(c.yi||[]).forEach((m,i)=>tick(m,'#58a6ff',true,'I'+(i+1)));(c.op||[]).forEach((m,i)=>tick(m,'#f0883e',false,'I'+(i+1)));return g+'</svg>';}
 window.counterCard=function(c,o){o=o||{};return `<div class="qc"><div class="qt"><span class="qk">Quick read</span><span class="qn">vs ${c.name}</span><span class="qb">${c.badge}</span></div>
  <ol>${c.plan.map(p=>`<li>${p[0]}<small>${p[1]}</small></li>`).join('')}</ol>${strip(c)}
  <div class="ql"><span><i style="background:${COL.fight}"></i>fight</span><span><i style="background:${COL.avoid}"></i>avoid</span><span><i style="background:${COL.even}"></i>even</span><span style="color:#58a6ff">▲ Yi level 6 / items</span><span style="color:#f0883e">▼ ${c.name} items</span></div>
  ${o.build?`<div class="qbd"><b>Build:</b> ${c.build.join(' → ')} · <b>swap:</b> ${c.swap}</div>`:''}<div class="qs">Strip from 2–7 games: a lead, not proof. Build from patch 26.19.</div></div>`;};
})();
