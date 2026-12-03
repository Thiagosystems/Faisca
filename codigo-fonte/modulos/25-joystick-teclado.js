/* ================= joysticks pelo teclado =================
   Simulando: as setas (←↑→↓) mexem a alavanca e a barra de espaço aperta o botão SW (KY-023).
   Se houver joystick selecionado, só ele mexe; senão, mexem todos os joysticks da folha. */
{
const JK={ArrowUp:0,ArrowDown:0,ArrowLeft:0,ArrowRight:0},JTY=new Set(['joy','joym','joyd']);
const alvo=()=>{const all=S.comps.filter(c=>JTY.has(c.type)&&onSheet(c));const s=sel&&sel.c?all.filter(c=>sel.c.has(c.id)):[];return s.length?s:all};
const upd=()=>{if(typeof pbOn==='function'&&pbOn())pbRender();solve();refresh(true)};
function aplica(){const x=JK.ArrowRight-JK.ArrowLeft,y=JK.ArrowUp-JK.ArrowDown,on=x||y;
 for(const c of alvo()){const d=DEV(c);if(on){const m=Math.hypot(x,y);d.jx=+(x/m).toFixed(3);d.jy=+(y/m).toFixed(3)}else{d.jx=null;d.jy=null}}upd()}
const livre=e=>mode==='sim'&&!(e.target&&e.target.matches&&e.target.matches('input,select,textarea,[contenteditable]'))&&!document.querySelector('.modal:not([hidden]),dialog[open]')&&!e.ctrlKey&&!e.metaKey&&!e.altKey;
addEventListener('keydown',e=>{if(!livre(e))return;
 if(e.key in JK){if(!alvo().length)return;e.preventDefault();e.stopImmediatePropagation();if(!JK[e.key]){JK[e.key]=1;aplica()}return}
 if(e.key===' '||e.code==='Space'){const js=alvo().filter(c=>c.type==='joy');if(!js.length)return;e.preventDefault();e.stopImmediatePropagation();for(const c of js){const d=DEV(c);if(!d.sw){d.sw=true;logE(`${c.tag}: botão SW apertado`,'a')}}upd()}},true);
addEventListener('keyup',e=>{if(e.key in JK){if(JK[e.key]){JK[e.key]=0;if(mode==='sim')aplica()}return}
 if(e.key===' '||e.code==='Space'){const js=S.comps.filter(c=>c.type==='joy');let ch=false;for(const c of js){const d=rt&&DEV(c);if(d&&d.sw){d.sw=false;ch=true}}if(ch&&mode==='sim')upd()}},true);
addEventListener('blur',()=>{let any=false;for(const k in JK)if(JK[k]){JK[k]=0;any=true}if(any&&mode==='sim')aplica()});
}
