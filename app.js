const main = document.querySelector("#main");
const stages = ["Разбор", "Слух", "Проверка", "Домашнее"];
const symbols = ["声","口","名"];
const localKey = "mandarin-workshop:" + location.pathname;
function loadState(){try{return JSON.parse(localStorage.getItem(localKey)) || {}}catch{return {}}}
const state = loadState();
function save(){try{localStorage.setItem(localKey,JSON.stringify(state))}catch{}}
function el(tag,txt,cls){const node=document.createElement(tag);if(txt!=null)node.textContent=txt;if(cls)node.className=cls;return node}
function button(txt,fn,cls){const b=el("button",txt,cls);b.onclick=fn;return b}
function link(txt,hash,cls){const a=el("a",txt,cls);a.href=hash;return a}
let player;
function play(id,area){if(player)player.pause();player=new Audio("audio/"+id+".mp3?v=alina1");player.play().catch(()=>{area.textContent="Запись не открылась. Повтори за преподавателем."})}
const card=document.querySelector("#card"), nameField=document.querySelector("#studentName"),ageField=document.querySelector("#age");
document.querySelector("#profile").onclick=()=>{nameField.value=state.name??student.name;ageField.value=state.age??student.age;card.showModal()};
card.onclose=()=>{if(card.returnValue==="save"){state.name=nameField.value.trim();state.age=ageField.value;save();render()}};
function home(){
 const hero=el("section",null,"hero"),copy=el("div"),img=el("img");img.src="assets/sound-workshop.png";img.alt="Иллюстрация к мастерской китайского произношения";
 copy.append(el("small",state.name?"Кабинет · "+state.name:"Китайский с нуля"),el("h1","Мастерская звука"),el("p","Слушай, подхватывай голосом и пробуй свои первые фразы на китайском."),link("Открыть первый урок","#1","action primary"));hero.append(copy,img);
 const catalog=el("section",null,"catalog");catalog.append(el("h2","Твои уроки"));
 lessons.forEach((l,i)=>{const a=link("","#"+(i+1)),description=el("div");description.append(el("strong",l.title),el("small",l.goal));a.append(el("span",symbols[i],"glyph"),description,el("small",state["done"+i]?"Пройден":"Урок "+(i+1)));catalog.append(a)});main.append(hero,catalog)
}
const banks=[[["ma1","mā"],["ma2","má"],["ma3","mǎ"],["ma4","mà"]],[["ba1","bā"],["pa1","pā"],["ma1","mā"],["fa1","fā"]],[["zhi1","zhī"],["chi1","chī"],["shi1","shī"],["ri4","rì"]]];
function feedback(){const f=el("p",null,"feedback");f.setAttribute("aria-live","polite");return f}
function toneButtons(area){
 const row=el("div",null,"examples");["M8 9 L52 9","M8 28 L52 8","M8 17 Q28 46 52 13","M8 7 L52 29"].forEach((path,j)=>{const b=button("",()=>play("ma"+(j+1),area),"tone");b.innerHTML='<svg aria-hidden="true" viewBox="0 0 60 40"><path d="'+path+'"/></svg>';b.append(el("strong",banks[0][j][1]),el("small","Тон "+(j+1)));row.append(b)});return row
}
function pageNum(i,tab,step=0){return "#"+[i+1,tab+1,step+1].join("/")}
function explain(box,l,i,s){
 const step=l.steps[s], f=feedback();box.append(el("small","Шаг "+(s+1)+" из "+l.steps.length),el("h2",step.title),el("p",step.body));if(i===0&&s===1)box.append(toneButtons(f));if(i===1&&s===4)box.append(mirrorGuide());
 const ex=el("div",null,"examples");step.examples.forEach(([zh,py,ru])=>{const d=el("div",null,"example"),h=el("strong",zh);h.lang="zh";d.append(h,el("span",py),el("small",ru));const id=sounds[zh.replace(/[。！？，？!?,\s]/g,"")];if(id)d.append(button("Послушать",()=>play(id,f)));ex.append(d)});box.append(ex,f);
 const nav=el("div",null,"rail");if(s)nav.append(link("Назад",pageNum(i,0,s-1),"action"));nav.append(link(s+1<l.steps.length?"Следующий шаг":"К тренировке слуха",s+1<l.steps.length?pageNum(i,0,s+1):pageNum(i,1),"action primary"));box.append(nav)
}
function ear(box,i){
 const bank=banks[i], queue=[...bank].sort(()=>Math.random()-.5);let n=0,heard=false;
 function round(){box.replaceChildren();if(n===queue.length){box.append(el("h2","Все четыре образца узнаны"),link("К проверке",pageNum(i,2),"action primary"),button("Ещё раз",()=>ear(box,i)));return}
 const [id,answer]=queue[n],f=feedback(),opts=el("div",null,"choices");box.append(el("h2","Что ты слышишь?"),el("p","Послушай запись и выбери слог. Можно слушать несколько раз."),el("small","Запись "+(n+1)+" из "+queue.length),button("Послушать запись",()=>{heard=true;play(id,f)},"primary"),el("p"),opts,f);
 bank.forEach(([,p])=>opts.append(button(p,()=>{if(!heard){f.textContent="Сначала включи запись.";return}if(p!==answer){f.textContent="Послушай ещё раз и повтори движение голоса.";return}opts.querySelectorAll("button").forEach(b=>b.disabled=true);f.textContent="Верно, "+answer+".";box.append(button("Дальше",()=>{n++;heard=false;round()}))})))}
 round()
}
function check(box,l,i){
 box.append(el("h2","Проверь себя"));const correct=new Set(),end=el("div");
 l.questions.forEach((q,k)=>{const d=el("section",null,"quiz"),choices=el("div",null,"choices"),f=feedback();d.append(el("h3",q.q),choices,f);q.options.forEach((o,j)=>choices.append(button(o,()=>{f.textContent=(j===q.answer?"Верно. ":"Попробуй ещё раз. ")+q.why;if(j===q.answer){choices.querySelectorAll("button").forEach(b=>b.disabled=true);correct.add(k);if(correct.size===l.questions.length){end.append(el("p","Проверка пройдена."),link("Открыть домашнее задание",pageNum(i,3),"action primary"));state["done"+i]=true;save()}}})));box.append(d)});box.append(end)
}
function render(){
 if(player)player.pause();main.replaceChildren();const [num,t,s]=location.hash.slice(1).split("/").map(Number);const i=num-1;
 if(!Number.isInteger(i)||!lessons[i]){home();return}
 const l=lessons[i],tab=stages[t-1]?t-1:0,step=l.steps[s-1]?s-1:0,wrap=el("article",null,"lesson"),nav=el("nav",null,"tabs"),box=el("section",null,"stage");wrap.append(link("Все уроки","#"),el("small","Урок "+num),el("h1",l.title),el("p",l.goal),nav,box);stages.forEach((v,j)=>{const a=link(v,pageNum(i,j),"action"+(tab===j?" selected":""));if(tab===j)a.setAttribute("aria-current","page");nav.append(a)});main.append(wrap);if(tab===0)explain(box,l,i,step);if(tab===1)ear(box,i);if(tab===2)check(box,l,i);if(tab===3)box.append(el("h2","До следующей встречи"),el("p",l.home,"note"),link(i===2?"Все уроки":"Следующий урок",i===2?"#":pageNum(i+1,0),"action primary"))
}
window.addEventListener("hashchange",()=>{render();window.scrollTo(0,0)});
const mouthShapes = [
 ["a","Широко открой рот",15,15],["o","Округли губы",10,12],["e","Расслабь губы",15,5],
 ["i","Растяни губы",19,3],["u","Вытяни губы трубочкой",6,7],["ü","Губы как u, язык как i",6,7]
];
function mirrorGuide(){
 const wrap=el("div",null,"mirror");mouthShapes.forEach(([letter,hint,rx,ry])=>{
 const tile=el("div"),icon=document.createElementNS("http://www.w3.org/2000/svg","svg");
 icon.setAttribute("viewBox","0 0 64 48");icon.setAttribute("aria-hidden","true");
 icon.innerHTML='<ellipse cx="32" cy="24" rx="'+rx+'" ry="'+ry+'"/>';
 tile.append(el("strong",letter),icon,el("small",hint));wrap.append(tile)
 });return wrap
}

render();

