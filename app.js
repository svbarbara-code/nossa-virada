'use strict';
const api='https://script.google.com/macros/s/AKfycbzn-tt6QEwq8ZLZFT5MEsl77Q_3Vn0ZEkV1E-B18YlG7vahF4JjytCk6Kjt_h0zFW6iog/exec';
const $=s=>document.querySelector(s),view=$('#view'),dlg=$('#modal'),form=$('#form'),nav=$('nav');
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const get=k=>{try{return localStorage.getItem('romas27:'+k)||''}catch{return ''}};
function set(k,v){try{localStorage.setItem('romas27:'+k,v)}catch{}}
const invite=location.hash.slice(1);
const link=location.origin+location.pathname+'#'+invite;
const slot=invite.slice(0,10);
const names=['Início','Presença','Ceia','Tarefas','Roteiro'];
const paths=['M3 10l9-7 9 7v11h-7v-7h-4v7H3Z','M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2','M2 3v5q0 4 4 4t4-4V3M6 3v18M20 21V3q-6 2-5 10h5','M5 3h14v18H5zM8 11l3 3 5-6','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2'];
const items=['Pernil','Farofa','Entrada de Catupiry','Batata gratinada','Surpresa de uva','Cheesecake','Torta ou bolo','Coca Zero','Coca Zero','Coca Zero','Mate','Água com gás','Espumante','Espumante','Complementos do Fitzgerald','Gelo','Gin para o Fitzgerald','Água sem gás','Suco','Arroz branco','Salada de grão-de-bico','Romã','Arroz japonês','Nori e shoyu','Frango cozido e tofu','Pepino, manga e cenoura'];
const categories={0:'Salgados',4:'Sobremesas',7:'Bebidas e gelo',17:'Para completar a mesa',22:'Se for poke ou temaki'};
const tasks=['Conferir os convites que faltam','Encerrar a votação e avisar o grupo','Confirmar adultos e crianças','Ver endereço, portaria e horários com a anfitriã','Combinar as porções e o que as crianças comem','Contar os brindes com e sem álcool','Acertar encomendas e custos com o grupo','Conferir filtro, geladeira e forno','Separar pratos, taças, copos e talheres','Levar guardanapos, abridor e faca','Montar a playlist','Separar papel e lápis para as crianças','Levar fita e bomba para os balões','Montar o cantinho das fotos em dupla','Tirar a foto da turma','Organizar o brinde e a simpatia da romã','Dividir as sobras e deixar o salão em ordem'];
const days={0:'20/12',2:'22/12',4:'23/12',7:'29/12',10:'30/12',13:'31/12'};
const times=[['19h','Montagem em dupla','Encher os balões e pendurar a cortina no cantinho das fotos.'],['20h','Chegada e petiscos','Servir a entrada e convidar as crianças a desenhar desejos para 2027.'],['21h30','Hora da ceia','Se for pernil, combinar a vez de cada prato no forno. Se for poke, deixar os molhos à parte.'],['23h','Sobremesas e foto da turma','Cada uma escreve um desejo para o ano que vem. Quem quiser lê o seu em voz alta.'],['23h50','Taças na mão','Preparar os brindes com e sem álcool.'],['00h','Feliz 2027!','Abraços e uma chance pra romã.'],['Na saída','Todo mundo ajuda','Dividir as sobras, tirar o lixo e devolver o salão no horário combinado.']];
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
 nav.innerHTML=names.map((n,i)=>'<button data-tab="'+i+'" aria-current="'+(i===page)+'"><svg viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'+n+'</button>').join('');
 const guests=choose('g'),going=guests.filter(([,v])=>v.answer==='sim'),votes=guests.filter(([,v])=>v.answer!=='nao'&&v.vote),sum=k=>going.reduce((a,[,v])=>a+v[k],0);
 const mine=get(slot),me=rows[mine]?.name?rows[mine]:null;
 let button=mainBtn(me?mine:'g',me?'Editar minha resposta':'Responder e votar');
 let stats='<div class="stats"><div><b>'+sum('adults')+'</b>Adultos</div><div><b>'+sum('kids')+'</b>Crianças</div><div><b>'+votes.length+'</b>Votos</div></div>';
 let poll=section('Votação da ceia · até 20/12')+'<div class="poll">'+[['pernil','Ceia com pernil'],['poke','Poke e temaki'],['ambos','Tanto faz']].map(([k,label])=>{
 let v=votes.filter(([,g])=>g.vote===k).length;return '<div class="pair"><span>'+label+'</span><b>'+v+'</b></div><div class="bar"><div style="width:'+100*v/(votes.length||1)+'%"></div></div>'}).join('')+'</div>';
 const info=rows.info?.note;
 const notice=info?'<div class="callout">'+esc(info)+'</div>':'';
 let html='';
 if(page===0)html='<h2>Vamos virar o ano <em>juntas?</em></h2><p>O salão do prédio já está reservado. Crianças, amigos e agregados são bem-vindos! Cada uma leva uma coisa.</p>'+notice+button+'<small>Vote até 20/12 e confirme seu grupo até 22/12.</small>'+stats+poll+'<button class="row" data-tab="2">Escolher o que levar <i>Ceia ›</i></button><button class="row" data-tab="3">Dar uma mão na festa <i>Tarefas ›</i></button><button class="row" data-tab="4">Ver os horários sugeridos <i>Roteiro ›</i></button>';
 if(page===1)html='<h2>Quem <em>vem?</em></h2><p>Uma resposta e um voto por grupo. Se seu nome já está aqui, toque nele para atualizar.</p>'+button+stats+section('Respostas')+(guests.map(([k,v])=>row(k,v.name,v.answer==='nao'?'':v.adults+' adulto(s) · '+v.kids+' criança(s)',{sim:'Vai',nao:'Não vai',talvez:'Talvez'}[v.answer])).join('')||'<p>Ainda não recebemos respostas.</p>')+poll;
 if(page===2)html='<h2>Quem leva <em>o quê?</em></h2><p>A lista começou no grupo em 17/12. Toque num item para levar ou ajustar a quantidade. Vamos esperar a votação antes de comprar.</p>'+mainBtn('c','+ Adicionar outro item')+items.map((label,i)=>{
 const id='i'+i,v=rows[id]||{};return(categories[i]?section(categories[i]):'')+row(id,label,[i===14?'Xarope, limão siciliano e Angostura':'',v.note].filter(Boolean).join(' · '),v.name||'Eu levo')}).join('')+(choose('c').length?section('Mais itens da turma')+choose('c').map(([k,v])=>row(k,v.item,v.note,v.name)).join(''):'');
 if(page===3)html='<h2>Quem <em>ajuda?</em></h2><p>O salão está reservado e a decoração já foi comprada. Os prazos abaixo são sugestões.</p><p><b>'+tasks.filter((_,i)=>rows['t'+i]?.done).length+' de '+tasks.length+' tarefas concluídas</b></p>'+tasks.map((v,i)=>{let id='t'+i,a=rows[id]||{};return (days[i]?section(days[i]):'')+row(id,(a.done?'✓ ':'')+v,a.note,a.name||'Eu ajudo')}).join('');
 if(page===4)html='<div class="eyebrow">31 de dezembro · quinta-feira</div><h2>A noite <em>do dia 31</em></h2>'+ (notice||'<p>Horários sugeridos. Falta confirmar o acesso ao salão e o horário de saída.</p>')+'<button class="link" data-edit="info">Atualizar aviso da organização ›</button>'+times.map(([h,t,d])=>'<div class="row time"><strong>'+h+'</strong><span><b>'+t+'</b><small>'+d+'</small></span></div>').join('')+'<p class="callout">Cada uma leva o utensílio de servir do seu prato. Combinem as entregas com a anfitriã no privado.</p>';
 view.innerHTML=html+'<p class="hint">Quem tem o convite pode ver e editar a lista. Use só o primeiro nome. Envie endereços e restrições alimentares no privado.</p><button class="link" id="refresh">Atualizar lista ⟳</button>';
}
const input=(label,k,value,len=40,req=true)=>'<label>'+label+'<input name="'+k+'" maxlength="'+len+'" value="'+esc(value)+'" '+(req?'required':'')+'></label>';
const select=(label,k,val,options)=>'<label>'+label+'<select name="'+k+'">'+Object.entries(options).map(([key,v])=>'<option value="'+key+'" '+(key===val?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
function memberPicker(kind,current){
 const label=kind==='g'?'Seu nome':kind==='t'?'Quem vai ajudar?':'Quem leva?';
 const roster=new Map();
 const remember=name=>{
  if(typeof name!=='string'||!name.trim())return;
  const key=name.trim().normalize('NFC').toLocaleLowerCase('pt-BR');
  if(!roster.has(key))roster.set(key,name.trim());
 };
 (rows.members||[]).forEach(remember);
 Object.values(rows).forEach(v=>remember(v.name));
 remember(current);
 const list=[...roster.values()].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 const choices=list.map(n=>'<option value="'+esc(n)+'"'+(n.localeCompare(current,'pt-BR',{sensitivity:'accent'})===0?' selected':'')+'>'+esc(n)+'</option>').join('');
 return '<label>'+label+'<select id="member" required><option value="">Escolha um nome</option>'+choices+'<option value=":other:">Outro nome…</option></select></label>'+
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
function edit(id){
 const v=rows[id]||{},kind=id[0],i=+id.slice(1),fresh=id.length===1;
 editing={id:fresh?kind+uid():id,v:v.v||0};
 const title=id==='info'?'Aviso para a turma':kind==='g'?'Presença e voto':kind==='c'?'Outro item':kind==='i'?items[i]:tasks[i];
 let body='<h2>'+title+'</h2>';
 if(id==='info')body+='<label>Combinados e horários<textarea rows="4" maxlength="110" name="note" placeholder="Deixe endereço e portaria no privado.">'+esc(v.note)+'</textarea></label>';
 else{
 if(kind==='c')body+=input('O que vai levar?','item',v.item,50);
 body+=memberPicker(kind,v.name||(kind!=='g'?rows[get(slot)]?.name:'')||'');
 if(kind==='g'){
 body+=select('Você vem?','answer',v.answer||'sim',{sim:'Vou!',talvez:'Talvez',nao:'Não vou'})+'<div id="extras"><div class="pair"><label>Adultos com você<input type="number" required min="1" max="30" name="adults" value="'+(v.adults??1)+'"></label><label>Crianças<input type="number" min="0" required max="30" name="kids" value="'+(v.kids??0)+'"></label></div><small>Inclua você no total de adultos.</small>'+select('Qual ceia você prefere?','vote',v.vote||'',{'':'Vou decidir depois',pernil:'Pernil com acompanhamentos',poke:'Poke e temaki',ambos:'Tanto faz'})+'</div>';
 }else{
 body+=input(kind==='t'?'Observação (opcional)':'Quantidade ou porções (opcional)','note',v.note,65,false);
 if(kind==='t')body+='<label><input name="done" type="checkbox" '+(v.done?'checked':'')+'> Tarefa concluída</label>';
 }}
 $('#fields').innerHTML=body+'<small>Visível para quem tem o convite. Evite informações pessoais.</small>'+(v.name||v.note?'<button type="button" class="link" id="remove">Retirar da lista</button>':'');
 $('#err').textContent='';$('#save').textContent='Salvar';dlg.showModal();dlg.scrollTop=0;
 if(kind==='g'){const ans=form.elements.answer;ans.onchange=()=>{$('#extras').hidden=ans.value==='nao';for(const el of document.querySelectorAll('#extras input'))el.disabled=$('#extras').hidden};ans.onchange()}
 if(id!=='info')setupMemberPicker(kind,fresh);
}
async function request(data={}){
 const res=await fetch(api,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({key:invite,...data}),signal:AbortSignal.timeout(25000)});
 if(!res.ok)throw Error('network');return res.json()
}
function locked(msg){
 view.innerHTML='<h2>Abra o <em>convite</em></h2><p>'+msg+'</p><form id="entry"><label>Link do grupo<input autocomplete="off" placeholder="Cole aqui o link completo" required></label><button class="primary">Entrar na festa</button></form>';
 $('#entry').onsubmit=e=>{e.preventDefault();const code=$('#entry input').value.trim().split('#').pop();if(/^[\w-]{32}$/.test(code)){location.hash=code;location.reload()}else toast('Cole o link inteiro, incluindo o final.')};
}
async function load(manual=false){
 if(!/^[\w-]{32}$/.test(invite))return locked('Use o link completo enviado no grupo para ver a lista e participar.');
 if(busy||writing||dlg.open)return;
 const stamp=seq;busy=true;if(manual)$('#status').textContent='Atualizando…';
 try{
 const data=await request();if(dlg.open||writing||stamp!==seq)return;
 if(data.error==='invite')return locked('Convite inválido. Peça o link atualizado no grupo.');
 if(!data.rows)throw Error();
 $('#status').textContent='';
 if(!ready||JSON.stringify(rows)!==JSON.stringify(data.rows)){rows=data.rows;ready=true;render()}
 if(manual)toast('Lista atualizada');
 }catch{if(!ready)view.innerHTML='<h2>Sem conexão</h2><button class="outline" id="refresh">Tentar de novo</button>';$('#status').textContent='Não foi possível sincronizar. Tente novamente.'}
 finally{busy=false}
}
async function save(clear=false){
 if(writing)return;
 if(editing.existing&&!clear){const id=editing.existing;dlg.close();edit(id);return}
 const f=Object.fromEntries(new FormData(form));
 const picker=$('#member');
 if(picker)f.name=picker.value===':other:'?f.customName:picker.value;
 delete f.customName;
 if(!clear&&['name','item'].some(k=>k in f&&!f[k].trim())){$('#err').textContent='Preencha os campos antes de salvar.';return}
 const payload={...editing,...f,clear,adults:+(f.adults||1),kids:+(f.kids||0),done:f.done==='on'};
 const enabled=[...form.elements].filter(el=>!el.disabled);
 seq++;writing=true;$('#err').textContent='';$('#save').textContent='Salvando…';for(const el of enabled)el.disabled=true;
 try{
 const data=await request(payload);
 if(data.rows){rows=data.rows;render()}
 if(data.error){
 if(['conflict','duplicate'].includes(data.error)){dlg.close();toast(data.error==='duplicate'?'Esse nome já respondeu. Toque nele na lista ou acrescente uma inicial.':'Alguém acabou de editar. Confira a lista e tente de novo.');return}
 throw Error()}
 if(!data.rows)throw Error();
 if(payload.id[0]==='g'&&(editing.v===0||get(slot)===payload.id))set(slot,clear?'':payload.id);
 dlg.close();$('#status').textContent='';render();toast(clear?'Retirado da lista':'Salvo para a turma!');
 }catch{$('#err').textContent='Não consegui confirmar. Confira a conexão e atualize a lista antes de tentar de novo.'}
 finally{writing=false;$('#save').textContent='Salvar';for(const el of enabled)el.disabled=false}
}
form.onsubmit=e=>{e.preventDefault();save()};
dlg.oncancel=e=>{if(writing)e.preventDefault()};
$('#close').onclick=()=>dlg.close();
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.tab!==undefined&&ready){page=+b.dataset.tab;render();window.scrollTo(0,0)}
 if(b.dataset.edit)edit(b.dataset.edit);
 if(b.id==='refresh')load(true);
 if(b.id==='remove'&&confirm('Retirar esta resposta da lista de todo o grupo?'))save(true);
});
$('#share').onclick=async()=>{
 try{if(navigator.share)await navigator.share({title:'Nossa virada 2027',text:'Confirme sua presença e escolha o que levar!',url:link});
 else{await navigator.clipboard.writeText(link);toast('Convite copiado! Compartilhe só com a turma.')}}catch(e){if(e.name!=='AbortError')prompt('Copie o convite para a turma',link)}
};
window.onhashchange=()=>location.reload();
load();setInterval(()=>{if(ready&&!document.hidden)load()},45000);
document.onvisibilitychange=()=>{if(!document.hidden&&ready)load()};
