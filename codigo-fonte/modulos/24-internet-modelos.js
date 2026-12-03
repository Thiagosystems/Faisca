/* ================= internet simulada (ESP32) e novos modelos prontos =================
   HTTPClient: busca dados em APIs (clima Open-Meteo, hora worldtimeapi, nuvem ThingSpeak, httpbin…)
   com respostas simuladas, sem sair do computador. Só funciona com o Wi-Fi conectado.
   WebServer: o ESP32 vira um site; um navegador simulado abre a página e os links/formulários
   chamam as funções do programa (server.on). */
{
const SV=v=>v&&v.__str!=null?String(v.__str):v==null?'':String(v);
const NET={ts:[],tsN:0,last:null};
const simT=()=>(typeof rt!=='undefined'&&rt&&rt.simT)||0;
const pad=n=>String(n).padStart(2,'0');
function qsOf(u){const o={};const i=u.indexOf('?');if(i<0)return o;for(const p of u.slice(i+1).split('&')){if(!p)continue;const[k,v='']=p.split('=');try{o[decodeURIComponent(k)]=decodeURIComponent(v.replace(/\+/g,' '))}catch(_){o[k]=v}}return o}
function netFetch(url,method,body){const u=SV(url),t=simT(),q=qsOf(u);
 if(/api\.open-meteo\.com/.test(u)){const temp=+(22+6*Math.sin(t/40)).toFixed(1),vento=+(9+4*Math.sin(t/23+1)).toFixed(1),code=temp<19?61:temp<23?3:temp<26?2:0;
  return[200,JSON.stringify({latitude:+(q.latitude||-22.01),longitude:+(q.longitude||-47.89),timezone:'GMT',current_weather:{temperature:temp,windspeed:vento,winddirection:Math.round(180+90*Math.sin(t/31)),weathercode:code,is_day:1,time:new Date().toISOString().slice(0,16)}})]}
 if(/worldtimeapi\.org/.test(u)){const d=new Date(),o=-d.getTimezoneOffset(),sg=o>=0?'+':'-',oh=pad(Math.floor(Math.abs(o)/60)),om=pad(Math.abs(o)%60);
  const iso=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.000000${sg}${oh}:${om}`;
  return[200,JSON.stringify({datetime:iso,day_of_week:d.getDay(),timezone:u.split('/timezone/')[1]||'America/Sao_Paulo',unixtime:Math.floor(d.getTime()/1000),utc_datetime:d.toISOString()})]}
 if(/api\.thingspeak\.com\/update/.test(u)){const f={};for(const k in q)if(/^field\d$/.test(k))f[k]=+q[k];if(!Object.keys(f).length)return[200,'0'];NET.tsN++;NET.ts.push({id:NET.tsN,t:+t.toFixed(1),f});if(NET.ts.length>60)NET.ts.shift();WEB.cloud();return[200,String(NET.tsN)]}
 if(/api\.thingspeak\.com\/channels/.test(u))return[200,JSON.stringify({feeds:NET.ts.slice(-10).map(e=>({entry_id:e.id,...Object.fromEntries(Object.entries(e.f).map(([k,v])=>[k,String(v)]))}))})];
 if(/httpbin\.org\/(get|post|anything)/.test(u))return[200,JSON.stringify({args:q,data:method==='POST'?SV(body):'',origin:'177.12.34.56',url:u})];
 if(/(^|\/\/)(www\.)?(example\.com|google\.com)/.test(u))return[200,'<html><body><h1>Example Domain</h1></body></html>'];
 return[404,'Not Found']}
window.FZNET=netFetch;
/* ---------- HTTPClient ---------- */
MCULIB.HTTPClient=api=>{let url='',body='',code=0;const go=function*(m,b){yield api.sp(.25);const w=api.wifi;if(!w||!w.connected()){code=-1;body='';api.ser&&0;return code}[code,body]=netFetch(url,m,b);return code};
 return{begin:(u)=>{url=SV(u);return 1},addHeader:()=>{},setTimeout:()=>{},setReuse:()=>{},GET:function*(){return yield* go('GET')},POST:function*(b){return yield* go('POST',b)},
  getString:()=>body,getSize:()=>body.length,end:()=>{},errorToString:c=>c===-1?'connection refused':'erro '+c}};
/* ---------- WebServer ---------- */
MCULIB.WebServer=(api,port=80)=>{const srv={api,routes:{},nf:null,q:[],cur:null,resp:null,port};
 return{on:(p,a,b)=>{const f=b||a;srv.routes[SV(p)]=f&&f.__fn},onNotFound:f=>{srv.nf=f&&f.__fn},begin:()=>{WEB.reg(srv)},close:()=>{},stop:()=>{},
  handleClient:function*(){while(srv.q.length){const r=srv.q.shift();srv.cur=r;srv.resp=null;const h=srv.routes[r.path]||srv.nf;if(h)yield* api.callFn(h);if(!srv.resp)srv.resp=h?{code:200,type:'text/plain',body:''}:{code:404,type:'text/plain',body:'404: '+r.path+' não encontrado'};WEB.page(srv,r)}},
  send:(c,t,b)=>{srv.resp={code:c,type:SV(t||'text/plain'),body:SV(b)}},sendHeader:()=>{},
  arg:n=>{const a=srv.cur&&srv.cur.args;if(typeof n==='number')return a?Object.values(a)[n]||'':'';return a&&a[SV(n)]!=null?a[SV(n)]:''},hasArg:n=>srv.cur&&srv.cur.args&&SV(n) in srv.cur.args?1:0,args:()=>srv.cur?Object.keys(srv.cur.args).length:0,uri:()=>srv.cur?srv.cur.path:'/',method:()=>1}};
Object.assign(MCUX,{HTTP_GET:()=>1,HTTP_POST:()=>3,HTTP_ANY:()=>0,HTTP_CODE_OK:()=>200});
for(const t of['HTTPClient','WebServer']){CTY.add(t);LIBC.add(t)}
/* ---------- navegador simulado ---------- */
const WEB={srv:null,closed:false,cloudOn:false,
 reg(srv){this.srv=srv;this.closed=false;this.cloudOn=false;this.req('/')},
 ip(){const w=this.srv&&this.srv.api.wifi;return w&&w.connected()?w.ip:'—'},
 req(path){const s=this.srv;if(!s)return;const p=String(path||'/');const i=p.indexOf('?');s.q.push({path:i<0?p:p.slice(0,i),args:qsOf(p),full:p});this.ui('Carregando…')},
 page(srv,r){const w=srv.api.wifi;if(!w||!w.connected())return this.ui(null,'<p style="font-family:sans-serif;padding:16px">Não foi possível abrir a página: o ESP32 não está conectado ao Wi-Fi.</p>',r.full);
  const R=srv.resp,html=/html/i.test(R.type)?R.body:`<pre style="font:13px monospace;padding:12px;white-space:pre-wrap">${esc(R.body)}</pre>`;this.ui(null,html,r.full,R.code)},
 cloud(){if(this.srv)return;this.cloudOn=true;this.closed=this.closed&&this.cloudOn;const L=NET.ts.slice(-30),ks=[...new Set(L.flatMap(e=>Object.keys(e.f)))].sort();
  let h='<div style="font-family:sans-serif;padding:12px;color:#1d2733"><h3 style="margin:0 0 4px">ThingSpeak · meu canal</h3><p style="margin:0 0 10px;color:#5b6773;font-size:12px">'+NET.tsN+' leituras recebidas</p>';
  for(const k of ks){const v=L.map(e=>e.f[k]).filter(x=>x!=null);if(!v.length)continue;const mn=Math.min(...v),mx=Math.max(...v),W=290,H=110,sx=i=>8+i*(W-16)/Math.max(1,v.length-1),sy=x=>H-12-(mx===mn?.5:(x-mn)/(mx-mn))*(H-28);
   h+=`<div style="border:1px solid #d6dde4;border-radius:8px;margin-bottom:10px;padding:8px"><b style="font-size:13px">${k}</b> <span style="float:right;font-size:13px">${v[v.length-1]}</span><svg width="${W}" height="${H}" style="display:block"><polyline fill="none" stroke="#d62020" stroke-width="2" points="${v.map((x,i)=>sx(i).toFixed(1)+','+sy(x).toFixed(1)).join(' ')}"/>${v.map((x,i)=>`<circle cx="${sx(i).toFixed(1)}" cy="${sy(x).toFixed(1)}" r="2.6" fill="#d62020"/>`).join('')}<text x="4" y="10" font-size="10" fill="#7a8591">${mx}</text><text x="4" y="${H-2}" font-size="10" fill="#7a8591">${mn}</text></svg></div>`}
  this.ui(null,h+'</div>','https://thingspeak.com/channels/meu-canal')},
 ui(status,html,addr,code){if(this.closed){this.pill();return}let el=document.getElementById('webwin');
  if(!el){el=document.createElement('div');el.id='webwin';el.innerHTML=`<div class="wwh"><span class="wwt">${tr('Navegador')}</span><button data-w="r" title="${tr('Recarregar')}" aria-label="${tr('Recarregar')}">↻</button><button data-w="x" title="${tr('Fechar')}" aria-label="${tr('Fechar')}">×</button></div><div class="wwa"></div><iframe sandbox="allow-scripts allow-forms" title="${tr('Página do ESP32')}"></iframe><div class="wws"></div>`;
   document.querySelector('.stage').appendChild(el);el.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;if(b.dataset.w==='x'){this.closed=true;el.remove();this.pill()}else if(b.dataset.w==='r'){if(this.srv)this.req(el.dataset.p||'/');else this.cloud()}})}
  document.getElementById('webpill')?.remove();
  const a=el.querySelector('.wwa'),st=el.querySelector('.wws');
  if(addr!=null){el.dataset.p=addr;a.textContent=/^https?:/.test(addr)?addr:`http://${this.ip()}${addr}`}else if(!a.textContent)a.textContent=`http://${this.ip()}/`;
  if(html!=null){const js=`<scr`+`ipt>document.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var h=a.getAttribute('href');if(h&&h.charAt(0)==='/'){e.preventDefault();parent.postMessage({fz:'web',p:h},'*')}});document.addEventListener('submit',function(e){e.preventDefault();var f=e.target,q=new URLSearchParams(new FormData(f)).toString();parent.postMessage({fz:'web',p:(f.getAttribute('action')||'/')+(q?'?'+q:'')},'*')})</scr`+`ipt>`;
   el.querySelector('iframe').srcdoc=html+js}
  st.textContent=status||(code?`HTTP ${code}`:'')},
 pill(){if(document.getElementById('webpill')||!(this.srv||this.cloudOn)||!SIM())return;const b=document.createElement('button');b.id='webpill';b.textContent=tr('Abrir navegador');document.querySelector('.stage').appendChild(b);b.onclick=()=>{this.closed=false;b.remove();if(this.srv)this.req('/');else this.cloud()}},
 reset(){this.srv=null;this.closed=false;this.cloudOn=false;NET.ts=[];NET.tsN=0;document.getElementById('webwin')?.remove();document.getElementById('webpill')?.remove()}};
window.FZWEB=WEB;
window.addEventListener('message',e=>{const d=e.data;if(d&&d.fz==='web'&&WEB.srv&&SIM())WEB.req(d.p)});
{const _st=stopSim;stopSim=function(){const r=_st.apply(this,arguments);WEB.reset();return r}}
{const _ss=startSim;startSim=function(){WEB.reset();return _ss.apply(this,arguments)}}
{const st=document.createElement('style');st.textContent=`
#webwin{position:absolute;right:12px;top:56px;width:340px;height:420px;max-width:calc(100% - 24px);max-height:calc(100% - 70px);display:flex;flex-direction:column;background:var(--panel);border:1px solid var(--line);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.25);z-index:30;overflow:hidden}
#webwin .wwh{display:flex;align-items:center;gap:6px;padding:6px 8px;border-bottom:1px solid var(--line)}#webwin .wwt{flex:1;font-weight:600;font-size:13px}
#webwin .wwh button{width:26px;height:26px;border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:6px;cursor:pointer;font-size:14px;line-height:1}
#webwin .wwa{margin:6px 8px;padding:5px 9px;border:1px solid var(--line);border-radius:14px;font:12px 'IBM Plex Mono',ui-monospace,monospace;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#webwin iframe{flex:1;border:0;background:#fff;width:100%}#webwin .wws{font-size:11px;color:var(--muted);padding:3px 8px;border-top:1px solid var(--line);min-height:16px}
#webpill{position:absolute;right:12px;top:56px;z-index:30;height:30px;padding:0 12px;border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:15px;cursor:pointer;font-size:12.5px}`;document.head.appendChild(st)}
Object.assign(I18N_EXACT,{'Navegador':'Browser','Recarregar':'Reload','Fechar':'Close','Página do ESP32':'ESP32 page','Abrir navegador':'Open browser'});

/* ================= novos modelos prontos ================= */
/* pino → LED → resistor → GND (na protoboard: LED em cima, resistor embaixo, GND pelo barramento) */
const R=(a,w,k,pin,col,x,y,gnd,mcu='U')=>{a('L'+k,'led',x,y,{col,tag:'LED'+k});a('R'+k,'res',x+60,y+60,{R:220,tag:'R'+k});w(mcu,pin,'L'+k,0);w('L'+k,1,'R'+k,0);w('R'+k,1,mcu,gnd)};
const XG={
 esp_web:{g:'esp',n:'ESP32: servidor web que liga um LED',board:'esp32',code:`// ESP32 vira um site: abra o navegador simulado e clique em Ligar/Desligar.
#include <WiFi.h>
#include <WebServer.h>

const int LED = 23;
const int POT = 34;
WebServer server(80);
bool ligado = false;

String pagina() {
  String h = "<!DOCTYPE html><html><head><meta charset='utf-8'><style>";
  h += "body{font-family:sans-serif;text-align:center;background:#101820;color:#eee;margin:0;padding:18px}";
  h += "a{display:inline-block;margin:6px;padding:12px 22px;border-radius:10px;color:#fff;text-decoration:none;font-weight:bold}";
  h += ".on{background:#2e9e44}.off{background:#c0392b}.att{background:#2f6fc4}";
  h += ".box{background:#1c2733;border-radius:12px;padding:12px;margin-top:14px}</style></head><body>";
  h += "<h2>Painel do ESP32</h2><p>LED: <b>";
  h += ligado ? "LIGADO" : "DESLIGADO";
  h += "</b></p><a class='on' href='/on'>Ligar</a><a class='off' href='/off'>Desligar</a>";
  h += "<div class='box'>Potenciômetro: <b>";
  h += String(analogRead(POT));
  h += "</b> de 4095<br><a class='att' href='/'>Atualizar</a></div></body></html>";
  return h;
}

void inicio()   { server.send(200, "text/html", pagina()); }
void ligar()    { ligado = true;  digitalWrite(LED, HIGH); server.send(200, "text/html", pagina()); }
void desligar() { ligado = false; digitalWrite(LED, LOW);  server.send(200, "text/html", pagina()); }

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  WiFi.begin("MinhaRede", "senha123");
  Serial.print("Conectando ao Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) { delay(300); Serial.print("."); }
  Serial.println();
  Serial.print("Site no ar: http://");
  Serial.println(WiFi.localIP());
  server.on("/", inicio);
  server.on("/on", ligar);
  server.on("/off", desligar);
  server.begin();
}

void loop() {
  server.handleClient();
  delay(2);
}`,build:(a,w)=>{a('U','esp32',380,300,{tag:'U1'});R(a,w,1,15,'verde',560,520,1);a('P','pot',260,540,{R:10000,pos:50,tag:'RP1'});w('P',0,'U',0);w('P',1,'U',1);w('P',2,'U',21)}},
 esp_clima:{g:'esp',n:'ESP32: estação do tempo pela internet',board:'esp32',code:`// Busca o clima na internet (API Open-Meteo) a cada 10 s e mostra no LCD.
// LED azul: frio (abaixo de 20 °C). LED vermelho: calor (acima de 26 °C).
#include <WiFi.h>
#include <HTTPClient.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
const int LED_FRIO = 18, LED_CALOR = 19;
String url = "http://api.open-meteo.com/v1/forecast?latitude=-22.01&longitude=-47.89&current_weather=true";
unsigned long ultima = 0;

float numero(String json, String chave) {
  int i = json.indexOf(chave);
  if (i < 0) return -999;
  i = i + chave.length() + 2;          // pula  ":
  int f = json.indexOf(",", i);
  return json.substring(i, f).toFloat();
}

void atualiza() {
  HTTPClient http;
  http.begin(url);
  int codigo = http.GET();
  if (codigo == 200) {
    String json = http.getString();
    float temp = numero(json, "temperature");
    float vento = numero(json, "windspeed");
    Serial.print("Temperatura: "); Serial.print(temp); Serial.print(" C  Vento: "); Serial.print(vento); Serial.println(" km/h");
    lcd.clear();
    lcd.setCursor(0, 0); lcd.print("Sao Carlos "); lcd.print(temp, 1); lcd.print("C");
    lcd.setCursor(0, 1); lcd.print("Vento "); lcd.print(vento, 1); lcd.print(" km/h");
    digitalWrite(LED_FRIO, temp < 20);
    digitalWrite(LED_CALOR, temp > 26);
  } else {
    lcd.clear(); lcd.print("Erro HTTP "); lcd.print(codigo);
  }
  http.end();
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_FRIO, OUTPUT);
  pinMode(LED_CALOR, OUTPUT);
  lcd.init(); lcd.backlight();
  lcd.print("Conectando...");
  WiFi.begin("MinhaRede", "senha123");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  lcd.clear(); lcd.print("Wi-Fi OK");
  lcd.setCursor(0, 1); lcd.print(WiFi.localIP());
  delay(800);
  atualiza();
  ultima = millis();
}

void loop() {
  if (millis() - ultima > 10000) {
    ultima = millis();
    atualiza();
  }
}`,build:(a,w)=>{a('U','esp32',380,300,{tag:'U1'});a('LCD','lcdi2c',760,180,{tag:'LCD1',cor:'azul'});w('LCD',0,'U',1);w('LCD',1,'U',27);w('LCD',2,'U',13);w('LCD',3,'U',14);R(a,w,1,11,'azul',520,540,1);R(a,w,2,12,'vermelha',700,540,1)}},
 esp_hora:{g:'esp',n:'ESP32: relógio acertado pela internet',board:'esp32',code:`// Pega a data e a hora certas na internet (worldtimeapi.org) e mostra no LCD.
// Acerta de novo a cada minuto; entre um acerto e outro, conta os segundos sozinho.
#include <WiFi.h>
#include <HTTPClient.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
int h = 0, m = 0, s = 0;
String data = "--/--/----";
unsigned long tSeg = 0, tSync = 0;

String dois(int v) {
  if (v < 10) return "0" + String(v);
  return String(v);
}

void sincroniza() {
  HTTPClient http;
  http.begin("http://worldtimeapi.org/api/timezone/America/Sao_Paulo");
  if (http.GET() == 200) {
    String json = http.getString();
    int i = json.indexOf("datetime") + 11;      // "datetime":"2026-12-02T21:14:05
    data = json.substring(i + 8, i + 10) + "/" + json.substring(i + 5, i + 7) + "/" + json.substring(i, i + 4);
    h = json.substring(i + 11, i + 13).toInt();
    m = json.substring(i + 14, i + 16).toInt();
    s = json.substring(i + 17, i + 19).toInt();
    Serial.println("Hora acertada pela internet: " + dois(h) + ":" + dois(m) + ":" + dois(s));
  }
  http.end();
}

void mostra() {
  lcd.setCursor(4, 0); lcd.print(dois(h) + ":" + dois(m) + ":" + dois(s));
  lcd.setCursor(3, 1); lcd.print(data);
}

void setup() {
  Serial.begin(115200);
  lcd.init(); lcd.backlight();
  lcd.print("Conectando...");
  WiFi.begin("MinhaRede", "senha123");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  lcd.clear();
  sincroniza();
  mostra();
  tSeg = millis(); tSync = millis();
}

void loop() {
  if (millis() - tSeg >= 1000) {
    tSeg += 1000;
    s++;
    if (s == 60) { s = 0; m++; }
    if (m == 60) { m = 0; h++; }
    if (h == 24) h = 0;
    mostra();
  }
  if (millis() - tSync > 60000) { tSync = millis(); sincroniza(); }
}`,build:(a,w)=>{a('U','esp32',380,300,{tag:'U1'});a('LCD','lcdi2c',760,180,{tag:'LCD1'});w('LCD',0,'U',1);w('LCD',1,'U',27);w('LCD',2,'U',13);w('LCD',3,'U',14)}},
 esp_nuvem:{g:'esp',n:'ESP32: sensor de luz enviando para a nuvem',board:'esp32',code:`// Lê a luz (LDR) e envia para a nuvem (ThingSpeak) a cada 15 s.
// O gráfico do canal aparece no navegador simulado. O LED azul da placa pisca a cada envio.
#include <WiFi.h>
#include <HTTPClient.h>

const int LDR = 34, LED = 2;
unsigned long ultima = 0;

void envia() {
  int luz = map(analogRead(LDR), 0, 4095, 0, 100);
  HTTPClient http;
  http.begin("http://api.thingspeak.com/update?api_key=MINHA_CHAVE&field1=" + String(luz));
  digitalWrite(LED, HIGH);
  int codigo = http.GET();
  Serial.print("Luz: "); Serial.print(luz); Serial.print(" %  ->  HTTP "); Serial.print(codigo);
  Serial.print("  leitura nº "); Serial.println(http.getString());
  http.end();
  delay(150);
  digitalWrite(LED, LOW);
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  WiFi.begin("MinhaRede", "senha123");
  Serial.print("Conectando");
  while (WiFi.status() != WL_CONNECTED) { delay(300); Serial.print("."); }
  Serial.println(" ok");
  envia();
  ultima = millis();
}

void loop() {
  if (millis() - ultima > 15000) {
    ultima = millis();
    envia();
  }
}`,build:(a,w)=>{a('U','esp32',380,300,{tag:'U1'});a('LDR','ldr',300,560,{lux:60,tag:'LDR1'});a('RB','res',420,580,{R:10000,tag:'R1'});w('LDR',0,'U',0);w('LDR',1,'U',21);w('U',21,'RB',0);w('RB',1,'U',1)}},
 pico_led:{g:'pico',n:'Pico: LED e botão (MicroPython)',board:'pico',code:`# Raspberry Pi Pico em MicroPython.
# O LED da placa (GP25) pisca sozinho; o botão no GP14 liga e desliga o LED vermelho do GP15.
from machine import Pin
import time

led_placa = Pin(25, Pin.OUT)
led = Pin(15, Pin.OUT)
botao = Pin(14, Pin.IN, Pin.PULL_UP)
antes = 1
t = time.ticks_ms()

while True:
    agora = botao.value()
    if antes == 1 and agora == 0:
        led.toggle()
        print('LED vermelho:', 'ligado' if led.value() else 'desligado')
    antes = agora
    if time.ticks_diff(time.ticks_ms(), t) > 500:
        led_placa.toggle()
        t = time.ticks_ms()
    time.sleep_ms(20)
`,build:(a,w)=>{a('U','pico',380,300,{tag:'U1'});R(a,w,1,17,'vermelha',560,520,1);a('B','tact',300,540,{tag:'S1'});w('B',1,'U',16);w('B',3,'U',1)}},
 pico_dimmer:{g:'pico',n:'Pico: dimmer com potenciômetro (ADC + PWM)',board:'pico',code:`# Gire o potenciômetro: o ADC (GP26) lê a posição e o PWM (GP15) muda o brilho do LED.
from machine import Pin, ADC, PWM
import time

pot = ADC(26)
led = PWM(Pin(15))
led.freq(1000)

while True:
    v = pot.read_u16()
    led.duty_u16(v)
    print('brilho:', round(v * 100 / 65535), '%')
    time.sleep(0.2)
`,build:(a,w)=>{a('U','pico',380,300,{tag:'U1'});R(a,w,1,17,'amarela',560,520,1);a('P','pot',280,540,{R:10000,pos:50,tag:'RP1'});w('P',0,'U',1);w('P',1,'U',0);w('P',2,'U',25)}},
 pico_neo:{g:'pico',n:'Pico: anel NeoPixel arco-íris',board:'pico',code:`# Anel de 12 NeoPixels no GP16 girando as cores do arco-íris.
from machine import Pin
import neopixel, time

N = 12
anel = neopixel.NeoPixel(Pin(16), N)

def roda(p):
    p = p % 256
    if p < 85:
        return (255 - p * 3, p * 3, 0)
    if p < 170:
        p -= 85
        return (0, 255 - p * 3, p * 3)
    p -= 170
    return (p * 3, 0, 255 - p * 3)

passo = 0
while True:
    for i in range(N):
        anel[i] = roda(i * 256 // N + passo)
    anel.write()
    passo = (passo + 8) % 256
    time.sleep_ms(50)
`,build:(a,w)=>{a('U','pico',380,300,{tag:'U1'});a('NP','neopx',560,560,{shape:'ring',n:12,tag:'NP1'});w('NP',0,'U',31);w('NP',1,'U',1);w('NP',2,'U',18)}},
 ard_senha:{g:'ard',n:'Fechadura com senha (teclado, servo e LCD)',board:'plc',code:`// Digite a senha no teclado e aperte # para abrir. * apaga.
// Senha certa: servo gira (porta abre) e o LED verde acende. Errada: LED vermelho.
#include <Keypad.h>
#include <Servo.h>
#include <LiquidCrystal_I2C.h>

const byte L = 4, C = 4;
char teclas[L][C] = {
  {'1','2','3','A'},
  {'4','5','6','B'},
  {'7','8','9','C'},
  {'*','0','#','D'}
};
byte pinosL[L] = {9, 8, 7, 6};
byte pinosC[C] = {5, 4, 3, 2};
Keypad teclado = Keypad(makeKeymap(teclas), pinosL, pinosC, L, C);
LiquidCrystal_I2C lcd(0x27, 16, 2);
Servo porta;
const int VERDE = 12, VERMELHO = 13;
String senha = "1234";
String digitado = "";

void tela() {
  lcd.clear();
  lcd.print("Senha:");
  lcd.setCursor(0, 1);
  for (int i = 0; i < digitado.length(); i++) lcd.print("*");
}

void setup() {
  pinMode(VERDE, OUTPUT);
  pinMode(VERMELHO, OUTPUT);
  porta.attach(10);
  porta.write(0);
  lcd.init(); lcd.backlight();
  tela();
}

void loop() {
  char t = teclado.getKey();
  if (!t) return;
  if (t == '*') { digitado = ""; tela(); return; }
  if (t == '#') {
    lcd.clear();
    if (digitado == senha) {
      lcd.print("Acesso liberado");
      digitalWrite(VERDE, HIGH);
      porta.write(90);
      delay(3000);
      porta.write(0);
      digitalWrite(VERDE, LOW);
    } else {
      lcd.print("Senha errada!");
      digitalWrite(VERMELHO, HIGH);
      delay(1500);
      digitalWrite(VERMELHO, LOW);
    }
    digitado = "";
    tela();
    return;
  }
  if (digitado.length() < 8) { digitado += t; tela(); }
}`,build:(a,w)=>{a('U','plc',360,320,{m:'ard',tag:'ARD1'});a('KP','kp4',120,560,{tag:'KP1'});[9,8,7,6,5,4,3,2].forEach((p,i)=>w('KP',i,'U',p));
  a('SV','servo',700,560,{tag:'M1'});w('SV',0,'U',1);w('SV',1,'U',0);w('SV',2,'U',10);a('LCD','lcdi2c',760,180,{tag:'LCD1'});w('LCD',0,'U',1);w('LCD',1,'U',0);w('LCD',2,'U',18);w('LCD',3,'U',19);R(a,w,1,12,'verde',520,640,1);R(a,w,2,13,'vermelha',680,640,1)}},
 ard_luz:{g:'ard',n:'Medidor de luz com barra de LEDs',board:'plc',code:`// O LDR mede a luz (A0). Quanto mais luz, mais LEDs acendem na barra.
const int LEDS[5] = {12, 11, 10, 9, 8};

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 5; i++) pinMode(LEDS[i], OUTPUT);
}

void loop() {
  int luz = analogRead(A0);
  int n = map(luz, 0, 1023, 0, 6);
  if (n > 5) n = 5;
  for (int i = 0; i < 5; i++) digitalWrite(LEDS[i], i < n);
  Serial.print("Luz: ");
  Serial.println(luz);
  delay(100);
}`,build:(a,w)=>{a('U','plc',360,320,{m:'ard',tag:'ARD1'});a('LDR','ldr',200,560,{lux:50,tag:'LDR1'});a('RB','res',260,640,{R:10000,tag:'R0'});w('LDR',1,'U',0);w('LDR',0,'U',14);w('U',14,'RB',1);w('RB',0,'U',1);
  ['verde','verde','amarela','amarela','vermelha'].forEach((col,i)=>R(a,w,i+1,12-i,col,420+i*90,560+((i%2)*80),1))}},
 ard_jogo:{g:'ard',n:'Jogo Corrida Espacial (LCD 20×4 e joystick)',board:'plc',pbManual:1,code:null,build:null}
};
/* o jogo usa o mesmo circuito do arquivo Corrida-Espacial.fais, já montado na protoboard sem fios cruzados */
XG.ard_jogo.code=`// CORRIDA ESPACIAL - Faisca
// Pilote a nave (>) pelo campo de asteroides (*) e pegue as moedas ($).
// Joystick: CIMA/BAIXO mexe a nave, DIREITA = turbo, ESQUERDA = pausa.
// Potenciometro: velocidade inicial. LEDs verde/amarelo/vermelho = vidas, azul = moeda.
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 20, 4);

const int CIMA = 11, BAIXO = 10, ESQ = 9, DIR = 8, BUZ = 12;
const int LED_VERDE = 7, LED_AMARELO = 6, LED_VERMELHO = 5, LED_AZUL = 4;
const int N = 8;

int ox[N]; int oy[N]; int ot[N];   // ot: 0 vazio, 1 asteroide, 2 moeda
int naveY = 1;
int vidas = 3;
long pontos = 0;
int nivel = 1;
int estado = 0;                     // 0 tela inicial, 1 jogando, 2 pausa, 3 fim
unsigned long tPasso = 0, tMov = 0, tAzul = 0, tPisca = 0;
bool piscaNave = false;

void mostraVidas() {
  digitalWrite(LED_VERDE, vidas >= 3);
  digitalWrite(LED_AMARELO, vidas >= 2);
  digitalWrite(LED_VERMELHO, vidas >= 1);
}

void limpaObstaculos() {
  for (int i = 0; i < N; i++) ot[i] = 0;
}

void telaInicial() {
  lcd.clear();
  lcd.setCursor(2, 0); lcd.print("CORRIDA ESPACIAL");
  lcd.setCursor(0, 1); lcd.print("Cima/baixo: mover");
  lcd.setCursor(0, 2); lcd.print("Direita: turbo");
  lcd.setCursor(0, 3); lcd.print(">> DIREITA p/ jogar");
}

void novoJogo() {
  vidas = 3; pontos = 0; nivel = 1; naveY = 1;
  limpaObstaculos();
  mostraVidas();
  digitalWrite(LED_AZUL, LOW);
  lcd.clear();
  estado = 1;
  tone(BUZ, 880, 120);
}

void criaObstaculo() {
  for (int i = 0; i < N; i++) {
    if (ot[i] == 0) {
      ox[i] = 15;
      oy[i] = random(0, 4);
      if (random(0, 6) == 0) ot[i] = 2; else ot[i] = 1;
      return;
    }
  }
}

void desenha() {
  for (int y = 0; y < 4; y++) {
    String linha = "";
    for (int x = 0; x < 16; x++) {
      char c = ' ';
      if (x == 1 && y == naveY && !piscaNave) c = '>';
      for (int i = 0; i < N; i++) {
        if (ot[i] != 0 && ox[i] == x && oy[i] == y) {
          if (ot[i] == 1) c = '*'; else c = '$';
        }
      }
      linha += c;
    }
    lcd.setCursor(0, y);
    lcd.print(linha);
  }
  lcd.setCursor(16, 0); lcd.print("|PTS");
  lcd.setCursor(16, 1); lcd.print("|");
  if (pontos < 100) lcd.print(" ");
  if (pontos < 10) lcd.print(" ");
  lcd.print(pontos);
  lcd.setCursor(16, 2); lcd.print("|NV");
  lcd.print(nivel);
  lcd.setCursor(16, 3); lcd.print("|V:");
  lcd.print(vidas);
}

void fimDeJogo() {
  estado = 3;
  lcd.clear();
  lcd.setCursor(4, 0); lcd.print("FIM DE JOGO");
  lcd.setCursor(3, 1); lcd.print("Pontos: ");
  lcd.print(pontos);
  lcd.setCursor(3, 2); lcd.print("Nivel: ");
  lcd.print(nivel);
  lcd.setCursor(0, 3); lcd.print(">> DIREITA p/ jogar");
  tone(BUZ, 220, 600);
}

void passo() {
  // move os obstaculos e confere batidas
  for (int i = 0; i < N; i++) {
    if (ot[i] == 0) continue;
    ox[i]--;
    if (ox[i] < 0) { ot[i] = 0; continue; }
    if (ox[i] == 1 && oy[i] == naveY) {
      if (ot[i] == 1) {
        vidas--;
        mostraVidas();
        tone(BUZ, 150, 250);
        Serial.println("Bateu! Vidas: " + String(vidas));
        tPisca = millis();
        if (vidas <= 0) { fimDeJogo(); return; }
      } else {
        pontos += 10;
        digitalWrite(LED_AZUL, HIGH);
        tAzul = millis();
        tone(BUZ, 1568, 80);
      }
      ot[i] = 0;
    }
  }
  if (random(0, 10) < 3 + nivel) criaObstaculo();
  pontos++;
  nivel = 1 + pontos / 40;
  if (nivel > 6) nivel = 6;
}

void setup() {
  Serial.begin(9600);
  pinMode(CIMA, INPUT_PULLUP);
  pinMode(BAIXO, INPUT_PULLUP);
  pinMode(ESQ, INPUT_PULLUP);
  pinMode(DIR, INPUT_PULLUP);
  pinMode(BUZ, OUTPUT);
  pinMode(LED_VERDE, OUTPUT);
  pinMode(LED_AMARELO, OUTPUT);
  pinMode(LED_VERMELHO, OUTPUT);
  pinMode(LED_AZUL, OUTPUT);
  lcd.init();
  lcd.backlight();
  randomSeed(analogRead(A1));
  telaInicial();
  mostraVidas();
}

void loop() {
  unsigned long agora = millis();
  bool cima = digitalRead(CIMA) == LOW;
  bool baixo = digitalRead(BAIXO) == LOW;
  bool esq = digitalRead(ESQ) == LOW;
  bool dir = digitalRead(DIR) == LOW;

  if (estado == 0 || estado == 3) {
    if (dir) { novoJogo(); delay(300); }
    return;
  }
  if (estado == 2) {
    if (dir) { estado = 1; lcd.clear(); delay(200); }
    return;
  }
  if (esq) {
    estado = 2;
    lcd.setCursor(4, 1); lcd.print("  PAUSA  ");
    lcd.setCursor(1, 2); lcd.print("DIREITA: voltar");
    delay(300);
    return;
  }

  // nave
  if (agora - tMov > 140) {
    if (cima && naveY > 0) { naveY--; tMov = agora; }
    if (baixo && naveY < 3) { naveY++; tMov = agora; }
  }

  // velocidade: potenciometro + nivel; turbo com DIREITA
  int base = map(analogRead(A0), 0, 1023, 600, 200);
  int periodo = base - nivel * 25;
  if (dir) periodo = periodo / 2;
  if (periodo < 90) periodo = 90;

  if (agora - tPasso > periodo) {
    tPasso = agora;
    passo();
    if (estado != 1) return;
  }
  piscaNave = (agora - tPisca < 600) && ((agora / 100) % 2 == 0);
  if (agora - tAzul > 200) digitalWrite(LED_AZUL, LOW);
  desenha();
  delay(30);
}`;
XG.ard_jogo.build=(a,w)=>{a('U','plc',600,460,{m:'ard',tag:'ARD1'});a('LCD','lcdi2c',1260,200,{look:'2004',cor:'azul',tag:'LCD1'});a('J','joyd',220,200,{tag:'JOY1'});a('P','pot',220,620,{R:10000,tag:'RP1'});a('BZ','piezo',1000,760,{tag:'BZ1'});
 const cols=['verde','amarela','vermelha','azul'];cols.forEach((k,i)=>{a('L'+i,'led',1000+i*140,560,{col:k,tag:'LED'+(i+1)});a('R'+i,'res',1060+i*140,680,{R:220,tag:'R'+(i+1)})});
 w('LCD',0,'U',1);w('LCD',1,'U',0);w('LCD',2,'U',18);w('LCD',3,'U',19);w('J',0,'U',1);w('J',1,'U',11);w('J',2,'U',10);w('J',3,'U',9);w('J',4,'U',8);w('P',0,'U',0);w('P',1,'U',1);w('P',2,'U',14);w('BZ',0,'U',12);w('BZ',1,'U',1);
 [7,6,5,4].forEach((pin,i)=>{w('U',pin,'L'+i,0);w('L'+i,1,'R'+i,0);w('R'+i,1,'U',1)})};
/* montagem do jogo na protoboard (fios sem cruzar) */
function jogoPB(){const T=t=>S.comps.find(c=>c.tag===t);const ard=T('ARD1'),lcd=T('LCD1'),joy=T('JOY1'),pot=T('RP1'),pz=T('BZ1'),L=[1,2,3,4].map(i=>T('LED'+i)),Rr=[1,2,3,4].map(i=>T('R'+i));
 S.pb={on:true,bds:[{id:'pb1',k:'full',x:0,y:0,sh:1}],w:[],vis:[1]};delete S.nopb;const P=(c,col,row)=>{c.pbx=col*10;c.pby=row*10;c.pbr=0};
 P(pot,5,11);P(pz,12,11);P(lcd,24,4);P(joy,30,11);const B=[38,44,50,56];L.forEach((l,i)=>P(l,B[i],11));Rr.forEach((r,i)=>P(r,B[i]+1,13));ard.pbx=250;ard.pby=300;ard.pbr=0;
 const h=(x,y)=>({bd:'pb1',hx:x,hy:y}),A=t=>({c:ard.id,t});let n=1;const J=(a,b,col,p)=>{const w={id:'pw'+(n++),a,b,col};if(p)w.p=p;S.pb.w.push(w)};
 for(const c of[7,15,24,30,...B.map(b=>b+5)])J(h(c,c===24?8:15),h(c,17),'preto');J(h(5,15),h(5,18),'vermelho');J(h(25,8),h(25,18),'vermelho');
 J(h(3,18),A(0),'vermelho',[[-15,180],[-15,520],[400,520]]);J(h(3,17),A(1),'preto',[[-25,170],[-25,530],[410,530]]);J(h(6,12),A(14),'ciano',[[-35,120],[-35,540],[450,540]]);
 J(h(26,6),A(18),'roxo',[[-45,60],[-45,550],[490,550]]);J(h(27,5),A(19),'rosa',[[-55,50],[-55,560],[500,560]]);
 const pinX=k=>250+10*(k>=8?26-k:27-k);for(const[col,pin,lv,cr]of[[12,12,290,'laranja'],[31,11,280,'branco'],[32,10,270,'cinza'],[33,9,260,'roxo'],[34,8,250,'rosa'],[38,7,240,'verde'],[44,6,230,'amarelo'],[50,5,230,'marrom'],[56,4,240,'azul']])J(h(col,15),A(pin),cr,[[col*10,lv],[pinX(pin),lv]]);
 S.seq=Math.max(S.seq||1,n+500)}
const GN={ard:'Mais projetos com Arduino',esp:'Projetos com ESP32 (internet)',pico:'Projetos com Raspberry Pi Pico'};
for(const k in XG){const g=XG[k];window.mkTpl(k,(a,w,j,tx)=>{tx('T1',120,-20,g.n.toUpperCase());tx('N1',120,5,g.board==='plc'?'Projeto pronto: veja a montagem no botão Protoboard e o programa em "Código C++…" (selecione o Arduino).':g.board==='pico'?'Projeto pronto: selecione o Pico para ver o programa em MicroPython. Veja a montagem no botão Protoboard.':'Projeto pronto: selecione o ESP32 para ver o programa. Clique em Simular: o Wi-Fi e a internet são simulados.');g.build(a,w);const m=S.comps.find(c=>isMCU(c));if(m)m.code=g.code;S.pb={on:true,bds:[{id:'pb1',k:'full',x:0,y:0,sh:1}],w:[],vis:[1]}})}
{const _lt=loadTpl;loadTpl=function(k,noHist){const r=_lt(k,noHist);const g=XG[k];if(g&&S.pb){delete S.nopb;try{if(g.pbManual)jogoPB();else pbAutoMount(true)}catch(e){console.error(e)}commit()}return r}}
{const sEl=document.getElementById('bTpl');if(sEl)for(const gk of['esp','pico','ard']){const og=document.createElement('optgroup');og.label=GN[gk];for(const k in XG)if(XG[k].g===gk){const o=document.createElement('option');o.value=k;o.textContent=XG[k].n;og.appendChild(o)}sEl.appendChild(og)}}
Object.assign(I18N_EXACT,{'Mais projetos com Arduino':'More Arduino projects','Projetos com ESP32 (internet)':'ESP32 projects (internet)','Projetos com Raspberry Pi Pico':'Raspberry Pi Pico projects',
 'Projeto pronto: selecione o Pico para ver o programa em MicroPython. Veja a montagem no botão Protoboard.':'Ready project: select the Pico to see the MicroPython program. See the assembly with the Breadboard button.',
 'Projeto pronto: selecione o ESP32 para ver o programa. Clique em Simular: o Wi-Fi e a internet são simulados.':'Ready project: select the ESP32 to see the program. Click Simulate: Wi-Fi and the internet are simulated.'});
for(const k in XG)I18N_EXACT[XG[k].n.toUpperCase()]=XG[k].n.toUpperCase();

/* ================= montagem organizada na protoboard (sem fios cruzados) =================
   A placa (Arduino, ESP32 ou Pico) fica fora da protoboard, embaixo dela, com o conector virado
   para cima: cada fio sobe reto (ou em degrau) até a coluna da peça. Alimentação pelos barramentos
   de baixo (17 = GND, 18 = + ), LED em cima e resistor embaixo na mesma coluna. */
function layPB(L){const T=t=>S.comps.find(c=>c.tag===t);const M=S.comps.find(c=>isMCU(c)||c.type==='plc');
 S.pb={on:true,bds:[{id:'pb1',k:'full',x:0,y:0,sh:1}],w:[],vis:[1]};delete S.nopb;
 M.pbx=L.mcu[0];M.pby=L.mcu[1];M.pbr=0;
 for(const t in L.at){const c=T(t);if(!c){console.warn('layPB: sem',t);continue}const p0=pkgOf(c).pins[0];c.pbx=L.at[t][0]*10-p0[0]*10;c.pby=L.at[t][1]*10-p0[1]*10;c.pbr=0}
 for(const c of S.comps)if(c!==M&&pbVis(c)&&!(c.tag in L.at)&&!['note','junction'].includes(c.type))c.pbx=undefined;
 const gap=BRD[M.type]?BRD[M.type].gap*10:0;
 const mEnd=sp=>{const m=/^m([tb]?)\s*(\d+)$/.exec(sp);if(!m)return null;if(!m[1])return{c:M.id,t:+m[2]};const x=M.pbx+(+m[2])*10,y=M.pby+(m[1]==='b'?gap:0);const n=termsOf(M).length;for(let t=0;t<n;t++){const q=pbPin(M,t);if(q&&Math.abs(q.x-x)<.5&&Math.abs(q.y-y)<.5)return{c:M.id,t}}console.warn('layPB: pino',sp);return null};
 const end=sp=>{const h=/^h\s*(\d+)\s*,\s*(\d+)$/.exec(sp);return h?{bd:'pb1',hx:+h[1],hy:+h[2]}:mEnd(sp)};
 const pos=e=>e.bd?{x:e.hx*10,y:e.hy*10}:pbPin(byId(e.c),e.t);
 let n=1;const J=(a,b,col,p)=>{const A=end(a),B=end(b);if(!A||!B)return;const w={id:'pw'+(n++),a:A,b:B,col};if(p&&p.length)w.p=p;S.pb.w.push(w)};
 for(const[a,b,col,p]of L.j||[])J(a,b,col,p);
 /* fios em degrau: quem vai para a direita sobe mais cedo da esquerda para a direita; quem vai para a esquerda, ao contrário */
 const st=(L.st||[]).map(([m,hole,col])=>{const A=end(m),B=end(hole),pa=pos(A),pb=pos(B);return{m,hole,col,xa:pa.x,xb:pb.x}});
 const [y0,dy]=L.lv||[215,12];const rt_=st.filter(o=>o.xb>o.xa).sort((a,b)=>a.xa-b.xa),lf=st.filter(o=>o.xb<o.xa).sort((a,b)=>b.xa-a.xa);
 rt_.forEach((o,i)=>o.y=y0+i*dy);lf.forEach((o,i)=>o.y=y0+i*dy);
 for(const o of st)J(o.m,o.hole,o.col,o.y==null?null:[[o.xa,o.y],[o.xb,o.y]]);
 S.seq=Math.max(S.seq||1,n+500)}
const LEDU=(a,lr='h',tagL,tagR)=>({[tagL]:[a,11],[tagR]:[a+1,13]});
const LAY={
 esp_web:{mcu:[30,240],at:{LED1:[17,11],R1:[18,13],RP1:[25,11]},
  j:[['mt0','h3,18','vermelho'],['mt1','h4,17','preto'],['h22,15','h22,17','preto'],['h25,15','h25,18','vermelho'],['h27,15','h27,17','preto'],['mb11','h26,15','roxo',[[140,345],[260,345]]]],
  st:[['mt14','h17,15','verde']]},
 esp_clima:{mcu:[80,280],at:{LCD1:[27,4],LED1:[10,11],R1:[11,13],LED2:[19,11],R2:[20,13]},
  j:[['mt1','h9,17','preto'],['mb0','h4,18','vermelho',[[80,385],[40,385]]],['h27,8','h27,17','preto'],['h28,8','h28,18','vermelho'],['h15,15','h15,17','preto'],['h24,15','h24,17','preto']],
  st:[['mt8','h10,15','azul'],['mt9','h19,15','laranja'],['mt10','h29,8','amarelo'],['mt13','h30,8','verde']],lv:[220,14]},
 esp_hora:{mcu:[80,280],at:{LCD1:[27,4]},
  j:[['mt1','h9,17','preto'],['mb0','h4,18','vermelho',[[80,385],[40,385]]],['h27,8','h27,17','preto'],['h28,8','h28,18','vermelho']],
  st:[['mt10','h29,8','amarelo'],['mt13','h30,8','verde']],lv:[225,16]},
 esp_nuvem:{mcu:[30,240],at:{LDR1:[22,11],R1:[23,13]},
  j:[['mt0','h3,18','vermelho'],['mt1','h4,17','preto'],['h22,15','h22,18','vermelho'],['h27,15','h27,17','preto'],['mb11','h23,15','amarelo',[[140,345],[230,345]]]]},
 pico_led:{mcu:[40,240],at:{S1:[22,8],LED1:[26,11],R1:[27,13]},
  j:[['mt17','h21,17','preto'],['mt18','h22,15','azul'],['h24,15','h24,17','preto'],['h31,15','h31,17','preto']],
  st:[['mt19','h26,15','laranja']]},
 pico_dimmer:{mcu:[40,240],at:{LED1:[23,11],R1:[24,13],RP1:[30,11]},
  j:[['mt17','h21,17','preto'],['mt19','h23,15','laranja'],['h28,15','h28,17','preto'],['h30,15','h30,17','preto'],['mb9','h31,15','verde',[[130,320],[310,320]]],['mb4','h32,15','vermelho',[[80,330],[320,330]]]]},
 pico_neo:{mcu:[60,240],at:{NP1:[27,11]},
  j:[['mt7','h13,17','preto'],['h27,15','h27,18','vermelho'],['h28,15','h28,17','preto'],['mb0','h3,18','vermelho',[[60,320],[30,320]]],['mb19','h29,15','verde',[[250,320],[290,320]]]]},
 ard_luz:{mcu:[120,270],at:{LDR1:[8,11],R0:[4,13],LED1:[26,11],R1:[27,13],LED2:[32,11],R2:[33,13],LED3:[38,11],R3:[39,13],LED4:[44,11],R4:[45,13],LED5:[50,11],R5:[51,13]},
  j:[['m25','h24,17','preto'],['h4,15','h4,17','preto'],['h31,15','h31,17','preto'],['h37,15','h37,17','preto'],['h43,15','h43,17','preto'],['h49,15','h49,17','preto'],['h55,15','h55,17','preto'],
   ['m14','h8,15','amarelo',[[320,500],[80,500]]],['m0','h9,15','vermelho',[[270,485],[90,485]]]],
  st:[['m12','h26,15','verde'],['m11','h32,15','verde'],['m10','h38,15','amarelo'],['m9','h44,15','amarelo'],['m8','h50,15','laranja']],lv:[215,12]},
 ard_senha:{mcu:[270,300],at:{LCD1:[21,4],LED1:[32,11],R1:[33,13],LED2:[26,11],R2:[27,13],M1:[41,11],KP1:[53,11]},
  j:[['h3,18','m0','vermelho',[[-15,180],[-15,520],[420,520]]],['h3,17','m1','preto',[[-25,170],[-25,530],[430,530]]],['h23,6','m18','roxo',[[-35,60],[-35,540],[510,540]]],['h24,5','m19','rosa',[[-45,50],[-45,550],[520,550]]],
   ['h21,8','h21,17','preto'],['h22,8','h22,18','vermelho'],['h31,15','h31,17','preto'],['h37,15','h37,17','preto'],['h41,15','h41,17','preto'],['h42,15','h42,18','vermelho']],
  st:[['m13','h26,15','vermelho'],['m12','h32,15','verde'],['m10','h43,15','laranja'],['m9','h53,15','branco'],['m8','h54,15','cinza'],['m7','h55,15','roxo'],['m6','h56,15','rosa'],['m5','h57,15','azul'],['m4','h58,15','verde'],['m3','h59,15','amarelo'],['m2','h60,15','laranja']],lv:[210,9]},
 ard_semaforo:{mcu:[120,280],at:{D1:[26,11],R1:[27,13],D2:[32,11],R2:[33,13],D3:[38,11],R3:[39,13],S1:[46,8]},
  j:[['m25','h24,17','preto'],['h31,15','h31,17','preto'],['h37,15','h37,17','preto'],['h43,15','h43,17','preto'],['h48,15','h48,17','preto']],
  st:[['m11','h26,15','vermelho'],['m10','h32,15','amarelo'],['m9','h38,15','verde'],['m2','h46,15','azul']],lv:[215,14]},
 ard_alarme:{mcu:[120,280],at:{D1:[25,11],R1:[26,13],H1:[33,11],U1:[38,11]},
  j:[['m25','h24,17','preto'],['h30,15','h30,17','preto'],['h36,15','h36,17','preto'],['h39,15','h39,18','vermelho'],['h40,15','h40,17','preto'],['m0','h9,18','vermelho',[[270,495],[90,495]]]],
  st:[['m13','h25,15','vermelho'],['m8','h33,15','laranja'],['m2','h38,15','azul']],lv:[215,14]},
 ard_termo:{mcu:[250,240],at:{U1:[5,11],LCD1:[21,4]},
  j:[['h3,18','m0','vermelho',[[-15,180],[-15,460],[400,460]]],['m25','h37,17','preto'],['h5,15','h5,18','vermelho'],['h7,15','h7,17','preto'],['h6,12','m14','ciano',[[-25,120],[-25,470],[450,470]]],
   ['h21,8','h21,17','preto'],['h22,8','h22,18','vermelho'],['h23,6','m18','roxo',[[-35,60],[-35,480],[490,480]]],['h24,5','m19','rosa',[[-45,50],[-45,490],[500,490]]]]},
 ard_servo:{mcu:[250,240],at:{RP1:[5,11],M1:[40,11]},
  j:[['h3,18','m0','vermelho',[[-15,180],[-15,460],[400,460]]],['m25','h37,17','preto'],['h5,15','h5,18','vermelho'],['h7,15','h7,17','preto'],['h6,12','m14','ciano',[[-25,120],[-25,470],[450,470]]],
   ['h40,15','h40,17','preto'],['h41,15','h41,18','vermelho']],
  st:[['m9','h42,15','laranja']]},
 ard_distancia:{mcu:[120,280],at:{H1:[30,11],U1:[37,11]},
  j:[['m25','h24,17','preto'],['h33,15','h33,17','preto'],['h37,15','h37,18','vermelho'],['h40,15','h40,17','preto'],['m0','h9,18','vermelho',[[270,495],[90,495]]]],
  st:[['m8','h30,15','laranja'],['m7','h38,15','verde'],['m6','h39,15','azul']],lv:[215,14]},
 ard_contador:{mcu:[120,280],at:{S1:[35,8],DS1:[43,11]},
  j:[['m25','h24,17','preto'],['h37,15','h37,17','preto'],['h45,15','h45,18','vermelho'],['h46,15','h46,17','preto'],['m0','h9,18','vermelho',[[270,495],[90,495]]]],
  st:[['m4','h35,15','azul'],['m3','h43,15','amarelo'],['m2','h44,15','verde']],lv:[215,14]},
 ard_arcoiris:{mcu:[120,280],at:{NP1:[33,11]},
  j:[['m25','h24,17','preto'],['h33,15','h33,18','vermelho'],['h34,15','h34,17','preto'],['m0','h9,18','vermelho',[[270,495],[90,495]]]],
  st:[['m6','h35,15','verde']]}
};
/* projetos antigos com Arduino: LED antes do resistor (para a montagem organizada) e o contador com CLK no D3 */
if(typeof GAL!=='undefined'){
 GAL.ard_semaforo.build=(a,w)=>{a('ARD','plc',360,320,{m:'ard',tag:'ARD1'});[[11,'vermelha',300],[10,'amarela',380],[9,'verde',460]].forEach(([pin,col,x],i)=>{a('L'+i,'led',x,500,{col,tag:'D'+(i+1)});a('R'+i,'res',x+40,620,{R:220,tag:'R'+(i+1)});w('ARD',pin,'L'+i,0);w('L'+i,1,'R'+i,0);w('R'+i,1,'ARD',1)});a('S1','tact',620,500,{tag:'S1'});w('ARD',2,'S1',1);w('S1',3,'ARD',1)};
 GAL.ard_alarme.build=(a,w)=>{a('ARD','plc',360,320,{m:'ard',tag:'ARD1'});a('PIR','pir',260,520,{tag:'U1'});w('PIR',0,'ARD',2);w('PIR',1,'ARD',0);w('PIR',2,'ARD',1);a('BZ','piezo',420,520,{tag:'H1'});w('ARD',8,'BZ',0);w('BZ',1,'ARD',1);a('L1','led',540,500,{col:'vermelha',tag:'D1'});a('R1','res',600,620,{R:220,tag:'R1'});w('ARD',13,'L1',0);w('L1',1,'R1',0);w('R1',1,'ARD',1)};
 GAL.ard_contador.build=(a,w)=>{a('ARD','plc',360,320,{m:'ard',tag:'ARD1'});a('TM','tm1637',300,540,{tag:'DS1'});w('TM',0,'ARD',3);w('TM',1,'ARD',2);w('TM',2,'ARD',0);w('TM',3,'ARD',1);a('S1','tact',560,520,{tag:'S1'});w('ARD',4,'S1',1);w('S1',3,'ARD',1)};
 GAL.ard_contador.code=GAL.ard_contador.code.replace('TM1637Display tela(2, 3);','TM1637Display tela(3, 2);   // CLK no D3, DIO no D2');
}
{const _lt=loadTpl;loadTpl=function(k,noHist){const r=_lt(k,noHist);const L=LAY[k];if(L&&S.pb){try{layPB(L)}catch(e){console.error(e)}commit();requestAnimationFrame(()=>{try{if(pbOn())pbFit()}catch(_){}})}return r}}
window.FZLAY=LAY;
/* ---------- modelos prontos organizados por categoria ---------- */
{const sEl=document.getElementById('bTpl');if(sEl){
 const CAT=[['Comandos elétricos (motores)',['direta','rev','revx','yd','yd24']],['Pneumática',['pneu']],['CLP',['clp','clpa','clpst','graf']],
  ['Eletrônica',['eletr','log','555','595','onda','aop']],['Instrumentos de medição',['555k','osc']],
  ['Arduino',['ard','ardcpp','ard_semaforo','ard_alarme','ard_termo','ard_servo','ard_distancia','ard_contador','ard_arcoiris','ard_senha','ard_luz','ard_jogo']],
  ['ESP32 (internet)',['esp_web','esp_clima','esp_hora','esp_nuvem']],['Raspberry Pi Pico',['pico_led','pico_dimmer','pico_neo']]];
 const opts=new Map();for(const o of [...sEl.querySelectorAll('option')])if(o.value)opts.set(o.value,o);
 const first=sEl.querySelector('option:not([value]),option[value=""]');sEl.querySelectorAll('optgroup').forEach(g=>g.remove());
 const used=new Set();for(const[lab,ks]of CAT){const og=document.createElement('optgroup');og.label=lab;for(const k of ks){const o=opts.get(k);if(o){og.appendChild(o);used.add(k)}}if(og.children.length)sEl.appendChild(og)}
 const rest=[...opts.keys()].filter(k=>!used.has(k));if(rest.length){const og=document.createElement('optgroup');og.label='Outros';rest.forEach(k=>og.appendChild(opts.get(k)));sEl.appendChild(og)}
 if(first)sEl.insertBefore(first,sEl.firstChild)}
 Object.assign(I18N_EXACT,{'Comandos elétricos (motores)':'Electrical controls (motors)','Pneumática':'Pneumatics','Eletrônica':'Electronics','Instrumentos de medição':'Measuring instruments','ESP32 (internet)':'ESP32 (internet)','Raspberry Pi Pico':'Raspberry Pi Pico','Outros':'Other'})}
window.FZXG=XG;
}
