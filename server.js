const http=require('http'),fs=require('fs'),{WebSocketServer}=require('ws');
const M=3500,DT=2,MAXLV=45,CAP=7,R=['br','na','eu'],RN={br:'Brasil',na:'América do Norte',eu:'Europa'};
const ST=['dmg','rate','bspd','hp','arm','reg','ls','spd','rec'];
const SH={3:{r:16,hp:20,xp:10,k:'tri',n:50},4:{r:20,hp:40,xp:25,k:'sq',n:30},5:{r:26,hp:100,xp:100,k:'pen',n:10},6:{r:32,hp:250,xp:300,k:'hex',n:4}};
let DB={};try{DB=JSON.parse(fs.readFileSync('data.json'))}catch(e){}
const rnd=(a,b)=>a+Math.random()*(b-a),rooms={};let nid=1;
const mkU=()=>{const u={};ST.forEach(k=>u[k]=0);return u};
const PF0=()=>({plasma:0,best:0,kills:0,maxlv:1,tri:0,sq:0,pen:0,hex:0,dmg:0,taken:0,shots:0,plays:0,tp:0,xpt:0,lf:0,name:'Tank'});
const mkPo=(t,r)=>({x:rnd(100,M-100),y:rnd(100,M-100),t,r});
const mkSh=t=>({x:rnd(60,M-60),y:rnd(60,M-60),t,r:SH[t].r,hp:SH[t].hp,mh:SH[t].hp});
const mkEnt=x=>Object.assign({id:nid++,x:rnd(200,M-200),y:rnd(200,M-200),vx:0,vy:0,a:0,hp:100,mh:100,xp:0,lv:1,pts:0,cd:0,ix:0,iy:0,f:0,u:mkU(),sc:0,r:22,tp:0,bt:0,col:'#f14e54',wa:rnd(0,6)},x);
const BN=['Vector','Matrix','Cathode','Silicon','Divisor','Tensor','Enigma','Function'];
const mkBot=i=>mkEnt({bot:1,pf:Object.assign(PF0(),{name:BN[i%8]})});
R.forEach(g=>{const o=rooms[g]={p:{},b:[],po:[],sh:[]};[[0,14,26],[1,6,32],[2,6,24]].forEach(([t,n,r])=>{for(let i=0;i<n;i++)o.po.push(mkPo(t,r))});
for(const t in SH)for(let i=0;i<SH[t].n;i++)o.sh.push(mkSh(+t));
for(let i=0;i<8;i++){const e=mkBot(i);o.p[e.id]=e}});
const PAGE=`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Tank Arena</title>
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no,viewport-fit=cover">
<style>html,body{margin:0;height:100%;background:#000;color:#fff;font-family:system-ui,sans-serif;overflow:hidden;touch-action:none}canvas{display:block;width:100%;height:100%}
button,input,select{background:#7a1f12;color:#fff;border:2px solid #e0391f;border-radius:12px;padding:8px 10px;font-size:14px}
.hide{display:none}.fx{position:fixed}.sq{width:46px;height:46px;padding:0;font-size:20px}
#cir{left:50%;top:50%;transform:translate(-50%,-50%);width:min(330px,88vw);aspect-ratio:1;border-radius:50%;background:#651a10;border:2px solid #d9341c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:14px;box-sizing:border-box;padding:18px}
#cir h1{margin:0;font-size:30px;color:#fde;text-shadow:0 0 6px #e33}#cir select,#cir input{width:150px;padding:5px;font-size:13px;background:#3a0f0a}
.r3{display:flex;gap:10px;margin-top:4px}.rb{width:62px;height:62px;border-radius:50%;padding:0;font-size:12px}.rb.on{width:72px;height:72px;font-size:13px}
.m{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(360px,92vw);max-height:84vh;overflow:auto;background:#651a10;border:2px solid #d9341c;border-radius:14px;padding:12px;box-sizing:border-box;z-index:20;display:none;flex-direction:column;gap:8px}
.m h3{margin:0;text-align:center}.ln{display:flex;justify-content:space-between;font-size:14px;border-bottom:1px solid #8a2a1a;padding:3px 0}
.bar{height:12px;background:#0006;border-radius:6px;overflow:hidden}.bar i{display:block;height:100%;background:linear-gradient(90deg,#2255ff,#7ab0ff)}
#gui{display:none}#lv{left:6px;top:calc(env(safe-area-inset-top,0px) + 6px);width:150px;font-size:12px;background:#0b1d4a;border-radius:8px;padding:4px 8px;box-sizing:border-box}
#tb{right:8px;top:calc(env(safe-area-inset-top,0px) + 6px);text-align:right;font-size:14px;pointer-events:none;line-height:1.3}
#rb{left:50%;bottom:6px;transform:translateX(-50%);width:min(360px,70vw);height:16px;background:#0a2a5a;border-radius:8px;overflow:hidden;font-size:11px;text-align:center;line-height:16px}#rb i{position:absolute;left:0;top:0;bottom:0;background:#2e6fd0;opacity:.7}#rb span{position:relative}
#side{right:0;top:150px;display:flex;align-items:flex-start;gap:4px}#sp{background:#651a10cc;border-radius:10px 0 0 10px;padding:6px;display:flex;flex-direction:column;gap:5px}
#sp .h{font-size:13px;text-align:center;border-radius:10px;padding:2px 6px}.sr{display:flex;align-items:center;gap:6px;font-size:11px}.sr .nm{width:78px}.sr .bs{display:flex;gap:2px}.sr .bs b{width:5px;height:14px;background:#555;border-radius:2px}.sr .bs b.on{background:#ffd23f}.sr button{width:32px;height:32px;padding:0;font-size:20px}
#toast{left:50%;bottom:70px;transform:translateX(-50%);background:#000b;padding:10px 16px;border-radius:20px;display:none;z-index:99}</style></head><body>
<canvas id="c"></canvas>
<div id="home">
<button class="fx" id="free" style="left:10px;top:calc(env(safe-area-inset-top,0px) + 10px)">💧 Plasma Grátis</button>
<button class="fx sq" id="inf" style="right:10px;top:calc(env(safe-area-inset-top,0px) + 10px)">i</button>
<button class="fx sq" id="rkb" style="right:10px;top:calc(env(safe-area-inset-top,0px) + 64px)">🏆</button>
<button class="fx sq" id="accb" style="left:10px;bottom:14px">👤</button>
<button class="fx sq" id="shb" style="right:10px;bottom:14px">🛒</button>
<div class="fx" id="cir"><h1>Tank Arena</h1>
<div>Servidor: <select id="rg"><option value="br">Brasil</option><option value="na">América do Norte</option><option value="eu">Europa</option></select></div>
<div>Modo: <select id="md"><option>FFA</option></select></div>
<input id="nm" placeholder="Seu nome" maxlength="14"><div id="sws" style="display:flex;gap:5px"></div>
<div class="r3"><button class="rb" id="b1">1P</button><button class="rb on" id="b2">ONLINE</button><button class="rb" id="b3">Buscar</button></div></div></div>
<div class="m" id="mAcc"><h3>CONTA</h3><div id="aId" style="text-align:center;font-size:13px"></div><button id="aCp">COPIAR ID</button><button id="aSt">ESTATÍSTICAS</button><button id="aAc">REALIZAÇÕES</button><button data-x>FECHAR</button></div>
<div class="m" id="mSt"><h3 id="sLv"></h3><div class="bar"><i id="sBar" style="width:0"></i></div><div id="sList"></div><button data-x>FEITO</button></div>
<div class="m" id="mAc"><h3>REALIZAÇÕES</h3><div id="acP" style="font-size:13px"></div><div id="acL"></div><button data-x>FEITO</button></div>
<div class="m" id="mRk"><h3>RANKING GLOBAL</h3><div id="rkL">Carregando...</div><button data-x>FEITO</button></div>
<div class="m" id="mSh"><h3>LOJA</h3><div class="ln"><span>💧 Plasma</span><span>em breve</span></div><div class="ln"><span>Avatares</span><span>em breve</span></div><div class="ln"><span>⭐ XP Impulso</span><span>use na partida (10💧)</span></div><div class="ln"><span>Remover anúncios</span><span>sem anúncios</span></div><button data-x>FEITO</button></div>
<div class="m" id="mIn"><h3>COMO JOGAR</h3><div style="font-size:13px">Esquerda: move. Direita: mira e atira. Destrua formas e jogadores para ganhar XP e subir de nível. Portal azul: XP e plasma. Preto: explode tanques grandes. Roxo: teletransporte. Plasma dá XP em dobro por 60s (botão ⭐ na partida).</div><button data-x>FEITO</button></div>
<div class="m" id="mPl"><h3>JOGADORES</h3><div id="plL"></div><button data-x>FEITO</button></div>
<div id="gui"><div class="fx" id="lv"><div id="lvt"></div><div class="bar"><i id="xpb" style="width:0"></i></div></div>
<div class="fx" id="tb"></div>
<button class="fx sq" id="pb" style="left:6px;top:calc(env(safe-area-inset-top,0px) + 56px)">👥</button>
<button class="fx sq" id="xb" style="left:58px;top:calc(env(safe-area-inset-top,0px) + 56px)">⭐</button>
<button class="fx sq" id="qb" style="left:110px;top:calc(env(safe-area-inset-top,0px) + 56px)">✖</button>
<div class="fx" id="side"><button class="sq" id="tg" style="width:34px;height:42px">▶</button><div id="sp"></div></div>
<div class="fx" id="rb"><i id="rbi" style="width:0"></i><span id="rbt"></span></div></div>
<div id="toast"></div>
<script>
var $=function(i){return document.getElementById(i)},cv=$('c'),ctx=cv.getContext('2d'),W,H,ws,S=null,LB=null,col='#00b2e1',mv={on:0,dx:0,dy:0},am={on:0,dx:0,dy:0},ang=0,shoot=0,key='',spOpen=1;
var NM={dmg:'Dano',rate:'Taxa de tiro',bspd:'Vel. do tiro',hp:'Pontos de vida',arm:'Armadura',reg:'Regeneração',ls:'Roubo de vida',spd:'Velocidade',rec:'Recuo'},CAP=7;
var STARS=[];for(var i=0;i<400;i++)STARS.push([Math.random()*3500,Math.random()*3500,Math.random()*1.4+.4]);
function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}rs();addEventListener('resize',rs);
var pid=localStorage.pid||(localStorage.pid=Math.random().toString(36).slice(2)+Date.now());
function toast(t){var e=$('toast');e.textContent=t;e.style.display='block';setTimeout(function(){e.style.display='none'},1800)}
function mo(id){document.querySelectorAll('.m').forEach(function(m){m.style.display='none'});if(id)$(id).style.display='flex'}
document.querySelectorAll('[data-x]').forEach(function(b){b.onclick=function(){mo(null)}});
$('nm').value=localStorage.nm||'';
['#00b2e1','#f14e54','#fcc376','#7adb78','#c77dff','#ff8fab','#ffffff','#999999'].forEach(function(c){var s=document.createElement('div');s.style.cssText='width:22px;height:22px;border-radius:50%;border:3px solid transparent;background:'+c;s.onclick=function(){col=c;[].forEach.call($('sws').children,function(x){x.style.borderColor='transparent'});s.style.borderColor='#fff'};if(c==col)s.style.borderColor='#fff';$('sws').appendChild(s)});
$('b1').onclick=$('b3').onclick=function(){toast('Em breve')};
$('inf').onclick=function(){mo('mIn')};$('shb').onclick=function(){mo('mSh')};
$('accb').onclick=function(){$('aId').textContent='ID: '+pid.slice(0,10);mo('mAcc')};
$('aCp').onclick=function(){try{navigator.clipboard.writeText(pid);toast('ID copiado')}catch(e){toast(pid.slice(0,10))}};
function prof(cb){fetch('/api/profile?pid='+pid).then(function(r){return r.json()}).then(cb).catch(function(){toast('Erro de conexão')})}
function lvOf(x){var l=Math.floor(Math.sqrt(x/60))+1;return[l,(l-1)*(l-1)*60,l*l*60]}
$('aSt').onclick=function(){prof(function(p){var L=lvOf(p.xpt||0);$('sLv').textContent='Nível '+L[0]+'  ('+(p.xpt||0)+' / '+L[2]+')';$('sBar').style.width=((p.xpt||0)-L[1])/(L[2]-L[1])*100+'%';
var R=[['Triângulos destruídos',p.tri],['Quadrados destruídos',p.sq],['Pentágonos destruídos',p.pen],['Hexágonos destruídos',p.hex],['Dano causado',Math.round(p.dmg||0)],['Dano recebido',Math.round(p.taken||0)],['Jogadores mortos',p.kills],['Tiros disparados',p.shots],['Maior pontuação',p.best],['Vezes jogado',p.plays],['Vezes teleportado',p.tp],['Nível máximo',p.maxlv],['Plasma',p.plasma]];
$('sList').innerHTML=R.map(function(r){return '<div class="ln"><span>'+r[0]+'</span><span>'+(r[1]||0)+'</span></div>'}).join('');mo('mSt')})};
$('aAc').onclick=function(){prof(function(p){var A=[['Triângulo Nibbler','Destrua 50 triângulos.',p.tri>=50,25],['Triângulo Muncher','Destrua 300 triângulos.',p.tri>=300,150],['Quadrado Eater','Destrua 200 quadrados.',p.sq>=200,300],['Pentágono Hunter','Destrua 50 pentágonos.',p.pen>=50,500],['Hexágono Slayer','Destrua 10 hexágonos.',p.hex>=10,800],['Primeiro abate','Mate 1 jogador.',p.kills>=1,50],['Caçador','Mate 25 jogadores.',p.kills>=25,500],['Nível 10','Chegue ao nível 10.',p.maxlv>=10,200],['Nível máximo','Chegue ao nível 45.',p.maxlv>=45,5000],['Viajante','Teleporte 10 vezes.',p.tp>=10,150],['Pontuação 1000','Atinja 1000 pontos.',p.best>=1000,500]];
var n=A.filter(function(a){return a[2]}).length;$('acP').textContent='Progresso: '+n+' / '+A.length;
$('acL').innerHTML=A.map(function(a){return '<div class="ln" style="opacity:'+(a[2]?1:.45)+'"><span>'+(a[2]?'✅ ':'🔒 ')+'<b>'+a[0]+'</b><br><small>'+a[1]+'</small></span><span>XP '+a[3]+'</span></div>'}).join('');mo('mAc')})};
$('rkb').onclick=function(){mo('mRk');fetch('/api/rank').then(function(r){return r.json()}).then(function(l){$('rkL').innerHTML=l.length?l.map(function(x,i){return '<div class="ln"><span>'+(i+1)+'. '+x[0]+'</span><span>'+x[1]+' (nv '+x[2]+')</span></div>'}).join(''):'Ainda sem jogadores'})};
$('free').onclick=function(){fetch('/api/free?pid='+pid).then(function(r){return r.json()}).then(function(r){toast(r.ok?'+5 plasma! Total: '+r.plasma:'Volte em '+r.min+' min')})};
function send(o){if(ws&&ws.readyState==1)ws.send(JSON.stringify(o))}
$('b2').onclick=function(){localStorage.nm=$('nm').value;$('home').style.display='none';$('gui').style.display='block';
ws=new WebSocket((location.protocol=='https:'?'wss://':'ws://')+location.host);
ws.onopen=function(){send({t:'join',name:$('nm').value||'Tank',region:$('rg').value,pid:pid,col:col})};
ws.onmessage=function(e){var d=JSON.parse(e.data);if(d.t=='s'){S=d;upd()}if(d.t=='lb'){LB=d;lbu()}};
ws.onclose=function(){S=null;LB=null;$('gui').style.display='none';$('home').style.display='block'}};
$('qb').onclick=function(){if(ws)ws.close()};$('xb').onclick=function(){send({t:'boost'})};
$('pb').onclick=function(){mo('mPl');lbu()};
$('tg').onclick=function(){spOpen=!spOpen;$('sp').style.display=spOpen?'flex':'none';$('tg').textContent=spOpen?'▶':'◀'};
setInterval(function(){if(!am.on&&(mv.dx||mv.dy))ang=Math.atan2(mv.dy,mv.dx);send({t:'in',ix:mv.dx,iy:mv.dy,a:ang,f:shoot})},33);
function ts(e){for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];if(t.clientX<W*.5){if(!mv.on)mv={on:1,id:t.identifier,x:t.clientX,y:t.clientY,dx:0,dy:0}}else if(!am.on)am={on:1,id:t.identifier,x:t.clientX,y:t.clientY,dx:0,dy:0}}}
function tm(e){for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];[mv,am].forEach(function(j){if(j.on&&t.identifier==j.id){var dx=t.clientX-j.x,dy=t.clientY-j.y,l=Math.hypot(dx,dy)||1,k=Math.min(l,50)/50;j.dx=dx/l*k;j.dy=dy/l*k;if(j===am){ang=Math.atan2(dy,dx);shoot=l>12?1:0}}})}}
function te(e){for(var i=0;i<e.changedTouches.length;i++){var id=e.changedTouches[i].identifier;if(mv.on&&id==mv.id)mv={on:0,dx:0,dy:0};if(am.on&&id==am.id){am={on:0,dx:0,dy:0};shoot=0}}}
cv.addEventListener('touchstart',ts,{passive:true});cv.addEventListener('touchmove',tm,{passive:true});cv.addEventListener('touchend',te,{passive:true});cv.addEventListener('touchcancel',te,{passive:true});
function upd(){var m=S.me;$('lvt').textContent='Nível: '+m.lv+(m.bt>0?'  ⭐x2':'');$('xpb').style.width=Math.min(100,m.xp/m.need*100)+'%';
var k=m.pts+JSON.stringify(m.u);if(k!=key){key=k;var p=$('sp');p.innerHTML='<div class="h" style="background:'+(m.pts>0?'#1e8a3c':'#a01010')+'">Estatísticas: '+m.pts+'</div>';
Object.keys(NM).forEach(function(s){var r=document.createElement('div');r.className='sr';var bs='';for(var i=0;i<CAP;i++)bs+='<b class="'+(i<m.u[s]?'on':'')+'"></b>';r.innerHTML='<span class="nm">'+NM[s]+'</span><span class="bs">'+bs+'</span>';var b=document.createElement('button');b.textContent='+';b.disabled=m.pts<1||m.u[s]>=CAP;b.onclick=function(){send({t:'up',k:s})};r.appendChild(b);p.appendChild(r)})}}
function lbu(){if(!LB||!S)return;$('tb').innerHTML=LB.all.slice(0,5).map(function(e){return e[1]+': '+e[2]}).join('<br>');
var i=LB.all.findIndex(function(e){return e[0]==S.id}),top=LB.all[0][2]||1,sc=S.me.sc;$('rbt').textContent='Rank '+(i<0?'-':i+1)+' ('+sc+'/'+top+')';$('rbi').style.width=Math.min(100,sc/top*100)+'%';
$('plL').innerHTML=LB.all.map(function(e){return '<div class="ln"><span>'+e[1]+'</span><span>'+(e[0]==S.id?'Você':e[3]?'Bot':'Jogador')+'</span></div>'}).join('')}
function poly(x,y,r,n,rot,f,s){ctx.beginPath();for(var i=0;i<n;i++){var a=rot+i*6.2832/n;ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}ctx.closePath();ctx.fillStyle=f;ctx.fill();ctx.strokeStyle=s;ctx.lineWidth=2;ctx.stroke()}
var SC={3:['#1a2bd6','#6b7bff'],4:['#16c316','#7dff7d'],5:['#12c8c8','#7dffff'],6:['#e0891a','#ffd27a']};
function tank(e){var x=e[1],y=e[2],r=e[4];ctx.save();ctx.translate(x,y);ctx.rotate(e[3]);ctx.fillStyle='#777';ctx.fillRect(0,-r*.3,r*1.4,r*.6);ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fillStyle=e[8];ctx.fill();ctx.strokeStyle='#fff8';ctx.lineWidth=3;ctx.stroke();ctx.restore();
ctx.fillStyle='#0008';ctx.fillRect(x-r,y+r+6,r*2,4);ctx.fillStyle='#4c4';ctx.fillRect(x-r,y+r+6,r*2*Math.max(0,e[5])/e[6],4);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText(e[7],x,y-r-6)}
function portal(z){var x=z[0],y=z[1],r=z[3];ctx.beginPath();ctx.arc(x,y,r,0,7);if(z[2]==0){ctx.fillStyle='#2d6bff';ctx.fill();ctx.strokeStyle='#9cc4ff';ctx.lineWidth=4;ctx.stroke()}
else if(z[2]==1){ctx.fillStyle='#050505';ctx.fill();ctx.strokeStyle='#ddd';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.stroke();ctx.setLineDash([])}
else{ctx.fillStyle='#a855f7';ctx.fill();ctx.beginPath();ctx.arc(x,y,r*.55,0,7);ctx.fillStyle='#f0abfc';ctx.fill();ctx.beginPath();ctx.arc(x,y,r*.25,0,7);ctx.fillStyle='#6b21a8';ctx.fill()}}
function stick(j,c){if(j.on){ctx.beginPath();ctx.arc(j.x,j.y,50,0,7);ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke();ctx.beginPath();ctx.arc(j.x+j.dx*50,j.y+j.dy*50,22,0,7);ctx.fillStyle=c;ctx.fill()}}
function draw(){requestAnimationFrame(draw);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
if(!S){ctx.fillStyle='#fff';for(var i=0;i<120;i++)ctx.fillRect(STARS[i][0]%W,STARS[i][1]%H,STARS[i][2],STARS[i][2]);return}
var m=S.me;ctx.save();ctx.translate(W/2-m.x,H/2-m.y);ctx.fillStyle='#fff';STARS.forEach(function(s){ctx.fillRect(s[0],s[1],s[2],s[2])});
ctx.strokeStyle='#0ff';ctx.lineWidth=5;ctx.strokeRect(0,0,3500,3500);
S.po.forEach(portal);S.sh.forEach(function(s){var c=SC[s[2]];poly(s[0],s[1],s[3],s[2],(s[0]*7+s[1]*3)%6.28,c[0],c[1]);if(s[4]<100){ctx.fillStyle='#0008';ctx.fillRect(s[0]-12,s[1]+s[3]+4,24,3);ctx.fillStyle='#4c4';ctx.fillRect(s[0]-12,s[1]+s[3]+4,24*s[4]/100,3)}});
S.b.forEach(function(b){ctx.beginPath();ctx.arc(b[0],b[1],6,0,7);ctx.fillStyle=b[2]?'#00e0ff':'#ff5a5f';ctx.fill()});S.p.forEach(tank);ctx.restore();
stick(mv,'#ffffff55');stick(am,'#ff5a5f88')}
draw();
</script></body></html>`;
const json=(s,o)=>{s.writeHead(200,{'Content-Type':'application/json'});s.end(JSON.stringify(o))};
const server=http.createServer((q,s)=>{const u=new URL(q.url,'http://x'),pid=String(u.searchParams.get('pid')||'').slice(0,40);
if(u.pathname=='/api/servers')return json(s,R.map(g=>({id:g,name:RN[g],n:Object.values(rooms[g].p).filter(p=>p.ws).length})));
if(u.pathname=='/api/profile')return json(s,DB[pid]||PF0());
if(u.pathname=='/api/rank')return json(s,Object.values(DB).sort((a,b)=>b.best-a.best).slice(0,10).map(x=>[x.name,x.best,x.maxlv]));
if(u.pathname=='/api/free'){if(!pid)return json(s,{ok:0,min:0});const pf=DB[pid]=Object.assign(PF0(),DB[pid]),w=Date.now()-(pf.lf||0);
if(w<3600e3)return json(s,{ok:0,min:Math.ceil((3600e3-w)/6e4)});pf.lf=Date.now();pf.plasma+=5;return json(s,{ok:1,plasma:pf.plasma})}
s.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});s.end(PAGE)});
const wss=new WebSocketServer({server});
wss.on('connection',ws=>{let me=null,o=null;
ws.on('message',m=>{let d;try{d=JSON.parse(m)}catch(e){return}
if(d.t=='join'&&!me){const g=R.includes(d.region)?d.region:'br';o=rooms[g];const pid=String(d.pid||'').slice(0,40)||'g'+nid;
const pf=DB[pid]=Object.assign(PF0(),DB[pid]);pf.name=String(d.name||'Tank').slice(0,14);pf.plays++;
me=mkEnt({pf,ws,col:/^#[0-9a-f]{6}$/i.test(d.col)?d.col:'#00b2e1'});recalc(me);me.hp=me.mh;o.p[me.id]=me;return}
if(!me)return;
if(d.t=='in'){let ix=+d.ix||0,iy=+d.iy||0;const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}me.ix=ix;me.iy=iy;me.a=+d.a||0;me.f=d.f?1:0}
if(d.t=='up'&&ST.includes(d.k)&&me.pts>0&&me.u[d.k]<CAP){me.pts--;me.u[d.k]++;if(d.k=='hp')me.hp+=25;recalc(me)}
if(d.t=='boost'&&me.pf.plasma>=10){me.pf.plasma-=10;me.bt=60}});
ws.on('close',()=>{if(me)delete o.p[me.id]})});
const need=p=>40+p.lv*30,rad=p=>p.mini?12:22*(1+.02*(p.lv-1));
function recalc(p){p.r=rad(p);p.mh=p.mini?20:100+p.u.hp*25}
function addXp(p,v){if(p.mini)return;if(p.bt>0)v*=2;p.xp+=v;p.sc+=v;p.pf.xpt+=v;if(p.sc>p.pf.best)p.pf.best=p.sc;while(p.lv<MAXLV&&p.xp>=need(p)){p.xp-=need(p);p.lv++;p.pts++;if(p.lv>p.pf.maxlv)p.pf.maxlv=p.lv}if(p.lv>=MAXLV)p.xp=Math.min(p.xp,need(p));recalc(p)}
function reset(p){Object.assign(p,{x:rnd(200,M-200),y:rnd(200,M-200),vx:0,vy:0,xp:0,lv:1,pts:0,sc:0,u:mkU()});recalc(p);p.hp=p.mh}
function hit(p,d,src,b){d/=1+p.u.arm*.12;p.pf.taken+=d;p.hp-=d;
if(src&&!src.mini){src.pf.dmg+=d;src.hp=Math.min(src.mh,src.hp+d*.04*src.u.ls);if(b){p.vx+=b.vx*.05*(1+src.u.rec);p.vy+=b.vy*.05*(1+src.u.rec)}}
if(p.hp<=0){if(src&&!src.mini){addXp(src,p.mini?15:40+p.lv*5);if(!p.mini){src.pf.kills++;src.pf.plasma+=2}}if(p.mini)p.dead=1;else reset(p)}}
function explode(o,p){const h=Math.max(1,p.lv>>1);for(let i=0;i<6;i++){const a=i*Math.PI/3,e=mkEnt({mini:1,life:600,col:p.col,x:p.x+Math.cos(a)*50,y:p.y+Math.sin(a)*50,pf:PF0()});recalc(e);e.hp=e.mh;o.p[e.id]=e}
p.lv=h;p.xp=0;p.u=mkU();p.pts=h-1;p.sc=Math.floor(p.sc/2);p.x=rnd(200,M-200);p.y=rnd(200,M-200);recalc(p);p.hp=p.mh}
function near(arr,p,max){let t=null,bd=max;for(const q of arr){if(q===p||q.dead||(p.mini&&q.mini))continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;t=q}}return[t,bd]}
function ai(o,p,ps){let[t,bd]=near(ps,p,p.mini?700:600),sh=false;if(!t){[t,bd]=near(o.sh,p,500);sh=true}
if(t){p.a=Math.atan2(t.y-p.y,t.x-p.x);const k=bd>(sh?120:220)?1:-.4;p.ix=Math.cos(p.a)*k;p.iy=Math.sin(p.a)*k;p.f=bd<450?1:0}
else{p.f=0;let q=null,bq=1e9;if(!p.mini)for(const z of o.po)if(z.t==0){const d=Math.hypot(z.x-p.x,z.y-p.y);if(d<bq){bq=d;q=z}}
if(q){p.a=Math.atan2(q.y-p.y,q.x-p.x);p.ix=Math.cos(p.a)*.6;p.iy=Math.sin(p.a)*.6}else{p.wa+=rnd(-.15,.15);p.a=p.wa;p.ix=Math.cos(p.wa)*.5;p.iy=Math.sin(p.wa)*.5}}
if(p.pts>0&&!p.mini){const k=ST[Math.floor(Math.random()*9)];if(p.u[k]<CAP){p.pts--;p.u[k]++;recalc(p)}}}
let tk=0;
setInterval(()=>{tk++;for(const g of R){const o=rooms[g],ps=Object.values(o.p);
for(const p of ps){if(p.bot||p.mini)ai(o,p,ps);
const sp=(3+p.u.spd*.35)*(1-.004*p.lv);p.vx+=(p.ix*sp-p.vx)*.3;p.vy+=(p.iy*sp-p.vy)*.3;
p.x=Math.max(0,Math.min(M,p.x+p.vx*DT));p.y=Math.max(0,Math.min(M,p.y+p.vy*DT));
p.r=rad(p);p.cd-=DT;p.tp-=DT;if(p.bt>0)p.bt-=DT/60;p.hp=Math.min(p.mh,p.hp+.04+p.u.reg*.05);if(p.mini){p.life-=DT;if(p.life<=0)p.dead=1}
if(p.f&&p.cd<=0){const v=8+p.u.bspd*1.2;p.pf.shots++;o.b.push({x:p.x+Math.cos(p.a)*p.r,y:p.y+Math.sin(p.a)*p.r,vx:Math.cos(p.a)*v,vy:Math.sin(p.a)*v,l:70,d:p.mini?6:8+p.u.dmg*3,o:p});p.cd=Math.max(6,24-p.u.rate*2.5)}
for(const z of o.po){if(Math.hypot(z.x-p.x,z.y-p.y)>=p.r+z.r)continue;
if(z.t==0&&!p.mini){addXp(p,25);p.pf.plasma++;Object.assign(z,mkPo(0,z.r))}
else if(z.t==1&&!p.mini&&p.r>z.r){explode(o,p);break}
else if(z.t==2&&p.tp<=0){const c=o.po.filter(q=>q.t==2&&q!==z),d=c[Math.floor(Math.random()*c.length)];if(d){p.x=d.x+p.r+d.r+8;p.y=d.y;p.tp=60;p.pf.tp++}}}}
for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const a=ps[i],b=ps[j];if((a.mini&&b.mini)||a.dead||b.dead)continue;
if(Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r){hit(b,.3,a);hit(a,.3,b)}}
for(const b of o.b){b.x+=b.vx*DT;b.y+=b.vy*DT;b.l-=DT;
for(const s of o.sh){if(Math.hypot(b.x-s.x,b.y-s.y)<s.r){b.l=0;s.hp-=b.d;const ow=b.o;if(!ow.mini){ow.pf.dmg+=b.d;ow.hp=Math.min(ow.mh,ow.hp+b.d*.04*ow.u.ls)}
if(s.hp<=0){addXp(ow,SH[s.t].xp);ow.pf[SH[s.t].k]++;Object.assign(s,mkSh(s.t))}break}}
if(b.l>0)for(const p of ps){if(p===b.o||p.dead||Math.hypot(b.x-p.x,b.y-p.y)>=p.r)continue;b.l=0;hit(p,b.d,b.o,b);break}}
o.b=o.b.filter(b=>b.l>0);for(const p of ps)if(p.dead)delete o.p[p.id];
const live=Object.values(o.p);
for(const p of live){if(!p.ws||p.ws.readyState!=1)continue;const nr=(x,y)=>Math.abs(x-p.x)<900&&Math.abs(y-p.y)<900,rd=Math.round;
p.ws.send(JSON.stringify({t:'s',id:p.id,me:{x:rd(p.x),y:rd(p.y),lv:p.lv,pts:p.pts,sc:p.sc,xp:p.xp,need:need(p),u:p.u,bt:p.bt},
p:live.filter(q=>nr(q.x,q.y)).map(q=>[q.id,rd(q.x),rd(q.y),+q.a.toFixed(2),rd(q.r),rd(q.hp),q.mh,q.pf.name,q.col]),
po:o.po.filter(z=>nr(z.x,z.y)).map(z=>[rd(z.x),rd(z.y),z.t,z.r]),
sh:o.sh.filter(s=>nr(s.x,s.y)).map(s=>[rd(s.x),rd(s.y),s.t,s.r,rd(s.hp*100/s.mh)]),
b:o.b.filter(b=>nr(b.x,b.y)).map(b=>[rd(b.x),rd(b.y),b.o===p?1:0])}))}}
if(tk%30==0)for(const g of R){const live=Object.values(rooms[g].p).filter(p=>!p.mini),all=live.sort((a,b)=>b.sc-a.sc).slice(0,20).map(x=>[x.id,x.pf.name,x.sc,x.bot?1:0]),m=JSON.stringify({t:'lb',all});
for(const p of live)if(p.ws&&p.ws.readyState==1)p.ws.send(m)}
if(tk%900==0)fs.writeFile('data.json',JSON.stringify(DB),()=>{})},33);
server.listen(process.env.PORT||3000);
