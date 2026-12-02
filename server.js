const http=require('http'),fs=require('fs'),{WebSocketServer}=require('ws');
const M=3500,DT=2,MAXLV=45,CAP=7,R=['br','na','eu'],RN={br:'Brasil',na:'América do Norte',eu:'Europa'};
const ST=['body','hp','bspd','bhp','bpen','rel','spd','shc','shr'];
let DB={};try{DB=JSON.parse(fs.readFileSync('data.json'))}catch(e){}
const rnd=(a,b)=>a+Math.random()*(b-a),rooms={};let nid=1;
const mkU=()=>{const u={};ST.forEach(k=>u[k]=0);return u};
const mkPo=(t,r)=>({x:rnd(100,M-100),y:rnd(100,M-100),t,r});
const mkEnt=x=>Object.assign({id:nid++,x:rnd(200,M-200),y:rnd(200,M-200),vx:0,vy:0,a:0,hp:100,mh:100,sh:0,shm:0,sd:0,xp:0,lv:1,pts:0,cd:0,ix:0,iy:0,f:0,u:mkU(),sc:0,r:22,tp:0,col:'#f14e54',wa:rnd(0,6)},x);
const BN=['Alpha','Bravo','Cobra','Delta','Echo','Fox','Gamma','Hex'];
R.forEach(g=>{const o=rooms[g]={p:{},b:[],po:[]};[[0,14,26],[1,6,32],[2,6,24]].forEach(([t,n,r])=>{for(let i=0;i<n;i++)o.po.push(mkPo(t,r))});
for(let i=0;i<8;i++){const e=mkEnt({bot:1,pf:{name:BN[i],plasma:0,best:0,kills:0,maxlv:1}});o.p[e.id]=e}});
const PAGE=`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Tank Arena</title>
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no,viewport-fit=cover">
<style>html,body{margin:0;height:100%;background:#12141b;color:#fff;font-family:system-ui,sans-serif;overflow:hidden;touch-action:none}canvas{display:block;width:100%;height:100%}
.scr{position:fixed;inset:0;background:#12141bee;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;z-index:5;padding:16px;box-sizing:border-box}
button,input,textarea{background:#2d3140;color:#fff;border:1px solid #556;border-radius:10px;padding:10px;font-size:14px}
.ci{width:92px;height:92px;border-radius:50%;background:#2d3140;border:2px solid #4f8cff;display:flex;align-items:center;justify-content:center;font-size:13px;text-align:center}
.row{display:flex;gap:16px}.card{background:#222633;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:12px;width:min(320px,88vw);align-items:stretch}
.sv{display:flex;justify-content:space-between;background:#2d3140;padding:12px;border-radius:10px}.sw{width:34px;height:34px;border-radius:50%;border:3px solid transparent}
#pfb{position:absolute;top:calc(env(safe-area-inset-top,0px) + 10px);left:10px;width:46px;height:46px;font-size:22px;padding:0}
.bk{position:absolute;top:calc(env(safe-area-inset-top,0px) + 10px);left:10px}
#gui{display:none}#hud{position:fixed;top:0;left:0;right:0;padding:calc(env(safe-area-inset-top,0px) + 6px) 10px;font-size:13px;pointer-events:none}
.bar{height:10px;background:#0006;border-radius:5px;overflow:hidden;margin-top:4px}#xpb{height:100%;background:#ffd23f;width:0}
#lb{position:fixed;right:8px;top:70px;font-size:11px;background:#0007;padding:6px;border-radius:8px;pointer-events:none;min-width:120px}
#upb{position:fixed;left:8px;top:80px;background:#c0392b;font-weight:700}#pan{position:fixed;left:8px;top:124px;display:none;flex-direction:column;gap:4px}#pan button{font-size:12px;padding:7px 9px;text-align:left}
#toast{position:fixed;bottom:60px;left:50%;transform:translateX(-50%);background:#000b;padding:10px 16px;border-radius:20px;display:none;z-index:9}</style></head><body>
<canvas id="c"></canvas>
<div id="gui"><div id="hud"><div id="info"></div><div class="bar"><div id="xpb"></div></div></div><div id="lb"></div><button id="upb">⬆ UPGRADE</button><div id="pan"></div></div>
<div class="scr" id="home"><button id="pfb">👤</button><h2 style="margin:0">Tank Arena</h2><div class="row"><div class="ci" id="c1">Offline</div><div class="ci" id="c2" style="width:110px;height:110px;border-color:#38bdf8">Online</div><div class="ci" id="c3">Privado<br>(Wi-Fi)</div></div></div>
<div class="scr" id="srv"><button class="bk" data-b="home">← Voltar</button><b>Servidores</b><div class="card" id="sl"></div></div>
<div class="scr" id="lob"><button class="bk" data-b="srv">← Voltar</button><div class="card"><b id="lt"></b><input id="nm" placeholder="Seu nome" maxlength="14"><div class="row" id="sws" style="gap:6px;flex-wrap:wrap"></div><div style="font-size:12px;opacity:.7">🐾 Pets: em breve</div><button id="go" style="background:#2e8b57;font-weight:700">JOGAR</button></div></div>
<div class="scr" id="prof"><button class="bk" data-b="home">← Voltar</button><div class="card"><b id="pn"></b><textarea id="pd" rows="2" placeholder="Descrição do perfil"></textarea><div id="ps"></div><b>Conquistas</b><div id="pa"></div></div></div>
<div id="toast"></div>
<script>
var $=function(i){return document.getElementById(i)},cv=$('c'),ctx=cv.getContext('2d'),W,H,ws,S=null,LB=null,reg='br',col='#00b2e1',mv={on:0,dx:0,dy:0},am={on:0,dx:0,dy:0},ang=0,shoot=0,key='';
function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}rs();addEventListener('resize',rs);
var pid=localStorage.pid||(localStorage.pid=Math.random().toString(36).slice(2)+Date.now());
var NM={body:'Dano de corpo',hp:'Vida máxima',bspd:'Velocidade do tiro',bhp:'Vida das balas',bpen:'Penetração das balas',rel:'Recarga',spd:'Velocidade',shc:'Capacidade do escudo',shr:'Regeneração do escudo'};
function show(id){['home','srv','lob','prof'].forEach(function(x){$(x).style.display=x==id?'flex':'none'})}
function toast(t){var e=$('toast');e.textContent=t;e.style.display='block';setTimeout(function(){e.style.display='none'},1800)}
show('home');$('nm').value=localStorage.nm||'';
document.querySelectorAll('[data-b]').forEach(function(b){b.onclick=function(){show(b.dataset.b)}});
$('c1').onclick=$('c3').onclick=function(){toast('Em breve')};
$('c2').onclick=function(){show('srv');$('sl').innerHTML='Carregando...';fetch('/api/servers').then(function(r){return r.json()}).then(function(l){$('sl').innerHTML='';l.forEach(function(s){var d=document.createElement('div');d.className='sv';d.innerHTML='<span>'+s.name+'</span><span>'+s.n+' jogadores</span>';d.onclick=function(){reg=s.id;$('lt').textContent='Servidor: '+s.name;show('lob')};$('sl').appendChild(d)})}).catch(function(){$('sl').innerHTML='Erro ao carregar'})};
['#00b2e1','#f14e54','#fcc376','#7adb78','#c77dff','#ff8fab','#ffffff','#555555'].forEach(function(c){var s=document.createElement('div');s.className='sw';s.style.background=c;s.onclick=function(){col=c;document.querySelectorAll('.sw').forEach(function(x){x.style.borderColor='transparent'});s.style.borderColor='#fff'};if(c==col)s.style.borderColor='#fff';$('sws').appendChild(s)});
$('pfb').onclick=function(){show('prof');$('pn').textContent=localStorage.nm||'Jogador';$('pd').value=localStorage.pd||'';fetch('/api/profile?pid='+pid).then(function(r){return r.json()}).then(function(p){p=p||{};$('ps').innerHTML='Melhor score: '+(p.best||0)+'<br>Abates: '+(p.kills||0)+'<br>Nível máximo: '+(p.maxlv||1)+'<br>Plasma: '+(p.plasma||0);var A=[['Primeiro abate',p.kills>=1],['100 abates',p.kills>=100],['Nível 10',p.maxlv>=10],['Nível máximo',p.maxlv>=45]];$('pa').innerHTML=A.map(function(a){return (a[1]?'🏆 ':'🔒 ')+a[0]}).join('<br>')})};
$('pd').onchange=function(){localStorage.pd=$('pd').value};
function send(o){if(ws&&ws.readyState==1)ws.send(JSON.stringify(o))}
$('go').onclick=function(){localStorage.nm=$('nm').value;['home','srv','lob','prof'].forEach(function(x){$(x).style.display='none'});$('gui').style.display='block';
ws=new WebSocket((location.protocol=='https:'?'wss://':'ws://')+location.host);
ws.onopen=function(){send({t:'join',name:$('nm').value||'Tank',region:reg,pid:pid,col:col})};
ws.onmessage=function(e){var d=JSON.parse(e.data);if(d.t=='s'){S=d;upd()}if(d.t=='lb')LB=d};
ws.onclose=function(){S=null;$('gui').style.display='none';show('home')}};
setInterval(function(){if(!am.on&&(mv.dx||mv.dy))ang=Math.atan2(mv.dy,mv.dx);send({t:'in',ix:mv.dx,iy:mv.dy,a:ang,f:shoot})},33);
function ts(e){for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];if(t.clientX<W*.5){if(!mv.on)mv={on:1,id:t.identifier,x:t.clientX,y:t.clientY,dx:0,dy:0}}else if(!am.on)am={on:1,id:t.identifier,x:t.clientX,y:t.clientY,dx:0,dy:0}}}
function tm(e){for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];[mv,am].forEach(function(j){if(j.on&&t.identifier==j.id){var dx=t.clientX-j.x,dy=t.clientY-j.y,l=Math.hypot(dx,dy)||1,k=Math.min(l,50)/50;j.dx=dx/l*k;j.dy=dy/l*k;if(j===am){ang=Math.atan2(dy,dx);shoot=l>12?1:0}}})}}
function te(e){for(var i=0;i<e.changedTouches.length;i++){var id=e.changedTouches[i].identifier;if(mv.on&&id==mv.id)mv={on:0,dx:0,dy:0};if(am.on&&id==am.id){am={on:0,dx:0,dy:0};shoot=0}}}
cv.addEventListener('touchstart',ts,{passive:true});cv.addEventListener('touchmove',tm,{passive:true});cv.addEventListener('touchend',te,{passive:true});cv.addEventListener('touchcancel',te,{passive:true});
$('upb').onclick=function(){var p=$('pan');p.style.display=p.style.display=='flex'?'none':'flex'};
function upd(){var m=S.me;$('info').textContent='Nv '+m.lv+'/'+m.mx+' | Pontos: '+m.pts+' | 💧 '+m.pl+' | Score '+m.sc;$('xpb').style.width=Math.min(100,m.xp/m.need*100)+'%';
$('upb').style.background=m.pts>0?'#27ae60':'#c0392b';var k=m.pts+JSON.stringify(m.u);
if(k!=key){key=k;var p=$('pan');p.innerHTML='';Object.keys(NM).forEach(function(s){var b=document.createElement('button');b.textContent=NM[s]+' '+m.u[s]+'/'+m.cap;b.disabled=m.pts<1||m.u[s]>=m.cap;b.onclick=function(){send({t:'up',k:s})};p.appendChild(b)})}
if(LB)$('lb').innerHTML='<b>Região</b><br>'+LB.reg.map(function(x,i){return (i+1)+'. '+x[0]+' '+x[1]}).join('<br>')+'<br><b>Global</b><br>'+LB.glo.map(function(x,i){return (i+1)+'. '+x[0]+' '+x[1]}).join('<br>')}
function tank(e){var x=e[1],y=e[2],r=e[4];ctx.save();ctx.translate(x,y);ctx.rotate(e[3]);ctx.fillStyle='#777';ctx.fillRect(0,-r*.3,r*1.4,r*.6);ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fillStyle=e[8];ctx.fill();ctx.strokeStyle='#0005';ctx.lineWidth=3;ctx.stroke();ctx.restore();
if(e[10]>0&&e[9]>0){ctx.beginPath();ctx.arc(x,y,r+5,0,7);ctx.strokeStyle='rgba(80,160,255,'+(.2+.6*e[9]/e[10])+')';ctx.lineWidth=3;ctx.stroke()}
ctx.fillStyle='#0008';ctx.fillRect(x-r,y+r+6,r*2,5);ctx.fillStyle='#4c4';ctx.fillRect(x-r,y+r+6,r*2*Math.max(0,e[5])/e[6],5);ctx.fillStyle='#222';ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText(e[7],x,y-r-6)}
function portal(z){var x=z[0],y=z[1],r=z[3];ctx.beginPath();ctx.arc(x,y,r,0,7);if(z[2]==0){ctx.fillStyle='#3b82f6';ctx.fill();ctx.strokeStyle='#93c5fd';ctx.lineWidth=4;ctx.stroke()}
else if(z[2]==1){ctx.fillStyle='#050505';ctx.fill();ctx.strokeStyle='#e5e5e5';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.stroke();ctx.setLineDash([])}
else{ctx.fillStyle='#a855f7';ctx.fill();ctx.beginPath();ctx.arc(x,y,r*.55,0,7);ctx.fillStyle='#f0abfc';ctx.fill();ctx.beginPath();ctx.arc(x,y,r*.25,0,7);ctx.fillStyle='#6b21a8';ctx.fill()}}
function stick(j,c){if(j.on){ctx.beginPath();ctx.arc(j.x,j.y,50,0,7);ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke();ctx.beginPath();ctx.arc(j.x+j.dx*50,j.y+j.dy*50,22,0,7);ctx.fillStyle=c;ctx.fill()}}
function draw(){requestAnimationFrame(draw);ctx.fillStyle='#0b0d14';ctx.fillRect(0,0,W,H);if(!S)return;var m=S.me;ctx.save();ctx.translate(W/2-m.x,H/2-m.y);
ctx.strokeStyle='#1c2030';ctx.lineWidth=1;for(var x=0;x<=3500;x+=50){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,3500);ctx.stroke();ctx.beginPath();ctx.moveTo(0,x);ctx.lineTo(3500,x);ctx.stroke()}
ctx.strokeStyle='#4f8cff';ctx.lineWidth=5;ctx.strokeRect(0,0,3500,3500);
S.po.forEach(portal);S.b.forEach(function(b){ctx.beginPath();ctx.arc(b[0],b[1],6,0,7);ctx.fillStyle=b[2]?'#00e0ff':'#ff5a5f';ctx.fill()});S.p.forEach(tank);ctx.restore();
stick(mv,'#ffffff55');stick(am,'#ff5a5f88')}
draw();
</script></body></html>`;
const server=http.createServer((q,s)=>{const u=new URL(q.url,'http://x');
if(u.pathname=='/api/servers'){s.writeHead(200,{'Content-Type':'application/json'});return s.end(JSON.stringify(R.map(g=>({id:g,name:RN[g],n:Object.values(rooms[g].p).filter(p=>p.ws).length}))))}
if(u.pathname=='/api/profile'){s.writeHead(200,{'Content-Type':'application/json'});return s.end(JSON.stringify(DB[u.searchParams.get('pid')]||{}))}
s.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});s.end(PAGE)});
const wss=new WebSocketServer({server});
wss.on('connection',ws=>{let me=null,o=null;
ws.on('message',m=>{let d;try{d=JSON.parse(m)}catch(e){return}
if(d.t=='join'&&!me){const g=R.includes(d.region)?d.region:'br';o=rooms[g];const pid=String(d.pid||'').slice(0,40)||'g'+nid;
const pf=DB[pid]=Object.assign({plasma:0,best:0,kills:0,maxlv:1},DB[pid]);pf.name=String(d.name||'Tank').slice(0,14);
me=mkEnt({pf,ws,col:/^#[0-9a-f]{6}$/i.test(d.col)?d.col:'#00b2e1'});recalc(me);me.hp=me.mh;o.p[me.id]=me;return}
if(!me)return;
if(d.t=='in'){let ix=+d.ix||0,iy=+d.iy||0;const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}me.ix=ix;me.iy=iy;me.a=+d.a||0;me.f=d.f?1:0}
if(d.t=='up'&&ST.includes(d.k)&&me.pts>0&&me.u[d.k]<CAP){me.pts--;me.u[d.k]++;if(d.k=='hp')me.hp+=25;recalc(me)}});
ws.on('close',()=>{if(me)delete o.p[me.id]})});
const need=p=>40+p.lv*30,rad=p=>p.mini?12:22*(1+.02*(p.lv-1));
function recalc(p){p.r=rad(p);p.mh=p.mini?20:100+p.u.hp*25;p.shm=p.u.shc*20}
function addXp(p,v){if(p.mini)return;p.xp+=v;p.sc+=v;if(p.sc>p.pf.best)p.pf.best=p.sc;while(p.lv<MAXLV&&p.xp>=need(p)){p.xp-=need(p);p.lv++;p.pts++;if(p.lv>p.pf.maxlv)p.pf.maxlv=p.lv}if(p.lv>=MAXLV)p.xp=Math.min(p.xp,need(p));recalc(p)}
function reset(p){Object.assign(p,{x:rnd(200,M-200),y:rnd(200,M-200),vx:0,vy:0,xp:0,lv:1,pts:0,sc:0,u:mkU(),sh:0});recalc(p);p.hp=p.mh}
function hit(p,d,src){p.sd=90;if(p.sh>0){const a=Math.min(p.sh,d);p.sh-=a;d-=a}p.hp-=d;
if(p.hp<=0){if(src&&!src.mini){addXp(src,p.mini?15:40+p.lv*5);if(!p.mini){src.pf.kills++;src.pf.plasma+=2}}if(p.mini)p.dead=1;else reset(p)}}
function explode(o,p){const h=Math.max(1,p.lv>>1);for(let i=0;i<6;i++){const a=i*Math.PI/3,e=mkEnt({mini:1,life:600,col:p.col,x:p.x+Math.cos(a)*50,y:p.y+Math.sin(a)*50,pf:{name:''}});recalc(e);e.hp=e.mh;o.p[e.id]=e}
p.lv=h;p.xp=0;p.u=mkU();p.pts=h-1;p.sc=Math.floor(p.sc/2);p.x=rnd(200,M-200);p.y=rnd(200,M-200);recalc(p);p.hp=p.mh}
function ai(o,p,ps){let t=null,bd=p.mini?700:600;for(const q of ps){if(q===p||q.dead||(p.mini&&q.mini))continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;t=q}}
if(t){p.a=Math.atan2(t.y-p.y,t.x-p.x);const k=bd>220?1:-.4;p.ix=Math.cos(p.a)*k;p.iy=Math.sin(p.a)*k;p.f=bd<450?1:0}
else{p.f=0;let q=null,bq=1e9;if(!p.mini)for(const z of o.po)if(z.t==0){const d=Math.hypot(z.x-p.x,z.y-p.y);if(d<bq){bq=d;q=z}}
if(q){p.a=Math.atan2(q.y-p.y,q.x-p.x);p.ix=Math.cos(p.a)*.6;p.iy=Math.sin(p.a)*.6}else{p.wa+=rnd(-.15,.15);p.a=p.wa;p.ix=Math.cos(p.wa)*.5;p.iy=Math.sin(p.wa)*.5}}
if(p.pts>0&&!p.mini){const k=ST[Math.floor(Math.random()*9)];if(p.u[k]<CAP){p.pts--;p.u[k]++;recalc(p)}}}
let tk=0;
setInterval(()=>{tk++;for(const g of R){const o=rooms[g],ps=Object.values(o.p);
for(const p of ps){if(p.bot||p.mini)ai(o,p,ps);
const sp=(3+p.u.spd*.35)*(1-.004*p.lv);p.vx+=(p.ix*sp-p.vx)*.3;p.vy+=(p.iy*sp-p.vy)*.3;
p.x=Math.max(0,Math.min(M,p.x+p.vx*DT));p.y=Math.max(0,Math.min(M,p.y+p.vy*DT));
p.r=rad(p);p.cd-=DT;p.tp-=DT;if(p.sd>0)p.sd-=DT;else if(p.sh<p.shm)p.sh=Math.min(p.shm,p.sh+.1+p.u.shr*.1);
p.hp=Math.min(p.mh,p.hp+.04);if(p.mini){p.life-=DT;if(p.life<=0)p.dead=1}
if(p.f&&p.cd<=0){const v=8+p.u.bspd*1.2;o.b.push({x:p.x+Math.cos(p.a)*p.r,y:p.y+Math.sin(p.a)*p.r,vx:Math.cos(p.a)*v,vy:Math.sin(p.a)*v,l:70,d:p.mini?6:8+p.u.bpen*3,h:1+p.u.bhp,o:p,s:new Set()});p.cd=Math.max(6,24-p.u.rel*2.5)}
for(const z of o.po){if(Math.hypot(z.x-p.x,z.y-p.y)>=p.r+z.r)continue;
if(z.t==0&&!p.mini){addXp(p,25);p.pf.plasma++;Object.assign(z,mkPo(0,z.r))}
else if(z.t==1&&!p.mini&&p.r>z.r){explode(o,p);break}
else if(z.t==2&&p.tp<=0){const c=o.po.filter(q=>q.t==2&&q!==z),d=c[Math.floor(Math.random()*c.length)];if(d){p.x=d.x+p.r+d.r+8;p.y=d.y;p.tp=60}}}}
for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const a=ps[i],b=ps[j];if((a.mini&&b.mini)||a.dead||b.dead)continue;
if(Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r){hit(b,.3+a.u.body*.25,a);hit(a,.3+b.u.body*.25,b)}}
for(const b of o.b){b.x+=b.vx*DT;b.y+=b.vy*DT;b.l-=DT;
for(const p of ps){if(b.l<=0)break;if(p===b.o||p.dead||b.s.has(p)||Math.hypot(b.x-p.x,b.y-p.y)>=p.r)continue;b.s.add(p);hit(p,b.d,b.o);if(--b.h<=0)b.l=0}}
o.b=o.b.filter(b=>b.l>0);for(const p of ps)if(p.dead)delete o.p[p.id];
const live=Object.values(o.p);
for(const p of live){if(!p.ws||p.ws.readyState!=1)continue;const nr=(x,y)=>Math.abs(x-p.x)<900&&Math.abs(y-p.y)<900,rd=Math.round;
p.ws.send(JSON.stringify({t:'s',id:p.id,me:{x:rd(p.x),y:rd(p.y),lv:p.lv,pts:p.pts,pl:p.pf.plasma,sc:p.sc,xp:p.xp,need:need(p),u:p.u,cap:CAP,mx:MAXLV},
p:live.filter(q=>nr(q.x,q.y)).map(q=>[q.id,rd(q.x),rd(q.y),+q.a.toFixed(2),rd(q.r),rd(q.hp),q.mh,q.pf.name,q.col,rd(q.sh),q.shm]),
po:o.po.filter(z=>nr(z.x,z.y)).map(z=>[rd(z.x),rd(z.y),z.t,z.r]),
b:o.b.filter(b=>nr(b.x,b.y)).map(b=>[rd(b.x),rd(b.y),b.o===p?1:0])}))}}
if(tk%30==0){const glo=Object.values(DB).sort((a,b)=>b.best-a.best).slice(0,5).map(x=>[x.name,x.best]);
for(const g of R){const live=Object.values(rooms[g].p).filter(p=>!p.mini),reg=live.sort((a,b)=>b.sc-a.sc).slice(0,5).map(x=>[x.pf.name,x.sc]),m=JSON.stringify({t:'lb',reg,glo});
for(const p of live)if(p.ws&&p.ws.readyState==1)p.ws.send(m)}}
if(tk%900==0)fs.writeFile('data.json',JSON.stringify(DB),()=>{})},33);
server.listen(process.env.PORT||3000);
