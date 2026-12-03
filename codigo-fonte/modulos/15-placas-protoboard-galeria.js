/* ================= placas novas na protoboard + galeria de projetos com Arduino ================= */
/* ---------- desenho das placas na protoboard ---------- */
function brdPins(k,c){const b=BRD[k],N=brdLogic(k);const pos={};b.top.forEach((n,i)=>{if(!(n in pos))pos[n]=[i,0]});b.bot.forEach((n,i)=>{if(!(n in pos))pos[n]=[i,b.gap]});
 const pins=N.map(n=>pos[n]),used=new Set(pins.map(q=>q+''));const dum=[];b.top.forEach((n,i)=>{const q=[i,0];if(!used.has(q+''))dum.push(q)});b.bot.forEach((n,i)=>{const q=[i,b.gap];if(!used.has(q+''))dum.push(q)});return{pins,dum}}
function brdLbl(b,yTop,yBot,col,fs=3.6){let s='';b.top.forEach((n,i)=>{s+=`<text x="${i*10+1.6}" y="${yTop}" font-size="${fs}" fill="${col}" text-anchor="end" transform="rotate(-90 ${i*10+1.6} ${yTop})">${esc(n)}</text>`});
 b.bot.forEach((n,i)=>{s+=`<text x="${i*10+1.6}" y="${yBot}" font-size="${fs}" fill="${col}" transform="rotate(-90 ${i*10+1.6} ${yBot})">${esc(n)}</text>`});return s}
const brdPad=(pins,col)=>pins.map(([x,y])=>bC(x*10,y*10,3.2,col,bStk('#7d6414',.6))+bC(x*10,y*10,1.3,'#1a1a1a')).join('');
const mcuOut=(c,n)=>{const st=SIM()&&rt.mcu&&rt.mcu[c.id];return!!(st&&st.out&&st.out[n]>0)};
PKGS.nano=c=>{const b=BRD.nano,{pins,dum}=brdPins('nano'),W=14*10;return{pins,dum,box:[-20,-6,W+6,b.gap*10+6],art:c=>{const run=SIM()&&!rt.burnt[c.id],N=brdLogic('nano'),d13=pbOnS()&&VD(c,N.indexOf('D13'),N.indexOf('GND'))>2.5;
  /* Nano real: mini-USB numa ponta, LEDs ON/L, ATmega328P girado 45°, botão de reset no meio e conector ICSP (2×3) na outra ponta */
  let s=bR(-6,-5,W+12,b.gap*10+10,'#1f5aa6',' rx="2"')+bR(-21,19,18,22,'#c3c8cc',bStk('#8d949a',.7)+' rx="1.5"')+bR(-18,25,11,10,'#3a3f44',' rx="1"');
  s+=bR(12,24,5,3,run?'#3cff5a':'#2f4a3a')+bT(20,26.8,'ON',3,'#fff')+bR(12,33,5,3,d13?'#ff9f1a':'#4a3a2a')+bT(20,35.8,'L',3,'#fff');
  s+=bP('M48,20L58,30L48,40L38,30Z','#1e1e1e')+bC(48,24.5,.9,'#555');
  s+=bTc(70,32,'NANO',5,'#fff',' font-weight="700"');
  s+=bR(84,24,12,12,'#d9d9d9',bStk('#a9a9a9',.5)+' rx="1"')+bC(90,30,3.4,'#f4f4f4',bStk('#b9bcbf',.5));
  for(const y of[27,35])for(const x of[114,122,130])s+=bC(x,y,2.3,'#d4b45a')+bC(x,y,.9,'#1a1a1a');s+=bTc(122,42,'ICSP',3,'#fff');
  return s+brdPad([...b.top.map((_,i)=>[i,0]),...b.bot.map((_,i)=>[i,b.gap])],'#d4b45a')+brdLbl(b,13,b.gap*10-6,'#fff')}}};
PKGS.esp32=c=>{const b=BRD.esp32,{pins,dum}=brdPins('esp32'),W=14*10;return{pins,dum,box:[-24,-6,W+42,b.gap*10+6],art:c=>{const run=SIM()&&!rt.burnt[c.id],N=brdLogic('esp32'),i2=N.indexOf('D2'),blue=pbOnS()&&i2>=0&&VD(c,i2,N.indexOf('GND'))>1.6;
  /* DevKit real: micro-USB com os botões EN e BOOT dos dois lados, conversor USB-serial, LEDs e o módulo ESP-WROOM-32 com a antena de PCB na ponta */
  let s=bR(-6,-5,W+44,b.gap*10+10,'#1c1c1c',' rx="2"')+bC(171,6,3,'#0b0b0b',bStk('#c9a227',1))+bC(171,84,3,'#0b0b0b',bStk('#c9a227',1));
  s+=bR(-24,34,26,22,'#c3c8cc',bStk('#8d949a',.7)+' rx="1.5"')+bR(-20,40,14,10,'#3a3f44',' rx="1"');
  s+=bR(8,30,12,10,'#d9d9d9',' rx="1"')+bC(14,35,3,'#f4f4f4',bStk('#b9bcbf',.5))+bT(23,37.2,'EN',3.4,'#ddd')+bR(8,50,12,10,'#d9d9d9',' rx="1"')+bC(14,55,3,'#f4f4f4',bStk('#b9bcbf',.5))+bT(23,57.2,'BOOT',3.4,'#ddd');
  s+=bR(38,39,12,12,'#262626',' rx=".6"')+bTc(44,46,'CP2102',2.2,'#7d838a');
  s+=bR(56,36,5,3,run?'#ff3b3b':'#4a2a2a')+bR(56,51,5,3,blue?'#3d8bff':'#2a2f3a',blue?' style="filter:drop-shadow(0 0 3px #3d8bff)"':'');
  s+=bR(66,27,80,36,'#c4cad0',bStk('#8b939b',.8)+' rx="1.5"')+bTc(106,44,'ESP-WROOM-32',6,'#4a4f55',' font-weight="700"')+bTc(106,53,'Wi-Fi + Bluetooth',4.2,'#5d6369');
  s+=bR(146,27,22,36,'#16202b',' rx="1"')+bP('M151,58V32H155V54H159V32H163V58','none',bStk('#d4b45a',1.4)+' stroke-linejoin="round"');
  return s+brdPad([...b.top.map((_,i)=>[i,0]),...b.bot.map((_,i)=>[i,b.gap])],'#c9a227')+brdLbl(b,13,b.gap*10-6,'#ddd')}}};
PKGS.pico=c=>{const b=BRD.pico,{pins,dum}=brdPins('pico'),W=19*10;return{pins,dum,box:[-20,-6,W+6,b.gap*10+6],art:c=>{const led=mcuOut(c,25),G='#1b7a44',SK='#e9efe9';
  /* placa verde com furos castelados nas bordas compridas, micro-USB numa ponta e o conector de depuração (SWD) na outra */
  let s=bR(-6,-5,W+12,b.gap*10+10,G,' rx="2"')+bR(-6,-5,W+12,b.gap*10+10,'none',bStk('#145c33',.8)+' rx="2"');
  /* micro-USB (metal), saindo um pouco da placa */
  s+=bR(-11,22,21,26,'#c3c8cc',bStk('#8d949a',.7)+' rx="1.2"')+bR(-11,27,4,16,'#9aa1a7')+bR(-9,30,13,10,'#3a3f44',' rx="1"')+bR(-8,33,11,4,'#c3c8cc');
  /* LED verde (GP25) */
  s+=bR(13,27,6,3.6,led?'#3cff5a':'#cfe8d2',bStk('#8fa894',.4)+(led?' style="filter:drop-shadow(0 0 3px #3cff5a)"':''))+bT(13,25.4,'LED',2.4,SK);
  /* botão BOOTSEL */
  s+=bR(23,27,15,12,'#f2f2f2',bStk('#b9bcbf',.6)+' rx="1"')+bC(30.5,33,3.6,'#ffffff',bStk('#c9cccf',.6))+bTc(30.5,44,'BOOTSEL',2.8,SK);
  /* memória flash (SOIC-8) */
  {let f=bR(45,26,14,13,'#262626',' rx=".6"')+bC(47.5,28.5,.8,'#555');for(let k=0;k<4;k++)f+=bR(46.2+k*3.4,23.8,1.6,2.2,'#c3c8cc')+bR(46.2+k*3.4,39,1.6,2.2,'#c3c8cc');s+=f+bTc(52,34.4,'W25Q16',2.3,'#8b9095')}
  /* cristal de 12 MHz */
  s+=bR(64,26,12,8,'#c3c8cc',bStk('#8d949a',.5)+' rx="1.5"')+bTc(70,31.6,'12.000',2.4,'#5a6066');
  /* RP2040 (QFN 7×7 mm) */
  s+=bR(81,23,26,26,'#2a2a2a',' rx=".8"');for(let k=0;k<7;k++){const q=84+k*3.3;s+=bR(q,22,1.2,1.4,'#b9bec3')+bR(q,48.6,1.2,1.4,'#b9bec3')+bR(80,24.6+k*3.3,1.4,1.2,'#b9bec3')+bR(106.6,24.6+k*3.3,1.4,1.2,'#b9bec3')}
  s+=bC(84.5,26.5,1,'#555')+bP('M94,31.5c0,-2 3,-3 3,-1c0,-2 3,-1 3,1c0,2 -3,4 -3,5c0,-1 -3,-3 -3,-5Z','#b9bec3')+bTc(94,41,'RP2-B2',3.2,'#9aa0a6')+bTc(94,45,'21/32',2.4,'#7d838a');
  /* capacitores pequenos, indutor e regulador (fonte buck-boost) */
  s+=bR(111,25,3,5,'#c9a06a')+bR(111,32,3,5,'#c9a06a')+bR(116,25,3,5,'#c9a06a')+bR(116,40,5,3,'#c9a06a')+bR(124,26,12,12,'#4a4f54',' rx="1.5"')+bC(130,32,3.4,'#2e3236')+bR(139,28,7,7,'#262626',' rx=".5"');
  /* serigrafia */
  s+=bTc(146,46,'Raspberry Pi Pico ©2020',4.4,SK,' font-weight="700"');
  /* conector de depuração (SWCLK, GND, SWDIO) */
  s+=[27,35,43].map(y=>bC(186,y,2.4,'#d4b45a')+bC(186,y,1,'#1a1a1a')).join('')+bTc(186,51,'DEBUG',2.4,SK);
  return s+[...b.top.map((_,i)=>[i,0]),...b.bot.map((_,i)=>[i,b.gap])].map(([x,y])=>bP(y?`M${x*10-3},${y*10+5}V${y*10-1}a3,3 0 0 1 6,0V${y*10+5}Z`:`M${x*10-3},-5V1a3,3 0 0 0 6,0V-5Z`,'#d4b45a')+bC(x*10,y*10,1.5,'#1a1a1a')).join('')+brdLbl(b,10,b.gap*10-5,'#fff',3)}}};
PKGS.mega=c=>{const N=brdLogic('mega'),pos={},put=(n,x,y)=>{pos[n]=[x,y]};put('5V',15,20);put('GND',16,20);
 ['D13','D12','D11','D10','D9','D8'].forEach((n,i)=>put(n,13+i,1));['D7','D6','D5','D4','D3','D2'].forEach((n,i)=>put(n,20+i,1));for(let i=14;i<=21;i++)put('D'+i,29+i-14,1);
 for(let r=0;r<16;r++){put('D'+(22+2*r),39,3+r);put('D'+(23+2*r),40,3+r)}for(let i=0;i<8;i++){put('A'+i,20+i,20);put('A'+(8+i),29+i,20)}
 const pins=N.map(n=>pos[n]),used=new Set(pins.map(q=>q+'')),dum=[];[[9,1],[10,1],[11,1],[12,1],[26,1],[27,1],[39,2],[40,2],[39,19],[40,19],[11,20],[12,20],[13,20],[14,20],[17,20],[18,20]].forEach(q=>{if(!used.has(q+''))dum.push(q)});
 return{pins,dum,sock:1,box:[-14,-2,432,212],art:c=>{const run=SIM()&&!rt.burnt[c.id],d13=pbOnS()&&VD(c,N.indexOf('D13'),1)>2.5,B='#2c6ea6',W='#fff';
  let s=bP('M4,0H416Q420,0 420,4V206Q420,210 416,210H4Q0,210 0,206V4Q0,0 4,0Z',B,bStk('#1e5585',1))+[[62,9],[300,9],[60,201],[300,201]].map(([x,y])=>bC(x,y,5.2,'#fff',bStk('#c9c9c9',.8))).join('');
  s+=bR(-12,46,52,42,'#c9c9c9',bStk('#9e9e9e',.8)+' rx="1"')+bR(-12,158,50,38,'#1e1e1e',' rx="2"')+bR(12,4,20,20,'#d9d9d9',' rx="2"')+bC(22,14,5.6,'#b4533a');
  s+=hdrStrip(90,10,10)+hdrStrip(200,10,8)+hdrStrip(290,10,8)+hdrStrip(390,20,18,true)+hdrStrip(400,20,18,true)+hdrStrip(110,200,8)+hdrStrip(200,200,8)+hdrStrip(290,200,8);
  s+=bP('M200,80L240,120L200,160L160,120Z','#1e1e1e')+bTc(200,123,'ATMEGA2560',5,'#9aa2aa')+bC(110,100,13,'none',bStk(W,2.4))+bT(110,105.5,'∞',17,W,' text-anchor="middle" font-weight="700"')+bTc(110,126,'ARDUINO',9.4,W,' font-weight="700"')+bR(290,88,62,24,'none',bStk(W,1.6)+' rx="12"')+bTc(321,106,'MEGA',15,W);
  s+=bR(56,62,10,4.6,d13?'#ff9f1a':'#e6e6e6')+bT(53.5,66,'L',5.2,W,' text-anchor="end"')+bR(56,80,10,4.6,run?'#3cff5a':'#e6e6e6')+bT(53.5,84,'ON',5.2,W,' text-anchor="end"');
  const tl={13:'13',14:'12',15:'11',16:'10',17:'9',18:'8',20:'7',21:'6',22:'5',23:'4',24:'3',25:'2',29:'14',30:'15',31:'16',32:'17',33:'18',34:'19',35:'20',36:'21'};for(const x in tl)s+=`<text x="${x*10+2}" y="17" font-size="5" fill="#fff" text-anchor="end" transform="rotate(-90 ${x*10+2} 17)">${tl[x]}</text>`;
  for(let i=0;i<16;i++){const x=i<8?20+i:29+i-8;s+=`<text x="${x*10+2}" y="193" font-size="5" fill="#fff" transform="rotate(-90 ${x*10+2} 193)">A${i}</text>`}{const pw={12:'IOREF',13:'RESET',14:'3.3V',15:'5V',16:'GND',17:'GND',18:'VIN'};for(const x in pw)s+=`<text x="${x*10+2}" y="193" font-size="5" fill="#fff" transform="rotate(-90 ${x*10+2} 193)">${pw[x]}</text>`;
   const tp={9:'SCL',10:'SDA',11:'AREF',12:'GND',26:'TX0',27:'RX0'};for(const x in tp)s+=`<text x="${x*10+2}" y="17" font-size="5" fill="#fff" text-anchor="end" transform="rotate(-90 ${x*10+2} 17)">${tp[x]}</text>`;
   /* conector duplo: número de cada pino (pares à esquerda, ímpares à direita) */
   for(let r=0;r<16;r++){const y=(3+r)*10+1.8;s+=bT(384,y,String(22+2*r),4,'#fff',' text-anchor="end"')+bT(406,y,String(23+2*r),4,'#fff')}
   s+=bT(384,21.8,'5V',4,'#fff',' text-anchor="end"')+bT(406,21.8,'5V',4,'#fff')+bT(384,191.8,'GND',4,'#fff',' text-anchor="end"')+bT(406,191.8,'GND',4,'#fff')}
  return s}}};
PBCAT.find(g=>g[0]==='Microcontroladores e conectores')[1].push('nano','mega','esp32','pico');
PKC.clear();

/* ---------- galeria de projetos prontos com Arduino ---------- */
const GAL={
 ard_semaforo:{n:'Semáforo com botão de pedestre',code:`// Semáforo: verde → amarelo → vermelho. O botão de pedestre adianta o vermelho.
const int VERMELHO = 11, AMARELO = 10, VERDE = 9, BOTAO = 2;
unsigned long inicio;
int fase = 0;            // 0 verde, 1 amarelo, 2 vermelho
const unsigned long TEMPO[3] = {4000, 1200, 3000};

void acende(int f) {
  digitalWrite(VERDE, f == 0);
  digitalWrite(AMARELO, f == 1);
  digitalWrite(VERMELHO, f == 2);
}

void setup() {
  pinMode(VERMELHO, OUTPUT); pinMode(AMARELO, OUTPUT); pinMode(VERDE, OUTPUT);
  pinMode(BOTAO, INPUT_PULLUP);
  Serial.begin(9600);
  acende(fase);
  inicio = millis();
}

void loop() {
  if (fase == 0 && digitalRead(BOTAO) == LOW && millis() - inicio > 1000) {
    Serial.println("Pedestre pediu passagem");
    inicio = millis() - TEMPO[0];
  }
  if (millis() - inicio >= TEMPO[fase]) {
    fase = (fase + 1) % 3;
    acende(fase);
    inicio = millis();
  }
}`,build:(a,w)=>{a('ARD','plc',360,320,{m:'ard',tag:'ARD1'});
  [['R1',11,'vermelha',300],['R2',10,'amarela',380],['R3',9,'verde',460]].forEach(([r,pin,col,x],i)=>{a(r,'res',x,500,{R:220,tag:r});w('ARD',pin,r,0);a('L'+i,'led',x,620,{col,tag:'D'+(i+1)});w(r,1,'L'+i,0);w('L'+i,1,'ARD',1)});
  a('S1','tact',620,500,{tag:'S1'});w('ARD',2,'S1',0);w('S1',2,'ARD',1)}},
 ard_alarme:{n:'Alarme com sensor de presença',code:`// Alarme: o PIR vê movimento → sirene no piezo e LED vermelho piscando.
const int PIR = 2, BUZZER = 8, LED = 13;

void setup() {
  pinMode(PIR, INPUT);
  pinMode(BUZZER, OUTPUT);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(PIR) == HIGH) {
    Serial.println("Movimento detectado!");
    for (int i = 0; i < 3; i++) {
      digitalWrite(LED, HIGH); tone(BUZZER, 1500); delay(150);
      digitalWrite(LED, LOW);  tone(BUZZER, 900);  delay(150);
    }
  } else {
    noTone(BUZZER);
    digitalWrite(LED, LOW);
  }
}`,build:(a,w)=>{a('ARD','plc',360,320,{m:'ard',tag:'ARD1'});a('PIR','pir',260,520,{tag:'U1'});w('PIR',0,'ARD',2);w('PIR',1,'ARD',0);w('PIR',2,'ARD',1);
  a('BZ','piezo',420,520,{tag:'H1'});w('ARD',8,'BZ',0);w('BZ',1,'ARD',1);a('R1','res',540,500,{R:220,tag:'R1'});w('ARD',13,'R1',0);a('L1','led',540,620,{col:'vermelha',tag:'D1'});w('R1',1,'L1',0);w('L1',1,'ARD',1)}},
 ard_termo:{n:'Termômetro com LCD',code:`// Termômetro: TMP36 no A0, temperatura no LCD I2C (endereço 0x27).
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.print("Termometro");
}

void loop() {
  int leitura = analogRead(A0);
  float volts = leitura * 5.0 / 1023.0;
  float celsius = (volts - 0.5) * 100.0;
  lcd.setCursor(0, 1);
  lcd.print(celsius, 1);
  lcd.print(" C     ");
  delay(500);
}`,build:(a,w)=>{a('ARD','plc',360,320,{m:'ard',tag:'ARD1'});a('T','tmp36',260,520,{temp:24,tag:'U1'});w('T',0,'ARD',0);w('T',1,'ARD',14);w('T',2,'ARD',1);
  a('LCD','lcdi2c',640,520,{tag:'LCD1'});w('LCD',0,'ARD',1);w('LCD',1,'ARD',0);w('LCD',2,'ARD',18);w('LCD',3,'ARD',19)}},
 ard_servo:{n:'Servo controlado por potenciômetro',code:`// Gire o potenciômetro: o servo acompanha (0 a 180°).
#include <Servo.h>
Servo motor;

void setup() {
  motor.attach(9);
  Serial.begin(9600);
}

void loop() {
  int angulo = map(analogRead(A0), 0, 1023, 0, 180);
  motor.write(angulo);
  Serial.println(angulo);
  delay(50);
}`,build:(a,w)=>{a('ARD','plc',360,320,{m:'ard',tag:'ARD1'});a('P','pot',240,520,{R:10000,pos:50,tag:'RP1'});w('P',0,'ARD',0);w('P',1,'ARD',1);w('P',2,'ARD',14);
  a('SV','servo',520,540,{tag:'M1'});w('SV',0,'ARD',1);w('SV',1,'ARD',0);w('SV',2,'ARD',9)}},
 ard_distancia:{n:'Sensor de distância com bipe',code:`// Quanto mais perto o objeto, mais rápido o bipe (HC-SR04).
const int TRIG = 7, ECHO = 6, BUZZER = 8;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BUZZER, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long us = pulseIn(ECHO, HIGH);
  int cm = us / 58;
  Serial.print(cm); Serial.println(" cm");
  if (cm > 0 && cm < 100) {
    tone(BUZZER, 2000, 60);
    delay(cm * 6);
  } else {
    delay(200);
  }
}`,build:(a,w)=>{a('ARD','plc',360,320,{m:'ard',tag:'ARD1'});a('US','hcsr04',300,540,{dist:40,tag:'U1'});w('US',0,'ARD',0);w('US',1,'ARD',7);w('US',2,'ARD',6);w('US',3,'ARD',1);
  a('BZ','piezo',540,540,{tag:'H1'});w('ARD',8,'BZ',0);w('BZ',1,'ARD',1)}},
 ard_contador:{n:'Contador com display de 4 dígitos',code:`// Cada toque no botão soma 1 no display TM1637.
#include <TM1637Display.h>
TM1637Display tela(2, 3);
const int BOTAO = 4;
int conta = 0;
bool antes = HIGH;

void setup() {
  pinMode(BOTAO, INPUT_PULLUP);
  tela.setBrightness(7);
  tela.showNumberDec(conta);
  delay(50);
  antes = digitalRead(BOTAO);
}

void loop() {
  bool agora = digitalRead(BOTAO);
  if (antes == HIGH && agora == LOW) {
    conta++;
    tela.showNumberDec(conta);
  }
  antes = agora;
  delay(20);
}`,build:(a,w)=>{a('ARD','plc',360,320,{m:'ard',tag:'ARD1'});a('TM','tm1637',300,540,{tag:'DS1'});w('TM',0,'ARD',2);w('TM',1,'ARD',3);w('TM',2,'ARD',0);w('TM',3,'ARD',1);
  a('S1','tact',560,520,{tag:'S1'});w('ARD',4,'S1',0);w('S1',2,'ARD',1)}},
 ard_arcoiris:{n:'Anel NeoPixel arco-íris',code:`// Arco-íris girando num anel de 12 LEDs NeoPixel (pino 6).
#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel anel(12, 6, NEO_GRB + NEO_KHZ800);
long matiz = 0;

void setup() {
  anel.begin();
  anel.setBrightness(80);
}

void loop() {
  for (int i = 0; i < 12; i++) {
    anel.setPixelColor(i, anel.ColorHSV(matiz + i * 65536L / 12));
  }
  anel.show();
  matiz += 2048;
  delay(40);
}`,build:(a,w)=>{a('ARD','plc',360,320,{m:'ard',tag:'ARD1'});a('NP','neopx',400,560,{shape:'ring',n:12,tag:'NP1'});w('NP',0,'ARD',0);w('NP',1,'ARD',1);w('NP',2,'ARD',6)}}};
for(const k in GAL){const g=GAL[k];window.mkTpl(k,(a,w,j,tx)=>{tx('T1',120,-20,g.n.toUpperCase());tx('N1',120,5,'Projeto pronto: veja a montagem no botão Protoboard e o programa em "Código C++…" (selecione o Arduino).');g.build(a,w);const ard=S.comps.find(c=>c.type==='plc');if(ard)ard.code=g.code;S.pb={on:true,bds:[{id:'pb1',k:'full',x:0,y:0,sh:1}],w:[],vis:[1]}})}
/* modelos prontos começam sem vínculo com a protoboard; os projetos com Arduino já vêm montados (vinculados) */
{const _lt=loadTpl;loadTpl=function(k,noHist){const r=_lt(k,noHist);if(GAL[k]&&S.pb){delete S.nopb;try{pbAutoMount(true)}catch(e){console.error(e)}commit()}else{S.nopb=true;if(S.pb)S.pb.on=false;commit()}return r}}
{const sEl=document.getElementById('bTpl');if(sEl){const og=document.createElement('optgroup');og.label='Projetos com Arduino';for(const k in GAL){const o=document.createElement('option');o.value=k;o.textContent=GAL[k].n;og.appendChild(o)}sEl.appendChild(og)}}
Object.assign(I18N_EXACT,{'Projetos com Arduino':'Arduino projects','Semáforo com botão de pedestre':'Traffic light with pedestrian button','Alarme com sensor de presença':'Motion sensor alarm','Termômetro com LCD':'LCD thermometer','Servo controlado por potenciômetro':'Servo controlled by a potentiometer',
 'Sensor de distância com bipe':'Distance sensor with beeper','Contador com display de 4 dígitos':'Counter with 4-digit display','Anel NeoPixel arco-íris':'NeoPixel rainbow ring',
 'Projeto pronto: veja a montagem no botão Protoboard e o programa em "Código C++…" (selecione o Arduino).':'Ready project: see the assembly with the Breadboard button and the program in "C++ code…" (select the Arduino).',
 'Ponta preta (COM): arraste até um furo ou terminal':'Black probe (COM): drag it to a hole or terminal','Ponta vermelha (VΩ): arraste até um furo ou terminal':'Red probe (VΩ): drag it to a hole or terminal'});
for(const k in GAL)I18N_EXACT[GAL[k].n.toUpperCase()]=(I18N_EXACT[GAL[k].n]||GAL[k].n).toUpperCase();
renderPalette();
