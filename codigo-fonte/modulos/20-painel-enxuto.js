/* ================= painel da direita mais enxuto =================
   Com um componente selecionado: os campos ficam no topo, Girar/Copiar/Duplicar/Excluir viram uma
   linha de ícones, o programa (C++/ST) continua à vista e o resto (tamanho, folha, bloco, ajuda…)
   fica recolhido em "Mais opções". Explicações longas viram dica ao passar o mouse.
   Só muda a arrumação: os mesmos botões continuam lá, com as mesmas funções. */
{
const ICO={rot:'<path d="M3 10a7 7 0 1 0 2.1-5"/><path d="M3 3v5h5"/>',copy:'<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a1 1 0 0 1 1-1h9"/>',dup:'<rect x="4" y="4" width="11" height="11" rx="2"/><path d="M19 9v10H9M11.5 7.5v5M9 10h5"/>',del:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
const st=document.createElement('style');st.textContent=`
#props .pbar{display:flex;gap:4px;margin:12px 0 2px}
#props .pbar button{flex:1;height:34px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:1px solid var(--line);background:var(--panel);border-radius:8px;cursor:pointer;color:var(--ink)}
#props .pbar button:hover:not(:disabled){border-color:var(--muted)}
#props .pbar button.danger{color:var(--err)}
#props .pmain{display:flex;gap:6px;margin-top:8px}#props .pmain button{flex:1;height:32px;border:1px solid var(--pick);color:var(--pick);background:color-mix(in srgb,var(--pick) 8%,var(--panel));border-radius:7px;font-weight:600;cursor:pointer}
#props details.pmore{margin-top:10px;border-top:1px solid var(--line);padding-top:6px}
#props details.pmore>summary{cursor:pointer;list-style:none;font-size:12.5px;color:var(--muted);padding:4px 0;display:flex;align-items:center;gap:6px;user-select:none}
#props details.pmore>summary::-webkit-details-marker{display:none}
#props details.pmore>summary::before{content:'';width:6px;height:6px;border-right:1.6px solid currentColor;border-bottom:1.6px solid currentColor;transform:rotate(-45deg);transition:transform .15s}
#props details.pmore[open]>summary::before{transform:rotate(45deg)}
#props details.pmore>summary:hover{color:var(--ink)}
#props details.pmore .tsec:first-of-type{border-top:0;margin-top:2px}
#props label .lhint{display:none}`;
document.head.appendChild(st);
let moreOpen=false;try{moreOpen=localStorage.getItem('faisca-pmore')==='1'}catch(_){}
function slim(){const el=document.getElementById('props');if(!el||!sel||sel.c.size!==1||sel.w.size)return;if(el.querySelector('.pbar'))return;
 const B=k=>el.querySelector(`:scope > .row > button[data-a="${k}"]`),bs={rot:B('rot'),copy:B('copy'),dup:B('dup'),del:B('del')};if(!bs.rot&&!bs.del)return;
 /* 1) explicações longas entre parênteses e o texto "Aceita 220, 4k7…" viram dica */
 for(const lb of el.querySelectorAll(':scope > label')){const tn=[...lb.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(!tn)continue;const m=tn.textContent.match(/^(.*?)\s*\(([^)]{14,})\)\s*$/);if(m){tn.textContent=m[1];lb.title=m[2];const i=lb.querySelector('input,select');if(i&&!i.title)i.title=m[2]}}
 for(const p of el.querySelectorAll(':scope > p.muted.small')){if(/^Aceita|^Accepts/.test(p.textContent.trim())){el.querySelectorAll(':scope > label input:not([type=checkbox])').forEach(i=>{if(!i.title)i.title=p.textContent.trim()});p.remove()}}
 /* 2) Girar, Copiar, Duplicar e Excluir numa linha de ícones */
 const bar=document.createElement('div');bar.className='pbar';
 for(const k of['rot','copy','dup','del']){const b=bs[k];if(!b)continue;const t=b.textContent.trim();const row=b.parentElement;b.title=b.title||t;b.setAttribute('aria-label',t);b.innerHTML=svg(k);bar.appendChild(b);if(row&&!row.children.length)row.remove()}
 const first=el.querySelector(':scope > .row, :scope > .tsec, :scope > div');if(first)el.insertBefore(bar,first);else el.appendChild(bar);
 /* 3) programa do CLP/microcontrolador continua à vista */
 const main=[...el.querySelectorAll('#bCode,#bST,#bPy')].filter(Boolean);
 let mainRow=null;if(main.length){mainRow=document.createElement('div');mainRow.className='pmain';for(const b of main){const r=b.parentElement;const t0=b.textContent.trim();b.title=b.title||t0;if(b.id==='bST')b.textContent=tr('Programa ST');if(b.id==='bCode')b.textContent=tr('Código C++');mainRow.appendChild(b);if(r&&r.classList.contains('row')&&!r.children.length)r.remove()}bar.after(mainRow)}
 /* 4) o resto vai para "Mais opções" */
 const after=[];let n=(mainRow||bar).nextSibling;while(n){const nx=n.nextSibling;if(n.nodeType===1&&!n.matches('h3,label,datalist,.pbar,.pmain'))after.push(n);n=nx}
 if(after.length){const d=document.createElement('details');d.className='pmore';if(moreOpen)d.open=true;d.innerHTML=`<summary>${tr('Mais opções')}</summary>`;after.forEach(x=>d.appendChild(x));el.appendChild(d);
  d.addEventListener('toggle',()=>{moreOpen=d.open;try{localStorage.setItem('faisca-pmore',d.open?'1':'0')}catch(_){}})}}
const _rp=renderProps;renderProps=function(){_rp();try{slim()}catch(e){console.error(e)}};
Object.assign(I18N_EXACT,{'Mais opções':'More options','Programa ST':'ST program','Código C++':'C++ code'});
renderAll();
}
