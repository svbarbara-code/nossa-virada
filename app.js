'use strict';
const api='https://script.google.com/macros/s/AKfycbzn-tt6QEwq8ZLZFT5MEsl77Q_3Vn0ZEkV1E-B18YlG7vahF4JjytCk6Kjt_h0zFW6iog/exec';
const $=s=>document.querySelector(s),view=$('#view'),dlg=$('#modal'),form=$('#form'),nav=$('nav');
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const get=k=>{try{return localStorage.getItem('romas27:'+k)||''}catch{return ''}};
function set(k,v){try{localStorage.setItem('romas27:'+k,v)}catch{}}
const invite=location.hash.slice(1);
const link=location.origin+location.pathname+'#'+invite;
const slot=invite.slice(0,10);
const names=['Início','Presença','Ceia','Tarefas','Simpatias'];
const icons=['metal-0.png','metal-1.png','metal-2.png','metal-3.png','metal-4.png'];
function navIcon(index){
 return `<img class="navIcon" alt="" width="32" height="32" src="${icons[index]}">`;
}
const items=['Pernil','Farofa','Entrada de Catupiry','Batata gratinada','Surpresa de uva','Cheesecake','Torta ou bolo','Coca Zero','Coca Zero','Coca Zero','Mate','Água com gás','Espumante','Espumante','Complementos do Fitzgerald','Gelo','Gin para o Fitzgerald'];
// Keep the original IDs so rearranging the sections never reassigns a contribution.
const sections={
 k:['Poke bar',[]],
 s:['Salgados',[0,1,2,3]],
 d:['Sobremesas',[4,5,6]],
 a:['Bebidas alcoólicas',[12,13,16,14]],
 n:['Bebidas sem álcool',[7,8,9,10,11]],
 m:['Complementos',[15]],
 p:['Itens para simpatias',[]],
 o:['Outros itens',[]]
};
// Items from the first plan stay in the shared list but are hidden now that the menu is poke.
const retired=new Set([0,1,2,3,6,7,8,9,11]);
// Each ingredient: its color on the page, its name, and v (vegan) or p (spicy) from the group's own menu.
const poke=[
 ['Base',[['#f6f8ff','Arroz japonês','v']]],
 ['Proteínas',[['#ff9f8f','Salmão'],['#e8637c','Atum'],['#f6dccb','Ceviche'],['#c9a68e','Cogumelos','v'],['#9fdc8f','Edamame','v']]],
 ['Toppings',[['#c5e58c','Avocado','v'],['#ffc65c','Manga','v'],['#8ed6a5','Sunomono','v'],['#ff9d52','Cenoura','v'],['#c98be0','Cebola roxa','v'],['#f2566f','Tomate cereja','v'],['#6fc98a','Cebolinha','v']]],
 ['Cremosos',[['#fff6e3','Cream cheese'],['#ff9a76','Spicy mayo','p']]],
 ['Crocantes',[['#e9a15f','Chips de batata-doce ou mandioca','v'],['#4fae72','Couve crispy','v'],['#4c8f84','Nori','v'],['#f0dfb4','Gergelim','v']]],
 ['Molhos',[['#f3cf72','Ponzu','v'],['#a8684b','Tarê','v'],['#ff9a76','Spicy mayo','p'],['#b98352','Shoyu com gengibre','v']]]
];
// The game from the video the group chose. The last name drawn wins the money.
function luckyFriend(){
 return '<section class="feature game"><img class="featureArt" src="sortudo.svg" alt="" width="260" height="176">'+
  '<h3>Amigo sortudo</h3><p>Traga um chocolate e uma nota de R$ 10. Participa quem quiser.</p>'+
  '<ol class="steps">'+['Todos os chocolates e as notas vão para a mesa, e sorteamos um nome por vez.','Saiu o seu nome? Escolha um chocolate e saia do jogo.','O último nome leva todo o dinheiro!'].map(t=>'<li><p>'+t+'</p></li>').join('')+'</ol></section>';
}
const marks={v:'<img class="mark" src="folha.svg" alt="vegano">',p:'<img class="mark" src="pimenta.svg" alt="apimentado">'};
function pokeMenu(){
 const brought=choose('c').filter(([,v])=>v.item?.startsWith('k|'));
 return '<section class="feature"><img class="featureArt" src="poke.svg" alt="" width="260" height="176">'+
  '<h3>'+sections.k[0]+'</h3><p>Cada uma monta o seu bowl do jeito que quiser.</p>'+
  '<div class="legend"><span>'+marks.v.replace('alt="vegano"','alt=""')+'Vegano</span><span>'+marks.p.replace('alt="apimentado"','alt=""')+'Apimentado</span></div>'+
  '<ol>'+poke.map(([title,list])=>'<li><h4>'+title+'</h4><ul>'+
   list.map(([color,name,mark])=>'<li style="--c:'+color+'">'+name+(marks[mark]||'')+'</li>').join('')+'</ul></li>').join('')+'</ol>'+
  (brought.length?'<div class="brought"><h4>A turma também leva</h4>'+
   brought.map(([id,v])=>row(id,extraItem(v.item).label,v.note,v.name)).join('')+'</div>':'')+'</section>';
}
const categoryLabels=Object.fromEntries(Object.entries(sections).map(([code,[title]])=>[code,title]));
// The deployed service stores one item label, so preserve the category as a short prefix.
function extraItem(value=''){
 const code=value[0];
 return value[1]==='|'&&Object.hasOwn(sections,code)?{code,label:value.slice(2)}:{code:'o',label:value};
}
// Suggestions use the same versioned custom records, with a prefix outside the Ceia categories.
const unclaimed='Falta quem leva';
const isIdea=v=>v.item?.startsWith('z|');
// Keep the full suggestion ID in the note, leaving 38 characters for the quantity.
// Ordinary supplies have no prefix and keep their original 65-character note.
const ideaTag=id=>'@'+id+'|';
function supplyInfo(v){
 const note=v.note||'';
 const match=v.item?.startsWith('p|')&&/^@(c[0-9a-f]{24})\|/.exec(note);
 return match?{parent:match[1],quantity:note.slice(match[0].length)}:{parent:'',quantity:note};
}
function linkedTo(id){
 return choose('c').filter(([,v])=>supplyInfo(v).parent===id);
}
function supplyRow([id,v]){
 const {parent,quantity}=supplyInfo(v);
 const title=parent&&ideaDetails(rows[parent]).title;
 return row(id,extraItem(v.item).label,[quantity,title].filter(Boolean).join(' · '),v.name);
}
function needsEditor(id){
 const existing=linkedTo(id);
 const list=$('#needs');
 function add(key='c'+uid(),value={}){
  const part=document.createElement('div');
  part.className='need';
  part.dataset.key=key;
  const owner=value.name&&value.name!==unclaimed?value.name:'';
  part.innerHTML='<label>Item<input class="needName" maxlength="48" placeholder="Ex. uvas" value="'+esc(extraItem(value.item).label)+'"></label>'+
   '<label>Quantidade<input class="needQty" maxlength="38" placeholder="Opcional" value="'+esc(supplyInfo(value).quantity)+'"></label>'+
   '<button type="button" aria-label="Remover item">×</button>'+
   (owner?'<small>Quem leva: '+esc(owner)+'</small>':'');
  const name=part.querySelector('input');
  part.querySelector('button').onclick=()=>{
   if(owner&&!confirm('Remover da Ceia o item que '+owner+' vai levar?'))return;
   part.remove();
   $('#addNeed').focus();
  };
  list.append(part);
  return name;
 }
 for(const [key,v] of existing)add(key,v);
 if(!existing.length)add();
 $('#addNeed').onclick=()=>add().focus();
}
function readNeeds(id,clear){
 const previous=new Map(linkedTo(id)),changes=[],seen=new Set();
 if(!clear)for(const part of document.querySelectorAll('#needs .need')){
  const key=part.dataset.key,old=previous.get(key);
  const name=part.querySelector('.needName'),label=name.value.trim();
  const quantity=part.querySelector('.needQty').value.trim();
  if(!label&&!quantity&&!old)continue;
  const normalized=label.normalize('NFC').replace(/\s+/g,' ').toLocaleLowerCase('pt-BR');
  if(!label||seen.has(normalized)){
   $('#err').textContent=label?'Esse item já está na sugestão. Ajuste a quantidade.':'Digite o nome do item ou remova a linha.';
   name.focus();
   return null;
  }
  seen.add(normalized);
  previous.delete(key);
  const item='p|'+label,note=ideaTag(id)+quantity;
  if(old?.item!==item||old?.note!==note)changes.push({id:key,v:old?.v||0,item,note,name:old?.name||unclaimed,clear:false});
 }
 for(const [key,v] of previous)changes.push({id:key,v:v.v,clear:true});
 return changes;
}
function supplies(){
 const list=choose('c').filter(([,v])=>extraItem(v.item).code==='p');
 return section(sections.p[0])+
  (list.length?list.map(supplyRow).join(''):
   '<p class="supplyHint">Ainda não há itens na lista. Adicione só o que a turma combinar de levar.</p>')+
  '<button class="link addSupply" data-edit="c" data-mode="supply">+ Adicionar item para simpatia</button>';
}
// The static ideas never become contribution or supply records.
const groupIdeas=[
 ['uvas.png','As 12 uvas','Amor e sorte','À meia-noite, coma uma uva para cada mês do ano e faça um pedido a cada uma. Debaixo da mesa, se quiser!'],
 ['notas.png','Dinheiro no sapato','Prosperidade','Antes da virada, coloque uma nota de dinheiro em cada sapato.']
];
const inspirations=[
 ['viagem.png','Passaporte para 2027','Viagens','Dê uma volta pelo salão com a bolsa na mão e imagine o próximo destino. Vale sonhar com uma viagem da turma!'],
 ['passo.png','Três pulinhos com o pé direito','Sorte e oportunidades','À meia-noite, dê três pulinhos com o pé direito. A cada pulo, pense em uma oportunidade que gostaria de receber.'],
 ['porta.png','Portas abertas','Novos caminhos','Na virada, abra a porta do salão para deixar 2026 sair e dar as boas-vindas a 2027.'],
 ['rolha.png','A rolha da fortuna','Prosperidade','Guarde a rolha do primeiro espumante aberto na virada e faça um pedido para o ano novo.'],
 ['avanco.png','Colherada de lentilha','Prosperidade','Na virada, coma uma colherada de lentilha e pense em algo que você quer ver crescer em 2027.']
];
// Stable codes keep the intention and title together within the 50-character item field.
const intentions={b:'Boas energias',a:'Amor',c:'Amor e sorte',f:'Felicidade',h:'Harmonia',j:'Amizade',n:'Novos caminhos',p:'Prosperidade',r:'Progresso',s:'Saúde',o:'Sorte e oportunidades',t:'Paz',v:'Viagens'};
function ideaDetails(v){
 const raw=v?.item?.slice(2)||'';
 return raw[1]==='|'&&Object.hasOwn(intentions,raw[0])?{code:raw[0],title:raw.slice(2)}:{code:'b',title:raw};
}
function goalLine(goal){
 return '<span class="goal"><strong>Para atrair</strong> '+esc(goal)+'</span>';
}
function ritual([icon,title,goal,description]){
 return '<article class="ritual"><img alt="" src="'+icon+'"><div><h4>'+esc(title)+'</h4>'+goalLine(goal)+'<p>'+esc(description)+'</p></div></article>';
}
function suggestion([id,v]){
 const {title,code}=ideaDetails(v);
 return '<button class="row suggestion" data-edit="'+esc(id)+'"><span><b>'+esc(title)+'</b>'+goalLine(intentions[code])+'<small>'+esc(v.note)+'</small></span><i>'+esc(v.name)+' ›</i></button>';
}
function simpatias(){
 const ideas=choose('c').filter(([,v])=>isIdea(v));
 return '<h2>Simpatias <em>da virada</em></h2>'+
  '<p>Qual vai ser a nossa simpatia este ano?</p>'+
  '<button class="primary" data-edit="c" data-mode="idea">+ Sugerir uma simpatia</button>'+
  (ideas.length?section('Sugestões da turma')+ideas.map(suggestion).join(''):'')+
  section('Ideias que surgiram no grupo')+groupIdeas.map(ritual).join('')+
  section('Inspirações para a virada')+inspirations.map(ritual).join('')+
  supplies();
}
function contributions(){
 const extra=choose('c').filter(([,v])=>!isIdea(v)).map(([id,v])=>({id,...v,...extraItem(v.item)}));
 return Object.entries(sections).map(([code,[title,indices]])=>{
  if(code==='k')return ''; // Shown with the poke menu.
  if(code==='p')return supplies();
  const group=indices.filter(i=>!retired.has(i)).map(i=>{
   const id='i'+i,v=rows[id]||{};
   const desc=[i===14?'Xarope, limão siciliano e Angostura':'',v.note].filter(Boolean).join(' · ');
   return row(id,items[i],desc,v.name||'Falta quem leva');
  });
  for(const entry of extra)if(entry.code===code)group.push(row(entry.id,entry.label,entry.note,entry.name));
  return group.length?section(title)+group.join(''):'';
 }).join('');
}
const tasks={5:'Conferir se o espumante e os ingredientes do Fitzgerald vão dar para todos',13:'Ajudar a montar os balões e a cortina'};

// t0–t16 belong to the original plan. Keep t5 and t13 unchanged.
function taskList(){
 const list=Object.entries(tasks).map(([num,title])=>({id:'t'+num,title,...rows['t'+num]}));
 for(const [id,value] of Object.entries(rows)){
  if(!/^t[0-9]{2}$/.test(id)||Number(id.slice(1))<17||!value.note)continue;
  const [title,note='']=value.note.split('\n');
  list.push({...value,id,title,note});
 }
 return list;
}
function nextTask(){
 for(let i=17;i<=99;i++)if(!rows['t'+i]?.note)return 't'+i;
}
function taskPage(){
 const all=taskList(),done=all.filter(t=>t.done).length;
 return '<h2>Quem <em>ajuda?</em></h2><p>Adicione uma tarefa ou toque em uma da lista para assumir ou marcar como concluída.</p>'+
  mainBtn('t','+ Adicionar tarefa')+
  section(done+' de '+all.length+' tarefas concluídas')+
  all.map(t=>row(t.id,(t.done?'✓ ':'')+t.title,t.note,t.name||(t.done?'Concluída':'Eu ajudo'))).join('');
}
// The address stays in the shared list, behind the invitation. Its first line is what the map searches for.
function place(note){
 const [address,...rest]=note.split('\n');
 const [street,area]=address.split(/, (?=\D)(.*)/s);
 const details=[area,...rest].filter(Boolean).map(line=>'<small>'+esc(line)+'</small>').join('');
 return '<div class="place"><img src="pino.svg" alt="" width="64" height="80"><div><b>'+esc(street)+'</b>'+details+'</div>'+
  '<a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent(address)+'">Abrir no Google Maps</a></div>';
}
let seq=0,rows={},page=0,ready=false,busy=false,writing=false,editing=null,timer;
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,3400)}
const choose=(obj)=>Object.entries(rows).filter(([k,v])=>k[0]===obj&&v.name);
function section(label){return '<h3 class="section">'+label+'</h3>'}
function row(id,title,sub,cta){return '<button class="row" data-edit="'+id+'"><span><b>'+esc(title)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span><i>'+esc(cta)+' ›</i></button>'}
const mainBtn=(id,label)=>'<button class="primary" data-edit="'+id+'">'+label+'</button>';
function render(){
 document.body.dataset.page=page;
 nav.hidden=false;$('#share').hidden=false;
 if(!nav.childElementCount)nav.innerHTML=names.map((n,i)=>'<button data-tab="'+i+'" aria-current="'+(i===page)+'">'+navIcon(i)+n+'</button>').join('');
 Array.from(nav.children).forEach((el,i)=>el.setAttribute('aria-current',String(i===page)));
 const guests=choose('g'),going=guests.filter(([,v])=>v.answer==='sim'),sum=k=>going.reduce((a,[,v])=>a+v[k],0);
 const mine=get(slot),me=rows[mine]?.name?rows[mine]:null;
 let button=mainBtn(me?mine:'g',me?'Editar minha resposta':'Confirmar presença');
 let stats='<div class="stats"><div><b>'+sum('adults')+'</b>Adultos</div><div><b>'+sum('kids')+'</b>Crianças</div><div><b>'+(sum('adults')+sum('kids'))+'</b>Confirmados</div></div>';
 const info=rows.info?.note;
 const notice=info?place(info):'';
 let html='';
 if(page===0)html='<h2>Vamos virar o ano <em>juntas?</em></h2><p>O salão do prédio já está reservado. Crianças, amigos e agregados são bem-vindos! O jantar é poke, e cada uma leva o que for beber.</p>'+notice+button+stats+luckyFriend()+'<button class="row" data-tab="2">Escolher o que levar <i>Ceia ›</i></button><button class="row" data-tab="3">Dar uma mão na festa <i>Tarefas ›</i></button>';
 if(page===1)html='<h2>Quem <em>vem?</em></h2><p>Inclua quem vai com você. Se seu nome já estiver na lista, toque nele para atualizar a resposta.</p>'+button+stats+section('Respostas')+(guests.map(([k,v])=>row(k,v.name,v.answer==='nao'?'':v.adults+' adulto(s) · '+v.kids+' criança(s)',{sim:'Vai',nao:'Não vai',talvez:'Talvez'}[v.answer])).join('')||'<p>Ainda não recebemos respostas.</p>');
 if(page===2)html='<h2>Quem leva <em>o quê?</em></h2><p>Toque em um item para informar quem leva ou ajustar a quantidade.</p>'+mainBtn('c','+ Adicionar outro item')+pokeMenu()+contributions();
 if(page===3)html=taskPage();
 if(page===4)html=simpatias();
 view.innerHTML=html;
}
const input=(label,k,value,len=40,req=true)=>'<label>'+label+'<input name="'+k+'" maxlength="'+len+'" value="'+esc(value)+'" '+(req?'required':'')+'></label>';
const select=(label,k,val,options)=>'<label>'+label+'<select name="'+k+'">'+Object.entries(options).map(([key,v])=>'<option value="'+key+'" '+(key===val?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
function memberPicker(kind,current){
 const label=kind==='idea'?'Quem sugere?':kind==='g'?'Seu nome':kind==='t'?'Quem vai ajudar?':'Quem leva?';
 const roster=new Map();
 const remember=name=>{
  if(typeof name!=='string'||!name.trim()||name===unclaimed)return;
  const key=name.trim().normalize('NFC').toLocaleLowerCase('pt-BR');
  if(!roster.has(key))roster.set(key,name.trim());
 };
 (rows.members||[]).forEach(remember);
 Object.values(rows).forEach(v=>remember(v.name));
 remember(current);
 const list=[...roster.values()].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 const choices=list.map(n=>'<option value="'+esc(n)+'"'+(n.localeCompare(current,'pt-BR',{sensitivity:'accent'})===0?' selected':'')+'>'+esc(n)+'</option>').join('');
 const unassigned=kind==='t';
 const option=kind==='c'?'<option id="pending" value="'+unclaimed+'" '+(current===unclaimed?'selected':'')+'>'+unclaimed+'</option>':'';
 return '<label>'+label+'<select id="member" '+(unassigned?'':'required')+'><option value="">'+(unassigned?'Em aberto':'Escolha um nome')+'</option>'+option+choices+'<option value=":other:">Outro nome…</option></select></label>'+
  '<label id="other" hidden>Digite o nome<input name="customName" autocomplete="off" maxlength="40" disabled required></label><small id="existing" hidden></small>';
}
function setupMemberPicker(kind,fresh){
 const picker=$('#member'),extra=$('#other'),other=form.elements.customName;
 const sync=()=>{
  other.disabled=extra.hidden=picker.value!==':other:';
  if(!other.disabled)other.focus();
  if(kind!=='g'||!fresh)return;
  const found=choose('g').find(([,v])=>v.name.toLocaleLowerCase('pt-BR')===picker.value.toLocaleLowerCase('pt-BR'));
  const note=$('#existing');
  note.hidden=!found;
  note.textContent=found?'Já existe uma resposta com esse nome. Abra a resposta para editar ou escolha outro nome.':'';
  $('#save').textContent=found?'Abrir resposta existente':'Salvar';
  $('#extras').hidden=!!found||form.elements.answer.value==='nao';
  form.elements.answer.closest('label').hidden=!!found;
  for(const el of document.querySelectorAll('#extras input'))el.disabled=$('#extras').hidden;
  editing.existing=found?.[0];
 };
 picker.onchange=sync;
 sync();
}
function edit(id,mode){
 const kind=id[0],fresh=id.length===1;
 if(id==='t'){
  id=nextTask();
  if(!id){toast('A lista está cheia. Retire uma tarefa concluída para liberar espaço.');return}
 }
 const i=+id.slice(1),customTask=kind==='t'&&i>=17;
 const v=(customTask?taskList().find(t=>t.id===id):rows[id])||{};
 editing={id:fresh&&kind!=='t'?kind+uid():id,v:rows[id]?.v||0};
 const idea=mode==='idea'||(kind==='c'&&isIdea(v));
 const supply=mode==='supply'||(kind==='c'&&extraItem(v.item).code==='p');
 const linked=supplyInfo(v);
 const title=idea?(fresh?'Sugerir uma simpatia':'Editar sugestão'):supply?'Item para simpatia':kind==='g'?'Sua presença':kind==='c'?'Outro item':kind==='i'?items[i]:customTask?(fresh?'Nova tarefa':'Editar tarefa'):tasks[i];
 let body='<h2>'+esc(title)+'</h2>';
 if(customTask)body+=input('O que precisa ser feito?','taskTitle',v.title,110);
 if(idea){
  const details=ideaDetails(v);
  body+=input('Nome da simpatia','item',details.title,Math.max(46,details.title.length));
  body+=select('Para atrair','intention',details.code,intentions);
  body+='<label>Como fazer?<textarea rows="3" name="note" maxlength="65" required>'+esc(v.note)+'</textarea></label>';
 }else if(kind==='c'){
  const {code,label}=extraItem(v.item);
  body+=input(supply?'Qual item?':'O que vai levar?','item',label,Math.max(48,label.length));
  if(linked.parent)body+='<input type="hidden" name="category" value="p"><small>Simpatia · '+esc(ideaDetails(rows[linked.parent]).title||'Sugestão da turma')+'</small>';
  else body+=select('Categoria','category',supply?'p':fresh?'':code,{'':'Escolha uma categoria',...categoryLabels});
 }
 body+=memberPicker(idea?'idea':kind,v.name||(supply?unclaimed:'')||((kind==='c'||kind==='i')?rows[get(slot)]?.name:'')||'');
 if(kind==='g'){
 body+=select('Você vem?','answer',v.answer||'sim',{sim:'Vou!',talvez:'Talvez',nao:'Não vou'})+'<div id="extras"><div class="pair"><label>Adultos com você<input type="number" required min="1" max="30" name="adults" value="'+(v.adults??1)+'"></label><label>Crianças<input type="number" min="0" required max="30" name="kids" value="'+(v.kids??0)+'"></label></div><small>Inclua você no total de adultos.</small></div>';
 }else if(idea){
  body+='<fieldset class="needs"><legend>O que precisa?</legend>'+
   '<small>Opcional. Os itens aparecem na Ceia para a turma escolher quem leva.</small>'+
   '<div id="needs"></div><button type="button" class="link" id="addNeed">+ Adicionar outro item</button></fieldset>';
 }else{
 body+=input(linked.parent?'Quantidade (opcional)':supply?'Quantidade ou observação (opcional)':kind==='t'?'Observação (opcional)':'Quantidade ou porções (opcional)','note',linked.quantity,linked.parent?38:65,false);
 if(kind==='t')body+='<label><input name="done" type="checkbox" '+(v.done?'checked':'')+'> Tarefa concluída</label>';
 }
 const removeLabel=idea?'Excluir sugestão':customTask?'Excluir tarefa':kind==='t'?'Limpar atribuição e detalhes':'Retirar da lista';
 $('#fields').innerHTML=body+'<small>Visível para quem tem o convite. Evite informações pessoais.</small>'+(v.name||v.note||v.title||v.done?'<button type="button" class="link" id="remove">'+removeLabel+'</button>':'');
 $('#err').textContent='';$('#save').textContent='Salvar';dlg.showModal();dlg.scrollTop=0;
 if(kind==='g'){const ans=form.elements.answer;ans.onchange=()=>{$('#extras').hidden=ans.value==='nao';for(const el of document.querySelectorAll('#extras input'))el.disabled=$('#extras').hidden};ans.onchange()}
 setupMemberPicker(idea?'idea':kind,fresh);
 if(kind==='c'&&!idea){
  const category=form.elements.category;
  category.onchange=()=>{
   const pending=$('#pending');
   pending.disabled=pending.hidden=category.value!=='p';
   if(pending.disabled&&$('#member').value===unclaimed)$('#member').value='';
  };
  category.onchange();
 }
 if(idea){
  needsEditor(editing.id);
  const note=form.elements.note;
  note.insertAdjacentHTML('afterend','<small id="length"></small>');
  note.oninput=()=>$('#length').textContent=note.value.length+' de 65 caracteres';
  note.oninput();
 }
}
async function request(data={}){
 const res=await fetch(api,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({key:invite,...(data.id?.startsWith('g')?{vote:rows[data.id]?.vote||''}:{}),...data}),signal:AbortSignal.timeout(25000)});
 if(!res.ok)throw Error('network');return res.json()
}
function locked(msg){
 view.innerHTML='<h2>Abra o <em>convite</em></h2><p>'+msg+'</p><form id="entry"><label>Link do grupo<input autocomplete="off" placeholder="Cole aqui o link completo" required></label><button class="primary">Entrar na festa</button></form>';
 $('#entry').onsubmit=e=>{e.preventDefault();const code=$('#entry input').value.trim().split('#').pop();if(/^[\w-]{32}$/.test(code)){location.hash=code;location.reload()}else toast('Cole o link inteiro, incluindo o final.')};
}
let retryPending=false,updatePending=false;
function syncList(){
 if(document.hidden||dlg.open||writing||busy){updatePending=true;return}
 load();
}
async function load(){
 if(!/^[\w-]{32}$/.test(invite))return locked('Use o link completo enviado no grupo para ver a lista e participar.');
 if(busy||writing||dlg.open)return;
 const stamp=seq;busy=true;updatePending=false;
 try{
 const data=await request();if(writing||stamp!==seq)return;
 if(dlg.open){updatePending=true;return}
 if(data.error==='invite'){ready=retryPending=false;nav.hidden=true;$('#share').hidden=true;$('#status').textContent='';return locked('Convite inválido. Peça o link atualizado no grupo.')}
 if(!data.rows)throw Error();
 retryPending=false;$('#status').textContent='';
 if(!ready||JSON.stringify(rows)!==JSON.stringify(data.rows)){rows=data.rows;ready=true;render()}
 }catch{
 if(stamp!==seq||writing)return;
 retryPending=true;
 if(!ready)view.innerHTML='<h2>Sem conexão</h2>';
 $('#status').innerHTML='Vamos tentar atualizar a lista novamente. <button class="link" id="refresh">Tentar de novo</button>';
 }finally{
 busy=false;
 if(updatePending&&!writing&&!dlg.open&&!document.hidden)syncList();
 }
}
async function save(clear=false){
 if(writing)return;
 if(editing.existing&&!clear){const id=editing.existing;dlg.close();edit(id);return}
 const f=Object.fromEntries(new FormData(form));
 const picker=$('#member');
 if(picker)f.name=picker.value===':other:'?f.customName:picker.value;
 delete f.customName;
 if(!clear&&'category' in f&&!f.category){$('#err').textContent='Escolha uma categoria.';return}
 const isTask=editing.id.startsWith('t');
 if(!clear&&isTask&&picker.value===':other:'&&!f.name.trim()){$('#err').textContent='Digite um nome ou escolha Em aberto.';return}
 if(!clear&&(isTask?['taskTitle']:['name','item']).some(k=>k in f&&!f[k].trim())){$('#err').textContent='Preencha os campos antes de salvar.';return}
 if('taskTitle' in f&&!clear){
  // The shared task record has a 110-character note field. Use its first line as the title.
  f.note=[f.taskTitle.trim(),f.note.trim()].filter(Boolean).join('\n');
  if(f.note.length>110){$('#err').textContent='Encurte a tarefa ou a observação em '+(f.note.length-110)+' caractere(s).';return}
  delete f.taskTitle;
 }
 if(!clear&&editing.id.startsWith('c')&&!('category' in f)){
  if(!f.note.trim()){$('#err').textContent='Conte como fazer a simpatia.';return}
  const title=f.item.trim();
  if(title.length>46&&f.intention!=='b'){$('#err').textContent='Encurte o nome da simpatia para 46 caracteres para salvar a intenção.';return}
  f.item='z|'+(f.intention==='b'?'':f.intention+'|')+title;
  delete f.intention;
  f.note=f.note.trim();
 }
 const idea=editing.id.startsWith('c')&&!('category' in f);
 const changes=idea?readNeeds(editing.id,clear):[];
 if(!changes)return;
 const parent=supplyInfo(rows[editing.id]||{}).parent;
 if(parent&&!clear)f.note=ideaTag(parent)+f.note.trim();
 if(f.category){
  if(f.category==='o'&&f.item.length>48)f.item=f.item.trim();
  else f.item=f.category+'|'+f.item.trim();
  if(f.item.length>50){$('#err').textContent='Use até 48 caracteres no nome do item.';return}
  delete f.category;
 }
 const payload={...editing,...f,clear,adults:+(f.adults||1),kids:+(f.kids||0),done:f.done==='on'};
 const enabled=[...form.elements].filter(el=>!el.disabled);
 seq++;writing=true;$('#err').textContent='';$('#save').textContent='Salvando…';for(const el of enabled)el.disabled=true;
 // Save the suggestion before its supplies and remove it last on deletion.
 const writes=clear?[...changes,payload]:[payload,...changes];
 let saved=0;
 try{
 for(const change of writes){
  if(writes.length>1)$('#save').textContent='Salvando '+(saved+1)+' de '+writes.length+'…';
  const data=await request(change);
  if(data.rows){rows=data.rows;render()}
  if(data.error){
   if(['conflict','duplicate'].includes(data.error)){
    dlg.close();
    toast(data.error==='duplicate'?'Esse nome já respondeu. Toque nele na lista ou acrescente uma inicial.':
      saved?'Parte foi salva. Outra pessoa editou a lista. Confira os itens na Ceia.':'Alguém acabou de editar. Confira a lista e tente de novo.');
    return;
   }
   throw Error();
  }
  if(!data.rows)throw Error();
  if(change===payload&&!clear)editing.v=rows[payload.id]?.v??payload.v+1;
  saved++;
 }
 if(payload.id[0]==='g'&&(editing.v===0||get(slot)===payload.id))set(slot,clear?'':payload.id);
 retryPending=false;updatePending=false;dlg.close();$('#status').textContent='';render();toast(clear?'Retirado da lista':'Salvo para a turma!');
 }catch{updatePending=true;$('#err').textContent=saved?'Só parte das alterações foi confirmada. Confira os itens na Ceia antes de tentar novamente.':'Não foi possível confirmar se a alteração foi salva. Confira a conexão e feche esta janela para verificar a lista.'}
 finally{writing=false;$('#save').textContent='Salvar';for(const el of enabled)el.disabled=false}
}
form.onsubmit=e=>{e.preventDefault();save()};
dlg.oncancel=e=>{if(writing)e.preventDefault()};
$('#close').onclick=()=>dlg.close();
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.tab!==undefined&&ready){page=+b.dataset.tab;render();window.scrollTo(0,0)}
 if(b.dataset.edit)edit(b.dataset.edit,b.dataset.mode);
 if(b.id==='refresh')syncList();
 if(b.id==='remove'){
  const msg=isIdea(rows[editing.id]||{})?(linkedTo(editing.id).length?'Excluir a sugestão e todos os itens ligados a ela na Ceia, inclusive os que já têm responsável?':'Excluir esta sugestão de simpatia?'):form.elements.taskTitle?'Excluir esta tarefa?':editing.id.startsWith('t')?'Limpar os detalhes e deixar a tarefa em aberto?':'Retirar esta resposta da lista de todo o grupo?';
  if(confirm(msg))save(true);
 }
});
$('#share').onclick=async()=>{
 try{if(navigator.share)await navigator.share({title:'Nossa virada 2027',text:'Confirme sua presença e escolha o que levar!',url:link});
 else{await navigator.clipboard.writeText(link);toast('Convite copiado! Compartilhe só com a turma.')}}catch(e){if(e.name!=='AbortError')prompt('Copie o convite para a turma',link)}
};
window.onhashchange=()=>location.reload();
// Each save returns the latest list. Check other devices only while the page is visible.
function resumeSync(){if((ready||retryPending)&&!document.hidden)syncList()}
document.addEventListener('visibilitychange',resumeSync);
window.addEventListener('online',resumeSync);
dlg.addEventListener('close',()=>{if(updatePending)syncList()});
setInterval(resumeSync,10000);
load();
