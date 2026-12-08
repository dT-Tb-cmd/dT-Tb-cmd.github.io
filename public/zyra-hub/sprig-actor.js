/* =============================================================================
  Project:      digital me > Shadow LoL coach app > Zyra Hub
  File:         duo\zyra-hub\sprig-actor.js
  Made by:      Shadow (Claude), for TJ
  Last edited:  2026-12-08 by Shadow (new)
  What it does: A tiny stand-in for the Yi Hub mascot API (window.WUJU with
                M.clips and Actor) so pages ported from the Yi Hub can put
                Sprig on stage. Sprig has four still poses (idle, point,
                thumbs, wave); every Wuju move maps to one of them, with a hop,
                bob or tilt done in CSS. No video clips, no sound.
============================================================================= */
(function(){
  const P='assets/sprig/', MAP={vibe:'idle',sit:'idle',point:'point',pointup:'point',thumbs:'thumbs',dance:'wave',freakout:'thumbs',
    confused:'idle',deadpan:'idle',ohisee:'point',cry:'idle',wave:'wave',sign:'point',sleep:'idle'};
  const FX={confused:'tilt',deadpan:'flat',cry:'droop',dance:'hop',freakout:'hop',thumbs:'hop',vibe:'bob',idle:'bob'};
  const st=document.createElement('style');st.textContent=`
  .spa{position:absolute;pointer-events:none;transform-origin:50% 100%;transition:left .25s,top .25s}
  .spa img{display:block;width:100%;height:auto;filter:drop-shadow(0 6px 14px #0009)}
  .spa.bob img{animation:spBob 2.4s ease-in-out infinite}.spa.hop img{animation:spHop .55s ease-out 2}
  .spa.tilt img{transform:rotate(-8deg)}.spa.flat img{filter:saturate(.6) drop-shadow(0 6px 14px #0009)}
  .spa.droop img{transform:translateY(4%) scaleY(.96);filter:saturate(.5) hue-rotate(-20deg) drop-shadow(0 6px 14px #0009)}
  @keyframes spBob{50%{transform:translateY(-3%)}}@keyframes spHop{40%{transform:translateY(-14%) scaleY(1.04)}70%{transform:translateY(0) scaleY(.94)}}`;
  document.head.appendChild(st);
  const clips={};Object.keys(MAP).forEach(k=>clips[k]={w:420,h:614,loop:!/thumbs|dance|freakout|cry|confused|deadpan|ohisee|point|pointup|wave|sign/.test(k)});
  class Actor{
    constructor(host,o){this.host=host;this.k=(o&&o.k)||.3;this.name='vibe';this.el=document.createElement('div');this.el.className='spa bob';
      this.img=new Image();this.img.alt='Sprig';this.el.appendChild(this.img);host.appendChild(this.el);this._x=0;this._y=0;this.show('vibe')}
    ready(){return Promise.all(['idle','point','thumbs','wave'].map(p=>new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=P+p+'.png'})))}
    show(n){this.name=n;this.img.src=P+(MAP[n]||'idle')+'.png';this.el.className='spa '+(FX[n]||'bob');this._place()}
    play(n){this.show(n);return new Promise(r=>setTimeout(r,1400))}
    at(x,y){this._x=x;this._y=y;this._place()}
    _place(){const w=420*this.k;this.el.style.width=w+'px';this.el.style.left=(this._x-w/2)+'px';this.el.style.top=(this._y-614*this.k)+'px'}
    kill(){this.el.remove()}
  }
  window.WUJU={M:{clips},Actor};
})();
