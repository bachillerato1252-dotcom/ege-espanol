(function(){
"use strict";
const bank=window.RUSIA_BANK;
const questions=bank.flatMap(([es,ru,items],cat)=>items.map(([q,fact,vocab,start],i)=>({id:cat+"-"+i,cat,q,fact,vocab,start,es,ru})));
const byId=Object.fromEntries(questions.map(q=>[q.id,q]));
const key="ege-rusia-v1";
let memory={answers:{},level:"B2",current:questions[0].id,cat:"all"};
try{const old=JSON.parse(localStorage.getItem(key)||"null");if(old&&typeof old==="object"){memory={...memory,...old};if(!memory.answers||typeof memory.answers!=="object")memory.answers={};}}catch(e){}
if(!byId[memory.current]) memory.current=questions[0].id;
if(!["B1","B2","C1"].includes(memory.level))memory.level="B2";
if(memory.cat!=="all"&&!bank[Number(memory.cat)])memory.cat="all";
const root=document.getElementById("v-rusia");
const $=s=>root.querySelector(s);
const html=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let initialized=false,exam=false,interval=null,deadline=0;
const guidance={B1:"2–3 frases: respuesta directa + un dato o motivo + ejemplo.",B2:"3–4 frases: respuesta directa + dato concreto + explicación u opinión justificada.",C1:"4–5 frases: respuesta matizada + ejemplo preciso + argumento o contraste."};
const connectors={B1:"porque · por ejemplo · además",B2:"en particular · por una parte · de ahí que (+ subjuntivo)",C1:"cabe destacar que · desde esta perspectiva · si bien · por consiguiente"};
function save(){try{localStorage.setItem(key,JSON.stringify(memory));$("#ruSave").textContent="Сохранено в этом браузере.";}catch(e){$("#ruSave").textContent="Не удалось сохранить в браузере. Скачайте свои ответы."}}
function record(id){return memory.answers[id]||{answer:"",notes:"",ready:false}}
function update(id,fields){memory.answers[id]={...record(id),...fields};save();drawStats()}
function answered(q){return Boolean(String(record(q.id).answer||"").trim())}
function drawStats(){
 const n=questions.filter(answered).length,r=questions.filter(q=>answered(q)&&record(q.id).ready).length;
 $("#ruCount").textContent=n+" / 100";$("#ruReadyCount").textContent=r;
 $("#ruBar").style.width=n+"%";
 root.querySelectorAll("[data-ru-cat]").forEach(b=>{const c=b.dataset.ruCat;const qs=c==="all"?questions:questions.filter(q=>q.cat===Number(c));b.querySelector("small").textContent=qs.filter(answered).length+"/"+qs.length; b.classList.toggle("on",c===memory.cat);b.setAttribute("aria-pressed",String(c===memory.cat))});
}
function filtered(){return memory.cat==="all"?questions:questions.filter(q=>q.cat===Number(memory.cat))}
function stopTimer(){clearInterval(interval);interval=null;deadline=0;if(initialized){$("#ruTimer").textContent="00:40";$("#ruTimerMsg").textContent="";$("#ruStart").disabled=false;}}
function draw(){
 stopTimer();
 const qs=filtered();let q=byId[memory.current];if(!qs.includes(q)){q=qs[0];memory.current=q.id;}
 const i=qs.indexOf(q), a=record(q.id);
 $("#ruQuestion").textContent=q.q;$("#ruPosition").textContent=q.es+" · "+(i+1)+" / "+qs.length;
 $("#ruSelect").innerHTML=qs.map((s,j)=>'<option value="'+s.id+'"'+(s===q?' selected':'')+'>'+ (j+1)+'. '+html(s.q)+'</option>').join("");
 $("#ruFact").textContent=q.fact;$("#ruVocab").innerHTML=q.vocab.split(" · ").map(v=>"<li>"+html(v)+"</li>").join("");
 $("#ruStarter").textContent=q.start+" …";
 $("#ruHint").textContent=guidance[memory.level];$("#ruConnect").textContent=connectors[memory.level];
 $("#ruAnswer").value=a.answer||"";$("#ruNotes").value=a.notes||"";$("#ruLearned").checked=!!a.ready;$("#ruLearned").disabled=!answered(q);
 $("#ruLevel").value=memory.level;$("#ruPrev").disabled=i===0;$("#ruNext").disabled=i===qs.length-1;
 $("#ruExportScope").options[1].disabled=memory.cat==="all";if(memory.cat==="all")$("#ruExportScope").value="all";
 $("#ruPractice").hidden=exam;$("#ruTimerPanel").hidden=!exam;
 $("#ruMode").textContent=exam?"Вернуться к конструктору":"Тренировка без опор · 40 сек";
 $("#ruWordCount").textContent=String((String(a.answer||"").trim().match(/\S+/g)||[]).length)+" слов";
 drawStats();save();
}
function go(id){memory.current=id;draw()}
function random(){const qs=filtered(), other=qs.filter(q=>q.id!==memory.current);if(other.length)go(other[Math.floor(Math.random()*other.length)].id);}
function timer(){
 stopTimer();deadline=Date.now()+40000;$("#ruStart").disabled=true;$("#ruTimerMsg").textContent="Ответьте вслух.";
 function tick(){const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));$("#ruTimer").textContent="00:"+String(left).padStart(2,"0");if(!left){clearInterval(interval);interval=null;$("#ruStart").disabled=false;$("#ruTimerMsg").textContent="Время вышло. Проверьте себя и переходите к следующему вопросу."}}
 tick();interval=setInterval(tick,200);
}
function render(){
 if(initialized){draw();return;} initialized=true;
 root.innerHTML=`<div class="ru-heading"><div><h2>Rusia en 100 preguntas</h2><p class="lead">Подготовка к интервью и письму: расскажи о своей стране на испанском.</p></div><div class="ru-summary"><div><strong id="ruCount">0 / 100</strong><span>ответов</span></div><div><strong id="ruReadyCount">0</strong><span>знаю без опор</span></div></div></div>
 <div class="ru-progress"><div id="ruBar"></div></div>
 <div id="ruCats" class="ru-cats" aria-label="Темы"></div>
 <div class="ru-layout"><div class="ru-main">
 <div class="panel ru-question-panel"><div class="ru-meta"><span class="cap" id="ruPosition"></span><label>Уровень <select id="ruLevel"><option>B1</option><option>B2</option><option>C1</option></select></label></div>
 <h3 id="ruQuestion" lang="es"></h3><label class="note ru-select-label" for="ruSelect">Перейти к вопросу</label><select id="ruSelect" aria-label="Выбрать вопрос"></select>
 <div class="row ru-nav"><button class="ghost" id="ruPrev">← Назад</button><button class="ghost" id="ruRandom">Случайный</button><button id="ruNext">Дальше →</button></div>
 <button class="ghost ru-mode" id="ruMode">Тренировка без опор · 40 сек</button></div>
 <section id="ruPractice">
 <div class="panel ru-support"><h3>Prepara tu respuesta</h3><div class="ru-support-grid"><div><b>Datos e ideas</b><p id="ruFact" lang="es"></p></div><div><b>Vocabulario útil</b><ul id="ruVocab"></ul></div></div>
 <div class="ru-method"><b>Estructura · <span id="ruStarter"></span></b><p id="ruHint"></p><p class="note" id="ruConnect"></p><button class="ghost" id="ruInsert">Вставить начало ответа</button></div></div>
 <div class="panel"><label for="ruAnswer"><h3>Mi respuesta</h3></label><p class="note">Напишите свой ответ: не обязательно использовать все факты. Опоры — не единственно верный вариант.</p><textarea id="ruAnswer" maxlength="2500" placeholder="Escribe tu respuesta…" lang="es"></textarea>
 <div class="row ru-answer-info"><span id="ruWordCount" class="note"></span><span class="note" id="ruSave" role="status"></span></div>
 <label for="ruNotes" class="ru-notes-label"><b>Palabras clave</b> <span class="note">— ключевые слова для мини-версии гармошки</span></label>
 <textarea id="ruNotes" maxlength="800" placeholder="Nombres, fechas, lugares, expresiones…" lang="es"></textarea>
 <label class="ru-check"><input type="checkbox" id="ruLearned"> Могу ответить без опор</label></div></section>
 <div class="panel ru-timed" id="ruTimerPanel" hidden><h3>Responde en voz alta</h3><p>Ответьте на вопрос за 40 секунд, не пользуясь готовыми формулировками.</p><div class="row"><span class="timer" id="ruTimer" aria-label="Оставшееся время">00:40</span><button id="ruStart">Начать</button><button class="ghost" id="ruReset">Сбросить</button></div><p id="ruTimerMsg" role="status" class="note"></p></div>
 </div><aside class="panel ru-export"><h3>Mi acordeón</h3><p>Соберите личную памятку для повторения перед экзаменом. Чёрно-белый PDF A4 с линиями сгиба.</p><label for="ruExportScope">Какие ответы?</label><select id="ruExportScope"><option value="all">Все сохранённые ответы</option><option value="topic">Только выбранная тема</option></select>
 <label for="ruFormat">Формат</label><select id="ruFormat"><option value="standard">Стандартная · ответы</option><option value="mini">Мини · ключевые слова</option><option value="full">Развёрнутая · 2 колонки</option></select>
 <div class="ru-fold" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p class="note">В мини-версии используются ваши ключевые слова; если их нет, сохраняется полный ответ. Длинные ответы переносятся без обрезки.</p><button id="ruExport">Скачать PDF</button><p class="note" id="ruExportMsg" role="status"></p><hr><button class="ghost" id="ruBackup">Скачать резервную копию</button><label class="ru-import">Загрузить копию <input id="ruImport" type="file" accept=".json,application/json"></label><p class="note">Ответы не отправляются на сервер. Резервную копию можно открыть на другом устройстве.</p><details><summary>Справочные материалы</summary><p class="note"><a href="https://whc.unesco.org/en/list/754/" target="_blank" rel="noopener">ЮНЕСКО · Байкал</a><br><a href="https://whc.unesco.org/en/list/980/" target="_blank" rel="noopener">ЮНЕСКО · Казанский кремль</a><br><a href="https://whc.unesco.org/en/list/545/" target="_blank" rel="noopener">ЮНЕСКО · Московский кремль</a><br><a href="https://www.nasa.gov/history/sally-ride-first-american-woman-in-space/" target="_blank" rel="noopener">NASA · первые космические полёты</a></p></details></aside></div>`;
 $("#ruCats").innerHTML=[["all","Todas las preguntas","Все вопросы"],...bank.map(([es,ru],i)=>[String(i),es,ru])].map(([id,es,ru])=>'<button class="ru-cat" data-ru-cat="'+id+'"><span><b>'+html(es)+'</b><span>'+html(ru)+'</span></span><small></small></button>').join("");
 $("#ruCats").onclick=e=>{const b=e.target.closest("[data-ru-cat]");if(b){memory.cat=b.dataset.ruCat;draw()}};
 $("#ruSelect").onchange=e=>go(e.target.value);
 $("#ruPrev").onclick=()=>{const qs=filtered();const i=qs.findIndex(q=>q.id===memory.current);if(i>0)go(qs[i-1].id)};
 $("#ruNext").onclick=()=>{const qs=filtered();const i=qs.findIndex(q=>q.id===memory.current);if(i<qs.length-1)go(qs[i+1].id)};
 $("#ruRandom").onclick=random;
 $("#ruLevel").onchange=e=>{memory.level=e.target.value;draw()};
 $("#ruAnswer").oninput=e=>{const value=e.target.value;update(memory.current,{answer:value,ready:value.trim()?record(memory.current).ready:false});$("#ruWordCount").textContent=(value.trim().match(/\S+/g)||[]).length+" слов";$("#ruLearned").disabled=!value.trim();if(!value.trim())$("#ruLearned").checked=false};
 $("#ruNotes").oninput=e=>update(memory.current,{notes:e.target.value});
 $("#ruLearned").onchange=e=>update(memory.current,{ready:e.target.checked});
 $("#ruInsert").onclick=()=>{const t=$("#ruAnswer");const s=byId[memory.current].start+" ";if(!t.value.trim()){t.value=s;}else{t.setRangeText(s,t.selectionStart,t.selectionEnd,"end")}t.dispatchEvent(new Event("input"));t.focus()};
 $("#ruMode").onclick=()=>{exam=!exam;draw()};
 $("#ruStart").onclick=timer;$("#ruReset").onclick=stopTimer;
 $("#ruExport").onclick=exportPDF;
 $("#ruBackup").onclick=()=>download(new Blob([JSON.stringify({version:1,answers:memory.answers},null,2)],{type:"application/json"}),"rusia-respuestas.json");
 $("#ruImport").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(data.version!==1||typeof data.answers!=="object"||!data.answers)throw Error();let count=0;for(const [id,a] of Object.entries(data.answers)){if(!byId[id]||!a||typeof a.answer!=="string"||typeof (a.notes??"")!=="string")continue;memory.answers[id]={answer:a.answer.slice(0,2500),notes:(a.notes||"").slice(0,800),ready:Boolean(a.ready&&a.answer.trim())};count++}draw();$("#ruExportMsg").textContent="Загружено ответов: "+count+". Совпадающие ответы заменены."}catch(err){$("#ruExportMsg").textContent="Не удалось открыть файл резервной копии."}e.target.value=""};
 draw();
}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
/* Generate a black-and-white A4 landscape PDF locally: high-resolution canvas pages, no external service. */
function exportPDF(){
 const msg=$("#ruExportMsg"),format=$("#ruFormat").value,scope=$("#ruExportScope").value;
 let items=(scope==="topic"?filtered():questions).filter(answered);
 if(!items.length){msg.textContent="Сначала сохраните хотя бы один ответ.";return}
 $("#ruExport").disabled=true;msg.textContent="Подготавливаем PDF…";
 setTimeout(()=>{try{
 const cols=format==="full"?2:4,W=2105,H=1488,margin=55,top=112,bottom=H-60,cw=(W-margin*2)/cols;
 const base=format==="mini"?27:format==="full"?30:25,head=base+1,line=Math.ceil(base*1.31),lh=Math.ceil(head*1.27),pad=22;
 const pages=[];let canvas,ctx,col,y,previousCat;
 function newPage(){canvas=document.createElement("canvas");canvas.width=W;canvas.height=H;ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);ctx.fillStyle="#111";ctx.font="bold 34px Arial";ctx.fillText("RUSIA EN 100 PREGUNTAS · Mi acordeón",margin,55);ctx.textAlign="right";ctx.font="25px Arial";ctx.fillText("Para repasar antes del examen · "+(pages.length+1),W-margin,55);ctx.textAlign="left";ctx.strokeStyle="#999";ctx.lineWidth=2;ctx.setLineDash([12,10]);for(let c=1;c<cols;c++){const x=margin+cw*c;ctx.beginPath();ctx.moveTo(x,83);ctx.lineTo(x,H-40);ctx.stroke()}ctx.setLineDash([]);col=0;y=top;previousCat=null}
 function finishPage(){const b=atob(canvas.toDataURL("image/jpeg",0.94).split(",")[1]);pages.push(Uint8Array.from(b,x=>x.charCodeAt(0)))}
 function nextCol(){col++;y=top;previousCat=null;if(col===cols){finishPage();newPage()}}
 function wrap(t,font,max){ctx.font=font;const lines=[];for(const paragraph of String(t).split(/\r?\n/)){let row="";for(const w of paragraph.split(/\s+/).filter(Boolean)){if(ctx.measureText(row?row+" "+w:w).width<=max){row=row?row+" "+w:w;continue}if(row){lines.push(row);row=""}if(ctx.measureText(w).width<=max){row=w;continue}let chunk="";for(const ch of w){if(ctx.measureText(chunk+ch).width>max&&chunk){lines.push(chunk);chunk=ch}else chunk+=ch}row=chunk}lines.push(row)}return lines}
 function printLines(lines,font,size,x){ctx.fillStyle="#111";ctx.font=font;for(const s of lines){ctx.fillText(s,x,y+size);y+=font.startsWith("bold")?lh:line}}
 function category(q){if(previousCat!==q.cat){let ls=wrap(q.es.toUpperCase(),"bold "+head+"px Arial",cw-pad*2);printLines(ls,"bold "+head+"px Arial",head,margin+col*cw+pad);y+=10;previousCat=q.cat}}
 newPage();
 for(const q of items){
  const a=record(q.id),prompt=String(questions.indexOf(q)+1)+". "+q.q;
  const title=wrap(prompt,"bold "+head+"px Arial",cw-pad*2);
  const answer=wrap(format==="mini"&&String(a.notes||"").trim()?a.notes:a.answer,base+"px Arial",cw-pad*2);
  const catH=(previousCat===q.cat?0:wrap(q.es.toUpperCase(),"bold "+head+"px Arial",cw-pad*2).length*lh+10);
  const needed=catH+title.length*lh+answer.length*line+26;
  if(y+needed>bottom&&needed<=bottom-top&&y>top)nextCol();
  if(y+catH+title.length*lh+line>bottom)nextCol();
  category(q);
  printLines(title,"bold "+head+"px Arial",head,margin+col*cw+pad);
  for(let i=0;i<answer.length;i++){
   if(y+line>bottom){nextCol();category(q);const cont=wrap(String(questions.indexOf(q)+1)+". (continuación)","bold "+head+"px Arial",cw-pad*2);printLines(cont,"bold "+head+"px Arial",head,margin+col*cw+pad)}
   printLines([answer[i]],base+"px Arial",base,margin+col*cw+pad);
  }
  y+=26;
 }
 finishPage();
 const file=makePDF(pages,W,H);download(file,"Rusia_en_100_preguntas_"+format+".pdf");
 msg.textContent="PDF скачан: "+items.length+" ответов, "+pages.length+" стр. A4. Печатайте в альбомном формате, масштаб 100%.";
 }catch(e){console.error(e);msg.textContent="Не удалось создать PDF. Попробуйте выбрать одну тему."}finally{$("#ruExport").disabled=false}},40)
}
function makePDF(images,w,h){
 const enc=new TextEncoder(),chunks=[],offsets=[0];let bytes=0;
 const put=x=>{const b=typeof x==="string"?enc.encode(x):x;chunks.push(b);bytes+=b.length};
 const obj=(n,content)=>{offsets[n]=bytes;put(n+" 0 obj\n");for(const c of content)put(c);put("\nendobj\n")};
 put("%PDF-1.4\n%âãÏÓ\n");
 obj(1,["<< /Type /Catalog /Pages 2 0 R >>"]);
 obj(2,["<< /Type /Pages /Count "+images.length+" /Kids ["+images.map((_,i)=>(3+3*i)+" 0 R").join(" ")+"] >>"]);
 images.forEach((jpeg,i)=>{const p=3+3*i,image=p+1,body=p+2,stream="q\n841.89 0 0 595.28 0 0 cm\n/Im0 Do\nQ\n";
 obj(p,["<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Im0 "+image+" 0 R >> >> /Contents "+body+" 0 R >>"]);
 obj(image,["<< /Type /XObject /Subtype /Image /Width "+w+" /Height "+h+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+jpeg.length+" >>\nstream\n",jpeg,"\nendstream"]);
 obj(body,["<< /Length "+enc.encode(stream).length+" >>\nstream\n",stream,"endstream"])});
 const start=bytes;put("xref\n0 "+offsets.length+"\n0000000000 65535 f \n");for(let i=1;i<offsets.length;i++)put(String(offsets[i]).padStart(10,"0")+" 00000 n \n");
 put("trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+start+"\n%%EOF\n");
 return new Blob(chunks,{type:"application/pdf"});
}
window.RUSIA_APP={render,stop:stopTimer};
})();
