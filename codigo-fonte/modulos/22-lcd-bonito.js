/* ================= displays LCD caprichados (16×2 e 20×4, verde / azul / âmbar) =================
   Os dois LCDs (comum e I2C) ganham tamanho e cor. O tamanho fica em c.look ('1602' ou '2004').
   Na protoboard: placa verde, furos dourados, moldura metálica, vidro com brilho do backlight,
   células 5×8 pontilhadas e letras na cor do modelo. No esquema: 2 ou 4 linhas. */
{
const LCOLS={verde:{on:['#c8f07c','#9fd86a'],off:['#7d9a45','#5d7530'],ink:'#1d3a0c',cell:'rgba(20,60,0,.09)'},azul:{on:['#4f8dff','#2459d6'],off:['#1d3566','#142449'],ink:'#eaf2ff',cell:'rgba(255,255,255,.07)'},
 ambar:{on:['#ffd65a','#f2a900'],off:['#8c6a12','#5e470c'],ink:'#2a1a00',cell:'rgba(60,30,0,.09)'}};
const dims=c=>c.look==='2004'?[20,4]:[16,2];
for(const t of['lcd','lcdi2c']){const d=DEFS[t];d.def={...(d.def||{}),look:'1602',cor:'verde'};
 d.F=[['look','Tamanho','sel',[['1602','16×2 (2 linhas de 16)'],['2004','20×4 (4 linhas de 20)']]],['cor','Cor da tela','sel',[['verde','Verde (letras escuras)'],['azul','Azul (letras brancas)'],['ambar','Âmbar (letras escuras)']]],...(d.F||[]).filter(f=>f[0]!=='look'&&f[0]!=='cor')];
 d.n=t==='lcd'?'Display LCD':'Display LCD (I2C)'}

/* ---------- esquema ---------- */
const _body=LCDBODY;
LCDBODY=function(c,i2c){const[W,Hh]=dims(c),k=LCOLS[c.cor]||LCOLS.verde,d=DEV(c),pw=!SIM()||PWR(c,1,0,3.5),bl=SIM()&&pw&&(i2c?d.bl!==false:(rt.ads&&rt.ads[c.id+':bl']));
 const sx=i2c?-140:-160,sw=i2c?300:320,sy=Hh===4?-78:-70,sh=Hh===4?112:70,cw=sw/W,ch=sh/Hh,bg=bl?k.on[1]:k.off[1];
 let s=bodyBox(-176,-86,352,140)+R(sx,sy,sw,sh,'',` rx="4" style="fill:${bg}"`);const lines=SIM()&&pw&&d.on!==false?(d.lines||[]):[];
 for(let r=0;r<Hh;r++)for(let q=0;q<W;q++){const x=sx+6+q*(sw-12)/W,y=sy+3+r*ch,w=(sw-12)/W-2,h=ch-6,t=(lines[r]||'')[q]||' ';s+=R(x,y,w,h,'',`style="fill:${k.cell};stroke:none"`);
  if(t!==' ')s+=`<text x="${x+w/2}" y="${y+h*.78}" style="font:700 ${(h*.78).toFixed(1)}px 'IBM Plex Mono',monospace;text-anchor:middle;fill:${bl?k.ink:'rgba(0,0,0,.35)'}">${esc(t)}</text>`;
  if(SIM()&&d.cursor&&d.cur&&d.cur[0]===q&&d.cur[1]===r)s+=R(x,y+h-3,w,2.5,'',`style="fill:${k.ink};stroke:none"`)}
 return s};

/* ---------- protoboard ---------- */
const g=(id,kind,st,ex='')=>`<${kind}Gradient id="${id}"${ex}>${st.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!=null?` stop-opacity="${a}"`:''}/>`).join('')}</${kind}Gradient>`;
/* tamanho da placa: células na proporção real 5×8 (altura ≈ 1,7 × largura) */
function lcdSz(c){const[W,Hh]=dims(c),PW=W===20?236:192,cw=(PW-42)/W,gh=Hh*cw*1.7+8;return[PW,Math.round(gh+50)]}
function lcdArt(c,i2c){const[W,Hh]=dims(c),k=LCOLS[c.cor]||LCOLS.verde,d=DEV(c),pw=!SIM()||PWR(c,1,0,3.5),bl=SIM()&&pw&&(i2c?d.bl!==false:(rt.ads&&rt.ads[c.id+':bl'])),lines=SIM()&&pw&&d.on!==false?(d.lines||[]):[];
 const[PW,PH]=lcdSz(c),x0=i2c?-12-PW:-21,y0=-10-PH,id='lc'+c.id;
 const bx=x0+10,by=y0+12,bw=PW-20,bh=PH-34,gx=bx+7,gy=by+8,gw=bw-14,gh=bh-16;
 const cw=(gw-8)/W,chh=(gh-8)/Hh,fx=gx+4,fy=gy+4;
 const defs=`<defs>${g(id+'p','linear',[[0,'#2f8a4e'],[1,'#1b5e33']],' x1="0" y1="0" x2="0" y2="1"')+g(id+'b','linear',[[0,'#3b3f44'],[.5,'#202326'],[1,'#34383c']],' x1="0" y1="0" x2="0" y2="1"')+
  g(id+'g','radial',bl?[[0,k.on[0]],[1,k.on[1]]]:[[0,k.off[0]],[1,k.off[1]]],' cx=".5" cy=".45" r=".8"')+g(id+'s','linear',[[0,'#fff',bl?.22:.12],[.45,'#fff',0]],' x1="0" y1="0" x2="0" y2="1"')+
  `<pattern id="${id}d" width="${(cw/6).toFixed(3)}" height="${(chh/9).toFixed(3)}" patternUnits="userSpaceOnUse" x="${fx}" y="${fy}"><rect width="${(cw/6*.72).toFixed(3)}" height="${(chh/9*.72).toFixed(3)}" fill="${k.cell}"/></pattern>`}</defs>`;
 let s=defs;
 /* pinos */
 if(i2c)s+=rng(4).map(i=>bLeg(i*10,-9,i*10,0,1.9,'#c9a227')).join('')+bR(-6,-12-0,42,10,'#151515',' rx="1"')+bR(-8,-40,46,26,'#1d1d1d',' rx="2"')+bR(-4,-36,14,10,'#2d6cdf',' rx="1"')+bC(3,-31,3,'#e9ecef')+bR(16,-34,18,6,'#111')+rng(4).map(i=>bTc(i*10,-16,['GND','VCC','SDA','SCL'][i],3.1,'#e9ecef',' font-weight="600"')).join('');
 else s+=rng(16).map(i=>bLeg(i*10,-9,i*10,0,1.7,'#c9a227')).join('');
 /* placa */
 s+=bR(x0,y0,PW,PH,`url(#${id}p)`,' rx="3"')+bR(x0,y0,PW,PH,'none',' rx="3" stroke="#0f3a1e" stroke-width=".8"')+
  [[x0+6,y0+6],[x0+PW-6,y0+6],[x0+6,y0+PH-6],[x0+PW-6,y0+PH-6]].map(([a,b])=>bC(a,b,4,'#d4af37')+bC(a,b,2.3,'#0d2b16')).join('');
 if(!i2c)s+=rng(16).map(i=>bC(i*10,y0+PH-6,2.2,'#d4af37')+bC(i*10,y0+PH-6,1.1,'#0d2b16')+bTc(i*10,y0+PH-11,['VSS','VDD','V0','RS','RW','E','D0','D1','D2','D3','D4','D5','D6','D7','A','K'][i],3,'#e8f5ea',' font-weight="600"')).join('');
 /* moldura metálica e vidro */
 s+=bR(bx,by,bw,bh,`url(#${id}b)`,' rx="2.5"')+bR(bx+1,by+1,bw-2,1,'rgba(255,255,255,.25)')+bR(bx+bw-8,by+bh/2-10,5,20,'#555b61',' rx="1"')+
  bR(gx,gy,gw,gh,`url(#${id}g)`,' rx="1.5"')+bR(gx,gy,gw,gh,`url(#${id}d)`)+(bl?bR(gx,gy,gw,gh,'none',` rx="1.5" style="filter:drop-shadow(0 0 6px ${k.on[1]})" stroke="${k.on[0]}" stroke-opacity=".5"`):'')+
  bR(gx,gy,gw,gh,'none',' rx="1.5" stroke="rgba(0,0,0,.55)" stroke-width="1.2"');
 /* letras */
 for(let r=0;r<Hh;r++)for(let q=0;q<W;q++){const t=(lines[r]||'')[q];if(t&&t!==' ')s+=`<text x="${(fx+q*cw+cw/2).toFixed(1)}" y="${(fy+r*chh+chh*.8).toFixed(1)}" font-size="${(chh*.8).toFixed(1)}" font-weight="700" font-family="'IBM Plex Mono',ui-monospace,monospace" text-anchor="middle" fill="${bl?k.ink:'rgba(0,0,0,.45)'}">${esc(t)}</text>`;
  if(SIM()&&d.cursor&&d.cur&&d.cur[0]===q&&d.cur[1]===r)s+=bR(fx+q*cw+1,fy+r*chh+chh-2.4,cw-2,1.6,k.ink)}
 return s+bR(gx,gy,gw,gh*.45,`url(#${id}s)`,' rx="1.5"')}
Object.assign(PKGS,{
 lcd:c=>{const[PW,PH]=lcdSz(c);return{pins:pbRow(16),box:[-22,-12-PH,-21+PW+1,1],art:c=>lcdArt(c,false)}},
 lcdi2c:c=>{const[PW,PH]=lcdSz(c);return{pins:pbRow(4),box:[-13-PW,-12-PH,40,1],art:c=>lcdArt(c,true)}}
});
/* paleta: tamanhos e cores prontos */
{const C0=PAL.find(p=>p[1].some(x=>x[1]==='lcd'));if(C0){const it=C0[1],i=it.findIndex(x=>x[1]==='lcdi2c');
 for(const x of it){if(x[1]==='lcd'&&x[0]==='LCD 16×2'){x[0]='LCD 16×2';x[2]={look:'1602',cor:'verde'}}if(x[1]==='lcdi2c'&&x[0]==='LCD 16×2 (I2C)')x[2]={look:'1602',cor:'verde'}}
 it.splice(i+1,0,['LCD 16×2 azul (I2C)','lcdi2c',{look:'1602',cor:'azul'}],['LCD 20×4 (I2C)','lcdi2c',{look:'2004',cor:'verde'}],['LCD 20×4 azul (I2C)','lcdi2c',{look:'2004',cor:'azul'}],['LCD 20×4','lcd',{look:'2004',cor:'verde'}],['LCD 16×2 âmbar','lcd',{look:'1602',cor:'ambar'}])}}
HELP.push(['Display LCD 16×2 e 20×4','lcd display 16x2 20x4 2004 1602 hd44780 i2c liquidcrystal azul verde backlight','lcd lcdi2c',
 'O LCD mostra 2 linhas de 16 letras (16×2) ou 4 linhas de 20 (20×4); escolha o tamanho e a cor (verde, azul ou âmbar) no painel. O comum usa RS, E e D4–D7 (LiquidCrystal) e o backlight em A/K; o I2C usa só SDA e SCL (LiquidCrystal_I2C, endereço 0x27). No 20×4, use lcd.begin(20,4) ou LiquidCrystal_I2C lcd(0x27,20,4) e setCursor(coluna, linha) com linha de 0 a 3.',
 'LiquidCrystal_I2C lcd(0x27, 20, 4);\nvoid setup(){ lcd.init(); lcd.backlight();\n  lcd.setCursor(0,0); lcd.print("Linha 1");\n  lcd.setCursor(0,3); lcd.print("Linha 4"); }']);
Object.assign(I18N_EXACT,{'Display LCD':'LCD display','Display LCD (I2C)':'LCD display (I2C)','Tamanho':'Size','16×2 (2 linhas de 16)':'16×2 (2 lines of 16)','20×4 (4 linhas de 20)':'20×4 (4 lines of 20)','Cor da tela':'Screen color',
 'Verde (letras escuras)':'Green (dark text)','Azul (letras brancas)':'Blue (white text)','Âmbar (letras escuras)':'Amber (dark text)','LCD 16×2 azul (I2C)':'LCD 16×2 blue (I2C)','LCD 20×4 (I2C)':'LCD 20×4 (I2C)','LCD 20×4 azul (I2C)':'LCD 20×4 blue (I2C)','LCD 20×4':'LCD 20×4','LCD 16×2 âmbar':'LCD 16×2 amber','Display LCD 16×2 e 20×4':'LCD display 16×2 and 20×4'});
PKC.clear&&PKC.clear();renderPalette();renderAll();
}
/* mesma fonte em todas as telinhas do esquema (multímetro, fonte, gerador) */
{const st=document.createElement('style');st.textContent="#world text.scr{font-family:'IBM Plex Mono',ui-monospace,monospace;font-weight:700}";document.head.appendChild(st)}
