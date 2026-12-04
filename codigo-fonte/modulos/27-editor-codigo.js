/* ================= editor de código (estilo IDE) =================
   Painel de código ao lado do desenho, como no Tinkercad: números de linha, cores por tipo de palavra
   (palavras da linguagem, tipos, funções do Arduino, constantes, números, textos, comentários e as
   variáveis e funções criadas pelo próprio programa), linha do erro marcada, recuo automático,
   Ctrl+/ comenta, monitor serial embaixo (enviar texto, fim de linha, limpar e gráfico).
   O mesmo editor colorido vale para o programa ST dos CLPs e para MicroPython. */
(()=>{
/* ---------- cores ---------- */
const W=s=>new Set(s.split(' '));
const C_KW=W('if else for while do switch case default break continue return class struct public private protected new delete this virtual override static const volatile extern typedef enum namespace using template typename sizeof try catch throw inline auto goto operator friend');
const C_TY=W('void int long short float double char bool boolean byte word unsigned signed String size_t uint8_t uint16_t uint32_t uint64_t int8_t int16_t int32_t int64_t');
const C_CO=W('true false NULL nullptr');
const C_FN=W('pinMode digitalWrite digitalRead analogRead analogWrite analogReference delay delayMicroseconds millis micros tone noTone map constrain min max abs random randomSeed pulseIn pulseInLong shiftOut shiftIn attachInterrupt detachInterrupt digitalPinToInterrupt interrupts noInterrupts sqrt sq pow sin cos tan floor ceil round isnan isinf bitRead bitWrite bitSet bitClear bit lowByte highByte strlen strcmp strcpy sprintf snprintf atoi atof dtostrf itoa yield Serial Serial1 Serial2 Wire EEPROM WiFi SPI microbit F');
const C_LIB=W('Servo LiquidCrystal LiquidCrystal_I2C Adafruit_NeoPixel Keypad IRrecv decode_results TM1637Display SoftwareSerial Adafruit_SSD1306 Stepper HTTPClient WebServer WiFiClient WiFiServer');
const P_KW=W('def class if elif else for while in return import from as pass break continue and or not is lambda try except finally with global nonlocal yield raise del assert async await');
const P_CO=W('None True False');
const P_FN=W('print range len int float str bool list dict tuple set abs min max round sum sorted enumerate zip map filter input type isinstance open super hex bin ord chr divmod pow machine Pin PWM ADC I2C SPI UART Timer time utime sleep sleep_ms sleep_us ticks_ms ticks_us ticks_diff neopixel NeoPixel network urequests requests json ujson dht onewire math random');
const S_KW=W('IF THEN ELSIF ELSE END_IF FOR TO BY DO END_FOR WHILE END_WHILE REPEAT UNTIL END_REPEAT CASE OF END_CASE VAR VAR_INPUT VAR_OUTPUT VAR_GLOBAL END_VAR AND OR XOR NOT MOD RETURN EXIT PROGRAM END_PROGRAM');
const S_TY=W('BOOL INT DINT UINT SINT REAL LREAL TIME WORD DWORD BYTE STRING TON TOF TP CTU CTD CTUD R_TRIG F_TRIG');
const S_CO=W('TRUE FALSE');
const RX={
 cpp:/(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|<[\w./]+\.h>)|(^[ \t]*#[ \t]*\w+)|(\b(?:0[xX][\da-fA-F]+|0[bB][01]+|\d+\.?\d*(?:[eE][-+]?\d+)?)[uUlLfF]*\b)|([A-Za-z_]\w*)/gm,
 py:/(#[^\n]*)|("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|[rbfuRBFU]{0,2}"(?:[^"\\\n]|\\.)*"?|[rbfuRBFU]{0,2}'(?:[^'\\\n]|\\.)*'?)|(^[ \t]*@[\w.]+)|(\b(?:0[xXbBoO][\da-fA-F_]+|\d[\d_]*\.?\d*(?:[eE][-+]?\d+)?j?)\b)|([A-Za-z_]\w*)/gm,
 st:/(\(\*[\s\S]*?(?:\*\)|$)|\/\/[^\n]*)|('[^'\n]*'?|"[^"\n]*"?)|(%?\b[IQMiqm][WwDdBb]?\d+(?:\.\d+)?\b)|(\b[Tt](?:[Ii][Mm][Ee])?#[\w.]+|\b\d+\.?\d*(?:[eE][-+]?\d+)?\b)|([A-Za-z_]\w*)/gm};
const ed=s=>s.replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]));
/* nomes criados pelo programa: variáveis (.v) e funções (.u) */
function userNames(src,lang){const v=new Set(),u=new Set();
 if(lang==='cpp'){const cls=new Set(C_LIB);for(const m of src.matchAll(/\b(?:class|struct|enum)\s+([A-Za-z_]\w*)/g))cls.add(m[1]);
  const ty=[...C_TY,...cls].join('|'),re=new RegExp(`\\b(?:${ty})\\b(?:\\s*<[^>]*>)?[\\s*&]+([A-Za-z_]\\w*)\\s*(\\(|\\[|=|;|,|\\)|:)`,'g');
  for(const m of src.matchAll(re)){if(C_KW.has(m[1])||C_TY.has(m[1]))continue;(m[2]==='('?u:v).add(m[1])}
  for(const m of src.matchAll(new RegExp(`\\b(?:${ty})\\b[\\s*&]+[A-Za-z_]\\w*(?:\\s*\\[[^\\]]*\\])?(?:\\s*=\\s*[^,;(){}]+)?((?:\\s*,\\s*[*&]?\\s*[A-Za-z_]\\w*(?:\\s*\\[[^\\]]*\\])?(?:\\s*=\\s*[^,;(){}]+)?)+)\\s*;`,'g')))
   for(const n of m[1].matchAll(/,\s*[*&]?\s*([A-Za-z_]\w*)/g))v.add(n[1]);
  for(const m of src.matchAll(/#\s*define\s+([A-Za-z_]\w*)/g))v.add(m[1]);
  for(const m of src.matchAll(/\b([A-Za-z_]\w*)\s*::\s*([A-Za-z_]\w*)\s*\(/g))u.add(m[2]);
  return{v,u,cls}}
 if(lang==='py'){for(const m of src.matchAll(/^[ \t]*([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s*(?:[-+*/%]|\/\/|\*\*)?=(?!=)/gm))m[1].split(',').forEach(x=>v.add(x.trim()));
  for(const m of src.matchAll(/\bfor\s+([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s+in\b/g))m[1].split(',').forEach(x=>v.add(x.trim()));
  for(const m of src.matchAll(/\bdef\s+([A-Za-z_]\w*)\s*\(([^)]*)\)/g)){u.add(m[1]);m[2].split(',').forEach(x=>{const n=x.split(/[=:]/)[0].replace(/\*/g,'').trim();if(/^[A-Za-z_]\w*$/.test(n)&&n!=='self')v.add(n)})}
  const cls=new Set();for(const m of src.matchAll(/\bclass\s+([A-Za-z_]\w*)/g))cls.add(m[1]);
  for(const m of src.matchAll(/\bimport\s+([\w., ]+)/g))m[1].split(',').forEach(x=>{const n=x.split(/\s+as\s+/).pop().trim().split('.')[0];if(n)cls.add(n)});
  return{v,u,cls}}
 for(const m of src.matchAll(/^[ \t]*([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s*:\s*[A-Za-z_]/gm))m[1].split(',').forEach(x=>{const n=x.trim();if(!S_KW.has(n.toUpperCase()))v.add(n.toUpperCase())});
 return{v,u,cls:new Set()}}
function hlCode(src,lang){const re=RX[lang]||RX.cpp,un=userNames(src,lang);let out='',i=0,m;re.lastIndex=0;
 const prevCh=k=>{let j=k-1;while(j>=0&&(src[j]===' '||src[j]==='\t'))j--;return j>=0?(src[j]==='>'&&src[j-1]==='-'?'.':src[j]):''},nextCh=k=>{let j=k;while(j<src.length&&(src[j]===' '||src[j]==='\t'))j++;return src[j]||''};
 const sp=(k,t)=>`<span class="h${k}">${ed(t)}</span>`;
 while((m=re.exec(src))){if(!m[0]){re.lastIndex++;continue}out+=ed(src.slice(i,m.index));i=re.lastIndex;const t=m[0];
  if(m[1])out+=sp('o',t);else if(m[2])out+=sp('s',t);else if(m[3])out+=sp(lang==='st'?'a':'p',t);else if(m[4])out+=sp('n',t);
  else{const p=prevCh(m.index),nx=nextCh(i),U=t.toUpperCase();let k='';
   if(lang==='cpp'){if(p==='.'&&nx==='(')k=un.u.has(t)?'u':'m';else if(p==='.')k='';else if(C_KW.has(t))k='k';else if(C_TY.has(t)||un.cls.has(t))k='t';else if(C_CO.has(t)||/^(A\d{1,2}|[A-Z][A-Z0-9_]+)$/.test(t))k='c';else if(un.u.has(t)||t==='setup'||t==='loop')k='u';else if(C_FN.has(t))k='f';else if(un.v.has(t))k='v';else if(nx==='(')k='u'}
   else if(lang==='py'){if(p==='.'&&nx==='(')k=un.u.has(t)?'u':'m';else if(p==='.')k='';else if(P_KW.has(t))k='k';else if(P_CO.has(t))k='c';else if(un.cls.has(t))k='t';else if(t==='self')k='k';else if(un.u.has(t))k='u';else if(P_FN.has(t))k='f';else if(un.v.has(t))k='v';else if(/^[A-Z][A-Z0-9_]+$/.test(t))k='c'}
   else{if(S_KW.has(U))k='k';else if(S_TY.has(U))k='t';else if(S_CO.has(U))k='c';else if(un.v.has(U))k='v';else if(p==='.')k='m'}
   out+=k?sp(k,t):ed(t)}}
 return out+ed(src.slice(i))}
window.hlCode=hlCode;
const langOf=(src,hint)=>hint==='st'?'st':(typeof isPy==='function'&&isPy(src)?'py':'cpp');

/* ---------- editor: textarea por cima do texto colorido ---------- */
const LSK='faisca-codefs';let FS=(()=>{try{return Math.min(22,Math.max(10,+localStorage.getItem(LSK)||13))}catch(e){return 13}})();
function upgradeTA(ta,hint,opt={}){if(ta._ced)return ta._ced;const box=document.createElement('div');box.className='ced';box.style.setProperty('--cfs',FS+'px');
 const gut=document.createElement('div');gut.className='cg';const body=document.createElement('div');body.className='cb';const pre=document.createElement('pre');pre.className='cp';pre.setAttribute('aria-hidden','true');
 const cur=document.createElement('div');cur.className='ccur';const err=document.createElement('div');err.className='cerr';err.hidden=true;
 ta.parentNode.insertBefore(box,ta);body.append(cur,err,pre,ta);box.append(gut,body);ta.className='cta';ta.removeAttribute('style');ta.setAttribute('wrap','off');ta.spellcheck=false;
 ta.setAttribute('autocapitalize','off');ta.setAttribute('autocomplete','off');
 let lang=langOf(ta.value,hint),eln=0,nl=0;
 const lh=()=>parseFloat(getComputedStyle(ta).lineHeight)||FS*1.5;
 const paint=()=>{lang=langOf(ta.value,hint);pre.innerHTML=hlCode(ta.value,lang)+'\n';const n=ta.value.split('\n').length;if(n!==nl||gut.dataset.e!=String(eln)){nl=n;gut.dataset.e=eln;let h='';for(let k=1;k<=n;k++)h+=`<div${k===eln?' class="ce"':''}>${k}</div>`;gut.innerHTML=h+'<div>&nbsp;</div><div>&nbsp;</div>'}scroll();caret()};
 const scroll=()=>{pre.scrollTop=ta.scrollTop;pre.scrollLeft=ta.scrollLeft;gut.scrollTop=ta.scrollTop;const y=-ta.scrollTop;cur.style.transform=`translateY(${y}px)`;err.style.transform=`translateY(${y}px)`};
 const lineCol=()=>{const b=ta.value.slice(0,ta.selectionStart).split('\n');return[b.length,b[b.length-1].length+1]};
 const caret=()=>{const[l,c]=lineCol(),h=lh(),pt=parseFloat(getComputedStyle(ta).paddingTop)||0;cur.style.top=(pt+(l-1)*h)+'px';cur.style.height=h+'px';cur.hidden=document.activeElement!==ta||ta.selectionStart!==ta.selectionEnd;
  if(eln){err.hidden=false;err.style.top=(pt+(eln-1)*h)+'px';err.style.height=h+'px'}else err.hidden=true;opt.onCaret&&opt.onCaret(l,c)};
 const ins=t=>{ta.focus();if(!document.execCommand||!document.execCommand('insertText',false,t))ta.setRangeText(t,ta.selectionStart,ta.selectionEnd,'end');ta.dispatchEvent(new Event('input',{bubbles:true}))};
 const cmt=()=>lang==='py'?'#':'//';
 ta.addEventListener('input',()=>{if(eln){eln=0}paint()});ta.addEventListener('scroll',scroll);
 for(const ev of['keyup','click','focus','blur','select'])ta.addEventListener(ev,caret);document.addEventListener('selectionchange',()=>{if(document.activeElement===ta)caret()});
 ta.addEventListener('keydown',e=>{if(ta.readOnly)return;const v=ta.value,s=ta.selectionStart,z=ta.selectionEnd;
  if(e.key==='Tab'){e.preventDefault();const a=v.lastIndexOf('\n',s-1)+1;if(s===z&&!e.shiftKey){ins('  ');return}
   const b=v.indexOf('\n',z-(z>s&&v[z-1]==='\n'?1:0));const end=b<0?v.length:b,blk=v.slice(a,end),nb=e.shiftKey?blk.replace(/^ {1,2}/gm,''):blk.replace(/^/gm,'  ');ta.setSelectionRange(a,end);ins(nb);ta.setSelectionRange(a,a+nb.length);return}
  if(e.key==='Enter'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();const a=v.lastIndexOf('\n',s-1)+1,line=v.slice(a,s),ind=(/^[ \t]*/.exec(line)||[''])[0];let more='';const tl=line.replace(/(\/\/|#).*$/,'').trimEnd();
   if(lang==='cpp'&&/[{(\[]$/.test(tl))more='  ';else if(lang==='py'&&/:$/.test(tl))more='    ';else if(lang==='st'&&/\b(THEN|DO|ELSE|VAR(_\w+)?|OF|REPEAT)$/i.test(tl))more='  ';
   if(lang==='cpp'&&more&&v[z]==='}'){ins('\n'+ind+more+'\n'+ind);const p=a+line.length+1+ind.length+more.length;ta.setSelectionRange(p,p);return}ins('\n'+ind+more);return}
  if(e.key==='}'&&lang==='cpp'){const a=v.lastIndexOf('\n',s-1)+1;if(/^[ \t]+$/.test(v.slice(a,s))&&s===z){e.preventDefault();const ind=v.slice(a,s).replace(/ {1,2}$/,'');ta.setSelectionRange(a,s);ins(ind+'}');return}}
  if(e.key==='{'&&lang==='cpp'&&s===z&&(v[s]===undefined||/\s/.test(v[s]))){e.preventDefault();ins('{}');ta.setSelectionRange(s+1,s+1);return}
  if(e.key==='/'&&(e.ctrlKey||e.metaKey)){e.preventDefault();const a=v.lastIndexOf('\n',s-1)+1,b=v.indexOf('\n',z-(z>s&&v[z-1]==='\n'?1:0)),end=b<0?v.length:b,blk=v.slice(a,end),k=lang==='st'?'//':cmt(),ls=blk.split('\n');
   const all=ls.every(l=>!l.trim()||l.trimStart().startsWith(k));const nb=ls.map(l=>!l.trim()?l:all?l.replace(new RegExp('^(\\s*)'+k.replace(/\//g,'\\/')+' ?'),'$1'):l.replace(/^(\s*)/,'$1'+k+' ')).join('\n');ta.setSelectionRange(a,end);ins(nb);ta.setSelectionRange(a,a+nb.length);return}});
 const api={box,ta,paint,hint(h){hint=h;paint()},mark(ln){eln=+ln||0;paint();if(eln){const h=lh();const y=(eln-1)*h;if(y<ta.scrollTop||y>ta.scrollTop+ta.clientHeight-h*2)ta.scrollTop=Math.max(0,y-ta.clientHeight/3)}},
  set(v){if(ta.value!==v){ta.value=v;eln=0}paint()},fs(n){FS=n;box.style.setProperty('--cfs',n+'px');try{localStorage.setItem(LSK,n)}catch(e){}requestAnimationFrame(paint)},lang:()=>lang,lineCol};
 ta._ced=api;paint();return api}
window.upgradeTA=upgradeTA;

/* ---------- placas e CLPs programáveis ---------- */
const BN={nano:'Arduino Nano',mega:'Arduino Mega 2560',esp32:'ESP32 DevKit',pico:'Raspberry Pi Pico',mbit:'micro:bit'};
const bname=c=>c.type==='plc'?(c.m==='ard'?'Arduino Uno R3':(PM[c.m]&&PM[c.m].name)||'CLP'):c.type==='ic'?(c.k||'CI'):BN[c.type]||c.type;
const okMCU=c=>{try{return isMCU(c)}catch(e){return false}},okCPU=c=>typeof isCPU==='function'&&isCPU(c)&&typeof stCompile==='function';
/* cada alvo: uma placa com código C++/MicroPython (k='code') ou um CLP com programa ST (k='st') */
const targets=()=>{const o=[];for(const c of S.comps){if(okMCU(c))o.push({c,k:'code'});if(okCPU(c))o.push({c,k:'st'})}return o};
const getSrc=(c,k)=>String((k==='st'?c.prog:c.code)||'');const setSrc=(c,k,v)=>{if(k==='st')c.prog=v;else c.code=v};

/* ---------- painel de código ---------- */
let P=null,cid=null,kind='code',hp=0,tSave=0,tChk=0,lastSer=null,plot=false,PL={id:null,prev:'',part:'',rows:[],names:[]},lastW='';
const LSW='faisca-codew',LSE='faisca-codeeol';
const pw=()=>{try{return Math.max(340,+localStorage.getItem(LSW)||520)}catch(e){return 520}};
const INFO={code:()=>`<p>${tr('Como no Arduino: setup() roda uma vez e loop() roda sem parar. Aceita struct, class (com construtor, métodos e herança) e enum. Bibliotecas: Servo, LiquidCrystal, LiquidCrystal_I2C, Adafruit_NeoPixel, Keypad, IRremote, TM1637Display, Wire, Serial, SoftwareSerial, EEPROM, shiftOut (74HC595), WiFi (simulado), Adafruit_SSD1306 (OLED) e Stepper. No ESP32 e no Raspberry Pi Pico também aceita MicroPython: comece com import machine (ou from machine import Pin).')}</p>`,
 st:()=>`<p>${tr('Texto estruturado (IEC 61131-3). Roda a cada varredura com o CLP em RUN, depois do ladder.')}</p><p>${tr('Variáveis: I0.0, Q0.0, M0.0 (liga/desliga), IW64, QW64, MW10 (números), e as declaradas em VAR (BOOL, INT, REAL, TIME). Operadores: := AND OR XOR NOT = <> < > <= >= + - * / MOD. Comandos: IF … THEN … ELSIF … ELSE … END_IF; FOR … TO … DO … END_FOR; WHILE … DO … END_WHILE. Blocos: TON, TOF, TP (IN, PT → Q, ET), CTU (CU, R, PV → Q, CV), CTD (CD, LD, PV → Q, CV), R_TRIG e F_TRIG (CLK → Q). Tempo: T#500ms, T#3s, T#1m30s. Comentários: (* … *) ou //.')}</p>`};
const LEG={code:()=>`<span class="hk">${tr('palavra da linguagem')}</span> <span class="ht">${tr('tipo')}</span> <span class="hv">${tr('sua variável')}</span> <span class="hu">${tr('sua função')}</span> <span class="hf">${tr('função do Arduino')}</span> <span class="hc">${tr('constante')}</span> <span class="hn">${tr('número')}</span> <span class="hs">${tr('texto')}</span> <span class="ho">${tr('comentário')}</span>`,
 st:()=>`<span class="hk">${tr('palavra da linguagem')}</span> <span class="ht">${tr('tipo e bloco (TON, CTU…)')}</span> <span class="hv">${tr('sua variável')}</span> <span class="ha">${tr('endereço (I, Q, M)')}</span> <span class="hc">TRUE/FALSE</span> <span class="hn">${tr('número e tempo')}</span> <span class="ho">${tr('comentário')}</span>`};
const fits=(c,src)=>{const t=c&&c.type,py=typeof isPy==='function'&&isPy(src);if(/Adafruit_Microbit|microbit\./.test(src))return t==='mbit';if(py)return t==='esp32'||t==='pico';if(/WiFi\.h|HTTPClient|WebServer/.test(src))return t==='esp32';return true};
const EXS=(k,c)=>k==='st'?(typeof ST_EX==='string'?{[tr('Partida com selo e temporizador')]:ST_EX}:{}):(typeof CEX==='object'?Object.fromEntries(Object.entries(CEX).filter(([,v])=>!c||fits(c,v))):{});
function build(){P=document.createElement('section');P.id='codepan';P.hidden=true;P.setAttribute('aria-label',tr('Código'));
 P.innerHTML=`<div class="cpr" title="${tr('Arraste para mudar a largura')}"></div>
 <div class="cph"><select id="cpB" aria-label="${tr('Placa')}"></select><select id="cpX" aria-label="${tr('Exemplos')}"></select><span class="sp"></span>
  <button data-cp="fs-" title="${tr('Letra menor')}" aria-label="${tr('Letra menor')}">A−</button><button data-cp="fs+" title="${tr('Letra maior')}" aria-label="${tr('Letra maior')}">A+</button>
  <button data-cp="dl" title="${tr('Baixar o código')}" aria-label="${tr('Baixar o código')}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></button>
  <button data-cp="chk" class="cpv">${tr('Verificar')}</button><button data-cp="x" class="cpx" title="${tr('Fechar')}" aria-label="${tr('Fechar')}">×</button></div>
 <details class="cpi"><summary>${tr('O que dá para usar')}</summary><div id="cpN"></div>
  <p>${tr('Atalhos: Tab recua, Shift+Tab desfaz o recuo, Ctrl+/ comenta as linhas, Ctrl+Z desfaz.')}</p><p class="cpleg" id="cpG2"></p></details>
 <div class="cpe"><textarea id="cpT" aria-label="${tr('Código do programa')}"></textarea></div>
 <div class="cps"><span id="cpL"></span><span id="cpM"></span></div>
 <div class="cpm" data-k="code"><div class="cpmh"><b>${tr('Monitor serial')}</b><span class="sp"></span><button data-cp="plot" aria-pressed="false" title="${tr('Gráfico dos números que o programa escreve')}">${tr('Gráfico')}</button><button data-cp="clr">${tr('Limpar')}</button><button data-cp="min" aria-label="${tr('Recolher')}" title="${tr('Recolher')}">▾</button></div>
  <pre id="cpO" tabindex="0"></pre><canvas id="cpG" hidden></canvas>
  <div class="cpmi"><input id="cpI" placeholder="${tr('Enviar para a placa…')}" aria-label="${tr('Enviar para a placa…')}"><select id="cpE" aria-label="${tr('Fim de linha')}"><option value="\n">${tr('Nova linha')}</option><option value="">${tr('Sem fim de linha')}</option><option value="\r">CR</option><option value="\r\n">${tr('Nova linha e CR')}</option></select><button data-cp="send" class="cpv">${tr('Enviar')}</button></div></div>
 <div class="cpm" data-k="st" hidden><div class="cpmh"><b>${tr('Variáveis ao vivo')}</b><span class="sp"></span><span id="cpR" class="cprun"></span><button data-cp="min" aria-label="${tr('Recolher')}" title="${tr('Recolher')}">▾</button></div>
  <div id="cpW" tabindex="0"></div></div>`;
 document.querySelector('.stage').appendChild(P);P.style.width=pw()+'px';
 const E=upgradeTA(P.querySelector('#cpT'),'cpp',{onCaret:(l,c)=>{P.querySelector('#cpL').textContent=`${tr('Linha')} ${l}, ${tr('coluna')} ${c}`}});P._E=E;
 try{const v=localStorage.getItem(LSE);if(v!=null)P.querySelector('#cpE').value=v}catch(e){}
 P.querySelector('#cpE').addEventListener('change',e=>{try{localStorage.setItem(LSE,e.target.value)}catch(_){}});
 E.ta.addEventListener('input',()=>{const c=byId(cid),k=kind;if(!c||mode!=='edit')return;clearTimeout(tSave);tSave=setTimeout(()=>{if(getSrc(c,k)===E.ta.value)return;if(!hp){pushHist();hp=1}setSrc(c,k,E.ta.value);save();clearTimeout(tChk);tChk=setTimeout(()=>{verify(false);hp=0;try{renderAll()}catch(e){}},900)},350)});
 P.querySelector('#cpB').addEventListener('change',e=>{const[id,k]=e.target.value.split('|');open(byId(id),k)});
 P.querySelector('#cpX').addEventListener('change',e=>{const k=e.target.value;e.target.value='';const c=byId(cid);if(!k||!c||mode!=='edit')return;const had=E.ta.value.trim();pushHist();setSrc(c,kind,EXS(kind,c)[k]);E.set(getSrc(c,kind));E.ta.scrollTop=0;commit();verify(false);const m=P.querySelector('#cpM');if(!m.classList.contains('err')){m.className='ok';m.textContent=had?tr('Exemplo carregado. O botão Desfazer volta o código anterior.'):tr('Exemplo carregado.')}});
 P.addEventListener('click',e=>{const b=e.target.closest('[data-cp]');if(!b)return;const k=b.dataset.cp;
  if(k==='x')close();else if(k==='chk')verify(true);else if(k==='fs-'||k==='fs+')E.fs(Math.min(22,Math.max(10,FS+(k==='fs+'?1:-1))));
  else if(k==='dl'){const c=byId(cid);if(!c)return;const ext=kind==='st'?'st':E.lang()==='py'?'py':'ino',blob=new Blob([E.ta.value],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`${(c.tag||'programa').replace(/[^\w-]+/g,'_')}.${ext}`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
  else if(k==='clr'){const s=st();if(s)s.ser='';PL.rows=[];PL.names=[];PL.prev='';PL.part='';lastSer=null;const o=P.querySelector('#cpO');o.dataset.ph='';o.textContent='';serial()}
  else if(k==='min'){P.classList.toggle('cpmin');P.querySelectorAll('[data-cp="min"]').forEach(x=>x.textContent=P.classList.contains('cpmin')?'▴':'▾')}
  else if(k==='plot'){plot=!plot;b.setAttribute('aria-pressed',plot);b.classList.toggle('on',plot);P.querySelector('#cpO').hidden=plot;P.querySelector('#cpG').hidden=!plot;serial()}
  else if(k==='send')send()});
 P.querySelector('#cpI').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();send()}});
 /* largura arrastável */
 const rz=P.querySelector('.cpr');rz.addEventListener('pointerdown',e=>{e.preventDefault();rz.setPointerCapture(e.pointerId);const x0=e.clientX,w0=P.offsetWidth,mx=P.parentNode.offsetWidth-60;
  const mv=ev=>{P.style.width=Math.max(300,Math.min(mx,w0+x0-ev.clientX))+'px'};const up=()=>{rz.removeEventListener('pointermove',mv);rz.removeEventListener('pointerup',up);try{localStorage.setItem(LSW,P.offsetWidth)}catch(_){}if(plot)serial()};rz.addEventListener('pointermove',mv);rz.addEventListener('pointerup',up)});
 P.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id!=='cpI'){close()}e.stopPropagation()});
 P.addEventListener('keyup',e=>e.stopPropagation())}
const st=()=>kind==='code'&&SIM()&&rt&&rt.mcu&&cid?rt.mcu[cid]:null;
function send(){const s=st(),i=P.querySelector('#cpI');if(!s||!i.value&&!P.querySelector('#cpE').value)return;s.serIn+=i.value+P.querySelector('#cpE').value;i.value=''}
function verify(show){const c=byId(cid);if(!c)return;const E=P._E,m=P.querySelector('#cpM'),v=E.ta.value;if(!v.trim()){E.mark(0);m.className='';m.textContent='';return}
 try{if(kind==='st')stCompile(v);else progParse(v);E.mark(0);m.className='ok';m.textContent=show?tr(kind==='st'?'Programa sem erros.':'Código sem erros.'):''}catch(er){E.mark(er.ln||0);m.className='err';m.textContent=`${tr('Linha')} ${er.ln||'?'}: ${er.msg||er}`}}
function setKind(k,c){kind=k;const E=P._E;E.hint(k==='st'?'st':'cpp');P.querySelectorAll('.cpm').forEach(x=>x.hidden=x.dataset.k!==k);
 const ex=EXS(k,c);P.querySelector('#cpX').innerHTML=`<option value="">${tr('Exemplos…')}</option>`+Object.keys(ex).map(x=>`<option>${esc(x)}</option>`).join('');
 P.querySelector('#cpN').innerHTML=INFO[k]();P.querySelector('#cpG2').innerHTML=LEG[k]();P.querySelector('#cpT').setAttribute('aria-label',tr(k==='st'?'Programa ST':'Código do programa'))}
function open(c,k){if(!c)return;if(!k)k=okMCU(c)?'code':'st';if(k==='code'&&!okMCU(c))k='st';if(k==='st'&&!okCPU(c))k='code';if(!P)build();const ch=cid!==c.id||kind!==k;if(ch&&P&&!P.hidden)flush();cid=c.id;hp=0;P.hidden=false;document.body.classList.add('cpon');
 if(ch){setKind(k,c);P._E.set(getSrc(c,k));P._E.ta.setSelectionRange(0,0);P._E.ta.scrollTop=0;PL={id:c.id,prev:'',part:'',rows:[],names:[]};lastSer=null;lastW='';const o=P.querySelector('#cpO');o.dataset.ph='';o.textContent='';P.querySelector('#cpM').textContent=''}
 sync();verify(false);if(mode==='edit')setTimeout(()=>P._E.ta.focus(),0);tbtn()}
function close(){if(!P)return;flush();P.hidden=true;document.body.classList.remove('cpon');tbtn();try{renderSerialOrig()}catch(e){}}
function flush(){const c=byId(cid);if(c&&P&&mode==='edit'&&getSrc(c,kind)!==P._E.ta.value){clearTimeout(tSave);if(!hp)pushHist();setSrc(c,kind,P._E.ta.value);hp=0;commit()}}
function sync(){if(!P||P.hidden)return;const ts=targets();if(!ts.some(t=>t.c.id===cid&&t.k===kind)){if(!ts.length){close();return}open(ts[0].c,ts[0].k);return}
 const sb=P.querySelector('#cpB'),h=ts.map(t=>`<option value="${t.c.id}|${t.k}">${esc(t.c.tag)} (${esc(bname(t.c))})${t.k==='st'?' · ST':''}</option>`).join('');if(sb.dataset.h!==h){sb.innerHTML=h;sb.dataset.h=h}sb.value=cid+'|'+kind;
 const c=byId(cid),E=P._E,ro=mode!=='edit';E.ta.readOnly=ro;P.classList.toggle('cpro',ro);P.querySelector('#cpX').disabled=ro;
 if(document.activeElement!==E.ta&&E.ta.value!==getSrc(c,kind))E.set(getSrc(c,kind));
 const RO=tr(kind==='st'?'Simulando: pare a simulação para editar o programa.':'Simulando: pare a simulação para editar o código.'),m=P.querySelector('#cpM');if(ro&&!m.classList.contains('err')){m.className='';m.textContent=RO}else if(!ro&&m.textContent===RO)m.textContent='';
 P.querySelector('#cpI').disabled=!SIM();P.querySelector('[data-cp="send"]').disabled=!SIM();if(kind==='st')watch();else serial()}
/* ---------- CLP: variáveis e endereços ao vivo ---------- */
function watch(){if(!P||P.hidden||kind!=='st')return;const c=byId(cid),w=P.querySelector('#cpW'),run=P.querySelector('#cpR');if(!c)return;
 let pr=null;try{pr=stProg(c)}catch(e){}
 const live=SIM()&&rt&&rt.E&&pr;const on=live&&!!rt.E.cpu[c.id];run.textContent=SIM()?(on?'RUN':'STOP'):'';run.className='cprun'+(SIM()?(on?' on':' off'):'');
 if(!pr){const t=`<p class="cpph">${getSrc(c,'st').trim()?tr('Corrija o erro do programa para ver as variáveis.'):tr('Escreva o programa (ou escolha um exemplo) para ver as variáveis aqui.')}</p>`;if(lastW!==t){w.innerHTML=t;lastW=t}return}
 const items=[],seen=new Set(),add=(n,ty,d)=>{const U=n.toUpperCase();if(seen.has(U))return;seen.add(U);items.push({n,ty,d})};
 const src=getSrc(c,'st').replace(/\(\*[\s\S]*?\*\)|\/\/[^\n]*/g,'');
 for(const m of src.matchAll(/%?\b([IQMiqm][WwDdBb]?\d+(?:\.\d+)?)\b/g)){const a=m[1].toUpperCase();add(a,/^[IQM][WDB]/.test(a)?'NUM':'BOOL',/^I/.test(a)?tr('entrada'):/^Q/.test(a)?tr('saída'):tr('memória'))}
 const cs=n=>{const m=new RegExp('\\b('+n.replace(/[^\w]/g,'')+')\\b','i').exec(src);return m?m[1]:n};for(const[n0,d]of Object.entries(pr.decl||{})){const n=cs(n0);const ty=String(d.ty||'').toUpperCase();if(ST_FB&&ST_FB[ty]){const f=/^(TON|TOF|TP)$/.test(ty)?['Q','ET']:/^CT/.test(ty)?['Q','CV']:['Q'];f.forEach(x=>add(`${n}.${x}`,x==='Q'?'BOOL':x==='ET'?'TIME':'NUM',ty))}else add(n,ty,ty)}
 items.sort((a,b)=>{const o=x=>/^I/.test(x.n)&&x.d===tr('entrada')?0:/^Q/.test(x.n)&&x.d===tr('saída')?1:/^M/.test(x.n)&&x.d===tr('memória')?2:3;return o(a)-o(b)});
 let env=null;if(live){try{env=stEnv(c,rt.E).env}catch(e){env=null}}
 const fmt=(it)=>{if(!env)return'<span class="wv">—</span>';let v;try{v=env.get(it.n)}catch(e){return'<span class="wv">?</span>'}
  if(it.ty==='BOOL'||typeof v==='boolean'){const b=!!v;return`<span class="wb${b?' on':''}">${b?'1':'0'}</span>`}
  const x=+v||0;if(it.ty==='TIME')return`<span class="wv">${x>=1?(+x.toFixed(2))+' s':Math.round(x*1000)+' ms'}</span>`;return`<span class="wv">${Number.isInteger(x)?x:x.toFixed(3)}</span>`};
 const t=items.length?`<table><thead><tr><th>${tr('Nome')}</th><th>${tr('Tipo')}</th><th>${tr('Valor')}</th></tr></thead><tbody>${items.map(it=>`<tr><td class="wn">${esc(it.n)}</td><td class="wt">${esc(it.d)}</td><td>${fmt(it)}</td></tr>`).join('')}</tbody></table>${live?'':`<p class="cpph">${tr('Clique em Simular para ver os valores mudando.')}</p>`}`:`<p class="cpph">${tr('O programa ainda não usa variáveis nem endereços.')}</p>`;
 if(t!==lastW){w.innerHTML=t;lastW=t}}
/* ---------- monitor serial e gráfico ---------- */
function serial(){if(!P||P.hidden)return;const s=st(),o=P.querySelector('#cpO');
 if(!s){const ph=SIM()?tr('Esta placa está sem programa.'):tr('Clique em Simular para ver aqui o que o programa escreve com Serial.print.');if(lastSer===null&&o.dataset.ph!==ph){o.innerHTML=`<span class="cpph">${ph}</span>`;o.dataset.ph=ph}if(plot)draw();return}
 const t=s.ser||'';if(o.dataset.ph){o.dataset.ph='';o.textContent='';lastSer=''}if(t!==lastSer){const atEnd=o.scrollTop+o.clientHeight>=o.scrollHeight-8;o.textContent=t;if(atEnd||lastSer===''||lastSer===null)o.scrollTop=o.scrollHeight;feed(t);lastSer=t}if(plot)draw()}
function feed(t){let add=t;if(PL.prev){const tail=PL.prev.slice(-160),k=t.lastIndexOf(tail);add=k>=0?t.slice(k+tail.length):t}PL.prev=t;
 const ls=(PL.part||'')+add,parts=ls.split('\n');PL.part=parts.pop();for(const l of parts){const vals=[],nm=[];const row=[];let pos=0;for(const m of l.matchAll(/(?:([A-Za-z_]\w*)\s*[:=]\s*)?(?<![\w.])(-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?)(?![\w.])/g)){const nm=m[1]||'#'+(pos++);let k=PL.names.indexOf(nm);if(k<0){if(PL.names.length>=6)continue;PL.names.push(nm);k=PL.names.length-1}row[k]=+m[2]}
  if(row.length){PL.rows.push(row);if(PL.rows.length>240)PL.rows.shift()}}}
const PC=['#1668c9','#d7263d','#1a8754','#c77700','#8e44ad','#0e8c8c'];
function draw(){const cv=P.querySelector('#cpG'),r=cv.getBoundingClientRect(),dp=devicePixelRatio||1;if(!r.width)return;cv.width=r.width*dp;cv.height=r.height*dp;const g=cv.getContext('2d');g.scale(dp,dp);const W=r.width,H=r.height,cs0=getComputedStyle(P),cs={getPropertyValue:k=>cs0.getPropertyValue(k).trim()};
 g.clearRect(0,0,W,H);g.font="11px 'IBM Plex Mono',monospace";g.fillStyle=cs.getPropertyValue('--muted');const rows=PL.rows;
 if(!rows.length){g.textAlign='center';g.fillText(tr('O gráfico usa os números escritos com Serial.println (vários na mesma linha: separe com vírgula).'),W/2,H/2,W-20);return}
 let lo=Infinity,hi=-Infinity;for(const r of rows)for(const v of r){lo=Math.min(lo,v);hi=Math.max(hi,v)}if(lo===hi){lo-=1;hi+=1}const pd=(hi-lo)*.08;lo-=pd;hi+=pd;
 const L=46,T=8,B=16,Rr=8,pw2=W-L-Rr,ph=H-T-B,X=i=>L+i*pw2/Math.max(1,239),Y=v=>T+ph*(1-(v-lo)/(hi-lo));
 g.strokeStyle=cs.getPropertyValue('--line');g.lineWidth=1;g.textAlign='right';g.textBaseline='middle';for(let k=0;k<=4;k++){const v=lo+(hi-lo)*k/4,y=Y(v);g.beginPath();g.moveTo(L,y);g.lineTo(W-Rr,y);g.stroke();g.fillText(+v.toPrecision(4)+'',L-4,y)}
 const ns=Math.max(...rows.map(r=>r.length)),off=240-rows.length;for(let s=0;s<ns;s++){g.strokeStyle=PC[s];g.lineWidth=1.6;g.beginPath();let st2=false;rows.forEach((r,i)=>{if(r[s]===undefined){st2=false;return}const x=X(i+off),y=Y(r[s]);if(!st2){g.moveTo(x,y);st2=true}else g.lineTo(x,y)});g.stroke()}
 g.textAlign='left';g.textBaseline='alphabetic';let x=L+4;for(let s=0;s<ns;s++){const nm=PL.names[s]&&PL.names[s][0]!=='#'?PL.names[s]:`${tr('valor')} ${s+1}`,last=rows[rows.length-1][s],t=`${nm}: ${last===undefined?'–':+(+last).toPrecision(5)}`;g.fillStyle=PC[s];g.fillRect(x,H-11,8,3);g.fillStyle=cs.getPropertyValue('--ink');g.fillText(t,x+11,H-5);x+=g.measureText(t).width+24}}

/* ---------- ligações com o resto do programa ---------- */
let renderSerialOrig=()=>{};
{const _rs=renderSerial;renderSerialOrig=_rs;renderSerial=function(){_rs();const fl=document.getElementById('serial');if(P&&!P.hidden){if(fl&&fl.dataset.id===cid)fl.hidden=true;sync()}}}
{const _ra=renderAll;renderAll=function(){_ra();if(P&&!P.hidden)sync();tbtn()}}
window.codeDialog=codeDialog=function(c){open(c,'code')};
if(typeof stDialog==='function')stDialog=function(c){open(c,'st')};
window.openCodePanel=open;window.closeCodePanel=close;
/* durante a simulação a tabela do CLP acompanha cada passo */
{const _rf=refresh;refresh=function(){const r=_rf.apply(this,arguments);if(P&&!P.hidden&&kind==='st')watch();return r}}
/* botão "Código" na barra, ao lado de Simular, quando há placa ou CLP programável */
function tbtn(){let b=document.getElementById('bCodeP');const has=targets().length>0;if(!b){const sim=document.getElementById('bSim');if(!sim)return;b=document.createElement('button');b.id='bCodeP';b.className='toggle';b.type='button';b.title=tr('Abrir o código da placa ou o programa do CLP');b.setAttribute('aria-label',tr('Código'));
  b.innerHTML=`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg><span class="lbl">${tr('Código')}</span>`;
  sim.insertAdjacentElement('afterend',b);b.addEventListener('click',()=>{if(P&&!P.hidden){close();return}const sc=sel&&sel.c?[...sel.c].map(byId).find(c=>c&&(okMCU(c)||okCPU(c))):null;if(sc){open(sc);return}const ts=targets(),t=ts.find(t=>t.c.id===cid&&t.k===kind)||ts[0];if(t)open(t.c,t.k)})}
 b.hidden=!has;const on=!!(P&&!P.hidden);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}

/* ---------- estilo ---------- */
const css=document.createElement('style');css.textContent=`
.ced{--cbg:#ffffff;--cgut:#f1f4f8;--cln:#8a96a8;--ccur:rgba(22,104,201,.07);--cerr:rgba(215,38,61,.13);--hk:#a626a4;--ht:#2160c4;--hc:#0b7f86;--hf:#c24e00;--hm:#9a4a00;--hu:#7a5c00;--hv:#c0275d;--hn:#0b7d43;--hs:#b3261e;--ho:#7a8596;--hp:#5c6f00;--ha:#0b6f9e;
 display:grid;grid-template-columns:auto 1fr;grid-template-rows:minmax(0,1fr);border:1px solid var(--line);border-radius:8px;overflow:hidden;background:var(--cbg);font:var(--cfs,13px)/1.5 'IBM Plex Mono',ui-monospace,monospace;min-height:0}
:root[data-theme="dark"] .ced{--cbg:#0e1621;--cgut:#121c29;--cln:#5d6b80;--ccur:rgba(90,162,255,.08);--cerr:rgba(255,93,108,.16);--hk:#d58cff;--ht:#6aa8ff;--hc:#4fd1c5;--hf:#ffab5e;--hm:#f0b27a;--hu:#e8c46a;--hv:#ff7aa8;--hn:#7ee2a0;--hs:#ff8a80;--ho:#7d8ca2;--hp:#c6d66b;--ha:#69c7ff}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ced{--cbg:#0e1621;--cgut:#121c29;--cln:#5d6b80;--ccur:rgba(90,162,255,.08);--cerr:rgba(255,93,108,.16);--hk:#d58cff;--ht:#6aa8ff;--hc:#4fd1c5;--hf:#ffab5e;--hm:#f0b27a;--hu:#e8c46a;--hv:#ff7aa8;--hn:#7ee2a0;--hs:#ff8a80;--ho:#7d8ca2;--hp:#c6d66b;--ha:#69c7ff}}
.ced .cg{background:var(--cgut);color:var(--cln);text-align:right;padding:8px 8px 8px 10px;overflow:hidden;user-select:none;min-width:3.2em;border-right:1px solid var(--line);font-size:.92em;line-height:calc(var(--cfs,13px)*1.5)}
.ced .cg div{height:calc(var(--cfs,13px)*1.5)}.ced .cg .ce{color:var(--err);font-weight:600;background:var(--cerr)}
.ced .cb{position:relative;min-width:0;min-height:0}
.ced .cp,.ced .cta{margin:0;padding:8px 10px;font:inherit;line-height:calc(var(--cfs,13px)*1.5);white-space:pre;tab-size:2;letter-spacing:0;word-spacing:0;border:0}
.ced .cp{position:absolute;inset:0;overflow:hidden;color:var(--ink);pointer-events:none;padding-bottom:60px;padding-right:60px}
.ced .cta{position:absolute;inset:0;width:100%;height:100%;resize:none;overflow:auto;background:transparent;color:transparent;caret-color:var(--ink);outline:none;z-index:1}
.ced .cta::selection{background:rgba(22,104,201,.28);color:transparent}
.ced .ccur,.ced .cerr{position:absolute;left:0;right:0;pointer-events:none}.ced .ccur{background:var(--ccur)}.ced .cerr{background:var(--cerr);border-left:3px solid var(--err)}
.hk{color:var(--hk)}.ht{color:var(--ht)}.hc{color:var(--hc)}.hf{color:var(--hf)}.hm{color:var(--hm)}.hu{color:var(--hu)}.hv{color:var(--hv)}.hn{color:var(--hn)}.hs{color:var(--hs)}.ho{color:var(--ho);font-style:italic}.hp{color:var(--hp)}.ha{color:var(--ha);font-weight:600}
.ced.cedm{height:min(52vh,420px)}
#codepan{position:absolute;top:0;right:0;bottom:0;max-width:calc(100% - 40px);display:flex;flex-direction:column;background:var(--panel);border-left:1px solid var(--line);box-shadow:-10px 0 28px rgba(0,0,0,.14);z-index:7;font-size:12.5px}
#codepan[hidden]{display:none}
#codepan .cpr{position:absolute;left:-4px;top:0;bottom:0;width:8px;cursor:ew-resize;z-index:2;touch-action:none}
#codepan .cph{display:flex;gap:6px;align-items:center;padding:8px 10px;border-bottom:1px solid var(--line)}#codepan .cph>*{flex:none}
#codepan .sp{flex:1}
#codepan select,#codepan button,#codepan input{height:28px;border:1px solid var(--line);border-radius:6px;background:var(--panel2);color:var(--ink);font:inherit;padding:0 8px}
#codepan #cpB{flex:1 1 auto;min-width:90px;max-width:230px;font-weight:600;text-overflow:ellipsis}#codepan #cpX{flex:0 1 112px;min-width:70px}#codepan .cph .sp{flex:1 1 0;min-width:0}
#codepan button{cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:4px}#codepan button:hover:not(:disabled){border-color:var(--pick)}#codepan button:disabled,#codepan input:disabled,#codepan select:disabled{opacity:.5;cursor:default}
#codepan button.cpv{background:var(--pick);border-color:var(--pick);color:#fff;font-weight:600}#codepan .cpx{font-size:17px;width:28px;padding:0}
#codepan button.on{background:var(--pick);border-color:var(--pick);color:#fff}
#codepan .cpi{padding:0 12px;border-bottom:1px solid var(--line);color:var(--muted)}#codepan .cpi summary{cursor:pointer;padding:6px 0}#codepan .cpi p{margin:0 0 8px;line-height:1.45}
#codepan .cpleg span{margin-right:8px;font-family:'IBM Plex Mono',monospace;white-space:nowrap}
#codepan .cpe{flex:1;min-height:120px;padding:8px 10px 0;display:flex}#codepan .cpe .ced{flex:1}
#codepan .cps{display:flex;gap:12px;justify-content:space-between;padding:4px 12px;color:var(--muted);min-height:24px;font-size:11.5px}#codepan #cpM{text-align:right}#codepan #cpM.err{color:var(--err);font-weight:600}#codepan #cpM.ok{color:var(--ok)}
#codepan.cpro .cta{cursor:default}#codepan.cpro .ced{opacity:.92}
#codepan .cpm{border-top:1px solid var(--line);display:flex;flex-direction:column;height:36%;min-height:150px}#codepan .cpm[hidden]{display:none}
#codepan .cpmh{display:flex;gap:6px;align-items:center;padding:6px 10px}
#codepan #cpO,#codepan #cpG{flex:1;margin:0 10px;min-height:0;border:1px solid var(--line);border-radius:6px}
#codepan #cpO{overflow:auto;padding:6px 8px;background:#0f1720;color:#b8f5c8;font:12px/1.45 'IBM Plex Mono',monospace;white-space:pre-wrap;word-break:break-word}
#codepan #cpG{width:calc(100% - 20px);background:var(--panel2)}#codepan #cpO[hidden],#codepan #cpG[hidden]{display:none}
#codepan .cpph{color:#7d8ca2;font-style:italic}
#codepan .cpmi{display:flex;gap:6px;padding:8px 10px}#codepan .cpmi input{flex:1;min-width:0}#codepan #cpE{max-width:130px}
#codepan.cpmin .cpm{height:auto;min-height:0}#codepan.cpmin #cpO,#codepan.cpmin #cpG,#codepan.cpmin .cpmi{display:none}
@media (max-width:720px){#codepan{width:100%!important;max-width:100%}#codepan .cpr{display:none}}
#bCodeP[hidden]{display:none}
#codepan #cpW{flex:1;min-height:0;overflow:auto;margin:0 10px 10px;border:1px solid var(--line);border-radius:6px;background:var(--panel2)}
#codepan #cpW table{width:100%;border-collapse:collapse;font:12px/1.4 'IBM Plex Mono',monospace}
#codepan #cpW th{position:sticky;top:0;background:var(--panel);text-align:left;font:600 11px 'IBM Plex Sans',sans-serif;color:var(--muted);padding:5px 10px;border-bottom:1px solid var(--line)}
#codepan #cpW td{padding:4px 10px;border-bottom:1px solid var(--line)}#codepan #cpW tr:last-child td{border-bottom:0}
#codepan #cpW .wn{font-weight:600}#codepan #cpW .wt{color:var(--muted);font-family:'IBM Plex Sans',sans-serif}
#codepan .wb{display:inline-block;min-width:26px;text-align:center;border-radius:10px;padding:0 8px;background:var(--line);color:var(--muted);font-weight:600}#codepan .wb.on{background:#1a8754;color:#fff}
#codepan .wv{font-weight:600}#codepan #cpW .cpph{padding:8px 10px;margin:0}
#codepan .cprun{font:600 11px 'IBM Plex Mono',monospace;padding:2px 8px;border-radius:10px}#codepan .cprun.on{background:#1a8754;color:#fff}#codepan .cprun.off{background:var(--err);color:#fff}
#codepan.cpmin #cpW{display:none}`;document.head.appendChild(css);
Object.assign(I18N_EXACT,{'Código':'Code','Placa':'Board','Exemplos':'Examples','Letra menor':'Smaller text','Letra maior':'Larger text','Baixar o código':'Download the code','Fechar':'Close','O que dá para usar':'What you can use',
 'Atalhos: Tab recua, Shift+Tab desfaz o recuo, Ctrl+/ comenta as linhas, Ctrl+Z desfaz.':'Shortcuts: Tab indents, Shift+Tab unindents, Ctrl+/ comments lines, Ctrl+Z undoes.',
 'palavra da linguagem':'keyword','tipo':'type','sua variável':'your variable','sua função':'your function','função do Arduino':'Arduino function','constante':'constant','número':'number','texto':'text','comentário':'comment',
 'Código do programa':'Program code','Gráfico dos números que o programa escreve':'Plot of the numbers the program prints','Gráfico':'Plot','Recolher':'Collapse','Enviar para a placa…':'Send to the board…','Fim de linha':'Line ending','Nova linha':'Newline','Sem fim de linha':'No line ending','Nova linha e CR':'Both NL & CR',
 'Arraste para mudar a largura':'Drag to resize','coluna':'column','Simulando: pare a simulação para editar o código.':'Simulating: stop the simulation to edit the code.','Esta placa está sem programa.':'This board has no program.',
 'Clique em Simular para ver aqui o que o programa escreve com Serial.print.':'Click Simulate to see what the program writes with Serial.print here.','O gráfico usa os números escritos com Serial.println (vários na mesma linha: separe com vírgula).':'The plot uses the numbers printed with Serial.println (several on one line: separate them with commas).',
 'valor':'value','Exemplo carregado. O botão Desfazer volta o código anterior.':'Example loaded. The Undo button brings back the previous code.','Exemplo carregado.':'Example loaded.','Abrir o código da placa ou o programa do CLP':'Open the board code or the PLC program','Variáveis ao vivo':'Live variables','tipo e bloco (TON, CTU…)':'type and block (TON, CTU…)','endereço (I, Q, M)':'address (I, Q, M)','número e tempo':'number and time','Partida com selo e temporizador':'Latching start with timer','Simulando: pare a simulação para editar o programa.':'Simulating: stop the simulation to edit the program.','Corrija o erro do programa para ver as variáveis.':'Fix the program error to see the variables.','Escreva o programa (ou escolha um exemplo) para ver as variáveis aqui.':'Write the program (or pick an example) to see the variables here.','entrada':'input','saída':'output','memória':'memory','Nome':'Name','Tipo':'Type','Valor':'Value','Clique em Simular para ver os valores mudando.':'Click Simulate to watch the values change.','O programa ainda não usa variáveis nem endereços.':'The program uses no variables or addresses yet.'});
})();
