const http=require('http'),fs=require('fs'),{WebSocketServer}=require('ws');
const M=3500,BASE=450,DT=2,MAXLV=45,CAP=7,R=['br','na','eu'],RN={br:'Brasil',na:'América do Norte',eu:'Europa'},TC=['#00b2e1','#f14e54'];
const ST=['bdmg','bpen','bspd','rel','spd','hp','reg','body','shc','shr'];
const SH={3:{r:20,hp:20,xp:10,k:'tri',n:60,cd:.4},4:{r:26,hp:40,xp:25,k:'sq',n:36,cd:.6},5:{r:34,hp:100,xp:100,k:'pen',n:14,cd:1},6:{r:42,hp:250,xp:300,k:'hex',n:6,cd:1.4}};
const D=Math.PI/180,Bz=(a,l,w,o,w2)=>({a:a||0,l:l||1.9,w:w||.84,o:o||0,w2:w2||0}),ring=(n,l,w)=>Array.from({length:n},(_,i)=>Bz(i*2*Math.PI/n,l,w));
const C=(n,t,f,b,x)=>Object.assign({n,t,f,b,rel:1,dmg:1,spd:1,rg:1,sp:0,sm:1,tr:0,zm:1,bs:1,ph:0,au:0,rc:1,poly:0,bsp:.45},x||{});
const CL={
basic:C('Básico',1,[],[Bz(0,1.9,.84)]),
twin:C('Twin',2,['basic'],[Bz(0,1.9,.7,-.55),Bz(0,1.9,.7,.55)],{rel:.9,dmg:.6}),
sniper:C('Sniper',2,['basic'],[Bz(0,2.3,.84)],{rel:1.8,dmg:1.1,spd:1.7,rg:1.9,zm:.88,rc:2}),
machine:C('Machine Gun',2,['basic'],[Bz(0,1.8,.84,0,1.47)],{rel:.4,dmg:.4,sp:.25,rg:.85,rc:.5}),
flank:C('Flank Guard',2,['basic'],[Bz(0,1.9,.84),Bz(Math.PI,1.9,.84)],{dmg:.75}),
trapper:C('Trapper',2,['basic'],[Bz(0,1.5,.8)],{rel:2,dmg:1,spd:.75,tr:1,rc:.6}),
tritrap:C('Tri-Trapper',3,['trapper'],[Bz(0,1.5,.75),Bz(120*D,1.5,.75),Bz(-120*D,1.5,.75)],{rel:2.4,dmg:.8,spd:.75,tr:1,rc:.4}),
triple:C('Triple Shot',3,['twin'],[Bz(-.6,1.8,.7),Bz(.6,1.8,.7),Bz(0,2,.84)],{dmg:.55,rg:.95,zm:.95,sp:.03}),
twinflank:C('Twin Flank',3,['twin','flank'],[Bz(0,1.9,.7,-.55),Bz(0,1.9,.7,.55),Bz(Math.PI,1.9,.7,-.55),Bz(Math.PI,1.9,.7,.55)],{rel:1.1,dmg:.55}),
quad:C('Quad Tank',3,['twin','flank'],ring(4,1.9,.84),{rel:1.1,dmg:.55}),
triangle:C('Tri-Angle',3,['flank'],[Bz(0,1.9,.84),Bz(150*D,1.5,.7),Bz(-150*D,1.5,.7)],{dmg:.8,sm:1.15}),
assassin:C('Assassin',3,['sniper'],[Bz(0,2.6,.84)],{rel:2.3,dmg:1.6,spd:2.1,rg:2.1,zm:.8,rc:2.5}),
hunter:C('Hunter',3,['sniper'],[Bz(0,1.9,1.13),Bz(0,2.4,.84)],{rel:1.7,dmg:1,spd:1.8,rg:1.8,zm:.85,bs:.7}),
builder:C('Builder',3,['trapper'],[Bz(0,1.5,1.05)],{rel:2.2,dmg:1.2,spd:.75,tr:2,rc:.8}),
destroyer:C('Destroyer',3,['machine'],[Bz(0,1.9,1.43)],{rel:3.2,dmg:3,spd:.9,rg:.7,rc:2.5}),
gunner:C('Gunner',3,['machine'],[Bz(0,1.5,.4,-.85),Bz(0,1.75,.4,-.3),Bz(0,1.75,.4,.3),Bz(0,1.5,.4,.85)],{rel:.5,dmg:.12,spd:1.1,rg:.85,sp:.08,rc:.4}),
penta:C('Penta Shot',4,['triple'],[Bz(.76,1.7,.75),Bz(-.76,1.7,.75),Bz(.38,1.9,.75),Bz(-.38,1.9,.75),Bz(0,2.1,.75)],{rel:1.5,dmg:.45,spd:.95,zm:.92,sp:.04}),
triplet:C('Triplet',4,['triple'],[Bz(0,1.8,.62,-.6),Bz(0,1.8,.62,.6),Bz(0,2.1,.84)],{dmg:.6,zm:.95}),
octo:C('Octo Tank',4,['quad','twinflank'],ring(8,1.9,.8),{rel:1.4,dmg:.38}),
tritwin:C('Triple Twin',4,['twinflank'],[0,120,240].flatMap(g=>[Bz(g*D,1.9,.62,-.5),Bz(g*D,1.9,.62,.5)]),{rel:1.3,dmg:.42}),
annihilator:C('Annihilator',4,['destroyer'],[Bz(0,1.9,1.93)],{rel:4.2,dmg:5.5,spd:.8,rg:.55,rc:4}),
ranger:C('Ranger',4,['assassin','hunter'],[Bz(0,2.8,.84)],{rel:2.2,dmg:1.5,spd:2.6,rg:2.6,zm:.7,rc:2.2}),
booster:C('Booster',4,['triangle'],[Bz(0,1.9,.84),Bz(150*D,1.5,.7),Bz(-150*D,1.5,.7),Bz(Math.PI,1.4,.7)],{dmg:.55,sm:1.3}),
fighter:C('Fighter',4,['triangle'],[Bz(0,1.9,.84),Bz(90*D,1.6,.7),Bz(-90*D,1.6,.7),Bz(150*D,1.5,.7),Bz(-150*D,1.5,.7)],{dmg:.5,sm:1.1}),
constructor:C('Constructor',4,['builder'],[Bz(0,1.5,1.3)],{rel:2.6,dmg:1.8,spd:.75,tr:2,rc:1}),
tripc:C('Construtor Triplo',4,['builder'],[Bz(0,1.5,1),Bz(120*D,1.5,1),Bz(-120*D,1.5,1)],{rel:2.8,dmg:1,spd:.75,tr:2,rc:.5})};
const aut=n=>Array.from({length:n},(_,i)=>({a:i*2*Math.PI/n,d:.7}));
CL.sniper.ph=1;CL.assassin.ph=1;CL.ranger.ph=2;CL.hunter.ph=1;CL.destroyer.ph=2;CL.annihilator.ph=4;CL.builder.ph=1;
CL.auto3=C('Auto-3',3,['flank'],[],{rel:.9,dmg:.9,au:aut(3)});
CL.auto5=C('Auto-5',4,['auto3'],[],{rel:.9,dmg:.8,au:aut(5)});
CL.autogunner=C('Auto Gunner',4,['gunner'],CL.gunner.b,{rel:.5,dmg:.22,spd:1.1,rg:.85,sp:.08,au:[{a:Math.PI,d:.6}]});
CL.autotrap=C('Auto Trapper',4,['tritrap'],[Bz(0,1.5,.75),Bz(120*D,1.5,.75),Bz(-120*D,1.5,.75)],{rel:2.4,dmg:.8,spd:.75,tr:1,au:[{a:Math.PI,d:.55}],rc:.4});
CL.autobuilder=C('Auto Builder',4,['builder'],[Bz(0,1.5,1.05)],{rel:2.2,dmg:1.2,spd:.75,tr:2,au:[{a:Math.PI,d:.55}],rc:.8});
CL.bossd=C('Elite Destroyer',9,['__'],[Bz(0,1.8,.9),Bz(.55,1.5,.7),Bz(-.55,1.5,.7)],{rel:3,dmg:5,spd:.8,rg:.8,zm:.6,bs:.5,poly:3,bsp:.4});
CL.bossg=C('Elite Gunner',9,['__'],[Bz(.25,1.6,.3),Bz(-.25,1.6,.3),Bz(.6,1.4,.3),Bz(-.6,1.4,.3)],{rel:.6,dmg:1,spd:1.1,rg:1.2,sp:.1,zm:.6,bs:.9,poly:4,bsp:.5});
CL.bosss=C('Elite Sprayer',9,['__'],ring(8,1.6,.4),{rel:1.2,dmg:1.5,spd:1,rg:1,sp:.12,zm:.6,bs:.7,poly:6,bsp:.45});
CL.bossc=C('Guardião',9,['__'],[Bz(0,1.4,.5)],{rel:2,dmg:1,zm:.6,bs:.5,poly:5,bsp:.95});
let DB={};try{DB=JSON.parse(fs.readFileSync('data.json'))}catch(e){}
const ADMIN_KEY=process.env.ADMIN_KEY||'',MEMBER_KEY=process.env.MEMBER_KEY||'',BOSS_MS=+process.env.BOSS_MS||900000;
const rnd=(a,b)=>a+Math.random()*(b-a),rooms={};let nid=1;
const mkU=()=>{const u={};ST.forEach(k=>u[k]=0);return u};
const PF0=()=>({plasma:0,best:0,kills:0,maxlv:1,tri:0,sq:0,pen:0,hex:0,dmg:0,taken:0,shots:0,plays:0,tp:0,xpt:0,lf:0,name:'Tank',desc:'',num:0,role:''});
const nextNum=()=>{DB.__n=(DB.__n||10000000)+1+Math.floor(Math.random()*9);return DB.__n};
const getPf=pid=>{const pf=DB[pid]=Object.assign(PF0(),DB[pid]);if(!pf.num)pf.num=nextNum();return pf};
const RKS=[[0,'Bronze'],[2000,'Prata'],[10000,'Ouro'],[30000,'Platina'],[80000,'Diamante'],[200000,'Mestre'],[500000,'Lenda']];
const rk=b=>{let r='Bronze';for(const[t,n]of RKS)if(b>=t)r=n;return r};
const clean=(s,n)=>String(s||'').replace(/[<>&"'`\\]/g,'').slice(0,n);
const NAMES=['xX_Sniper_Xx','ZeDaPaz','tiozao','BatataFrita','NinjaDoMal','Ghost','ReiDoTank','sou_noob','Gabriel_Gamer','Lindinha','MestreJedi','TankDestroyer','killer666','joaozin','vovo_gamer','Foguete','CapitaoBr','PedroH','xXDarkXx','Leo_PRO','Bolinha','Zoeira','oi_tudo_bem','ReiDoFarm','Pastel','CaraDeBolacha','Dr.Tank','Lobo_Solitario','Mamaco','Tropa_do_Mal','Gatinha','SrBala','Cebolinha','Mc_Canhao','PaoComOvo','Zeca_Urubu','NoobMaster69','Sombra_BR','Tia_Cleide','FuriaAzul','Vingador','Canhoneiro','Bruxo','Tubarao','Pipoca','Meteoro','Gui_Tank','DuduGamer','LuaNegra','Pikachu_BR','Monstro','Rato_de_Lab','Viking','Capivara','Guerreiro','Mel','Churrasco','TioPatinhas','Flash_BR','Trovao_Azul'];
const rname=()=>{let n=NAMES[Math.floor(Math.random()*NAMES.length)];const r=Math.random();if(r<.3)n+=Math.floor(Math.random()*99);else if(r<.4)n=n.toLowerCase();else if(r<.48)n='x'+n;return n.slice(0,14)};
const xr=team=>team?[BASE+80,M-BASE-80]:[80,M-80];
const mkPo=(t,r,team)=>{const[a,b]=xr(team);return{x:rnd(a,b),y:rnd(100,M-100),t,r}};
function mkSh(t,team){const[xa,xb]=xr(team),big=t>=5;let x,y,ok,n=0;do{x=rnd(xa,xb);y=rnd(60,M-60);const d=Math.hypot(x-M/2,y-M/2);
if(big)ok=d<850;else if(team)ok=(x<BASE+800||x>M-BASE-800)&&d>900;else ok=d>1000;n++}while(!ok&&n<60);return{x,y,t,r:SH[t].r,hp:SH[t].hp,mh:SH[t].hp}}
const mkEnt=x=>Object.assign({id:nid++,x:0,y:0,vx:0,vy:0,a:0,hp:100,mh:100,sh:0,shm:0,sd:0,xp:0,lv:1,pts:0,cd:0,ix:0,iy:0,f:0,u:mkU(),sc:0,r:20,tp:0,bt:0,col:'#f14e54',cls:'basic',tm:0,wa:rnd(0,6)},x);
function place(p,team){if(team){p.x=p.tm?rnd(M-BASE+40,M-60):rnd(60,BASE-40);p.y=rnd(150,M-150)}else{p.x=rnd(200,M-200);p.y=rnd(200,M-200)}}
function getRoom(g,md,code){const k=g+md+(code?'#'+code:'');let r=rooms[k];if(r&&Date.now()>r.end&&!Object.values(r.p).some(p=>p.ws)){delete rooms[k];r=null}if(r)return r;
const team=md=='2tdm'||md=='grow2',o=rooms[k]={g,md,team,p:{},b:[],po:[],sh:[],ts:[0,0],gd:[],dr:[],k,start:Date.now(),end:Date.now()+(+process.env.ROOM_MS||86400000),ws:new Set(),sp:new Set(),boss:null,nextBoss:Date.now()+BOSS_MS};
[[0,14,32],[1,6,40],[2,6,30]].forEach(([t,n,r])=>{for(let i=0;i<n;i++)o.po.push(mkPo(t,r,team))});
const mu=md=='sandbox'?1.5:1;for(const t in SH)for(let i=0;i<SH[t].n*mu;i++)o.sh.push(mkSh(+t,team));
const nb=code?0:md=='ffa'?8:team?10:0;for(let i=0;i<nb;i++){const e=mkEnt({bot:1,rm:o,pf:Object.assign(PF0(),{name:rname()})});if(team){e.tm=i%2;e.col=TC[e.tm]}if(md=='grow2'){e.lv=45;e.pts=14;e.sc=45000;recalc(e);e.hp=e.mh}place(e,team);o.p[e.id]=e}
if(team)for(let tm=0;tm<2;tm++)for(let q=0;q<7;q++){const gi=o.gd.length;o.gd.push({x:tm?M-BASE*.55:BASE*.55,y:M*(q+.5)/7,tm});for(let j=0;j<4;j++)o.dr.push({gi,tm,x:o.gd[gi].x,y:o.gd[gi].y,r:16,an:j*1.57})}
return o}
const PAGE=`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Tank Arena</title>
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no,viewport-fit=cover">
<style>html,body{margin:0;height:100%;background:#000;color:#fff;font-family:system-ui,sans-serif;overflow:hidden;touch-action:none}canvas#c{display:block;width:100%;height:100%}
button,input,select,textarea{background:#7a1f12;color:#fff;border:2px solid #e0391f;border-radius:12px;padding:8px 10px;font-size:14px;font-family:inherit}
.fx{position:fixed}.sq{width:46px;height:46px;padding:0;font-size:20px}.gq{width:38px;height:38px;padding:0;font-size:16px;border-radius:10px}
#cir{left:50%;top:50%;transform:translate(-50%,-50%);width:min(340px,90vw);aspect-ratio:1;border-radius:50%;background:#651a10;border:2px solid #d9341c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:14px;box-sizing:border-box;padding:18px}
#cir h1{margin:0;font-size:30px;color:#fde;text-shadow:0 0 6px #e33}#cir select,#cir input{width:150px;padding:5px;font-size:13px;background:#3a0f0a}
.r3{display:flex;gap:10px;margin-top:4px}.rb{width:62px;height:62px;border-radius:50%;padding:0;font-size:12px}.rb.on{width:72px;height:72px;font-size:13px}
.m{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(360px,92vw);max-height:84vh;overflow:auto;background:#651a10;border:2px solid #d9341c;border-radius:14px;padding:12px;box-sizing:border-box;z-index:20;display:none;flex-direction:column;gap:8px}
.m h3{margin:0;text-align:center}.ln{display:flex;justify-content:space-between;font-size:14px;border-bottom:1px solid #8a2a1a;padding:3px 0}
#mDead{top:28%;transform:translate(-50%,0);width:min(300px,86vw);background:#651a10ee}
.bar{height:12px;background:#0006;border-radius:6px;overflow:hidden}.bar i{display:block;height:100%;background:linear-gradient(90deg,#2255ff,#7ab0ff)}
#gui{display:none}#lv{left:6px;top:calc(env(safe-area-inset-top,0px) + 6px);width:178px;font-size:11px;line-height:1.3;background:#0b1d4a;border-radius:8px;padding:4px 8px;box-sizing:border-box}
#tb{right:8px;top:calc(env(safe-area-inset-top,0px) + 6px);text-align:right;font-size:14px;pointer-events:none;line-height:1.3}
#rb{left:50%;bottom:6px;transform:translateX(-50%);width:min(360px,70vw);height:16px;background:#0a2a5a;border-radius:8px;overflow:hidden;font-size:11px;text-align:center;line-height:16px}#rb i{position:absolute;left:0;top:0;bottom:0;background:#2e6fd0;opacity:.7}#rb span{position:relative}
#side{right:0;top:190px;display:flex;align-items:flex-start;gap:4px}#sp{max-height:calc(100vh - 250px);overflow-y:auto;background:#651a10cc;border-radius:10px 0 0 10px;padding:6px;display:flex;flex-direction:column;gap:5px}
#sp .h{font-size:12px;text-align:center;border-radius:10px;padding:2px 6px}.sr{display:flex;align-items:center;gap:5px;font-size:10px}.sr .nm{width:74px}.sr .bs{display:flex;gap:2px}.sr .bs b{width:5px;height:13px;background:#555;border-radius:2px}.sr .bs b.on{background:#ffd23f}.sr button{width:30px;height:30px;padding:0;font-size:18px}
#cs{left:6px;top:calc(env(safe-area-inset-top,0px) + 120px);display:flex;flex-wrap:wrap;gap:5px;max-width:232px;max-height:52vh;overflow-y:auto}
.cc{width:68px;text-align:center;background:#651a10cc;border:2px solid #d9341c;border-radius:10px;padding:2px;font-size:10px;line-height:1.1}.cc canvas{width:60px;height:60px;display:block;margin:0 auto}
#kf{left:50%;top:calc(env(safe-area-inset-top,0px) + 100px);transform:translateX(-50%);font-size:18px;font-weight:700;text-shadow:0 0 6px #000;display:none;pointer-events:none;color:#ffd23f}
#cmdb{left:50%;bottom:34px;transform:translateX(-50%);display:none;gap:6px}#cmdb input{width:200px}
#toast{left:50%;bottom:70px;transform:translateX(-50%);background:#000b;padding:10px 16px;border-radius:20px;display:none;z-index:99;max-width:86vw;text-align:center;font-size:13px}
@media (max-height:500px){#side{top:50px}#sp{max-height:calc(100vh - 60px)}#cs{max-height:60vh}}</style></head><body>
<canvas id="c"></canvas>
<div id="home">
<button class="fx" id="free" style="left:10px;top:calc(env(safe-area-inset-top,0px) + 10px)">💧 Plasma Grátis</button>
<button class="fx sq" id="inf" style="right:10px;top:calc(env(safe-area-inset-top,0px) + 10px)">i</button>
<button class="fx sq" id="rkb" style="right:10px;top:calc(env(safe-area-inset-top,0px) + 64px)">🏆</button>
<button class="fx sq" id="fsb" style="right:10px;top:calc(env(safe-area-inset-top,0px) + 118px)">⛶</button>
<button class="fx sq" id="accb" style="left:10px;bottom:14px">👤</button>
<button class="fx sq" id="shb" style="right:10px;bottom:14px">🛒</button>
<div class="fx" id="cir"><h1>Tank Arena</h1>
<div>Servidor: <select id="rg"><option value="br">Brasil</option><option value="na">América do Norte</option><option value="eu">Europa</option></select></div>
<div>Modo: <select id="md"><option value="ffa">FFA</option><option value="2tdm">2TDM (Equipes)</option><option value="grow2">2TDM Grow</option><option value="sandbox">Sandbox</option></select></div>
<input id="nm" placeholder="Seu nome" maxlength="14">
<div class="r3"><button class="rb" id="b1">1P</button><button class="rb on" id="b2">ONLINE</button><button class="rb" id="b3">Buscar</button></div></div></div>
<div class="m" id="mAcc"><h3>PERFIL</h3><input id="pn" maxlength="14" placeholder="Nome"><div id="pI" style="font-size:13px;line-height:1.5"></div><textarea id="pd" rows="3" maxlength="80" placeholder="Descrição do perfil (até 80 letras)"></textarea><button id="pSv" style="background:#1e8a3c">SALVAR</button><button id="aCp">COPIAR ID</button><button id="aSt">ESTATÍSTICAS</button><button id="aAc">REALIZAÇÕES</button><button data-x>FECHAR</button></div>
<div class="m" id="mSt"><h3 id="sLv"></h3><div class="bar"><i id="sBar" style="width:0"></i></div><div id="sList"></div><button data-x>FEITO</button></div>
<div class="m" id="mAc"><h3>REALIZAÇÕES</h3><div id="acP" style="font-size:13px"></div><div id="acL"></div><button data-x>FEITO</button></div>
<div class="m" id="mRk"><h3>RANKING GLOBAL</h3><div id="rkL">Carregando...</div><button data-x>FEITO</button></div>
<div class="m" id="mSh"><h3>LOJA</h3><div class="ln"><span>💧 Plasma</span><span>em breve</span></div><div class="ln"><span>Avatares</span><span>em breve</span></div><div class="ln"><span>⭐ XP Impulso</span><span>na partida (10💧)</span></div><button data-x>FEITO</button></div>
<div class="m" id="mIn"><h3>COMO JOGAR</h3><div style="font-size:13px">Esquerda: move. Direita: mira e atira. Destrua formas e jogadores para ganhar XP. Nos níveis 15, 30 e 45 escolha uma classe (🎯). Encostar em formas e inimigos causa dano de corpo. 2TDM: não entre na base inimiga. A cada 15 min aparece um BOSS. Portal azul: XP. Preto: explode tanques grandes. Roxo: teletransporte. Membros: /status e /afk.</div><button data-x>FEITO</button></div>
<div class="m" id="mPl"><h3>JOGADORES</h3><div id="plL"></div><button data-x>FEITO</button></div>
<div class="m" id="mBus"><h3>BUSCAR PARTIDAS</h3><button id="bRk">🏆 Ranking</button><button id="bCl">🛡 Clãs (em breve)</button><div style="font-size:13px;text-align:center">Sala personalizada (use o servidor e modo do menu)</div><input id="rc" inputmode="numeric" maxlength="6" placeholder="Código da sala (só números)"><button id="bGo" style="background:#1e8a3c">ENTRAR NA SALA</button><button data-x>FECHAR</button></div>
<div class="m" id="mDead"><h3>VOCÊ MORREU</h3><div id="dL" style="font-size:14px;line-height:1.6"></div><button id="dRe" style="background:#1e8a3c">RESPAWN</button><button id="dBk">VOLTAR</button></div>
<div id="gui"><div class="fx" id="lv"><div id="lvt"></div><div class="bar"><i id="xpb" style="width:0"></i></div></div>
<div class="fx" id="tb"></div><div class="fx" id="kf"></div>
<div class="fx" style="left:6px;top:calc(env(safe-area-inset-top,0px) + 74px);display:flex;gap:4px"><button class="gq" id="pb">👥</button><button class="gq" id="xb">⭐</button><button class="gq" id="cb">🎯</button><button class="gq" id="pfg">👤</button><button class="gq" id="chb">💬</button><button class="gq" id="qb">✖</button><button class="gq" id="fg">⛶</button></div>
<div class="fx" id="cs"></div>
<div class="fx" id="cmdb"><input id="ci" placeholder="/status" maxlength="80"><button id="cs2">OK</button></div>
<div class="fx" id="side"><button class="sq" id="tg" style="width:34px;height:42px">▶</button><div id="sp"></div></div>
<div class="fx" id="rb"><i id="rbi" style="width:0"></i><span id="rbt"></span></div></div>
<div id="toast"></div>
<script>
/*CL*/
var $=function(i){return document.getElementById(i)},cv=$('c'),ctx=cv.getContext('2d'),W,H,ws,S=null,LB=null,mv={on:0,dx:0,dy:0},am={on:0,dx:0,dy:0},ang=0,shoot=0,key='',spOpen=1,MD='',MYTM=0,okey='',cz=1,csOpen=0,M=3500,BASE=450,TC=['#00b2e1','#f14e54'],MYC='#00b2e1';
var NM={bdmg:'Dano da bala',bpen:'Penetração',bspd:'Vel. da bala',rel:'Recarga',spd:'Velocidade',hp:'Vida máxima',reg:'Regeneração',body:'Dano de corpo',shc:'Escudo',shr:'Regen. escudo'},CAP=7;
var RE={Bronze:'🥉',Prata:'🥈',Ouro:'🥇',Platina:'💠',Diamante:'💎',Mestre:'👑',Lenda:'🔥'};
var STARS=[];for(var i=0;i<400;i++)STARS.push([Math.random()*M,Math.random()*M,Math.random()*1.4+.4]);
function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}rs();addEventListener('resize',rs);
var pid=localStorage.pid||(localStorage.pid=Math.random().toString(36).slice(2)+Date.now());
function toast(t,ms){var e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(function(){e.style.display='none'},ms||1800)}
function mo(id){document.querySelectorAll('.m').forEach(function(m){m.style.display='none'});if(id)$(id).style.display='flex'}
document.querySelectorAll('[data-x]').forEach(function(b){b.onclick=function(){mo(null)}});
$('nm').value=localStorage.nm||'';
$('b1').onclick=function(){toast('Em breve')};$('bCl').onclick=function(){toast('Em breve')};
$('b3').onclick=function(){mo('mBus')};$('bRk').onclick=function(){openRk()};
$('inf').onclick=function(){mo('mIn')};$('shb').onclick=function(){mo('mSh')};
function prof(cb){fetch('/api/profile?pid='+pid).then(function(r){return r.json()}).then(cb).catch(function(){toast('Erro de conexão')})}
function lvOf(x){var l=Math.floor(Math.sqrt(x/60))+1;return[l,(l-1)*(l-1)*60,l*l*60]}
function openAcc(){prof(function(p){$('pn').value=p.name||'';$('pd').value=p.desc||'';var L=lvOf(p.xpt||0);$('pI').innerHTML='Nível '+L[0]+' &nbsp; '+(RE[p.rk]||'')+' '+p.rk+'<br>ID: '+p.num;window.MYNUM=p.num;mo('mAcc')})}
$('accb').onclick=$('pfg').onclick=openAcc;
$('pSv').onclick=function(){fetch('/api/setprofile?pid='+pid+'&name='+encodeURIComponent($('pn').value)+'&desc='+encodeURIComponent($('pd').value)).then(function(){$('nm').value=$('pn').value;localStorage.nm=$('pn').value;toast('Perfil salvo')})};
$('aCp').onclick=function(){try{navigator.clipboard.writeText(String(window.MYNUM));toast('ID copiado')}catch(e){toast('ID: '+window.MYNUM)}};
$('aSt').onclick=function(){prof(function(p){var L=lvOf(p.xpt||0);$('sLv').textContent='Nível '+L[0]+'  ('+(p.xpt||0)+' / '+L[2]+')';$('sBar').style.width=((p.xpt||0)-L[1])/(L[2]-L[1])*100+'%';
var R=[['Triângulos destruídos',p.tri],['Quadrados destruídos',p.sq],['Pentágonos destruídos',p.pen],['Hexágonos destruídos',p.hex],['Dano causado',Math.round(p.dmg||0)],['Dano recebido',Math.round(p.taken||0)],['Jogadores mortos',p.kills],['Tiros disparados',p.shots],['Maior pontuação',p.best],['Rank',(RE[p.rk]||'')+' '+p.rk],['Vezes jogado',p.plays],['Vezes teleportado',p.tp],['Nível máximo',p.maxlv],['Plasma',p.plasma]];
$('sList').innerHTML=R.map(function(r){return '<div class="ln"><span>'+r[0]+'</span><span>'+(r[1]||0)+'</span></div>'}).join('');mo('mSt')})};
$('aAc').onclick=function(){prof(function(p){var A=[['Triângulo Nibbler','Destrua 50 triângulos.',p.tri>=50,25],['Triângulo Muncher','Destrua 300 triângulos.',p.tri>=300,150],['Quadrado Eater','Destrua 200 quadrados.',p.sq>=200,300],['Pentágono Hunter','Destrua 50 pentágonos.',p.pen>=50,500],['Hexágono Slayer','Destrua 10 hexágonos.',p.hex>=10,800],['Primeiro abate','Mate 1 jogador.',p.kills>=1,50],['Caçador','Mate 25 jogadores.',p.kills>=25,500],['Nível 10','Chegue ao nível 10.',p.maxlv>=10,200],['Nível máximo','Chegue ao nível 45.',p.maxlv>=45,5000],['Viajante','Teleporte 10 vezes.',p.tp>=10,150],['Pontuação 1000','Atinja 1000 pontos.',p.best>=1000,500]];
var n=A.filter(function(a){return a[2]}).length;$('acP').textContent='Progresso: '+n+' / '+A.length;
$('acL').innerHTML=A.map(function(a){return '<div class="ln" style="opacity:'+(a[2]?1:.45)+'"><span>'+(a[2]?'✅ ':'🔒 ')+'<b>'+a[0]+'</b><br><small>'+a[1]+'</small></span><span>XP '+a[3]+'</span></div>'}).join('');mo('mAc')})};
function openRk(){mo('mRk');fetch('/api/rank').then(function(r){return r.json()}).then(function(l){$('rkL').innerHTML=l.length?l.map(function(x,i){return '<div class="ln"><span>'+(i+1)+'. '+x[0]+'</span><span>'+(RE[x[3]]||'')+' '+x[3]+' · '+x[1]+'</span></div>'}).join(''):'Ainda sem jogadores'})}
$('rkb').onclick=openRk;
$('free').onclick=function(){fetch('/api/free?pid='+pid).then(function(r){return r.json()}).then(function(r){toast(r.ok?'+5 plasma! Total: '+r.plasma:'Volte em '+r.min+' min')})};
function send(o){if(ws&&ws.readyState==1)ws.send(JSON.stringify(o))}
function play(code){localStorage.nm=$('nm').value;mo(null);$('home').style.display='none';$('gui').style.display='block';
ws=new WebSocket((location.protocol=='https:'?'wss://':'ws://')+location.host);
ws.onopen=function(){send({t:'join',name:$('nm').value||'',region:$('rg').value,mode:$('md').value,room:code||'',pid:pid})};
ws.onmessage=function(e){var d=JSON.parse(e.data);if(d.t=='hi'){MD=d.md;MYTM=d.tm;MYC=TC[d.tm]}
if(d.t=='closing')toast('Servidor encerrando! Arena Closers chegando',4000);if(d.t=='closed'){toast('Servidor encerrado');if(ws)ws.close()}
if(d.t=='msg')toast(d.m,4000);if(d.t=='kill')kf('☠ Você matou '+d.n);
if(d.t=='dead'){var tt=d.time,mm=Math.floor(tt/60),ss=tt%60;$('dL').innerHTML='Abates: '+d.lk+'<br>Tempo vivo: '+mm+':'+(ss<10?'0':'')+ss+'<br>Morto por: '+d.by+'<br>Pontuação: '+d.sc+'<br>Nível: '+d.lv+'<br>Precisão: '+d.acc+'%';$('dRe').style.display=d.closing?'none':'block';mo('mDead')}
if(d.t=='s'){S=d;upd()}if(d.t=='lb'){LB=d;lbu()}};
ws.onclose=function(){S=null;LB=null;MD='';$('gui').style.display='none';$('cs').innerHTML='';mo(null);$('home').style.display='block'}}
$('b2').onclick=function(){play('')};
$('bGo').onclick=function(){var c=$('rc').value.replace(/\D/g,'');if(!c){toast('Digite um código de números');return}play(c)};
function kf(t){var e=$('kf');e.textContent=t;e.style.display='block';clearTimeout(kf.t);kf.t=setTimeout(function(){e.style.display='none'},2200)}
$('qb').onclick=function(){if(ws)ws.close()};$('xb').onclick=function(){send({t:'boost'})};
$('pb').onclick=function(){mo('mPl');lbu()};$('cb').onclick=function(){csOpen=!csOpen;renderCs()};
$('chb').onclick=function(){var c=$('cmdb');c.style.display=c.style.display=='flex'?'none':'flex'};
$('cs2').onclick=function(){var t=$('ci').value;if(t){send({t:'cmd',txt:t});$('ci').value=''}};
$('dRe').onclick=function(){send({t:'respawn'});mo(null)};$('dBk').onclick=function(){if(ws)ws.close()};
function fsc(){var e=document.documentElement;try{if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{(e.requestFullscreen||e.webkitRequestFullscreen).call(e);if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(function(){})}}catch(x){toast('Tela cheia indisponível')}}
$('fsb').onclick=$('fg').onclick=fsc;
$('tg').onclick=function(){spOpen=!spOpen;$('sp').style.display=spOpen?'flex':'none';$('tg').textContent=spOpen?'▶':'◀'};
setInterval(function(){if(!am.on&&(mv.dx||mv.dy))ang=Math.atan2(mv.dy,mv.dx);send({t:'in',ix:mv.dx,iy:mv.dy,a:ang,f:shoot})},33);
function ts(e){for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];if(t.clientX<W*.5){if(!mv.on)mv={on:1,id:t.identifier,x:t.clientX,y:t.clientY,dx:0,dy:0}}else if(!am.on)am={on:1,id:t.identifier,x:t.clientX,y:t.clientY,dx:0,dy:0}}}
function tm(e){for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];[mv,am].forEach(function(j){if(j.on&&t.identifier==j.id){var dx=t.clientX-j.x,dy=t.clientY-j.y,l=Math.hypot(dx,dy)||1,k=Math.min(l,50)/50;j.dx=dx/l*k;j.dy=dy/l*k;if(j===am){ang=Math.atan2(dy,dx);shoot=l>12?1:0}}})}}
function te(e){for(var i=0;i<e.changedTouches.length;i++){var id=e.changedTouches[i].identifier;if(mv.on&&id==mv.id)mv={on:0,dx:0,dy:0};if(am.on&&id==am.id){am={on:0,dx:0,dy:0};shoot=0}}}
cv.addEventListener('touchstart',ts,{passive:true});cv.addEventListener('touchmove',tm,{passive:true});cv.addEventListener('touchend',te,{passive:true});cv.addEventListener('touchcancel',te,{passive:true});
var csKey='';
function renderCs(){var o=S?S.me.opts:[],c=$('cs');var k=o.join()+csOpen;if(k==csKey)return;csKey=k;c.innerHTML='';if(!o.length||!csOpen)return;
o.forEach(function(id){var d=document.createElement('div');d.className='cc';var cn=document.createElement('canvas');cn.width=cn.height=64;cn.className='pv';cn.dataset.c=id;d.appendChild(cn);var n=document.createElement('div');n.textContent=CL[id].n;d.appendChild(n);d.onclick=function(){send({t:'cls',id:id});csOpen=0;renderCs()};c.appendChild(d)})}
function pvDraw(t){document.querySelectorAll('.pv').forEach(function(cn){var g=cn.getContext('2d');g.clearRect(0,0,64,64);tbody(g,32,32,11,t*.0014,CL[cn.dataset.c],MYC,null)})}
function upd(){var m=S.me;$('lvt').innerHTML='Conta Nv '+m.al+'<br>Tanque Nv '+m.lv+' - '+CL[m.cls].n+(m.bt>0?' ⭐x2':'')+'<br>Score '+m.sc.toLocaleString('pt-BR');$('xpb').style.width=Math.min(100,m.xp/m.need*100)+'%';
$('cb').style.background=m.opts.length?'#1e8a3c':'#7a1f12';var ok=m.opts.join();if(ok!=okey){okey=ok;csOpen=m.opts.length>0&&MD!='sandbox'}renderCs();
var k=m.pts+JSON.stringify(m.u);if(k!=key){key=k;var p=$('sp');p.innerHTML='<div class="h" style="background:'+(m.pts>0?'#1e8a3c':'#a01010')+'">Pontos: '+m.pts+' (gastos '+Object.keys(m.u).reduce(function(a,q){return a+m.u[q]},0)+'/33)</div>';
Object.keys(NM).forEach(function(s){var r=document.createElement('div');r.className='sr';var bs='';for(var i=0;i<CAP;i++)bs+='<b class="'+(i<m.u[s]?'on':'')+'"></b>';r.innerHTML='<span class="nm">'+NM[s]+'</span><span class="bs">'+bs+'</span>';var b=document.createElement('button');b.textContent='+';b.disabled=m.pts<1||m.u[s]>=CAP;b.onclick=function(){send({t:'up',k:s})};r.appendChild(b);p.appendChild(r)})}}
function tm2(){return MD=='2tdm'||MD=='grow2'}
function lbu(){if(!LB||!S)return;var h=LB.all.slice(0,5).map(function(e){return e[1]+': '+e[2]}).join('<br>');if(tm2())h='<span style="color:#00b2e1">Azul '+LB.ts[0]+'</span> x <span style="color:#f14e54">Vermelho '+LB.ts[1]+'</span><br>'+h;$('tb').innerHTML=h;
var i=LB.all.findIndex(function(e){return e[0]==S.id}),top=LB.all[0]?LB.all[0][2]||1:1,sc=S.me.sc;$('rbt').textContent='Rank '+(i<0?'-':i+1)+' ('+sc+'/'+top+')';$('rbi').style.width=Math.min(100,sc/top*100)+'%';
$('plL').innerHTML=LB.all.map(function(e){return '<div class="ln"><span>'+e[1]+'</span><span>'+(e[0]==S.id?'Você':e[3]?'Bot':'Jogador')+'</span></div>'}).join('')}
function poly(x,y,r,n,rot,f,s){ctx.beginPath();for(var i=0;i<n;i++){var a=rot+i*6.2832/n;ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}ctx.closePath();ctx.fillStyle=f;ctx.fill();ctx.strokeStyle=s;ctx.lineWidth=2;ctx.stroke()}
var SC={3:['#1a2bd6','#6b7bff'],4:['#16c316','#7dff7d'],5:['#12c8c8','#7dffff'],6:['#e0891a','#ffd27a']};
function tbody(g,x,y,r,a,c,col,ta){g.save();g.translate(x,y);g.rotate(a);
c.b.forEach(function(b){g.save();g.rotate(b.a);var L=r*b.l,Wd=r*b.w,W2=b.w2?r*b.w2:Wd,yy=b.o*r;g.beginPath();g.moveTo(0,yy-Wd/2);g.lineTo(L,yy-W2/2);g.lineTo(L,yy+W2/2);g.lineTo(0,yy+Wd/2);g.closePath();g.fillStyle='#9a9a9a';g.fill();g.strokeStyle='#4d4d4d';g.lineWidth=Math.max(1.5,r*.08);g.lineJoin='round';g.stroke();
if(c.tr){var bw=Wd*1.5,bl=r*.45;g.fillStyle='#8a8a8a';g.fillRect(L-bl,yy-bw/2,bl,bw);g.strokeRect(L-bl,yy-bw/2,bl,bw)}g.restore()});
if(c.poly){g.beginPath();for(var q=0;q<c.poly;q++){var pa=q*6.2832/c.poly;g[q?'lineTo':'moveTo'](Math.cos(pa)*r,Math.sin(pa)*r)}g.closePath()}else{g.beginPath();g.arc(0,0,r,0,7)}g.fillStyle=col;g.fill();g.strokeStyle='#0008';g.lineWidth=Math.max(2,r*.08);g.stroke();g.restore();
if(c.au)c.au.forEach(function(u,i){var an=a+u.a,tx=x+Math.cos(an)*r*u.d,ty=y+Math.sin(an)*r*u.d,tr=r*.38,rot=(ta&&ta[i]!==undefined)?ta[i]:a;g.save();g.translate(tx,ty);g.rotate(rot);g.fillStyle='#9a9a9a';g.strokeStyle='#4d4d4d';g.lineWidth=Math.max(1.5,r*.06);g.fillRect(0,-tr*.45,tr*1.7,tr*.9);g.strokeRect(0,-tr*.45,tr*1.7,tr*.9);g.beginPath();g.arc(0,0,tr,0,7);g.fillStyle='#bdbdbd';g.fill();g.stroke();g.restore()})}
function tank(e){var x=e[1],y=e[2],r=e[4],c=CL[e[9]]||CL.basic;tbody(ctx,x,y,r,e[3],c,e[8],e[12]);
if(e[11]>0&&e[10]>0){ctx.beginPath();ctx.arc(x,y,r+5,0,7);ctx.strokeStyle='rgba(90,170,255,'+(.25+.6*e[10]/e[11])+')';ctx.lineWidth=3;ctx.stroke()}
var bw=Math.max(r*2,28);ctx.fillStyle='#0008';ctx.fillRect(x-bw/2,y+r+8,bw,5);ctx.fillStyle='#4c4';ctx.fillRect(x-bw/2,y+r+8,bw*Math.max(0,Math.min(1,e[5]/e[6])),5);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font=Math.max(13,r*.3)+'px sans-serif';ctx.fillText(e[7]+(e[13]?' [AFK]':''),x,y-r-8)}
function portal(z){var x=z[0],y=z[1],r=z[3];ctx.beginPath();ctx.arc(x,y,r,0,7);if(z[2]==0){ctx.fillStyle='#2d6bff';ctx.fill();ctx.strokeStyle='#9cc4ff';ctx.lineWidth=4;ctx.stroke()}
else if(z[2]==1){ctx.fillStyle='#050505';ctx.fill();ctx.strokeStyle='#ddd';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.stroke();ctx.setLineDash([])}
else{ctx.fillStyle='#a855f7';ctx.fill();ctx.beginPath();ctx.arc(x,y,r*.55,0,7);ctx.fillStyle='#f0abfc';ctx.fill();ctx.beginPath();ctx.arc(x,y,r*.25,0,7);ctx.fillStyle='#6b21a8';ctx.fill()}}
function guard(g){ctx.beginPath();ctx.arc(g[0],g[1],36,0,7);ctx.fillStyle=TC[g[2]];ctx.fill();ctx.strokeStyle='#555';ctx.lineWidth=5;ctx.stroke();for(var i=0;i<4;i++){var a=i*1.5708+.785;ctx.fillStyle='#666';ctx.save();ctx.translate(g[0]+Math.cos(a)*36,g[1]+Math.sin(a)*36);ctx.rotate(a);ctx.fillRect(-8,-9,16,18);ctx.restore()}}
function drone(d){poly(d[0],d[1],d[3],3,0,TC[d[2]],'#fff6')}
function stick(j,c){if(j.on){ctx.beginPath();ctx.arc(j.x,j.y,50,0,7);ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke();ctx.beginPath();ctx.arc(j.x+j.dx*50,j.y+j.dy*50,22,0,7);ctx.fillStyle=c;ctx.fill()}}
function draw(t){requestAnimationFrame(draw);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
if(!S){ctx.fillStyle='#fff';for(var i=0;i<120;i++)ctx.fillRect(STARS[i][0]%W,STARS[i][1]%H,STARS[i][2],STARS[i][2]);return}
var m=S.me;cz+=((m.zm||1)-cz)*.08;ctx.save();ctx.translate(W/2,H/2);ctx.scale(cz,cz);ctx.translate(-m.x,-m.y);ctx.fillStyle='#fff';STARS.forEach(function(s){ctx.fillRect(s[0],s[1],s[2],s[2])});
ctx.beginPath();ctx.arc(M/2,M/2,850,0,7);ctx.fillStyle='rgba(60,170,80,.09)';ctx.fill();ctx.strokeStyle='rgba(80,200,100,.18)';ctx.lineWidth=3;ctx.stroke();
if(tm2()){ctx.fillStyle='rgba(0,178,225,.2)';ctx.fillRect(0,0,BASE,M);ctx.fillStyle='rgba(241,78,84,.2)';ctx.fillRect(M-BASE,0,BASE,M);ctx.fillStyle='#2ecc40';ctx.fillRect(BASE-8,0,8,M);ctx.fillRect(M-BASE,0,8,M)}
ctx.strokeStyle='#0ff';ctx.lineWidth=5;ctx.strokeRect(0,0,M,M);
S.po.forEach(portal);if(S.gd)S.gd.forEach(guard);if(S.dr)S.dr.forEach(drone);S.sh.forEach(function(s){var c=SC[s[2]];poly(s[0],s[1],s[3],s[2],(s[0]*7+s[1]*3)%6.28,c[0],c[1]);if(s[4]<100){ctx.fillStyle='#0008';ctx.fillRect(s[0]-14,s[1]+s[3]+5,28,4);ctx.fillStyle='#4c4';ctx.fillRect(s[0]-14,s[1]+s[3]+5,28*s[4]/100,4)}});
S.b.forEach(function(b){var c=tm2()?TC[b[4]]||'#aaa':(b[2]?'#00e0ff':'#ff5a5f');if(b[5]==1)poly(b[0],b[1],b[3]*1.1,3,b[0]*.05,c,'#fff8');else if(b[5]==2)poly(b[0],b[1],b[3]*1.25,4,.785+b[0]*.02,c,'#fff8');else{ctx.beginPath();ctx.arc(b[0],b[1],b[3],0,7);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#0006';ctx.lineWidth=2;ctx.stroke()}});S.p.forEach(tank);ctx.restore();
stick(mv,'#ffffff55');stick(am,'#ff5a5f88');pvDraw(t)}
requestAnimationFrame(draw);
</script></body></html>`.replace('/*CL*/','var CL='+JSON.stringify(CL)+';');
const json=(s,o)=>{s.writeHead(200,{'Content-Type':'application/json'});s.end(JSON.stringify(o))};
const server=http.createServer((q,s)=>{const u=new URL(q.url,'http://x'),pid=String(u.searchParams.get('pid')||'').slice(0,40);
if(u.pathname=='/api/servers')return json(s,R.map(g=>({id:g,name:RN[g],n:Object.values(rooms).filter(o=>o.g==g).reduce((a,o)=>a+Object.values(o.p).filter(p=>p.ws).length,0)})));
if(u.pathname=='/api/profile'){if(!pid)return json(s,PF0());const pf=getPf(pid);return json(s,Object.assign({},pf,{rk:rk(pf.best),role:''}))}
if(u.pathname=='/api/setprofile'){if(!pid)return json(s,{ok:0});const pf=getPf(pid),n=clean(u.searchParams.get('name'),14);if(n)pf.name=n;pf.desc=clean(u.searchParams.get('desc'),80);return json(s,{ok:1})}
if(u.pathname=='/api/rank')return json(s,Object.values(DB).filter(x=>x&&typeof x=='object'&&x.best>0).sort((a,b)=>b.best-a.best).slice(0,10).map(x=>[x.name,x.best,x.maxlv,rk(x.best),x.num]));
if(u.pathname=='/api/free'){if(!pid)return json(s,{ok:0,min:0});const pf=getPf(pid),w=Date.now()-(pf.lf||0);
if(w<3600e3)return json(s,{ok:0,min:Math.ceil((3600e3-w)/6e4)});pf.lf=Date.now();pf.plasma+=5;return json(s,{ok:1,plasma:pf.plasma})}
s.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});s.end(PAGE)});
const wss=new WebSocketServer({server}),dying=[];
const bc=(o,m)=>{const t=JSON.stringify(m);for(const w of o.ws)if(w.readyState==1)w.send(t)};
const SHSRC={mini:1,pf:{name:'uma forma'}};
const maxlv=p=>p.rm.md=='grow2'?200:45,ptcap=p=>p.rm.md=='grow2'?40:33,isb=k=>k.startsWith('boss');
const usedPts=p=>Object.values(p.u).reduce((a,b)=>a+b,0),need=p=>40+Math.min(p.lv,60)*30,rad=p=>p.boss?(p.br||110):p.mini?12:p.rm.md=='grow2'?22+9*Math.log2(1+Math.max(0,p.sc-45000)/15000):(p.lv<=45?20+(p.lv-1)*32/44:52+(p.lv-45)*.5);
function recalc(p){p.r=rad(p);if(p.boss)return;p.mh=p.mini?20:100+p.u.hp*25;p.shm=p.mini?0:p.u.shc*25}
function optsOf(p){if(p.rm.md=='sandbox')return Object.keys(CL).filter(k=>k!='basic'&&!isb(k)&&k!=p.cls);const t=CL[p.cls].t;if(t>=4||p.lv<t*15)return[];return Object.keys(CL).filter(k=>CL[k].f.includes(p.cls))}
function startClose(o){o.closing=true;delete rooms[o.k];dying.push(o);bc(o,{t:'closing'});
const kinds=['annihilator','ranger','octo','penta','destroyer','tritwin'];
for(let i=0;i<16;i++){const a=i*Math.PI/8,e=mkEnt({closer:1,bot:1,tm:-1,rm:o,lv:45,hp:1e9,mh:1e9,cls:kinds[i%6],col:'#222',x:M/2+Math.cos(a)*M*.95,y:M/2+Math.sin(a)*M*.95,pf:Object.assign(PF0(),{name:'Arena Closer'})});
e.u={bdmg:7,bpen:7,bspd:7,rel:7,spd:7,hp:0,reg:0,body:7,shc:0,shr:0};e.r=52;o.p[e.id]=e}}
const BOSSES=[['Elite Destroyer','bossd',4500,115,'#e91e63'],['Elite Gunner','bossg',4000,100,'#ff9800'],['Elite Sprayer','bosss',4000,105,'#00bcd4'],['Guardião','bossc',3500,95,'#8bc34a']];
function spawnBoss(o){const[nm,cl,hp,r,col]=BOSSES[Math.floor(Math.random()*BOSSES.length)];
const e=mkEnt({boss:1,bot:1,tm:-1,rm:o,lv:30,cls:cl,col,br:r,x:M/2,y:M/2,pf:Object.assign(PF0(),{name:nm}),dmgBy:new Map()});
if(cl=='bossc')e.u.body=7;e.mh=e.hp=hp;e.r=r;o.p[e.id]=e;o.boss=e;bc(o,{t:'msg',m:'⚠ '+nm+' apareceu no centro do mapa! Reúnam-se para derrotá-lo!'},4000)}
function killBoss(p){const o=p.rm;p.dead=1;o.boss=null;o.nextBoss=Date.now()+BOSS_MS;let top=null,tm=0;
for(const[q,d]of p.dmgBy){if(d>tm){tm=d;top=q}if(!q.mini&&q.rm===o){addXp(q,600);q.pf.plasma+=15}}
bc(o,{t:'msg',m:'🏆 BOSS derrotado!'+(top?' Mais dano: '+top.pf.name:'')},4000)}
const T=ms=>{ms=Math.max(0,ms);return Math.floor(ms/36e5)+'h '+Math.floor(ms%36e5/6e4)+'min'};
function cmd(me,o,txt){const a=txt.trim().replace(/^[#\/]/,'').split(/\s+/),c=(a[0]||'').toLowerCase(),pf=me.pf;
if(c=='login'){const k=a[1]||'';if(ADMIN_KEY&&k===ADMIN_KEY){pf.role='admin';return 'Acesso de ADMIN ativado'}if(MEMBER_KEY&&k===MEMBER_KEY){pf.role='member';return 'Acesso de MEMBRO ativado'}return 'Chave inválida'}
const role=pf.role;if(!role)return 'Comando indisponível';
if(c=='status')return 'Servidor encerra em '+T(o.end-Date.now())+' | Boss: '+(o.boss?'ativo':'em '+T(o.nextBoss-Date.now()))+' | Jogadores: '+o.ws.size;
if(c=='afk'){if(me.afk){me.afk=0;return 'AFK desativado'}if(me.alive===0)return 'Você está morto';
if(o.md!='sandbox'&&!(o.team&&((me.tm==0&&me.x<BASE)||(me.tm==1&&me.x>M-BASE))))return 'AFK só dentro da sua base (modos 2TDM)';me.afk=1;me.ix=me.iy=0;me.f=0;return 'AFK ativado: ninguém te atinge. Mova-se para sair'}
if(role!='admin')return 'Comando só para admin';
const n=+a[1];
if(c=='god'){me.god=!me.god;return 'God '+(me.god?'ligado':'desligado')}
if(c=='lvl'&&n>0){me.lv=Math.min(maxlv(me),Math.floor(n));me.xp=0;me.pts=Math.max(0,33-usedPts(me));recalc(me);return 'Nível '+me.lv}
if(c=='class'&&CL[a[1]]&&!isb(a[1])){me.cls=a[1];return 'Classe '+CL[a[1]].n}
if(c=='pts'&&n>0){me.pts+=Math.floor(n);return '+'+n+' pontos'}
if(c=='plasma'&&n){pf.plasma+=Math.floor(n);return 'Plasma: '+pf.plasma}
if(c=='tp'&&a.length>=3){me.x=Math.max(0,Math.min(M,+a[1]||0));me.y=Math.max(0,Math.min(M,+a[2]||0));return 'Teleportado'}
if(c=='boss'){if(o.boss)return 'Boss já ativo';spawnBoss(o);return 'Boss criado'}
if(c=='say'){bc(o,{t:'msg',m:'📢 '+clean(a.slice(1).join(' '),80)});return ''}
if(c=='close'){startClose(o);return 'Servidor fechando'}
if(c=='member'&&n){for(const k in DB){const v=DB[k];if(v&&typeof v=='object'&&v.num===n){v.role='member';return 'ID '+n+' agora é membro'}}return 'ID não encontrado'}
return 'Comandos: status afk | admin: god lvl class pts plasma tp boss say close member'}
wss.on('connection',ws=>{let me=null,o=null;
ws.on('message',m=>{let d;try{d=JSON.parse(m)}catch(e){return}
if(d.t=='join'&&!me){const g=R.includes(d.region)?d.region:'br',md=['ffa','2tdm','grow2','sandbox'].includes(d.mode)?d.mode:'ffa',code=String(d.room||'').replace(/\D/g,'').slice(0,6);o=getRoom(g,md,code);
const pid=String(d.pid||'').slice(0,40)||'g'+nid,pf=getPf(pid),nm=clean(d.name,14);if(nm)pf.name=nm;pf.plays++;
me=mkEnt({alive:1,born:Date.now(),lk:0,ls:0,lh:0,pf,ws,rm:o,col:'#00b2e1'});
if(o.team){const c=[0,0];Object.values(o.p).forEach(q=>{if(!q.mini&&!q.boss&&!q.closer)c[q.tm]++});me.tm=c[0]<=c[1]?0:1;me.col=TC[me.tm]}
place(me,o.team);if(md=='sandbox'){me.lv=45;me.pts=63}else if(md=='grow2'){me.lv=45;me.pts=14;me.sc=45000}recalc(me);me.hp=me.mh;o.p[me.id]=me;o.ws.add(ws);ws.send(JSON.stringify({t:'hi',md,tm:me.tm}));return}
if(!me)return;
if(d.t=='in'){let ix=+d.ix||0,iy=+d.iy||0;const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}
if(me.afk&&(l>.3||d.f)){me.afk=0;ws.send(JSON.stringify({t:'msg',m:'AFK desativado'}))}
me.ix=ix;me.iy=iy;me.a=+d.a||0;me.f=d.f?1:0}
if(d.t=='up'&&ST.includes(d.k)&&me.pts>0&&me.u[d.k]<CAP&&me.alive!==0){me.pts--;me.u[d.k]++;if(d.k=='hp')me.hp+=25;recalc(me)}
if(d.t=='cls'&&me.alive!==0&&optsOf(me).includes(d.id))me.cls=d.id;
if(d.t=='respawn'&&me.alive===0){if(o.closing){ws.send(JSON.stringify({t:'closed'}));return}reset(me);me.alive=1;me.born=Date.now();me.lk=0;me.ls=0;me.lh=0;me.hp=me.mh;o.sp.delete(me);o.p[me.id]=me}
if(d.t=='boost'&&me.alive!==0&&me.pf.plasma>=10){me.pf.plasma-=10;me.bt=60}
if(d.t=='cmd'){const r=cmd(me,o,String(d.txt||'').slice(0,80));if(r)ws.send(JSON.stringify({t:'msg',m:r}))}});
ws.on('close',()=>{if(me){delete o.p[me.id];o.sp.delete(me);o.ws.delete(ws)}})});
function addXp(p,v){if(p.mini||p.boss||p.closer||p.rm.md=='sandbox')return;if(p.bt>0)v*=2;p.xp+=v;p.sc+=v;p.pf.xpt+=v;if(p.rm.md!='grow2'&&p.sc>p.pf.best)p.pf.best=p.sc;const mx=maxlv(p);
while(p.lv<mx&&p.xp>=need(p)){p.xp-=need(p);p.lv++;if(p.pts+usedPts(p)<ptcap(p))p.pts++;if(p.lv>p.pf.maxlv)p.pf.maxlv=p.lv}if(p.lv>=mx)p.xp=Math.min(p.xp,need(p));recalc(p)}
function reset(p){Object.assign(p,{vx:0,vy:0,xp:0,lv:1,pts:0,sc:0,u:mkU(),cls:'basic',sh:0,sd:0});if(!p.ws)p.pf.name=rname();if(p.rm.md=='sandbox'){p.lv=45;p.pts=63}else if(p.rm.md=='grow2'){p.lv=45;p.pts=14;p.sc=45000}place(p,p.rm.team);recalc(p);p.hp=p.mh}
const foe=(a,b)=>!(a.rm.team&&b.tm!==undefined&&a.tm===b.tm);
function hit(p,d,src,b){if(p.alive===0||p.closer||p.afk||p.god)return;
if(p.sh>0){const a=Math.min(p.sh,d);p.sh-=a;d-=a}p.sd=90;p.pf.taken+=d;p.hp-=d;
if(src&&!src.mini){src.pf.dmg+=d;if(b){p.vx+=b.vx*.04;p.vy+=b.vy*.04}if(p.boss)p.dmgBy.set(src,(p.dmgBy.get(src)||0)+d)}
if(p.hp<=0){if(p.boss){killBoss(p);return}
if(src&&!src.mini){addXp(src,p.mini?15:40+p.lv*5);if(!p.mini){src.pf.kills++;src.lk=(src.lk||0)+1;src.pf.plasma+=2;if(src.rm.team)src.rm.ts[src.tm]++;if(src.ws&&src.ws.readyState==1)src.ws.send(JSON.stringify({t:'kill',n:p.pf.name}))}}
if(p.mini||(p.rm.closing&&!p.ws))p.dead=1;else if(p.ws)die(p,src);else reset(p)}}
function die(p,src){p.alive=0;delete p.rm.p[p.id];p.rm.sp.add(p);p.f=0;p.afk=0;if(p.ws.readyState==1)p.ws.send(JSON.stringify({t:'dead',lk:p.lk||0,time:Math.round((Date.now()-p.born)/1000),closing:!!p.rm.closing,by:src?src.pf.name:'a base inimiga',sc:p.sc,lv:p.lv,acc:p.ls?Math.min(100,Math.round((p.lh||0)/p.ls*100)):0}))}
function explode(o,p){const gr=o.md=='grow2',h=gr?p.lv:Math.max(1,p.lv>>1);for(let i=0;i<6;i++){const a=i*Math.PI/3,e=mkEnt({mini:1,life:600,col:p.col,tm:p.tm,rm:o,x:p.x+Math.cos(a)*60,y:p.y+Math.sin(a)*60,pf:PF0()});recalc(e);e.hp=e.mh;o.p[e.id]=e}
if(gr)p.sc=Math.max(45000,Math.floor(p.sc*.85));else Object.assign(p,{lv:h,xp:0,u:mkU(),pts:Math.min(h-1,33),sc:Math.floor(p.sc/2),cls:'basic'});p.sh=0;place(p,o.team);recalc(p);p.hp=p.mh}
function near(arr,p,max){let t=null,bd=max;for(const q of arr){if(q===p||q.dead||q.closer||q.boss||(p.mini&&q.mini)||!foe(p,q))continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;t=q}}return[t,bd]}
function ai(o,p,ps){
if(p.closer||p.boss){let t=null,bd=p.boss?1500:1e9;for(const q of ps){if(q.closer||q.boss||q.dead||q.alive===0||q.afk)continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;t=q}}
if(t){p.a=Math.atan2(t.y-p.y,t.x-p.x);const k=bd>(p.boss?500:350)?1:.1;p.ix=Math.cos(p.a)*k;p.iy=Math.sin(p.a)*k;p.f=bd<(p.boss?950:800)?1:0}else{p.f=0;p.ix=p.iy=0}return}
let[t,bd]=near(ps,p,p.mini?700:650),sh=false;if(!t){[t,bd]=near(o.sh,p,520);sh=true}
if(t){p.a=Math.atan2(t.y-p.y,t.x-p.x);const k=bd>(sh?140:240)?1:-.4;p.ix=Math.cos(p.a)*k;p.iy=Math.sin(p.a)*k;p.f=bd<480?1:0}
else{p.f=0;let q=null,bq=1e9;if(!p.mini)for(const z of o.po)if(z.t==0){const d=Math.hypot(z.x-p.x,z.y-p.y);if(d<bq){bq=d;q=z}}
if(q){p.a=Math.atan2(q.y-p.y,q.x-p.x);p.ix=Math.cos(p.a)*.6;p.iy=Math.sin(p.a)*.6}else{p.wa+=rnd(-.15,.15);p.a=p.wa;p.ix=Math.cos(p.wa)*.5;p.iy=Math.sin(p.wa)*.5}}
if(p.pts>0&&!p.mini){const k=ST[Math.floor(Math.random()*ST.length)];if(p.u[k]<CAP){p.pts--;p.u[k]++;recalc(p)}}
if(!p.mini&&p.rm.md!='sandbox'){const op=optsOf(p);if(op.length)p.cls=op[Math.floor(Math.random()*op.length)]}}
function fire(o,p){const c=CL[p.cls],v=(8+p.u.bspd*1.2)*c.spd,dm=(p.mini?3:4+p.u.bdmg*1.5)*c.dmg,hh=p.mini?1:1+p.u.bpen+c.ph;p.pf.shots++;p.ls=(p.ls||0)+1;
for(const B of c.b){const br=p.r*B.w*.5*c.bs,a=p.a+B.a+(c.sp?rnd(-c.sp,c.sp):0),ca=Math.cos(p.a+B.a),sa=Math.sin(p.a+B.a),L=p.r*B.l-br*1.2,of=B.o*p.r;
o.b.push({x:p.x+ca*L-sa*of,y:p.y+sa*L+ca*of,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:(c.tr?420:70)*c.rg,d:dm,o:p,rr:br,tr:c.tr,h:hh,s:new Set()});if(!p.boss&&!p.closer){const k=.6*B.w*c.rc;p.vx-=Math.cos(p.a+B.a)*k;p.vy-=Math.sin(p.a+B.a)*k}}
p.cd=Math.max(4,(24-p.u.rel*2.5)*c.rel)}
function turrets(o,p,ps){const c=CL[p.cls];if(!c.au)return;p.ta=p.ta||[];p.tc=p.tc||[];
c.au.forEach((u,i)=>{const ang=p.a+u.a,tx=p.x+Math.cos(ang)*p.r*u.d,ty=p.y+Math.sin(ang)*p.r*u.d;let t=null,bd=650;
for(const q of ps){if(q===p||q.dead||q.closer||q.alive===0||q.afk||!foe(p,q))continue;const d=Math.hypot(q.x-tx,q.y-ty);if(d<bd){bd=d;t=q}}
if(!t)for(const s of o.sh){const d=Math.hypot(s.x-tx,s.y-ty);if(d<bd&&d<450){bd=d;t=s}}
p.ta[i]=t?Math.atan2(t.y-ty,t.x-tx):p.a;p.tc[i]=(p.tc[i]||0)-DT;
if(t&&p.tc[i]<=0){const v=(8+p.u.bspd*1.2)*c.spd,a=p.ta[i];o.b.push({x:tx+Math.cos(a)*p.r*.45,y:ty+Math.sin(a)*p.r*.45,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:70,d:(4+p.u.bdmg*1.5)*c.dmg,o:p,rr:p.r*.15,tr:0,h:1+p.u.bpen,s:new Set()});p.tc[i]=Math.max(6,(24-p.u.rel*2.5)*c.rel*1.2)}})}
let tk=0;
setInterval(()=>{tk++;const now=Date.now();for(const o of [...Object.values(rooms),...dying]){
if(!o.closing&&now>o.end&&Object.values(o.p).some(p=>p.ws))startClose(o);
const ps=Object.values(o.p),active=o.ws.size>0;
if(!active){if(o.closing){const i=dying.indexOf(o);if(i>=0)dying.splice(i,1)}continue}
if(o.closing&&!ps.some(p=>!p.closer)){bc(o,{t:'closed'});const i=dying.indexOf(o);if(i>=0)dying.splice(i,1);continue}
if(!o.closing&&o.md!='sandbox'&&!o.boss&&now>o.nextBoss)spawnBoss(o);
for(const p of ps){if(p.bot||p.mini)ai(o,p,ps);if(p.afk){p.ix=p.iy=0;p.f=0}
const sp=(3+p.u.spd*.35)*(1-.004*Math.min(p.lv,45))*CL[p.cls].sm*(p.boss?CL[p.cls].bsp:1);p.vx+=(p.ix*sp-p.vx)*.3;p.vy+=(p.iy*sp-p.vy)*.3;
p.x+=p.vx*DT;p.y+=p.vy*DT;if(!p.closer){p.x=Math.max(0,Math.min(M,p.x));p.y=Math.max(0,Math.min(M,p.y))}
p.r=rad(p);p.cd-=DT;p.tp-=DT;if(p.bt>0)p.bt-=DT/60;if(!p.boss)p.hp=Math.min(p.mh,p.hp+.04+p.u.reg*.05);
if(p.sd>0)p.sd-=DT;else if(p.sh<p.shm)p.sh=Math.min(p.shm,p.sh+.1+p.u.shr*.1);
if(p.mini){p.life-=DT;if(p.life<=0)p.dead=1}
if(p.f&&p.cd<=0)fire(o,p);turrets(o,p,ps);
if(o.team&&!p.closer&&!p.boss&&((p.tm==0&&p.x>M-BASE)||(p.tm==1&&p.x<BASE)))hit(p,40,null);
if(!p.boss&&!p.closer)for(const z of o.po){if(Math.hypot(z.x-p.x,z.y-p.y)>=p.r+z.r)continue;
if(z.t==0&&!p.mini){addXp(p,25);p.pf.plasma++;Object.assign(z,mkPo(0,z.r,o.team))}
else if(z.t==1&&!p.mini&&p.r>z.r){explode(o,p);break}
else if(z.t==2&&p.tp<=0){const c=o.po.filter(q=>q.t==2&&q!==z),d=c[Math.floor(Math.random()*c.length)];if(d){p.x=d.x+p.r+d.r+8;p.y=d.y;p.tp=60;p.pf.tp++}}}
if(!p.boss&&!p.closer&&!p.mini)for(const s of o.sh){const dx=p.x-s.x,dy=p.y-s.y;if(Math.abs(dx)>p.r+s.r||Math.abs(dy)>p.r+s.r)continue;
if(Math.hypot(dx,dy)<p.r+s.r){s.hp-=.8+p.u.body*.6;hit(p,SH[s.t].cd,SHSRC);if(s.hp<=0){addXp(p,SH[s.t].xp);p.pf[SH[s.t].k]++;Object.assign(s,mkSh(s.t,o.team))}}}}
for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const a=ps[i],b=ps[j];if((a.mini&&b.mini)||a.dead||b.dead||!foe(a,b))continue;
if(Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r){hit(b,.3+a.u.body*.25,a);hit(a,.3+b.u.body*.25,b)}}
for(const b of o.b){b.x+=b.vx*DT;b.y+=b.vy*DT;b.l-=DT;if(b.tr){b.vx*=.95;b.vy*=.95}if(o.team&&((b.o.tm==0&&b.x>M-BASE)||(b.o.tm==1&&b.x<BASE)))b.l=0;
if(b.l>0)for(const s of o.sh){if(b.s.has(s)||Math.hypot(b.x-s.x,b.y-s.y)>=s.r+b.rr)continue;b.s.add(s);s.hp-=b.d;const ow=b.o;if(!ow.mini){ow.lh=(ow.lh||0)+1;ow.pf.dmg+=b.d}
if(s.hp<=0){addXp(ow,SH[s.t].xp);ow.pf[SH[s.t].k]++;Object.assign(s,mkSh(s.t,o.team))}if(--b.h<=0){b.l=0;break}}
for(const d of o.dr){if(b.l<=0)break;if(d.tm!==b.o.tm&&Math.hypot(b.x-d.x,b.y-d.y)<d.r+b.rr)b.l=0}
if(b.l>0)for(const p of ps){if(p===b.o||p.dead||b.s.has(p)||!foe(b.o,p)||Math.hypot(b.x-p.x,b.y-p.y)>=p.r+b.rr)continue;b.s.add(p);b.o.lh=(b.o.lh||0)+1;hit(p,b.d,b.o,b);if(--b.h<=0){b.l=0;break}}}
for(const d of o.dr){const g=o.gd[d.gi];let t=null,bd=430;for(const q of ps){if(q.tm===d.tm||q.alive===0||q.dead||q.closer||q.afk)continue;const dg=Math.hypot(q.x-g.x,q.y-g.y);if(dg<bd){bd=dg;t=q}}
let tx,ty,sp=3;if(t){tx=t.x;ty=t.y;sp=6.5}else{d.an+=.04*DT;tx=g.x+Math.cos(d.an)*70;ty=g.y+Math.sin(d.an)*70}
const a=Math.atan2(ty-d.y,tx-d.x),dd=Math.hypot(tx-d.x,ty-d.y),st=Math.min(dd,sp*DT);d.x+=Math.cos(a)*st;d.y+=Math.sin(a)*st;
for(const q of ps){if(q.tm===d.tm||q.dead||q.alive===0||q.closer||q.boss)continue;const dx=q.x-d.x,dy=q.y-d.y,di=Math.hypot(dx,dy)||1;if(di<q.r+d.r){q.vx+=dx/di*5;q.vy+=dy/di*5;hit(q,.4,null)}}}
o.b=o.b.filter(b=>b.l>0);for(const p of ps)if(p.dead)delete o.p[p.id];
const live=Object.values(o.p);
for(const p of [...live,...o.sp]){if(!p.ws||p.ws.readyState!=1)continue;const vz=CL[p.cls].zm*(.95-.3*(Math.min(p.lv,45)-1)/44)*Math.min(1,52/Math.max(p.r,52)),zv=Math.min(1900,1300/vz),nr=(x,y)=>Math.abs(x-p.x)<zv&&Math.abs(y-p.y)<zv,rd=Math.round;
p.ws.send(JSON.stringify({t:'s',id:p.id,me:{x:rd(p.x),y:rd(p.y),lv:p.lv,pts:p.pts,sc:p.sc,xp:p.xp,need:need(p),u:p.u,bt:p.bt,cls:p.cls,opts:p.alive===0?[]:optsOf(p),zm:vz,al:Math.floor(Math.sqrt((p.pf.xpt||0)/60))+1},
p:live.filter(q=>nr(q.x,q.y)).map(q=>[q.id,rd(q.x),rd(q.y),+q.a.toFixed(2),rd(q.r),rd(q.hp),q.mh,q.pf.name,q.col,q.cls,rd(q.sh),q.shm,(q.ta||[]).map(x=>+x.toFixed(2)),q.afk?1:0]),
po:o.po.filter(z=>nr(z.x,z.y)).map(z=>[rd(z.x),rd(z.y),z.t,z.r]),
gd:o.gd.map(g=>[g.x,g.y,g.tm]),dr:o.dr.filter(d=>nr(d.x,d.y)).map(d=>[rd(d.x),rd(d.y),d.tm,d.r]),
sh:o.sh.filter(s=>nr(s.x,s.y)).map(s=>[rd(s.x),rd(s.y),s.t,s.r,rd(s.hp*100/s.mh)]),
b:o.b.filter(b=>nr(b.x,b.y)).map(b=>[rd(b.x),rd(b.y),b.o===p?1:0,rd(b.rr),b.o.tm,b.tr])}))}}
if(tk%30==0)for(const o of [...Object.values(rooms),...dying]){const live=Object.values(o.p).filter(p=>!p.mini&&!p.closer&&!p.boss),all=live.sort((a,b)=>b.sc-a.sc).slice(0,20).map(x=>[x.id,x.pf.name,x.sc,x.bot?1:0]),m=JSON.stringify({t:'lb',all,ts:o.ts});
for(const w of o.ws)if(w.readyState==1)w.send(m)}
if(tk%900==0)fs.writeFile('data.json',JSON.stringify(DB),()=>{})},33);
server.listen(process.env.PORT||3000);
