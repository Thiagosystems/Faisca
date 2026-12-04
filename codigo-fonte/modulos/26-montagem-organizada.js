/* ================= "Montar na protoboard" organizado (circuitos com uma placa) =================
   Para circuitos com um Arduino/ESP32/Pico/Nano/Mega, monta como nos modelos prontos:
   - a placa fica embaixo da protoboard, com o conector de cima virado para ela;
   - as peças ligadas a esse conector vão na metade de baixo, na ordem dos pinos, e cada fio sobe
     reto ou em degrau (os degraus são escolhidos para não cruzar);
   - peças em série (LED + resistor…) dividem a mesma coluna: uma em cima, outra embaixo, sem fio;
   - as peças ligadas ao conector de baixo (A0–A5, SDA/SCL do Uno…) vão na metade de cima, à esquerda,
     e os fios dão a volta por fora, pela esquerda;
   - + e − pelos barramentos de baixo.
   Testa várias posições para a placa e fica com a que tem menos cruzamentos. Se o circuito não se
   encaixa nesse padrão (duas placas, CI com duas fileiras, peças já na protoboard…), usa a montagem antiga. */
{
/* botão de 4 pinos: 1a = 1b e 2a = 2b por dentro */
XWIRES.push(()=>{const r=[];for(const c of S.comps)if(c.type==='tact'){r.push({id:'ai'+c.id+'t1',a:{c:c.id,t:0},b:{c:c.id,t:1},virt:1},{id:'ai'+c.id+'t2',a:{c:c.id,t:2},b:{c:c.id,t:3},virt:1})}return r});
const RH=c=>c>=3&&c<=63&&c%6!==2;              /* coluna com furo no barramento (placa inteira) */
const GN=/^(GND|AGND|VSS|0V|−|-)$/,PN=/^(5V|\+5V|3V3|3\.3V|VIN|VBUS|VSYS|IOREF|VCC|VDD|\+)$/;
const SMALLT=new Set(['res','diode','zener','ind','cap']);
function orient(p,q,r){return Math.sign((q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x))}
function segX(s,t){const d1=orient(s.a,s.b,t.a),d2=orient(s.a,s.b,t.b),d3=orient(t.a,t.b,s.a),d4=orient(t.a,t.b,s.b);if(d1*d2<0&&d3*d4<0)return 1;
 if(d1===0&&d2===0){const H=s.a.y===s.b.y&&t.a.y===t.b.y&&s.a.y===t.a.y,V=s.a.x===s.b.x&&t.a.x===t.b.x&&s.a.x===t.a.x;const ov=(a1,a2,b1,b2)=>Math.min(Math.max(a1,a2),Math.max(b1,b2))-Math.max(Math.min(a1,a2),Math.min(b1,b2))>.5;
  if(H&&ov(s.a.x,s.b.x,t.a.x,t.b.x))return 1;if(V&&ov(s.a.y,s.b.y,t.a.y,t.b.y))return 1}return 0}
function pbMountNew(silent){const F=k=>{window.pbMountWhy=k;return false};
 if(mode!=='edit')return F(1);pbInit();
 if(S.pb.w&&S.pb.w.length)return F(2);
 const comps=S.comps.filter(c=>onSheet(c)&&pbVis(c)&&!['junction','netl','xref','src','note'].includes(c.type)&&pkgOf(c).pins.length);
 const mcus=comps.filter(c=>isMCU(c)&&c.type!=='ic');if(mcus.length!==1)return F(3);const M=mcus[0];
 const parts=comps.filter(c=>c!==M);if(!parts.length)return F(4);
 const H0=pbHoles();if(parts.some(c=>pkgOf(c).sock||termsOf(c).some((_,i)=>pbIns(c,i,H0))))return F(5);
 for(const c of parts){const ys=new Set(pkgOf(c).pins.map(q=>q[1]));if(ys.size>1&&c.type!=='tact')return F(6)}
 /* redes do esquema (com as ligações internas das placas) */
 const uf=pbUF();for(const w of S.wires)if(!w.pb)uf.u(K(w.a.c,w.a.t),K(w.b.c,w.b.t));pbNameJoin(uf);
 for(const f of XWIRES){try{for(const w of f())if(w.virt&&String(w.id).startsWith('ai'))uf.u(K(w.a.c,w.a.t),K(w.b.c,w.b.t))}catch(_){}}
 const R=(c,i)=>uf.f(K(c.id,i));
 /* pinos da placa: conector de cima (virado para a protoboard) e de baixo */
 const mp=pkgOf(M).pins,minY=Math.min(...mp.map(q=>q[1]));const MT=termsOf(M).map((_,t)=>{const n=String(tn(M,t)).toUpperCase().replace(/^\d+\s+/,'');return{t,rel:mp[t],up:mp[t][1]===minY,n,g:GN.test(n),p:PN.test(n)}});
 const byNet=new Map();for(const m of MT){const r=R(M,m.t);if(!byNet.has(r))byNet.set(r,[]);byNet.get(r).push(m)}
 const srcV=new Map();for(const c of S.comps)if(c.type==='src'&&onSheet(c)){const v=String(c.v);srcV.set(R(c,0),v==='+'?'+':(v==='-'||v==='−'||v==='0'||v==='N')?'-':null)}
 /* classifica cada pino das peças */
 const PI=new Map();let plusName=null;
 for(const c of parts)termsOf(c).forEach((_,i)=>{const r=R(c,i),ms=byNet.get(r)||[],sv=srcV.get(r);let k;
  if(ms.some(m=>m.g)||sv==='-')k={k:'-'};else if(ms.some(m=>m.p)||sv==='+'){k={k:'+'};const nm=(ms.find(m=>m.p)||{}).n||'+';if(plusName&&nm!==plusName&&nm!=='+'&&plusName!=='+')k.bad=1;plusName=plusName&&plusName!=='+'?plusName:nm}
  else if(ms.length){const m=ms.find(x=>x.up)||ms[0];k={k:'sig',m}}else{const others=parts.some(o=>o!==c&&termsOf(o).some((_,j)=>R(o,j)===r));k={k:others?'loc':'nc'}}
  k.r=r;PI.set(K(c.id,i),k)});
 if([...PI.values()].some(k=>k.bad))return F(7);
 /* botão de 4 pinos: usa só os pinos de baixo (1b, 2b); os de cima são o mesmo ponto por dentro */
 const CH=p=>p.k==='loc'||(p.k==='sig'&&!p.m.up);
 const skipP=(c,i)=>c.type==='tact'&&(i===0||i===2);
 const pinsOf=c=>termsOf(c).map((_,i)=>({i,...PI.get(K(c.id,i))})).filter(p=>!skipP(c,p.i));
 /* peças de cima (ligadas ao conector de baixo) e de baixo */
 const top=[],bot=[],botDn=new Set();
 for(const c of parts){const P=pinsOf(c),s=P.filter(p=>p.k==='sig');const dn=s.filter(p=>!p.m.up),up=s.filter(p=>p.m.up);if(dn.length&&up.length)return F(8);
  if(dn.length){if(c.type==='tact')return F(10);const b=pkgOf(c).box,ys=new Set(pkgOf(c).pins.map(q=>q[1]));if(ys.size===1&&(pkgOf(c).pins[0][1]*10-b[1])>60)top.push(c);else{bot.push(c);botDn.add(c.id)}}else bot.push(c)}
 /* peças altas (LCD, joystick, servo, teclado, anel…) ligadas ao conector de cima vão na metade de cima: o desenho fica para fora da placa */
 const big=c=>{const b=pkgOf(c).box,ys=new Set(pkgOf(c).pins.map(q=>q[1]));return ys.size===1&&(pkgOf(c).pins[0][1]*10-b[1])>60};
 const upBig=bot.filter(big).sort((a,b)=>{const k=c=>Math.min(...pinsOf(c).filter(p=>p.k==='sig').map(p=>p.m.rel[0]),999);return k(a)-k(b)});
 const BIG=new Set(upBig.map(c=>c.id));
 /* uma rede de sinal com duas peças: só a primeira recebe o fio da placa; as outras ligam por jumper */
 const sigN=new Map();for(const c of[...top,...bot])for(const p of pinsOf(c))if(p.k==='sig'){if(!sigN.has(p.r))sigN.set(p.r,[]);sigN.get(p.r).push([c,p.i])}
 for(const L of sigN.values())L.sort((a,b)=>(bot.indexOf(a[0])-bot.indexOf(b[0])));
 /* (rede de sinal das peças de cima com mais de uma peça: resolvida depois, com as peças na mesma coluna) */
 /* ordem das peças de baixo: pela posição do pino da placa; as que não ligam na placa vêm logo depois da vizinha */
 const key=new Map();for(const c of bot){const s=pinsOf(c).filter(p=>p.k==='sig');if(botDn.has(c.id))key.set(c.id,-1e4-Math.max(...s.filter(p=>!p.m.up).map(p=>p.m.rel[0])));else if(s.length)key.set(c.id,Math.min(...s.map(p=>p.m.rel[0])))}
 for(let it=0;it<parts.length;it++)for(const c of bot){if(key.has(c.id))continue;for(const p of pinsOf(c).filter(p=>p.k==='loc')){const nb=bot.find(o=>o!==c&&key.has(o.id)&&termsOf(o).some((_,j)=>R(o,j)===p.r));if(nb){key.set(c.id,key.get(nb.id)+.01);break}}}
 bot.sort((a,b)=>(key.has(a.id)?key.get(a.id):1e6)-(key.has(b.id)?key.get(b.id):1e6));
 const save=S.comps.map(c=>[c,c.pbx,c.pby,c.pbr]);const restore=()=>{for(const[c,x,y,r]of save){c.pbx=x;c.pby=y;c.pbr=r}};
 const setAt=(c,pin,col,row,rot)=>{c.pbr=rot||0;const q=pkgOf(c).pins[pin],k=rot===180?-1:1;c.pbx=col*10-k*q[0]*10;c.pby=row*10-k*q[1]*10};
 const pinCol=(c,i)=>Math.round(pbPin(c,i).x/10);
 const artX=c=>{const b=pkgOf(c).box,k=c.pbr===180?-1:1,x1=c.pbx+k*b[0],x2=c.pbx+k*b[2];return[Math.min(x1,x2),Math.max(x1,x2)]};
 const isPow=c=>pinsOf(c).filter(p=>p.k==='+'||p.k==='-').map(p=>p.i);
 /* ---- peças de cima: pinos na fileira 4, à esquerda ---- */
 let col=4,artR=0;const usedT=new Set(),usedB=new Map(),topDone=new Set(),row6=new Map();
 const topPartner=(c,p)=>parts.find(o=>o!==c&&!topDone.has(o.id)&&termsOf(o).length===2&&new Set(pkgOf(o).pins.map(v=>v[1])).size===1&&termsOf(o).some((_,j)=>R(o,j)===p.r)&&!pinsOf(o).some(z=>z.k==='sig'&&z.m.up));
 function topChain(c,commit){/* peça em série com a de cima (ex.: resistor do divisor do LDR): fileira 6, na mesma coluna */
  let need=false;for(const p of pinsOf(c).filter(p=>p.k==='sig'||p.k==='loc').map(p=>({...p,x:pinCol(c,p.i)})).sort((a,b)=>b.x-a.x)){const q=topPartner(c,p);if(!q)continue;need=true;
   const j=termsOf(q).findIndex((_,j)=>R(q,j)===p.r),qx=pkgOf(q).pins.map(v=>v[0]);let ox,bad=true;
   for(const dir of[1,-1]){setAt(q,j,p.x,6,(qx[j]<=qx[1-j])===(dir>0)?0:180);ox=pinCol(q,1-j);bad=ox===p.x||ox<3||ox>62||usedT.has(ox)||isPow(q).some(i=>!RH(pinCol(q,i)));if(!bad)break}
   if(bad){q.pbx=undefined;continue}if(!commit){q.pbx=undefined;return{need,ok:true}}
   usedT.add(ox);topDone.add(q.id);row6.set(p.x,1);if(!top.includes(q))top.push(q);const bi=bot.indexOf(q);if(bi>=0)bot.splice(bi,1);col=Math.max(col,ox+1);artR=Math.max(artR,artX(q)[1]);return{need,ok:true}}
  return{need,ok:!need}}
 for(const c of top.slice()){if(topDone.has(c.id))continue;topDone.add(c.id);const pk=pkgOf(c),xs=pk.pins.map(q=>q[0]),x0=Math.min(...xs),i0=xs.indexOf(x0);let ok=false;
  for(let pass=0;pass<2&&!ok;pass++)for(let cc=Math.max(col,Math.ceil((artR+4-pk.box[0])/10)+x0);cc<=60;cc++){setAt(c,i0,cc,4);const cols=termsOf(c).map((_,i)=>pinCol(c,i));
   if(cols.some(x=>usedT.has(x)||x>63))continue;if(isPow(c).some(i=>!RH(pinCol(c,i))))continue;if(artX(c)[0]<artR+4)continue;
   cols.forEach(x=>usedT.add(x));if(pass===0&&!topChain(c,false).ok){cols.forEach(x=>usedT.delete(x));continue}
   artR=artX(c)[1];col=Math.max(...cols)+1;ok=true;break}if(!ok){restore();return F(12)}
  topChain(c,true)}
 /* colunas que as peças de cima usam para descer até o barramento ficam livres embaixo */
 const reserved=new Set();for(const c of top){for(const i of isPow(c))reserved.add(pinCol(c,i));for(const p of pinsOf(c))if(p.k==='sig'&&p.m.up)reserved.add(pinCol(c,p.i))}
 /* ---- peças de baixo: pinos na fileira 11; peças pequenas em série vão na fileira 13, na mesma coluna ---- */
 col=5;let artR11=0;const placed=new Set();const artHitsRes=c=>{const[a,b]=artX(c);return[...reserved].some(x=>x*10>=a-4&&x*10<=b+4)};
 const freeB=(x,row)=>!(usedB.get(x)||{})[row]&&!reserved.has(x);
 const markB=(x,row,r)=>{const o=usedB.get(x)||{};o[row]=r;usedB.set(x,o)};
 const colOk=(x,r)=>{const o=usedB.get(x);if(!o)return true;return Object.values(o).every(v=>v===r)};
 function chain(c,row){/* continua a fileira com a peça em série no pino mais à direita */
  let n=0;for(let guard=0;guard<6;guard++){const P=pinsOf(c).filter(CH).map(p=>({...p,x:pinCol(c,p.i)})).sort((a,b)=>b.x-a.x);let nx=null;
   for(const p of P){const q=bot.find(o=>!placed.has(o.id)&&termsOf(o).length===2&&(row===11?SMALLT.has(o.type):true)&&termsOf(o).some((_,j)=>R(o,j)===p.r));if(q){nx=[q,p];break}}
   if(!nx)return n;const[q,p]=nx,j=termsOf(q).findIndex((_,j)=>R(q,j)===p.r),nrow=row===11?13:11;
   const qx=pkgOf(q).pins.map(v=>v[0]),rot=qx[j]<=qx[1-j]?0:180;setAt(q,j,p.x,nrow,rot);const ox=pinCol(q,1-j);
   if(ox<=p.x||ox>62||!freeB(ox,nrow)||!colOk(ox,PI.get(K(q.id,1-j)).r)||(nrow===11&&artX(q)[0]<artR11+4)){q.pbx=undefined;return n}
   for(let x=p.x+1;x<ox;x++)if((usedB.get(x)||{})[nrow]!=null||reserved.has(x)){q.pbx=undefined;return n}
   if(isPow(q).some(i=>!RH(pinCol(q,i)))){q.pbx=undefined;return n}
   markB(p.x,nrow,p.r);markB(ox,nrow,PI.get(K(q.id,1-j)).r);placed.add(q.id);if(nrow===11)artR11=artX(q)[1];col=Math.max(col,ox+1);c=q;row=nrow;n++}return n}
 const hasPartner=(c,row)=>pinsOf(c).some(p=>CH(p)&&bot.some(o=>o!==c&&!placed.has(o.id)&&termsOf(o).length===2&&(row===11?SMALLT.has(o.type):true)&&termsOf(o).some((_,j)=>R(o,j)===p.r)));
 const snap=()=>({u:new Map([...usedB].map(([k,v])=>[k,{...v}])),pl:new Set(placed),a:artR11,c:col,pos:bot.map(o=>[o,o.pbx,o.pby,o.pbr])});
 const back=z=>{usedB.clear();for(const[k,v]of z.u)usedB.set(k,v);placed.clear();for(const x of z.pl)placed.add(x);artR11=z.a;col=z.c;for(const[o,x,y,r]of z.pos){o.pbx=x;o.pby=y;o.pbr=r}};
 for(const c of bot){if(placed.has(c.id))continue;const pk=pkgOf(c),xs=pk.pins.map(q=>q[0]),x0=Math.min(...xs),i0=xs.indexOf(x0),multi=new Set(pk.pins.map(q=>q[1])).size>1;let ok=false;
  if(BIG.has(c.id)){/* peça alta: metade de cima, fios descem pela coluna (que fica reservada embaixo) */
   const aMin=artR>0?artR+4:-260;/* o primeiro desenho alto pode sair da placa para a esquerda (fica acima dela) */
   for(let cc=Math.max(col,Math.ceil((aMin-pk.box[0])/10)+x0);cc<=62&&!ok;cc++){setAt(c,i0,cc,4);const cols=termsOf(c).map((_,i)=>pinCol(c,i));
    if(cols.some(x=>usedT.has(x)||usedB.has(x)||x>62))continue;if(isPow(c).some(i=>!RH(pinCol(c,i))))continue;if(artX(c)[0]<aMin)continue;
    cols.forEach(x=>{usedT.add(x);reserved.add(x)});artR=artX(c)[1];col=Math.max(...cols)+1;placed.add(c.id);ok=true}
   if(!ok){window.pbMountWhyTag=c.tag;restore();return F(22)}continue}
  /* peça pequena (resistor…) em série com uma grande (LED…): a pequena vai embaixo (fileira 13) e a grande em cima */
  const low=!multi&&SMALLT.has(c.type)&&pinsOf(c).some(p=>CH(p)&&bot.some(o=>o!==c&&!placed.has(o.id)&&!SMALLT.has(o.type)&&termsOf(o).length===2&&termsOf(o).some((_,j)=>R(o,j)===p.r)));
  const baseRow=multi?8:low?13:11;
  for(let pass=0;pass<2&&!ok;pass++)for(let cc=col;cc<=62;cc++){setAt(c,i0,cc,baseRow);const P=termsOf(c).map((_,i)=>({x:pinCol(c,i),row:Math.round(pbPin(c,i).y/10),r:PI.get(K(c.id,i)).r}));
   if(P.some(p=>p.x>62||(p.row>=11&&!freeB(p.x,p.row))||(p.row>=11&&!colOk(p.x,p.r))))continue;if(isPow(c).some(i=>!RH(pinCol(c,i))))continue;if(baseRow!==13&&artX(c)[0]<artR11+4)continue;if(pass===0&&artHitsRes(c))continue;
   const z=snap();P.forEach(p=>{if(p.row>=11)markB(p.x,p.row,p.r)});placed.add(c.id);if(baseRow!==13)artR11=artX(c)[1];col=Math.max(...P.map(p=>p.x))+1;
   const crow=baseRow===13?13:11;if(hasPartner(c,crow)&&!chain(c,crow)&&pass===0){back(z);continue}ok=true;break}
  if(!ok){window.pbMountWhyTag=c.tag;window.pbMountDbg=S.comps.filter(o=>num(o.pbx)).map(o=>o.tag+'@'+Math.round(o.pbx/10)+','+Math.round(o.pby/10)+(o.pbr?'r':'')).join(' ')+' | res '+[...reserved].join(',')+' | col '+col+' art '+artR11;restore();return F(13)}}
 /* ---- fios ---- */
 const holeFree=(x)=>{const o=usedB.get(x)||{};for(const r of[15,14,12])if(o[r]==null&&!(o['j'+r]))return r;return null};
 const takeHole=x=>{const r=holeFree(x);if(r==null)return null;const o=usedB.get(x)||{};o['j'+r]=1;usedB.set(x,o);return r};
 const W=[];const J=(a,b,col,p)=>W.push({a,b,col,p});const h=(x,y)=>({bd:'pb1',hx:x,hy:y});
 /* alimentação das peças */
 const topAll=[...top,...bot.filter(c=>BIG.has(c.id))];
 for(const c of bot)for(const p of pinsOf(c)){if(BIG.has(c.id))continue;if(p.k!=='+'&&p.k!=='-')continue;const x=pinCol(c,p.i),row=Math.round(pbPin(c,p.i).y/10);if(row<11){/* fileira de cima de peça que atravessa o meio */J(h(x,row===8?4:row-1),h(x,p.k==='+'?2:1),p.k==='+'?'vermelho':'preto');continue}
  const r=takeHole(x);if(r==null){restore();return F(14)}J(h(x,r),h(x,p.k==='+'?18:17),p.k==='+'?'vermelho':'preto')}
 for(const c of topAll)for(const p of pinsOf(c)){if(p.k!=='+'&&p.k!=='-')continue;const x=pinCol(c,p.i);J(h(x,8),h(x,p.k==='+'?18:17),p.k==='+'?'vermelho':'preto')}
 const anyTopRail=W.some(w=>w.b.hy===1||w.b.hy===2);
 /* ligações locais que sobraram (peça com peça): jumper por baixo, na faixa entre as fileiras e o barramento */
 const locN=new Map();for(const c of bot)for(const p of pinsOf(c))if(p.k==='loc'&&!BIG.has(c.id)){const x=pinCol(c,p.i);if(!locN.has(p.r))locN.set(p.r,new Set());locN.get(p.r).add(x)}
 let lane=0;for(const[r,xs]of locN){const L=[...xs].sort((a,b)=>a-b);for(let k=1;k<L.length;k++){const a=takeHole(L[k-1]),b=takeHole(L[k]);if(a==null||b==null){restore();return F(15)}const y=153+(lane%4)*3;J(h(L[k-1],a),h(L[k],b),['azul','amarelo','laranja','roxo'][lane%4],[[L[k-1]*10,y+ (a===15?0:0)],[L[k]*10,y]])}lane++}
 /* sinais da placa (conector de cima) */
 const stubs=[];for(const[r,L]of sigN){const[c,i]=L[0];const p=PI.get(K(c.id,i));if(!p.m.up)continue;const x=pinCol(c,i),row=Math.round(pbPin(c,i).y/10);let hr;
  if(top.includes(c)||BIG.has(c.id)){hr=8}else if(row<11){hr=null}else{hr=takeHole(x);if(hr==null){restore();return F(16)}}stubs.push({m:p.m,x,hr:hr==null?4:hr,col:['verde','azul','amarelo','laranja','roxo','branco','ciano','rosa','marrom','cinza'][stubs.length%10]});
  for(const[c2,i2]of L.slice(1)){const x2=pinCol(c2,i2);if(x2===x)continue;const a=takeHole(x2);if(a==null){restore();return F(17)}const y=153+(lane%4)*3;J(h(Math.min(x,x2),Math.min(x,x2)===x?hr:a),h(Math.max(x,x2),Math.max(x,x2)===x?hr:a),'cinza',[[Math.min(x,x2)*10,y],[Math.max(x,x2)*10,y]]);lane++}}
 /* alimentação da placa e fios que dão a volta (conector de baixo) */
 const usedNets=new Set([...PI.values()].map(k=>k.r));const supply=k=>{const L=[...PI.values()].filter(v=>v.k===k);if(!L.length)return null;return L[0].r};
 const plusR=supply('+'),minusR=supply('-');
 const mPick=(r,pred)=>(byNet.get(r)||[]).filter(pred);
 const sigUpX=stubs.map(s=>s.m.rel[0]);
 const topSig=[],seenT=new Map();for(const c of[...top,...bot.filter(o=>botDn.has(o.id))])for(const p of pinsOf(c))if(p.k==='sig'&&!p.m.up){const x=pinCol(c,p.i);if(seenT.has(p.r)){if(seenT.get(p.r)!==x){restore();return F(11)}continue}seenT.set(p.r,x);topSig.push({m:p.m,x,low:botDn.has(c.id)})}
 if(topSig.filter(s=>!s.low).length>3||topSig.filter(s=>s.low).length>2){restore();return F(19)}
 /* furos de entrada das voltas na metade de baixo (fileiras 12 e 14) ficam reservados */
 for(const s of topSig)if(s.low){const o=usedB.get(s.x)||{};o.j12=o.j14=1;usedB.set(s.x,o)}
 /* alimentação da placa: pelo conector de cima (direto ao barramento) ou dando a volta por fora; testa as opções */
 const sup=[];for(const[r,k,rail]of[[minusR,'-',17],[plusR,'+',18]]){if(r==null)continue;const ms=byNet.get(r)||[];const ups=ms.filter(m=>m.up).sort((a,b)=>a.rel[0]-b.rel[0]).slice(0,3),dn=ms.filter(m=>!m.up).sort((a,b)=>a.rel[0]-b.rel[0]).slice(0,1);
  const opts=[...ups.map(m=>({m,rail,k,up:1})),...dn.map(m=>({m,rail,k,up:0}))];if(!opts.length){restore();return F(18)}sup.push(opts)}
 const combos=sup.reduce((acc,o)=>acc.flatMap(a=>o.map(x=>[...a,x])),[[]]);
 const box=pkgOf(M).box,nLv=stubs.length;const tgt=stubs.map(s=>s.x*10),relX=stubs.map(s=>s.m.rel[0]*10);
 const midT=tgt.length?(Math.min(...tgt)+Math.max(...tgt))/2:300,midP=relX.length?(Math.min(...relX)+Math.max(...relX))/2:150;
 const pinYrel=minY*10;let best=null;const ideal=Math.round((midT-midP)/10)*10;
 for(const plan of combos)for(let pbx=ideal-400;pbx<=ideal+400;pbx+=10){const pby=Math.max(240,222+nLv*12-pinYrel,216+nLv*12-box[1]);
  const dn=plan.filter(u=>!u.up),up=plan.filter(u=>u.up);
  if(pbx+box[0]<6&&(dn.length+topSig.length))continue;if(pbx+box[0]<-300||pbx+box[2]>900)continue;
  const pp=t=>({x:pbx+mp[t][0]*10,y:pby+mp[t][1]*10});
  if(up.some(u=>!RH((pbx+u.m.rel[0]*10)/10)))continue;
  const Wc=W.slice();const add=(a,b,col,p)=>Wc.push({a,b,col,p});
  for(const u of up){const x=(pbx+u.m.rel[0]*10)/10;add({c:M.id,t:u.m.t},h(x,u.rail),u.k==='+'?'vermelho':'preto')}
  /* degraus */
  const st=stubs.map(s=>({...s,xa:pp(s.m.t).x,xb:s.x*10}));const rt_=st.filter(o=>o.xb>o.xa).sort((a,b)=>a.xa-b.xa),lf=st.filter(o=>o.xb<o.xa).sort((a,b)=>b.xa-a.xa);
  rt_.forEach((o,i)=>o.y=212+i*12);lf.forEach((o,i)=>o.y=212+i*12);
  for(const o of st)add({c:M.id,t:o.m.t},h(o.x,o.hr),o.col,o.y==null?null:[[o.xa,o.y],[o.xb,o.y]]);
  /* volta por fora: do mais interno (pino mais à esquerda) para o mais externo; o mais externo entra mais alto */
  const wr=[...dn.map(d=>({m:d.m,rail:d.rail,k:d.k})),...topSig.map(s=>({m:s.m,x:s.x,low:s.low}))].sort((a,b)=>a.m.rel[0]-b.m.rel[0]);
  const yB=pby+box[3]+12;const sigW=wr.filter(w=>w.x!=null);const rowOf=new Map();{let rr=5,lo=0;for(const w of sigW.slice().reverse()){if(w.low){rowOf.set(w,[12,14][Math.min(lo++,1)]);continue}while(rr<=7&&row6.has(w.x)&&rr===6)rr++;if(rr>7)rr=7;rowOf.set(w,rr);rr++}}
  wr.forEach((w,i)=>{const lx=-15-10*i,ly=yB+10*i,px=pp(w.m.t);if(w.rail){add(h(3,w.rail),{c:M.id,t:w.m.t},w.k==='+'?'vermelho':'preto',[[lx,w.rail*10],[lx,ly],[px.x,ly]])}
   else{const ri=rowOf.get(w);add(h(w.x,ri),{c:M.id,t:w.m.t},['roxo','rosa','ciano'][sigW.indexOf(w)%3],[[lx,ri*10],[lx,ly],[px.x,ly]])}});
  /* conta cruzamentos */
  const save2=[M.pbx,M.pby];M.pbx=pbx;M.pby=pby;const pos=e=>e.bd?{x:e.hx*10,y:e.hy*10}:pbPin(byId(e.c),e.t);const segs=[];
  Wc.forEach((w,k)=>{const pts=[pos(w.a),...(w.p||[]).map(([x,y])=>({x,y})),pos(w.b)];for(let q=1;q<pts.length;q++)segs.push({k,a:pts[q-1],b:pts[q]})});
  let nX=0;for(let a=0;a<segs.length;a++)for(let b=a+1;b<segs.length;b++)if(segs[a].k!==segs[b].k&&segX(segs[a],segs[b]))nX++;
  M.pbx=save2[0];M.pby=save2[1];
  const score=nX*100000+Math.abs(pbx-ideal)+(plan.some(u=>!u.up)?5:0);if(!best||score<best.score)best={score,nX,pbx,pby,W:Wc}}
 if(!best){restore();return F(21)}
 if(!silent)pushHist();
 S.pb.bds=[{id:'pb1',k:'full',x:0,y:0,sh:S.cur||1}];S.pb.on=true;M.pbx=best.pbx;M.pby=best.pby;M.pbr=0;
 S.pb.w=best.W.map(w=>{const o={id:'pw'+(S.seq++),a:w.a,b:w.b,col:w.col};if(w.p&&w.p.length)o.p=w.p;return o});
 commit();if(silent){requestAnimationFrame(pbFit);return true}
 toast(LANG==='en'?`Auto assembly: ${parts.length} part(s) and ${S.pb.w.length} jumper(s)`+(best.nX?` (${best.nX} crossing(s) could not be avoided).`:', no crossing wires.'):`Montagem automática: ${parts.length} peça(s) e ${S.pb.w.length} jumper(s)`+(best.nX?` (${best.nX} cruzamento(s) não deu para evitar).`:', sem fios cruzados.'));requestAnimationFrame(pbFit);return true}
const _old=pbAutoMount;pbAutoMount=function(silent){let ok=false;try{ok=pbMountNew(silent)}catch(e){console.error(e);ok=false}if(!ok)return _old(silent)};
window.pbMountNew=pbMountNew;window.pbAutoMountOld=_old;

/* ---------- mover peça na protoboard: os jumpers que só serviam a ela vão junto ----------
   Antes: arrastar a pilha deixava os jumpers no lugar antigo e o esquema desenhava fios dando volta
   até a peça. Agora: o jumper cuja tira ficou vazia muda a ponta para a tira nova do mesmo pino
   (ou para o próprio terminal, se a peça saiu da placa). Nenhum fio novo aparece. */
function pbFollow(ids,orig){if(!S.pb||!S.pb.w.length)return 0;const H=pbHoles(),mv=new Set(ids),hk=(bd,hx,hy)=>{for(const h of H.values())if(h.bd===bd&&h.hx===hx&&h.hy===hy)return h;return null};
 const busy=new Set(),stay=new Map(),key=h=>h.bd+'|'+h.hx+','+h.hy;
 for(const c of S.comps){if(!pbVis(c)||!num(c.pbx)||!onSheet(c))continue;termsOf(c).forEach((_,i)=>{const h=pbIns(c,i,H);if(!h)return;busy.add(key(h));if(!mv.has(c.id))stay.set(h.net,1)})}
 for(const w of S.pb.w)for(const e of[w.a,w.b])if(e.bd)busy.add(e.bd+'|'+e.hx+','+e.hy);
 let n=0;
 for(const id of ids){const c=byId(id),o=orig[id];if(!c||!o||!num(c.pbx))continue;const nx=c.pbx,ny=c.pby;
  c.pbx=o.x;c.pby=o.y;const old=termsOf(c).map((_,i)=>({h:pbIns(c,i,H),q:pbPin(c,i)}));c.pbx=nx;c.pby=ny;
  termsOf(c).forEach((_,i)=>{const oh=old[i].h;if(!oh||stay.has(oh.net))return;const nh=pbIns(c,i,H),q=pbPin(c,i),dx=q.x-old[i].q.x,dy=q.y-old[i].q.y;
   for(const w of S.pb.w)for(const s of['a','b']){const e=w[s];if(!e.bd)continue;const h=hk(e.bd,e.hx,e.hy);if(!h||h.net!==oh.net)continue;
    const oe=pbEndPos(w[s==='a'?'b':'a'])||{x:h.x+dx,y:h.y+dy};let to=null;if(nh){let bd=1e18;for(const g of H.values()){if(g.net!==nh.net||busy.has(key(g)))continue;const d=(g.x-oe.x)**2+(g.y-oe.y)**2;if(d<bd){bd=d;to=g}}}
    busy.delete(key(h));if(to){w[s]={bd:to.bd,hx:to.hx,hy:to.hy};busy.add(key(to))}else w[s]={c:c.id,t:i};delete w.p;n++}})}
 return n}
window.pbFollow=pbFollow;
/* enquanto arrasta, não desenha as ligações provisórias da peça (os jumpers vão junto ao soltar) */
{const _vis=pbVisibleWires;pbVisibleWires=function(ph){const out=_vis(ph),d=pbDrag;if(!(d&&d.t==='part'&&d.moved&&d.ids))return out;const m=new Set(d.ids);return out.filter(v=>v.k!=='s'||!(m.has(v.w.a.c)||m.has(v.w.b.c)))}}
addEventListener('pointerup',()=>{const d=pbDrag;if(d&&d.t==='part'&&d.moved&&d.orig)try{pbFollow(d.ids,d.orig)}catch(e){console.error(e)}},true);
}
