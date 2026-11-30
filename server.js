const http=require('http'),fs=require('fs'),{WebSocketServer}=require('ws');
const M=3000,DT=2,R=['br','na','eu'];
let DB={};try{DB=JSON.parse(fs.readFileSync('data.json'))}catch(e){}
const rnd=(a,b)=>a+Math.random()*(b-a),rooms={};
const mkS=()=>({x:rnd(50,M-50),y:rnd(50,M-50),r:rnd(14,26),hp:30});
R.forEach(r=>{const o=rooms[r]={p:{},s:[],b:[],pl:[]};for(let i=0;i<120;i++)o.s.push(mkS());for(let i=0;i<50;i++)o.pl.push({x:rnd(50,M-50),y:rnd(50,M-50)})});
const PAGE=`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Tank Arena Online</title>
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no,viewport-fit=cover">
<style>html,body{margin:0;height:100%;background:#1b1d24;color:#fff;font-family:system-ui,sans-serif;overflow:hidden;touch-action:none}canvas{display:block;width:100%;height:100%}
#hud{position:fixed;top:0;left:0;right:0;padding:calc(env(safe-area-inset-top,0px) + 6px) 10px;font-size:13px;pointer-events:none}
.bar{height:10px;background:#0006;border-radius:5px;overflow:hidden;margin-top:4px}#xpb{height:100%;background:#ffd23f;width:0}
#lb{position:fixed;right:8px;top:70px;font-size:11px;background:#0007;padding:6px;border-radius:8px;pointer-events:none;min-width:120px}
#ups{position:fixed;left:8px;top:90px;display:flex;flex-direction:column;gap:4px}
button,select,input{background:#2d3140;color:#fff;border:1px solid #556;border-radius:8px;padding:8px;font-size:13px}
#btns{position:fixed;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);display:flex;flex-direction:column;gap:6px;align-items:flex-end}
#fire{width:84px;height:84px;border-radius:50%;background:#e5484d;font-weight:700}
#menu,#store{position:fixed;inset:18% 8%;background:#222633;border-radius:12px;padding:14px;z-index:5;display:flex;flex-direction:column;gap:10px}#store{display:none}</style></head><body>
<canvas id="c"></canvas><div id="hud"><div id="info"></div><div class="bar"><div id="xpb"></div></div></div><div id="lb"></div><div id="ups"></div>
<div id="btns"><button id="b1">⚡ XP x2 (10💧)</button><button id="b2">⬆ Tamanho (10💧)</button><button id="sb">🛒 Loja</button><button id="fire">FOGO</button></div>
<div id="store"><b>Loja de Plasma (teste)</b><button id="buy">+50 💧 (teste grátis)</button><button id="cl">Fechar</button></div>
<div id="menu"><b>Tank Arena Online</b><input id="nm" placeholder="Seu nome" maxlength="14"><select id="rg"><option value="br">Brasil</option><option value="na">América do Norte</option><option value="eu">Europa</option></select><button id="go">JOGAR</button></div>
<script>
var cv=document.getElementById('c'),ctx=cv.getContext('2d'),W,H,ws,S=null,LB=null,joy={on:false,dx:0,dy:0},fire=0,ang=0;
function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}rs();addEventListener('resize',rs);
var pid=localStorage.pid||(localStorage.pid=Math.random().toString(36).slice(2)+Date.now());
nm.value=localStorage.nm||'';
function send(o){if(ws&&ws.readyState==1)ws.send(JSON.stringify(o))}
go.onclick=function(){localStorage.nm=nm.value;menu.style.display='none';ws=new WebSocket((location.protocol=='https:'?'wss://':'ws://')+location.host);
ws.onopen=function(){send({t:'join',name:nm.value||'Tank',region:rg.value,pid:pid})};
ws.onmessage=function(e){var d=JSON.parse(e.data);if(d.t=='s'){S=d;upd()}if(d.t=='lb')LB=d};
ws.onclose=function(){menu.style.display='flex'}};
setInterval(function(){send({t:'in',ix:joy.dx,iy:joy.dy,a:ang,f:fire})},33);
cv.addEventListener('touchstart',function(e){var t=e.changedTouches[0];if(t.clientX<W*.55&&!joy.on)joy={on:true,id:t.identifier,x:t.clientX,y:t.clientY,dx:0,dy:0}},{passive:true});
cv.addEventListener('touchmove',function(e){for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];if(joy.on&&t.identifier==joy.id){var dx=t.clientX-joy.x,dy=t.clientY-joy.y,l=Math.hypot(dx,dy)||1,k=Math.min(l,50)/50;joy.dx=dx/l*k;joy.dy=dy/l*k;ang=Math.atan2(dy,dx)}}},{passive:true});
cv.addEventListener('touchend',function(e){for(var i=0;i<e.changedTouches.length;i++)if(joy.on&&e.changedTouches[i].identifier==joy.id)joy={on:false,dx:0,dy:0}},{passive:true});
fire_=document.getElementById('fire');fire_.addEventListener('touchstart',function(e){e.preventDefault();fire=1});fire_.addEventListener('touchend',function(){fire=0});
b1.onclick=function(){send({t:'boost',k:'xp'})};b2.onclick=function(){send({t:'boost',k:'size'})};
sb.onclick=function(){store.style.display='flex'};cl.onclick=function(){store.style.display='none'};buy.onclick=function(){send({t:'buy'})};
var lastPts=-1;
function upd(){var m=S.me;info.textContent='Nv '+m.lv+' | Pontos: '+m.pts+' | 💧 '+m.pl+' | Score '+m.sc+(m.bt>0?' | ⚡x2 '+Math.ceil(m.bt)+'s':'');xpb.style.width=(m.xp/m.need*100)+'%';
if(m.pts!=lastPts){lastPts=m.pts;ups.innerHTML='';[['spd','Velocidade'],['dmg','Dano'],['rate','Cadência'],['hp','Vida']].forEach(function(a){var b=document.createElement('button');b.textContent='+'+a[1]+' ('+m.u[a[0]]+')';b.disabled=m.pts<1;b.onclick=function(){send({t:'up',k:a[0]})};ups.appendChild(b)})}
if(LB)lb.innerHTML='<b>Região</b><br>'+LB.reg.map(function(x,i){return (i+1)+'. '+x[0]+' '+x[1]}).join('<br>')+'<br><b>Global</b><br>'+LB.glo.map(function(x,i){return (i+1)+'. '+x[0]+' '+x[1]}).join('<br>')}
function tank(x,y,a,r,col,name,hp,mh){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle='#777';ctx.fillRect(0,-r*.3,r*1.4,r*.6);ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#0005';ctx.lineWidth=3;ctx.stroke();ctx.restore();
ctx.fillStyle='#0008';ctx.fillRect(x-r,y+r+6,r*2,5);ctx.fillStyle='#4c4';ctx.fillRect(x-r,y+r+6,r*2*hp/mh,5);ctx.fillStyle='#222';ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText(name,x,y-r-6)}
function draw(){requestAnimationFrame(draw);ctx.fillStyle='#cdd0d6';ctx.fillRect(0,0,W,H);if(!S)return;var m=S.me;ctx.save();ctx.translate(W/2-m.x,H/2-m.y);
ctx.strokeStyle='#b5b8bf';ctx.lineWidth=1;for(var x=0;x<=3000;x+=50){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,3000);ctx.stroke();ctx.beginPath();ctx.moveTo(0,x);ctx.lineTo(3000,x);ctx.stroke()}
ctx.strokeStyle='#333';ctx.lineWidth=4;ctx.strokeRect(0,0,3000,3000);
S.pl.forEach(function(p){ctx.beginPath();ctx.arc(p[0],p[1],8,0,7);ctx.fillStyle='#38bdf8';ctx.fill()});
S.s.forEach(function(s){ctx.beginPath();ctx.arc(s[0],s[1],s[2],0,7);ctx.fillStyle='#fc7677';ctx.fill();ctx.strokeStyle='#0004';ctx.lineWidth=2;ctx.stroke()});
S.b.forEach(function(b){ctx.beginPath();ctx.arc(b[0],b[1],6,0,7);ctx.fillStyle=b[2]?'#00b2e1':'#f14e54';ctx.fill()});
S.p.forEach(function(p){tank(p[1],p[2],p[3],p[4],p[0]==S.id?'#00b2e1':'#f14e54',p[7],p[5],p[6])});ctx.restore();
if(joy.on){ctx.beginPath();ctx.arc(joy.x,joy.y,50,0,7);ctx.strokeStyle='#0005';ctx.lineWidth=3;ctx.stroke();ctx.beginPath();ctx.arc(joy.x+joy.dx*50,joy.y+joy.dy*50,22,0,7);ctx.fillStyle='#0005';ctx.fill()}}
draw();
</script></body></html>`;
const server=http.createServer((q,s)=>{s.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});s.end(PAGE)});
const wss=new WebSocketServer({server});let nid=1;
wss.on('connection',ws=>{let me=null,o=null;
ws.on('message',m=>{let d;try{d=JSON.parse(m)}catch(e){return}
if(d.t=='join'&&!me){const rg=R.includes(d.region)?d.region:'br';o=rooms[rg];const pid=String(d.pid||'g'+nid).slice(0,40);
const pf=DB[pid]=DB[pid]||{plasma:0,best:0};pf.name=String(d.name||'Tank').slice(0,14);
me={id:nid++,pf,rg,x:rnd(200,M-200),y:rnd(200,M-200),vx:0,vy:0,a:0,hp:100,mh:100,xp:0,lv:1,pts:0,sz:1,bt:0,cd:0,ix:0,iy:0,f:0,u:{spd:0,dmg:0,rate:0,hp:0},sc:0,r:22,ws};o.p[me.id]=me;return}
if(!me)return;
if(d.t=='in'){let ix=+d.ix||0,iy=+d.iy||0;const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}me.ix=ix;me.iy=iy;me.a=+d.a||0;me.f=d.f?1:0}
if(d.t=='up'&&me.u[d.k]!==undefined&&me.pts>0){me.pts--;me.u[d.k]++;if(d.k=='hp'){me.mh+=25;me.hp+=25}}
if(d.t=='boost'&&me.pf.plasma>=10){if(d.k=='xp'){me.pf.plasma-=10;me.bt=60}else if(d.k=='size'&&me.sz<2){me.pf.plasma-=10;me.sz+=.15}}
if(d.t=='buy')me.pf.plasma+=50});/*loja de TESTE: remover/validar pagamento antes de lancar*/
ws.on('close',()=>{if(me)delete o.p[me.id]})});
const need=p=>40+p.lv*30;
function addXp(p,v){p.xp+=v*(p.bt>0?2:1);p.sc+=v;if(p.sc>p.pf.best)p.pf.best=p.sc;while(p.xp>=need(p)){p.xp-=need(p);p.lv++;p.pts++}}
function die(p){Object.assign(p,{x:rnd(200,M-200),y:rnd(200,M-200),xp:0,lv:1,pts:0,sc:0,sz:1,mh:100,hp:100,u:{spd:0,dmg:0,rate:0,hp:0}})}
let tk=0;
setInterval(()=>{tk++;for(const rg of R){const o=rooms[rg],ps=Object.values(o.p);
for(const p of ps){const sp=3+p.u.spd*.4;p.vx+=(p.ix*sp-p.vx)*.3;p.vy+=(p.iy*sp-p.vy)*.3;p.x=Math.max(0,Math.min(M,p.x+p.vx*DT));p.y=Math.max(0,Math.min(M,p.y+p.vy*DT));
p.r=22*p.sz*(1+p.lv*.01);if(p.bt>0)p.bt-=1/30;p.cd-=DT;p.hp=Math.min(p.mh,p.hp+.04);
if(p.f&&p.cd<=0){o.b.push({x:p.x+Math.cos(p.a)*p.r,y:p.y+Math.sin(p.a)*p.r,vx:Math.cos(p.a)*9,vy:Math.sin(p.a)*9,l:70,d:8+p.u.dmg*3,o:p});p.cd=Math.max(5,22-p.u.rate*2.5)}
o.pl=o.pl.filter(q=>{if(Math.hypot(q.x-p.x,q.y-p.y)<p.r+8){p.pf.plasma++;return false}return true})}
while(o.pl.length<50)o.pl.push({x:rnd(50,M-50),y:rnd(50,M-50)});
for(const b of o.b){b.x+=b.vx*DT;b.y+=b.vy*DT;b.l-=DT;
for(const s of o.s)if(Math.hypot(b.x-s.x,b.y-s.y)<s.r){s.hp-=b.d;b.l=0;if(s.hp<=0){addXp(b.o,10);Object.assign(s,mkS())}break}
if(b.l>0)for(const p of ps)if(p!==b.o&&Math.hypot(b.x-p.x,b.y-p.y)<p.r){p.hp-=b.d;b.l=0;if(p.hp<=0){addXp(b.o,60);b.o.pf.plasma+=2;die(p)}break}}
o.b=o.b.filter(b=>b.l>0);
for(const p of ps){const near=(x,y)=>Math.abs(x-p.x)<900&&Math.abs(y-p.y)<900,rd=Math.round;
const msg={t:'s',id:p.id,me:{x:rd(p.x),y:rd(p.y),lv:p.lv,pts:p.pts,pl:p.pf.plasma,sc:p.sc,xp:p.xp,need:need(p),bt:p.bt,u:p.u},
p:ps.filter(q=>near(q.x,q.y)).map(q=>[q.id,rd(q.x),rd(q.y),+q.a.toFixed(2),rd(q.r),rd(q.hp),q.mh,q.pf.name]),
s:o.s.filter(s=>near(s.x,s.y)).map(s=>[rd(s.x),rd(s.y),rd(s.r)]),
b:o.b.filter(b=>near(b.x,b.y)).map(b=>[rd(b.x),rd(b.y),b.o===p?1:0]),
pl:o.pl.filter(q=>near(q.x,q.y)).map(q=>[rd(q.x),rd(q.y)])};
if(p.ws.readyState==1)p.ws.send(JSON.stringify(msg))}}
if(tk%30==0){const glo=Object.values(DB).sort((a,b)=>b.best-a.best).slice(0,5).map(x=>[x.name,x.best]);
for(const rg of R){const o=rooms[rg],reg=Object.values(o.p).sort((a,b)=>b.sc-a.sc).slice(0,5).map(x=>[x.pf.name,x.sc]),m=JSON.stringify({t:'lb',reg,glo});
for(const p of Object.values(o.p))if(p.ws.readyState==1)p.ws.send(m)}}
if(tk%900==0)fs.writeFile('data.json',JSON.stringify(DB),()=>{})},33);
server.listen(process.env.PORT||3000);
