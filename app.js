'use strict';
const BUSINESS_WHATSAPP='525532405326';
const $=id=>document.getElementById(id);
const groups=[
 ['Frutas','frutas'],['Botanas','botanas'],['Toppings picositos','toppingsChile'],
 ['Toppings dulces','toppingsDulce'],['Especiales','especiales'],['Salsas y escarchados','salsas']
].map(([label,id])=>({label,id,items:MENU_DATA[id]}));
const all=groups.flatMap(g=>g.items);
const defaults=[0,1,3].map(i=>MENU_DATA.salsas[i].name);
const selected=new Set();
try{
 const saved=JSON.parse(localStorage.getItem('mj-barra-v1')||'null');
 for(const name of Array.isArray(saved)?saved:defaults)if(all.some(i=>i.name===name))selected.add(name);
}catch{defaults.forEach(n=>selected.add(n))}
const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const extra=item=>Boolean(item.extra)||MENU_DATA.especiales.includes(item);
const display=item=>item.name.replace(' (Costo extra)','');
const selectedIn=g=>g.items.filter(i=>selected.has(i.name));
const totalFood=()=>groups.slice(0,-1).reduce((n,g)=>n+selectedIn(g).length,0);
const hasFood=()=>totalFood()>0;
function floatCart(){
 const bounds=$('choices').getBoundingClientRect();
 document.querySelector('.floating').hidden=!hasFood()||bounds.top>innerHeight-110||bounds.bottom<150;
}
window.addEventListener('scroll',floatCart,{passive:true});
window.addEventListener('resize',floatCart);
const node=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n};
function theme(){
 const dark=document.documentElement.dataset.theme==='dark';
 $('theme').setAttribute('aria-label',dark?'Usar tema claro':'Usar tema oscuro');
 $('theme').title=$('theme').getAttribute('aria-label');
}
$('theme').onclick=()=>{
 const root=document.documentElement;
 root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
 try{localStorage.setItem('mj-theme',root.dataset.theme)}catch{}
 theme();
};
theme();
let active='frutas';
const filters=[['all','Todo'],['frutas','Frutas'],['botanas','Botanas'],['toppings','Toppings'],['especiales','Especiales'],['salsas','Salsas']];
for(const [key,label] of filters){
 const b=node('button',label);b.dataset.key=key;
 b.onclick=()=>{active=key;$('search').value='';filter()};
 $('filters').append(b);
}
const entries=[];
for(const g of groups){
 const section=document.createElement('section');
 section.className='group';g.section=section;
 const header=node('div','','between');
 g.counter=node('small','');header.append(node('h3',g.label),g.counter);section.append(header);
 if(g.id==='salsas')section.append(node('p','Incluimos tres sugerencias de inicio. Puedes cambiarlas aquí.','hint'));
 const cards=node('div','','options');
 for(const item of g.items){
  const label=document.createElement('label');
  const input=document.createElement('input');input.type='checkbox';input.checked=selected.has(item.name);
  input.onchange=()=>setItem(item,input.checked);
  const text=node('span',display(item));
  if(extra(item))text.append(node('small','Costo extra','extra'));
  if(item.desc)text.append(node('small',item.desc,'detail'));
  label.append(input,text);cards.append(label);
  entries.push({item,label,input,group:g,search:normal([item.name,item.desc,g.label].join(' '))});
 }
 section.append(cards);$('choices').append(section);
}
const empty=node('div','','empty');
const reset=node('button','Ver todo el menú','textlink');
reset.onclick=()=>{$('search').value='';active='all';filter()};
empty.append(node('p','No encontramos esa opción. Prueba con otro nombre.'),reset);$('choices').append(empty);
function filter(){
 const query=normal($('search').value);
 for(const button of $('filters').children)button.setAttribute('aria-pressed',button.dataset.key===(query?'all':active));
 for(const g of groups){
  let count=0;
  for(const e of entries.filter(e=>e.group===g)){
   const visible=query?e.search.includes(query):active==='all'||g.id.startsWith(active);
   e.label.hidden=!visible;
   if(visible)count++;
  }
  g.section.hidden=!count;
 }
 empty.hidden=groups.some(g=>!g.section.hidden);floatCart();
}
$('search').oninput=filter;
function setItem(item,add){
 if(add)selected.add(item.name);else selected.delete(item.name);
 try{localStorage.setItem('mj-barra-v1',JSON.stringify([...selected]))}catch{}
 $('ready').hidden=true;
 update();
}
function summary(target){
 target.replaceChildren();
 if(!selected.size)target.append(node('p','Elige tus favoritos del menú.','hint'));
 groups.forEach(g=>{
  const chosen=selectedIn(g);if(!chosen.length)return;
  const row=node('div','','row');
  row.append(node('b',g.label+' · '+chosen.length));
  for(const item of chosen){
   const b=node('button',display(item)+(extra(item)?' · Extra':'')+'  ×','chip');
   b.setAttribute('aria-label','Quitar '+display(item));
   b.onclick=()=>{
    const next=b.nextElementSibling||b.parentElement.nextElementSibling?.querySelector('button');
    const name=next?.getAttribute('aria-label');
    setItem(item,false);
    const fallback=target===$('review')?$('goMenu'):$('summary').querySelector('[data-cart]');
    ([...target.querySelectorAll('button')].find(x=>x.getAttribute('aria-label')===name)||fallback).focus({preventScroll:true});
   };
   row.append(b);
  }
  target.append(row);
 });
}
function update(){
 for(const e of entries)e.input.checked=selected.has(e.item.name);
 for(const g of groups)g.counter.textContent=selectedIn(g).length+' de '+g.items.length;
 for(const el of document.querySelectorAll('[data-total]'))el.textContent=totalFood();
 summary($('selection'));summary($('review'));
 $('event').hidden=!hasFood()||!$('ready').hidden;
 $('cartHint').textContent=hasFood()?'':'Elige al menos una fruta, botana, especial o topping para cotizar.';
 $('cartHint').hidden=hasFood();
 $('jumpForm').hidden=selected.size<10||!hasFood()||!$('ready').hidden;
 floatCart();
}
filter();update();
const form=$('event'),field=form.elements;
$('jumpForm').onclick=()=>{form.scrollIntoView({block:'start'});field.name.focus({preventScroll:true})};
function today(){
 const now=new Date();
 field.date.min=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
}
today();
for(const b of document.querySelectorAll('[data-cart]'))b.onclick=()=>{
 today();$('cart').showModal();$('cart').scrollTop=0;
};
$('goMenu').onclick=()=>{$('cart').close();location.hash='menu';$('menu').scrollIntoView()};
for(const d of document.querySelectorAll('dialog')){
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d){
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
 }};
}
form.oninput=e=>e.target.setCustomValidity('');
form.onsubmit=e=>{
 e.preventDefault();today();
 const phone=field.phone.value.trim();
 field.name.setCustomValidity(field.name.value.trim()?'':'Escribe tu nombre.');
 field.phone.setCustomValidity(/^(?:\+?52)?\d{10}$/.test(phone.replace(/[\s().-]/g,''))?'':'Usa 10 dígitos, con o sin +52.');
 if(!form.reportValidity()||!hasFood())return;
 const lines=['Hola, M&J Snacks. Me gustaría cotizar una barra para mi evento.','',
  'Nombre: '+field.name.value.trim(),'WhatsApp: '+phone,'Evento: '+(field.type.value||'Por definir'),
  'Fecha: '+(field.date.value.split('-').reverse().join('/')||'Por definir'),
  'Invitados: '+(field.guests.value||'Por definir'),''];
 for(const group of groups){
  const items=selectedIn(group);if(!items.length)continue;
  lines.push(group.label+': '+items.map(i=>display(i)+(extra(i)?' (costo extra)':'')).join(', '));
 }
 if(field.notes.value.trim())lines.push('','Comentarios: '+field.notes.value.trim());
 lines.push('','¿Me confirman precio y disponibilidad? Gracias.');
 const msg=lines.join('\n'),base='https://wa.me/'+BUSINESS_WHATSAPP;
 const link=base+'?text='+encodeURIComponent(msg.toWellFormed?msg.toWellFormed():msg);
 $('message').value=msg;
 $('instructions').textContent=link.length>1900?'Tu solicitud es larga. Cópiala y pégala en el chat al abrir WhatsApp.':'WhatsApp abrirá el mensaje para que confirmes el envío.';
 $('whatsapp').href=link.length>1900?base:link;
 $('jumpForm').hidden=true;$('ready').hidden=false;form.hidden=true;$('message').focus({preventScroll:true});$('ready').scrollIntoView({block:'nearest'});
};
$('edit').onclick=()=>{$('ready').hidden=true;form.hidden=false;$('jumpForm').hidden=selected.size<10;field.name.focus()};
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('message').value);$('instructions').textContent='Solicitud copiada. Puedes pegarla en WhatsApp.'}
 catch{$('message').focus();$('message').select();$('instructions').textContent='El texto está seleccionado. Usa la opción Copiar de tu dispositivo.'}
};
const photos=[
 ['hero_bar','La barra con el letrero de M&J'],['foto_frutas_pure','Selección de frutas frescas'],
 ['foto_boda_detalle','Montaje para boda'],['foto_botanas_clean','Botanas para una fiesta de XV años'],
 ['foto_toppings','Charolas de complementos']
];
let photoIndex=0;
function openPhoto(i){
 photoIndex=(i+photos.length)%photos.length;
 const [file,title]=photos[photoIndex];
 $('photo').src='images/'+file+'.webp';$('photo').alt=title;
 $('caption').textContent=(photoIndex+1)+' / '+photos.length+' · '+title;
 if(!$('viewer').open)$('viewer').showModal();
}
photos.forEach(([file,title],i)=>{
 const b=document.createElement('button'),img=new Image();
 img.src='images/'+file+'.webp';img.alt=title;img.loading='lazy';
 b.append(img);b.onclick=()=>openPhoto(i);$('photos').append(b);
});
$('viewer').querySelector('.prior').onclick=()=>openPhoto(photoIndex-1);
$('viewer').querySelector('.next').onclick=()=>openPhoto(photoIndex+1);
$('viewer').onkeydown=e=>{if(e.key==='ArrowRight')openPhoto(photoIndex+1);if(e.key==='ArrowLeft')openPhoto(photoIndex-1)};
let swipeX;
$('photo').ontouchstart=e=>swipeX=e.touches.length===1?e.touches[0].clientX:null;
$('photo').ontouchend=e=>{const dx=e.changedTouches[0].clientX-swipeX;if(swipeX!==null&&Math.abs(dx)>55)openPhoto(photoIndex+(dx<0?1:-1))};
