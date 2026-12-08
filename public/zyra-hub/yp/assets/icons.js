// Icon packs: League icons ship as 3 JSON packs (the host caps files per site),
// and this swaps any <img src=".../assets/{item|champ|perk}/NAME.png"> for the packed picture.
(function(){
  var base=(document.currentScript&&document.currentScript.src||'').replace(/icons\.js(\?.*)?$/,'');
  var URLS={},packs={item:null,champ:null,perk:null},RX=/assets\/(item|champ|perk)\/([^\/?#"']+?)\.(png|jpg)$/;
  function url(kind,name){var p=packs[kind];if(!p||!p[name])return null;var k=kind+'/'+name;if(!URLS[k]){var b=atob(p[name]),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);URLS[k]=URL.createObjectURL(new Blob([a],{type:'image/png'}))}return URLS[k]}
  function fix(el){
    var attr=el.tagName==='image'||el.tagName==='IMAGE'?(el.getAttribute('href')!=null?'href':'xlink:href'):'src';
    var v=el.getAttribute(attr);if(!v)return;var m=v.match(RX);if(!m)return;var u=url(m[1],decodeURIComponent(m[2]));
    if(u){el.setAttribute(attr,u);el.style.visibility=''}
  }
  function scan(root){if(!root||!root.querySelectorAll)return;if(root.matches&&root.matches('img,image'))fix(root);root.querySelectorAll('img,image').forEach(fix)}
  var mo=new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='attributes')fix(m.target);else m.addedNodes.forEach(scan)})});
  mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','href']});
  ['item','champ','perk'].forEach(function(k){fetch(base+'pack-'+k+'.json').then(function(r){return r.json()}).then(function(j){packs[k]=j;scan(document)}).catch(function(){})});
})();
