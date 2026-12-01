/* ================= joysticks =================
   joy  = módulo KY-023 (2 eixos analógicos + botão SW): GND, +5V, VRx, VRy, SW
   joym = mini thumbstick (estilo PSP, 2 eixos, sem botão): VCC, X, Y, GND
   joyd = joystick de fliperama (digital, 4 microchaves): COM, CIMA, BAIXO, ESQ, DIR
   Durante a simulação, arraste a alavanca (no esquema ou na protoboard); ao soltar ela volta ao centro.
   No KY-023, clicar sem arrastar aperta o botão SW (vai para o GND). VRx/VRy = potenciômetros de 10 kΩ. */
{
const JT=new Set(['joy','joym','joyd']),cl=v=>Math.max(-1,Math.min(1,v));
const jpos=c=>{const d=rt?DEV(c):{};return[d.jx!=null?d.jx:cl((+c.jx||0)/100),d.jy!=null?d.jy:cl((+c.jy||0)/100)]};
const JF=[['jx','Posição X (%) — −100 esquerda, +100 direita','num',null,LV],['jy','Posição Y (%) — −100 baixo, +100 cima','num',null,LV]];
/* eixo analógico: tensão do cursor = GND + (VCC−GND)·(0,5 + pos/2), com a resistência de saída de um potenciômetro de 10 kΩ */
const axis=(X,c,pin,gnd,vcc,p,lab)=>{const v=X.vdc(vcc)-X.vdc(gnd);if(v<.5)return;const f=.5+p/2;X.push(pin,`${c.tag}.${lab}`,X.vdc(gnd)+v*f,Math.max(50,1e4*f*(1-f)),gnd)};
const knob=(c,cx,cy,R,r,cls)=>{const[x,y]=jpos(c);return C(cx+x*R,cy-y*R,r,cls)};
Object.assign(DEFS,{
joy:{n:'Joystick analógico KY-023',own:'S',act:1,def:{jx:0,jy:0},F:JF,T:[[-40,60],[-20,60],[0,60],[20,60],[40,60]],N:['GND','+5V','VRx','VRy','SW'],B:[-56,-50,112,110],
 draw:c=>{const sw=SIM()&&DEV(c).sw;return PINS(c,[[-40,60,'GND'],[-20,60,'+5V'],[0,60,'VRx'],[20,60,'VRy'],[40,60,'SW']])+bodyBox(-50,-44,100,92)+C(0,-4,30,'box')+P('M-26,-4H26M0,-30V22','dash')+knob(c,0,-4,16,12,sw?'en':'fillink')+TT(-40,-34,'X',c)+TT(40,-34,'Y',c)},
 an:(c,x)=>x.r(c,1,0,5000),
 der:(c,X)=>{const[x,y]=jpos(c);axis(X,c,2,0,1,x,'x');axis(X,c,3,0,1,y,'y')},
 cond:c=>rt&&DEV(c).sw?[[4,0]]:[],click:()=>{},
 say:c=>{const[x,y]=jpos(c),d=DEV(c);return d.sw?['on',`${c.tag}: botão SW apertado`]:(Math.abs(x)>.05||Math.abs(y)>.05)?['on',`${c.tag} em X ${Math.round(x*100)}%, Y ${Math.round(y*100)}%`]:null}},
joym:{n:'Mini joystick (thumbstick)',own:'S',act:1,def:{jx:0,jy:0},F:JF,T:[[-40,60],[-20,60],[0,60],[20,60]],N:['VCC','X','Y','GND'],B:[-56,-40,92,100],
 draw:c=>PINS(c,[[-40,60,'VCC'],[-20,60,'X'],[0,60,'Y'],[20,60,'GND']])+bodyBox(-48,-34,76,82)+C(-10,0,22,'box')+P('M-28,0H8M-10,-18V18','dash')+knob(c,-10,0,11,9,'fillink'),
 an:(c,x)=>x.r(c,0,3,5000),
 der:(c,X)=>{const[x,y]=jpos(c);axis(X,c,1,3,0,x,'x');axis(X,c,2,3,0,y,'y')},click:()=>{},
 say:c=>{const[x,y]=jpos(c);return(Math.abs(x)>.05||Math.abs(y)>.05)?['on',`${c.tag} em X ${Math.round(x*100)}%, Y ${Math.round(y*100)}%`]:null}},
joyd:{n:'Joystick de fliperama (4 direções)',own:'S',act:1,def:{jx:0,jy:0},F:JF,T:[[-40,60],[-20,60],[0,60],[20,60],[40,60]],N:['COM','CIMA','BAIXO','ESQ','DIR'],B:[-56,-50,112,110],
 draw:c=>{const[x,y]=jpos(c),dir=jdir(x,y);return PINS(c,[[-40,60,'COM'],[-20,60,'CIMA'],[0,60,'BAIXO'],[20,60,'ESQ'],[40,60,'DIR']])+bodyBox(-50,-44,100,92)+
  P('M0,-40l-5,7h10zM0,32l-5,-7h10zM-40,-4l7,-5v10zM40,-4l-7,-5v10z','',' style="stroke:none;fill:var(--muted)"')+
  [[1,0,-34],[2,0,26],[3,-34,-4],[4,34,-4]].map(([i,px,py])=>dir.includes(i)?C(px,py,4,'en'):'').join('')+L(0,-4,x*18,-4-y*18,'thick')+knob(c,0,-4,18,10,'fillink')},
 cond:c=>{const[x,y]=jpos(c);return jdir(x,y).map(i=>[0,i])},click:()=>{},
 say:c=>{const[x,y]=jpos(c),n=jdir(x,y).map(i=>['','cima','baixo','esquerda','direita'][i]);return n.length?['on',`${c.tag}: ${n.join(' + ')}`]:null}}
});
/* microchaves do fliperama: cada eixo fecha a chave daquele lado quando passa de 50% */
function jdir(x,y){const o=[];if(y>.5)o.push(1);if(y<-.5)o.push(2);if(x<-.5)o.push(3);if(x>.5)o.push(4);return o}

/* ---------- arrastar a alavanca (esquema e protoboard) ---------- */
let JD=null;
const setJ=(c,x,y)=>{const d=DEV(c),m=Math.hypot(x,y);if(m>1){x/=m;y/=m}d.jx=+x.toFixed(3);d.jy=+y.toFixed(3);solve();refresh(true);if(typeof pbOn==='function'&&pbOn())pbRender()};
function jStart(e,c,local,center,R){e.stopImmediatePropagation();e.preventDefault();JD={c,center,R,local,x0:e.clientX,y0:e.clientY,moved:false};
 if(c.type==='joy'&&Math.hypot(local(e)[0]-center[0],local(e)[1]-center[1])<R*.45){JD.sw=true}}
addEventListener('pointermove',e=>{if(!JD)return;if(!JD.moved&&Math.hypot(e.clientX-JD.x0,e.clientY-JD.y0)<4)return;JD.moved=true;const p=JD.local(e);setJ(JD.c,cl((p[0]-JD.center[0])/JD.R),cl(-(p[1]-JD.center[1])/JD.R))},true);
addEventListener('pointerup',()=>{if(!JD)return;const j=JD;JD=null;const d=DEV(j.c);
 if(!j.moved&&j.sw){d.sw=false;solve();refresh(true);if(pbOn())pbRender();return}
 d.jx=null;d.jy=null;solve();refresh(true);if(typeof pbOn==='function'&&pbOn())pbRender()},true);
/* esquema */
document.getElementById('cv').addEventListener('pointerdown',e=>{if(mode!=='sim'||e.button!==0)return;const g=e.target.closest&&e.target.closest('.comp');if(!g)return;const c=byId(g.dataset.id);if(!c||!JT.has(c.type))return;
 const loc=ev=>{const p=toWorld(ev),s=typeof SCL==='function'?SCL(c):1;return rot([(p.x-c.x)/s,(p.y-c.y)/s],-(c.r||0))};
 const ctr=c.type==='joym'?[-10,0]:[0,-4],R=c.type==='joym'?18:24;jStart(e,c,loc,ctr,R);
 if(JD&&JD.sw){DEV(c).sw=true;logE(`${c.tag}: botão SW apertado`,'a');solve();refresh(true)}},true);
/* protoboard */
{const pv=document.getElementById('pbv');if(pv)pv.addEventListener('pointerdown',e=>{if(mode!=='sim'||e.button!==0)return;const k=e.target.closest&&e.target.closest('.pbjoy');if(!k)return;const c=byId(k.dataset.id);if(!c)return;
 const loc=ev=>{const p=pbWorld(ev),q=pbRotP([p.x-c.pbx,p.y-c.pby],-(c.pbr||0));return Array.isArray(q)?q:[q.x,q.y]};
 jStart(e,c,loc,[+k.dataset.cx,+k.dataset.cy],+k.dataset.r);
 if(JD&&JD.sw){DEV(c).sw=true;logE(`${c.tag}: botão SW apertado`,'a');solve();refresh(true);pbRender()}},true)}

/* ---------- peças na protoboard ---------- */
const pin=(x,t,col)=>bTc(x,-11,t,t.length>2?3:3.6,col||'#fff');
/* gradientes de cada peça (id próprio para não misturar entre peças) */
const gd=(id,kind,stops,ex='')=>`<${kind}Gradient id="${id}"${ex}>${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!=null?` stop-opacity="${a}"`:''}/>`).join('')}</${kind}Gradient>`;
/* chapéu de borracha visto de cima: sombra deslocada pela inclinação, aba externa, anéis de pega e centro côncavo */
function capTop(id,cx,cy,bx,by,R,base,hi){let s=bC(cx+(cx-bx)*.35+1.5,cy+(cy-by)*.35+2.5,R*1.02,'rgba(0,0,0,.45)',' filter="url(#'+id+'b)"');
 s+=bC(cx,cy,R,`url(#${id}r)`,' stroke="#000" stroke-width=".7"')+bC(cx,cy,R*.86,'none',` stroke="${hi}" stroke-opacity=".18" stroke-width="1"`);
 for(let k=0;k<12;k++){const a=k*Math.PI/6;s+=`<line x1="${(cx+Math.cos(a)*R*.68).toFixed(1)}" y1="${(cy+Math.sin(a)*R*.68).toFixed(1)}" x2="${(cx+Math.cos(a)*R*.84).toFixed(1)}" y2="${(cy+Math.sin(a)*R*.84).toFixed(1)}" stroke="${hi}" stroke-opacity=".14" stroke-width="1.6" stroke-linecap="round"/>`}
 return s+bC(cx,cy,R*.58,`url(#${id}c)`)+bC(cx-R*.22,cy-R*.24,R*.2,'#fff',' opacity=".09"')}
Object.assign(PKGS,{
 /* KY-023: placa preta com serigrafia, dois potenciômetros nas laterais, armação branca do gimbal e chapéu de borracha preto */
 joy:c=>({pins:pbRow(5),box:[-12,-92,64,1],art:c=>{const[x,y]=jpos(c),sw=SIM()&&DEV(c).sw,cx=20+x*7,cy=-50-y*7,id='jy'+c.id;
  const defs=`<defs>${gd(id+'r','radial',[[0,sw?'#4a4a4a':'#3a3a3a'],[.7,'#1a1a1a'],[1,'#050505']],' cx=".38" cy=".34" r=".75"')+gd(id+'c','radial',[[0,'#0c0c0c'],[.8,'#202020'],[1,'#2e2e2e']],' cx=".55" cy=".6"')+gd(id+'p','linear',[[0,'#26292c'],[1,'#0f1112']],' x1="0" y1="0" x2="0" y2="1"')+gd(id+'w','linear',[[0,'#fbfbfb'],[1,'#d9dcdf']],' x1="0" y1="0" x2="1" y2="1"')}<filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>`;
  return defs+rng(5).map(i=>bLeg(i*10,-9,i*10,0,1.9,'#c9a227')).join('')+bR(-3,-13,46,6,'#111',' rx="1"')+
   bR(-10,-90,60,80,`url(#${id}p)`,' rx="3.5"')+bR(-10,-90,60,80,'none',' rx="3.5" stroke="#000" stroke-width=".8"')+
   [[-4,-84],[44,-84],[-4,-36],[44,-36]].map(([a,b])=>bC(a,b,3.2,'#c9a227')+bC(a,b,1.8,'#0d0d0d')).join('')+
   /* potenciômetros (X embaixo, Y à direita) */
   bR(8,-26,24,8,'#1c1d1f',' rx="1"')+bR(11,-24,18,4,'#2b2d30')+bR(43,-70,6,24,'#1c1d1f',' rx="1"')+bR(44,-67,4,18,'#2b2d30')+
   /* armação branca do gimbal */
   bR(0,-78,40,40,`url(#${id}w)`,' rx="3"')+bR(0,-78,40,40,'none',' rx="3" stroke="#a9adb1" stroke-width=".7"')+bR(-1.5,-62,3,8,'#c7cbcf')+bR(38.5,-62,3,8,'#c7cbcf')+
   bC(20,-58,18.5,'#1a1a1a')+bC(20,-58,16,'#2a2a2a')+
   `<g class="pbjoy" data-id="${c.id}" data-cx="20" data-cy="-58" data-r="7">${capTop(id,cx,cy,20,-58,13.5,'#1a1a1a','#ffffff')}</g>`+
   bT(-6,-28,'X',4,'#c9ced3',' font-weight="700"')+bT(44,-74,'Y',4,'#c9ced3',' font-weight="700"')+bC(45,-31,1.6,SIM()&&PWR(c,1,0,3)?'#ff3030':'#4a1515')+
   ['GND','+5V','VRx','VRy','SW'].map((t,i)=>bTc(i*10,-15.5,t,3,'#e9ecef',' font-weight="600"')).join('')}}),
 /* mini thumbstick: carcaça metálica escovada, anel escuro e chapéu cinza texturizado */
 joym:c=>({pins:pbRow(4),box:[-10,-60,50,1],art:c=>{const[x,y]=jpos(c),cx=15+x*6,cy=-34-y*6,id='jm'+c.id;
  const defs=`<defs>${gd(id+'r','radial',[[0,'#8a9097'],[.65,'#5b6168'],[1,'#33373b']],' cx=".38" cy=".34" r=".75"')+gd(id+'c','radial',[[0,'#4a4f55'],[1,'#6b7178']],' cx=".55" cy=".6"')+gd(id+'m','linear',[[0,'#e4e7ea'],[.45,'#b9bfc5'],[.55,'#cfd4d8'],[1,'#9aa1a8']],' x1="0" y1="0" x2="1" y2="1"')}<filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>`;
  return defs+rng(4).map(i=>bLeg(i*10,-9,i*10,0,1.7,'#c9a227')).join('')+bR(-8,-58,46,48,`url(#${id}m)`,' rx="3"')+bR(-8,-58,46,48,'none',' rx="3" stroke="#7d848b" stroke-width=".8"')+
   [[-4,-54],[34,-54],[-4,-20],[34,-20]].map(([a,b])=>bC(a,b,1.6,'#7d848b')).join('')+bC(15,-34,17,'#24272a')+bC(15,-34,14.5,'#3a3e42')+
   `<g class="pbjoy" data-id="${c.id}" data-cx="15" data-cy="-34" data-r="6">${capTop(id,cx,cy,15,-34,11,'#5b6168','#ffffff')}</g>`+
   ['VCC','X','Y','GND'].map((t,i)=>bTc(i*10,-12,t,3.2,'#2b2f33',' font-weight="700"')).join('')}}),
 /* fliperama: chapa preta com parafusos, guarda-pó, haste cromada e bola vermelha brilhante; luzinhas mostram as microchaves fechadas */
 joyd:c=>({pins:pbRow(5),box:[-14,-104,68,1],art:c=>{const[x,y]=jpos(c),cx=20+x*13,cy=-56-y*13,dir=SIM()?jdir(x,y):[],id='jd'+c.id;
  const defs=`<defs>${gd(id+'r','radial',[[0,'#ff8a80'],[.35,'#e53935'],[.8,'#b71c1c'],[1,'#7f0000']],' cx=".35" cy=".3" r=".75"')+gd(id+'p','linear',[[0,'#2b2e31'],[1,'#121314']],' x1="0" y1="0" x2="0" y2="1"')+gd(id+'d','radial',[[0,'#2a2a2a'],[.7,'#151515'],[1,'#050505']])+gd(id+'s','linear',[[0,'#f1f3f5'],[.5,'#9aa0a6'],[1,'#e9ecef']],' x1="0" y1="0" x2="1" y2="0"')}<filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter></defs>`;
  const ang=Math.atan2(cy+56,cx-20),len=Math.hypot(cx-20,cy+56);
  return defs+rng(5).map(i=>bLeg(i*10,-9,i*10,0,1.9,'#c9a227')).join('')+bR(-12,-102,64,92,`url(#${id}p)`,' rx="5"')+bR(-12,-102,64,92,'none',' rx="5" stroke="#000" stroke-width=".8"')+
   [[-6,-96],[46,-96],[-6,-24],[46,-24]].map(([a,b])=>bC(a,b,3,'#8a9096')+`<line x1="${a-1.8}" y1="${b}" x2="${a+1.8}" y2="${b}" stroke="#3a3e42" stroke-width=".9"/>`).join('')+
   bC(20,-56,22,`url(#${id}d)`)+bC(20,-56,22,'none',' stroke="#2e2e2e" stroke-width="1"')+bC(20,-56,8,'#0a0a0a')+
   [[20,-82,1],[20,-30,2],[-6,-56,3],[46,-56,4]].map(([a,b,i])=>bC(a,b,2.4,dir.includes(i)?'#39ff6a':'#20321f',dir.includes(i)?' style="filter:drop-shadow(0 0 3px #39ff6a)"':'')).join('')+
   `<g class="pbjoy" data-id="${c.id}" data-cx="20" data-cy="-56" data-r="13">`+(len>.5?`<rect x="20" y="-58" width="${len.toFixed(1)}" height="4" rx="2" fill="url(#${id}s)" transform="rotate(${(ang*180/Math.PI).toFixed(1)} 20 -56)"/>`:'')+
   bC(cx+3,cy+4,11,'rgba(0,0,0,.5)',` filter="url(#${id}b)"`)+bC(cx,cy,11,`url(#${id}r)`,' stroke="#5a0000" stroke-width=".6"')+`<ellipse cx="${(cx-3.5).toFixed(1)}" cy="${(cy-4).toFixed(1)}" rx="4" ry="2.6" fill="#fff" opacity=".55" transform="rotate(-30 ${(cx-3.5).toFixed(1)} ${(cy-4).toFixed(1)})"/></g>`+
   ['COM','↑','↓','←','→'].map((t,i)=>bTc(i*10,-12,t,t.length>2?3:4.2,i?'#ffd34d':'#e9ecef',' font-weight="700"')).join('')}})
});
{const st=document.createElement('style');st.textContent='body.sim #pbv .pbjoy{cursor:grab}body.sim #pbv .pbjoy:active{cursor:grabbing}';document.head.appendChild(st)}

/* ---------- paleta, protoboard, ajuda e tradução ---------- */
{const C0=PAL.find(p=>p[0].startsWith('21.'));if(C0){let i=C0[1].findIndex(x=>x[1]==='renc');if(i<0)i=C0[1].length-1;C0[1].splice(i+1,0,['Joystick analógico KY-023','joy',{}],['Mini joystick (thumbstick)','joym',{}],['Joystick de fliperama (4 direções)','joyd',{}])}}
{const G=PBCAT.find(x=>x[0]==='Sensores e entradas');if(G)G[1].push('joy','joym','joyd')}
HELP.push(['Joystick (analógico e de fliperama)','joystick analógico ky-023 thumbstick alavanca vrx vry sw fliperama arcade direções','joy joym joyd',
 'Durante a simulação, arraste a alavanca: ela volta ao centro quando você solta. No KY-023 e no mini joystick, VRx e VRy dão uma tensão entre 0 e VCC (metade no centro); leia com analogRead (0 a 1023). No KY-023, clicar no centro sem arrastar aperta o botão SW, que liga ao GND (use INPUT_PULLUP). O joystick de fliperama tem 4 microchaves: CIMA, BAIXO, ESQ e DIR fecham com o COM quando a alavanca vai para aquele lado (nas diagonais, duas fecham). Também dá para fixar a posição pelos campos X e Y do painel.',
 'int x = analogRead(A0); // 0 a 1023, centro ~512\nint y = analogRead(A1);\nbool sw = digitalRead(2) == LOW;']);
Object.assign(I18N_EXACT,{'Joystick analógico KY-023':'Analog joystick KY-023','Mini joystick (thumbstick)':'Mini joystick (thumbstick)','Joystick de fliperama (4 direções)':'Arcade joystick (4-way)',
 'Posição X (%) — −100 esquerda, +100 direita':'X position (%) — −100 left, +100 right','Posição Y (%) — −100 baixo, +100 cima':'Y position (%) — −100 down, +100 up','Joystick (analógico e de fliperama)':'Joystick (analog and arcade)'});
PKC.clear&&PKC.clear();renderPalette();renderAll();
}
