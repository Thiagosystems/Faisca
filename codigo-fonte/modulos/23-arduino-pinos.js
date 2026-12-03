/* ================= Arduino Uno: todos os pinos da placa funcionando =================
   Além de 5V, GND, D2–D13 e A0–A5, a placa passa a ter 3.3V, VIN, IOREF, RESET, AREF, os outros
   dois GND, D0 (RX), D1 (TX), SDA e SCL. Os terminais novos ficam no fim da lista (índices 20 a 30),
   então os projetos antigos continuam com as mesmas ligações.
   Ligações internas da placa: SDA = A4, SCL = A5, IOREF = 5V e os três GND juntos.
   RESET tem resistor de 10 kΩ para 5V; ligado ao GND, o programa reinicia quando ele for solto. */
{
const isArd=c=>c&&c.type==='plc'&&(PM[c.m]||{}).ard;
/* nome, lado (top/bot), posição na protoboard (em furos) */
const XP=[['3.3V','top',[14,20]],['VIN','top',[18,20]],['IOREF','top',[12,20]],['RESET','top',[13,20]],['AREF','top',[11,1]],['GND','top',[12,1]],['GND','top',[17,20]],
 ['D0','bot',[27,1]],['D1','bot',[26,1]],['SDA','bot',[10,1]],['SCL','bot',[9,1]]];
const XI={};XP.forEach(([n],k)=>{const key=n==='GND'?(XI.GND2==null?'GND2':'GND3'):n;XI[key]=20+k});
const d=DEFS.plc,T0=d.T,N0=d.N,B0=d.B,dr0=d.draw,an0=d.an,der0=d.der,tk0=d.tick;
/* o CLP é deslocado 10 para a direita (terminais na grade), ver shiftDef */
const OX=10,geoX=c=>{const{io,an,x0}=plcGeo(c);let t=io.top.length+an.ai.length,b=io.bot.length;return XP.map(([,s])=>[OX+x0+(s==='top'?t++:b++)*20,s==='top'?-60:60])};
d.T=c=>{const r=T0(c);return isArd(c)?[...r,...geoX(c)]:r};
d.N=c=>{const r=N0(c);return isArd(c)?[...r,...XP.map(([n])=>n)]:r};
d.B=c=>{const b=B0(c);if(!isArd(c))return b;const xm=Math.max(...geoX(c).map(q=>q[0]));return[b[0],b[1],Math.max(b[2],xm+20-b[0]),b[3]]};
d.draw=c=>{if(!isArd(c))return dr0(c);const{x0}=plcGeo(c),g=geoX(c),xm=Math.max(...g.map(q=>q[0]));let s=R(OX+x0-20,-48,xm-x0-OX+40,96,'box',' rx="5"');
 /* desenho original por cima, sem a caixa antiga (a nova é maior) */
 s+=dr0(c).replace(/<rect[^>]*class="box"[^>]*\/>/,'');
 const VL=(x,y,t)=>`<text x="${x+2.6}" y="${y}" class="tn6 plcl" transform="rotate(-90 ${x+2.6} ${y})">${esc(t)}</text>`;
 g.forEach(([x,y],k)=>{const n=XP[k][0];s+=y<0?L(x,-60,x,-48)+VL(x,-25,n):L(x,60,x,48)+VL(x,45,n)});return s};
/* parte elétrica */
/* VIN: alimentado pelo USB através de um diodo (fica ~4,7 V); uma bateria ligada no VIN não briga com o 5 V */
d.an=(c,x)=>{if(an0)an0(c,x);if(!isArd(c))return;x.dio(c,0,XI.VIN,.3,.5,c.id+':vin');x.rg(c,XI.VIN,1e6);x.r(c,XI.RESET,0,10000);x.r(c,XI.AREF,0,32000);x.rg(c,XI.D0,1e6);x.rg(c,XI.D1,1e6)};
d.der=(c,X,N,E)=>{if(der0)der0(c,X,N,E);if(!isArd(c))return;X.push(XI['3.3V'],c.tag+'.3V3:+',3.3,.5)};
d.tick=(c,dt)=>{let ch=tk0?tk0(c,dt):false;if(!isArd(c)||!rt||!rt.A||!rt.mcu)return ch;const st=rt.mcu[c.id];if(!st)return ch;
 const v=rt.A.vdc(K(c.id,XI.RESET))-rt.A.vdc(K(c.id,1));
 if(v<1.5){if(!st.rst){mcuStart(c);const s2=rt.mcu[c.id];if(s2){s2.rst=1;s2.run=false}logE(`${c.tag}: RESET`,'a');return true}if(st.run){st.run=false}return ch}
 if(st.rst){st.rst=0;if(!st.err&&st.gen)st.run=true;return true}return ch};
/* ligações internas da placa */
XWIRES.push(()=>{const r=[];for(const c of S.comps){if(!isArd(c))continue;const W=(a,b)=>r.push({id:'ai'+c.id+a,a:{c:c.id,t:a},b:{c:c.id,t:b},virt:1});
 W(XI.SDA,18);W(XI.SCL,19);W(XI.IOREF,0);W(XI.GND2,1);W(XI.GND3,1)}return r});
/* protoboard: os pinos que eram só desenho passam a aceitar fio */
const pk0=PKGS.ard;PKGS.ard=c=>{const r=pk0(c),add=XP.map(q=>q[2]),key=q=>q[0]+','+q[1],used=new Set(add.map(key));return{...r,pins:[...r.pins,...add],dum:(r.dum||[]).filter(q=>!used.has(key(q)))}};


/* ---------- Nano, Mega, ESP32 e Raspberry Pi Pico: os pinos que eram só desenho ----------
   Cada pino físico que não tinha terminal ganha um, no fim da lista (projetos antigos não mudam).
   Regras pelo nome: GND/AGND = GND; 5V/IOREF = 5V; 3V3/3.3V = 3,3 V; VIN/VBUS/VSYS = 5 V (USB);
   RST/RESET/EN/RUN = reset com resistor de pull-up; RX/TX = GPIO; SDA/SCL = pinos I2C da placa. */
const GP={nano:{RX0:0,TX1:1},esp32:{RX0:3,TX0:1},mega:{RX0:0,TX0:1},pico:{}};
const MEGAX=[['SCL',[9,1]],['SDA',[10,1]],['AREF',[11,1]],['GND',[12,1]],['TX0',[26,1]],['RX0',[27,1]],['5V',[39,2]],['5V',[40,2]],['GND',[39,19]],['GND',[40,19]],['IOREF',[12,20]],['RESET',[13,20]],['3.3V',[14,20]],['GND',[17,20]],['VIN',[18,20]]];
const BX={};window.BRDX=BX;
for(const k of ['nano','mega','esp32','pico']){const b=BRD[k];if(!b||!DEFS[k])continue;const L0=brdLogic(k),base=L0.length;let ex=[];
 if(k==='mega')ex=MEGAX.map(([n,pos])=>({n,pos}));
 else{const{pins}=brdPins(k),used=new Set(pins.map(q=>q+''));b.top.forEach((n,i)=>{if(!used.has([i,0]+''))ex.push({n,pos:[i,0]})});b.bot.forEach((n,i)=>{if(!used.has([i,b.gap]+''))ex.push({n,pos:[i,b.gap]})})}
 const pw=L0.indexOf(b.pwr),gnd=L0.indexOf('GND'),pinOf=g=>{const i=L0.findIndex(n=>b.num(n)===g);return i<0?null:i};
 ex.forEach((e,j)=>{const u=e.n.toUpperCase();e.i=base+j;
  if(u==='GND'||u==='AGND')e.tie=gnd;
  else if(u===String(b.pwr).toUpperCase()||u==='IOREF'||(u==='5V'&&b.pwr==='5V'))e.tie=pw;
  else if(u==='3V3'||u==='3.3V')e.src=3.3;
  else if(u==='VIN'&&b.pwr==='5V')e.vin=1;
  else if(u==='5V'||u==='VIN'||u==='VBUS'||u==='VSYS')e.src=5;
  else if(/^(RST|RESET|EN|RUN)$/.test(u))e.rst=1;
  else if(u==='SDA')e.tie=pinOf(b.sda);else if(u==='SCL')e.tie=pinOf(b.scl);
  else if(/REF/.test(u))e.pull=32000;else if(u==='3V3_EN')e.pull=100000;
  if((GP[k]||{})[e.n]!=null)e.gp=GP[k][e.n]});
 /* os dois RST do Nano são o mesmo pino */
 const r0=ex.find(e=>e.rst);ex.forEach(e=>{if(e.rst&&e!==r0)e.tie=r0.i});
 BX[k]={ex,base,pw,gnd};
 const d=DEFS[k],T0=d.T,N0=d.N,dr0=d.draw,an0=d.an,src0=d.src,tk0=d.tick;
 const geo=()=>{const T=T0();let xt=Math.max(...T.filter(q=>q[1]<0).map(q=>q[0])),xb=Math.max(...T.filter(q=>q[1]>0).map(q=>q[0]));
  return ex.map((_,j)=>j%2===0?[xt+=20,-60]:[xb+=20,60])};
 d.T=c=>[...T0(c),...geo()];d.N=c=>[...N0(c),...ex.map(e=>e.n)];
 d.B=()=>{const xs=d.T().map(t=>t[0]);return[Math.min(...xs)-24,-60,Math.max(...xs)-Math.min(...xs)+48,120]};
 d.draw=c=>{const P=d.T(),xs=P.map(t=>t[0]),x0=Math.min(...xs)-20,x1=Math.max(...xs)+20,on=SIM()&&!rt.burnt[c.id];
  let s=R(x0,-40,x1-x0,80,on?'en':'box',' rx="6"')+dr0(c).replace(/<rect[^>]*class="(box|en)"[^>]*\/>/,'');
  geo().forEach(([x,y],j)=>{const ty=y<0?-30:34;s+=L(x,y,x,y<0?-40:40)+`<text x="${x}" y="${ty}" class="tn6" transform="rotate(${y<0?90:-90} ${x} ${ty}) rotate(${-(c.r||0)} ${x} ${ty})" style="text-anchor:start">${esc(ex[j].n)}</text>`});return s};
 d.src=(c,E)=>{const r=src0?[...src0(c,E)]:[];for(const e of ex)if(e.src)r.push([e.i,c.tag+'.'+e.n+':+',e.src,e.src===5?1:.5]);return r};
 d.an=(c,x)=>{if(an0)an0(c,x);for(const e of ex){if(e.vin){x.dio(c,pw,e.i,.3,.5,c.id+':vin');x.rg(c,e.i,1e6)}else if(e.rst)x.r(c,e.i,pw,10000);else if(e.pull)x.r(c,e.i,pw,e.pull);else if(e.gp!=null)x.rg(c,e.i,1e6)}};
 if(r0)d.tick=(c,dt)=>{let ch=tk0?tk0(c,dt):false;return rstTick(c,r0.i,gnd)||ch};
 const pk0=PKGS[k];if(pk0)PKGS[k]=c=>{const r=pk0(c),key=q=>q[0]+','+q[1],used=new Set(ex.map(e=>key(e.pos)));return{...r,pins:[...r.pins,...ex.map(e=>e.pos)],dum:(r.dum||[]).filter(q=>!used.has(key(q)))}}}
/* RX/TX como GPIO na simulação */
{const bm0=brdMcu;brdMcu=function(c){const M=bm0(c);const X=M&&BX[c.type];if(X)for(const e of X.ex)if(e.gp!=null&&M.pins[e.gp]==null)M.pins[e.gp]=e.i;return M}}
XWIRES.push(()=>{const r=[];for(const c of S.comps){const X=BX[c.type];if(!X)continue;for(const e of X.ex)if(e.tie!=null&&e.tie>=0)r.push({id:'ai'+c.id+e.i,a:{c:c.id,t:e.i},b:{c:c.id,t:e.tie},virt:1})}return r});
function rstTick(c,ri,gi){if(!rt||!rt.A||!rt.mcu)return false;const st=rt.mcu[c.id];if(!st)return false;const v=rt.A.vdc(K(c.id,ri))-rt.A.vdc(K(c.id,gi));
 if(v<1.2){if(!st.rst){mcuStart(c);const s2=rt.mcu[c.id];if(s2){s2.rst=1;s2.run=false}logE(`${c.tag}: RESET`,'a');return true}st.run=false;return false}
 if(st.rst){st.rst=0;if(!st.err&&st.gen)st.run=true;return true}return false}
PKC.clear();
renderAll();
}
