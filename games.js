const gameTitles = ["Нарисуй голос", "Типография слогов", "Театр знакомств"];
const prompts = [
 ["Помаши и ответь на 你好.", "Послушай тоны. Проведи рукой по каждой дорожке.", "Учитель поёт слог. Покажи его рукой!", "Назови лошадку, затем позови маму.", "Войди в кадр и поздоровайся."],
 ["Поздоровайся. Что общего у mā и bā?", "Соедини m и ā одним голосом.", "Скажи bā и pā перед полоской бумаги.", "Покажи губами m, затем f.", "Смотри в зеркало. Попробуй i → ü.", "Скажи bā, pā или fā. Учитель покажет действие."],
 ["Возьми бейдж и представься.", "Повтори zhī, chī, shī. На каком слоге чувствуешь выдох?", "Сравни mǐ и shī. Затем попробуй rì.", "Услышь chī — возьми ложку, shī — открой книгу, zhī — коснись виска.", "Возьми игрушку. Спроси, как зовут собеседника."]
];
function shuffled(items) {
 const result = [...items];
 for (let i=result.length-1;i>0;i--) {
  const j=Math.floor(Math.random()*(i+1));
  [result[i],result[j]]=[result[j],result[i]];
 }
 return result;
}
function sayResult(node,message,ok) {
 node.textContent=message;
 node.classList.toggle("success",ok);
}
function finishGame(box,i,replay) {
 state["done"+i]=true;save();
 box.replaceChildren(el("h2",["Четыре дорожки готовы","Тираж напечатан","Знакомство состоялось"][i]),el("p",["Теперь задай учителю тон рукой. Пусть он озвучит твою дорожку.","Выбери напечатанный слог и произнеси его учителю по памяти.","Поменяйтесь ролями с учителем и познакомьтесь под своими именами."][i],"note"),button("Сыграть снова",replay),link("Домашнее задание",pageNum(i,3),"action"));
}
function toneGame(box) {
 const rounds=shuffled([[1,0,0,0],[2,2,1,0],[3,1,2,1],[4,0,1,2]]);
 let turn=0;
 function draw() {
  const [tone]=rounds[turn],points=[null,null,null], f=feedback();
  box.replaceChildren(el("small","Дорожка "+(turn+1)+" из 4"),el("h2",gameTitles[0]),el("p","Послушай ma. Поставь три точки по высоте голоса."),button("Послушать",()=>play("ma"+tone,f),"primary"));
  const board=el("div",null,"pitch-board"),svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 300 180");svg.setAttribute("preserveAspectRatio","none");svg.setAttribute("aria-hidden","true");board.append(svg);
  const levels=["Высоко","Средне","Низко"], columns=["Начало","Середина","Конец"];
  function plot(){
   svg.innerHTML="";
   for(let c=1;c<3;c++)if(points[c-1]!=null&&points[c]!=null){
    const line=document.createElementNS(svg.namespaceURI,"line");
    for(const [key,val] of Object.entries({x1:50+100*(c-1),x2:50+100*c,y1:30+60*points[c-1],y2:30+60*points[c]}))line.setAttribute(key,val);
    svg.append(line);
   }
  }
  levels.forEach((level,r)=>columns.forEach((column,c)=>{
   const b=button("○",()=>{points[c]=r;board.querySelectorAll('[data-col="'+c+'"]').forEach(dot=>{const on=dot===b;dot.textContent=on?"●":"○";dot.setAttribute("aria-pressed",on)});plot();f.textContent=""});
   b.setAttribute("aria-label",column+" — "+level);b.dataset.col=c;b.setAttribute("aria-pressed","false");board.append(b);
  }));
  const captions=el("div",null,"pitch-caption");columns.forEach(c=>captions.append(el("small",c)));
  const submit=button("Проверить дорожку",()=>{
   if(points.includes(null)){sayResult(f,"Поставь точку в каждом столбце.",false);return}
   const [a,b,c]=points;
   const ok=[false,a===0&&b===0&&c===0,a<=2&&a>c&&a>=b&&b>=c,b===2&&a<2&&c<2,a===0&&c===2][tone];
   if(!ok){sayResult(f,["","Держи голос высоко на одной высоте.","В конце голос выше, чем в начале.","Опустись к нижней точке и слегка поднимись.","Начни высоко и закончи низко."][tone],false);return}
   sayResult(f,"✓ "+banks[0][tone-1][1]+" — "+["","ровно","вверх","вниз и вверх","резко вниз"][tone],true);board.querySelectorAll("button").forEach(b=>b.disabled=true);submit.disabled=true;
   box.append(button(turn===3?"Завершить":"Следующая дорожка",()=>{if(++turn===4)finishGame(box,0,()=>toneGame(box));else draw()},"primary"));
  });box.append(board,captions,submit,f)
 }draw()
}
function printingGame(box) {
 const jobs=shuffled([["ba1","b","ā","八","восемь"],["pa1","p","ā","趴","лежать ничком"],["mi3","m","ǐ","米","рис"],["fa1","f","ā","发","отправлять"],["mu4","m","ù","木","дерево"]]),printed=[];
 function order() {
  const [id,initial,final,character,meaning]=jobs[printed.length],parts=["",""],f=feedback();
  box.replaceChildren(el("small","Заказ "+(printed.length+1)+" из "+jobs.length),el("h2",gameTitles[1]),el("p","Послушай заказ. Собери слог из двух литер и поставь оттиск."),button("Прослушать заказ",()=>play(id,f),"primary"));
  const proof=el("div",null,"proof");proof.setAttribute("aria-live","polite");const racks=[];
  function resetProof(){proof.textContent=(parts[0]||"＿")+" "+(parts[1]||"＿")}
  resetProof();box.append(proof);
  [["b","p","m","f"],["ā","ǐ","ù"]].forEach((bank,i)=>{
   const rack=el("div",null,"rack");rack.append(el("span",["Начало","Финаль"][i]));
   bank.forEach(v=>{const b=button(v,()=>{parts[i]=v;rack.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));resetProof();f.textContent=""});b.setAttribute("aria-pressed","false");rack.append(b)});racks.push(rack);box.append(rack)
  });
  const stamp=button("Поставить оттиск",()=>{
   if(parts[0]!==initial||parts[1]!==final){sayResult(f,parts.includes("")?"Возьми по одной литере с каждой полки.":parts[0]!==initial?"Переслушай начало слога.":"Сверь финаль и знак тона.",false);return}
   printed.push(character);proof.textContent=character+" · "+initial+final;proof.classList.add("success");sayResult(f,"✓ Отпечатано: "+meaning,true);
   racks.forEach(r=>r.querySelectorAll("button").forEach(b=>b.disabled=true));stamp.disabled=true;
   box.append(button(printed.length===jobs.length?"Завершить":"Следующий заказ",()=>printed.length===jobs.length?finishGame(box,1,()=>printingGame(box)):order(),"primary"))
  });box.append(stamp,f,el("p","Готовые оттиски: "+(printed.join("　")||"—")))
 }order()
}
function theatreGame(box) {
 const actors=[["安安","Аньань","anan"],["小雨","Сяоюй","wojiaoxiaoyu"]];
 box.replaceChildren(el("h2",gameTitles[2]),el("p","Выбери, за кого будешь говорить."));actors.forEach((a,i)=>box.append(button(a[0]+" · "+a[1],()=>scene(i),"actor")));
 function scene(i){
  const actor=actors[i],partner=actors[1-i],f=feedback(),log=el("div",null,"scene"),controls=el("div"),bubble=(who,zh,id)=>{const line=el("div",null,"bubble");line.append(el("small",who),el("strong",zh),button("Послушать",()=>play(id,f)));log.append(line)};
  box.replaceChildren(el("h2","На сцене "+actor[1]+" и "+partner[1]),log,controls,f);
  const rounds=[
   ["Поздоровайся с новым знакомым.",["你","好"],["叫"],"nihao","你好！"],
   ["Представь своего героя.",["我","叫",actor[0]],["你"],actor[2],"我叫"+actor[0]+"。"],
   ["Теперь узнай имя собеседника.",["你","叫","什么","名字"],["我"],"name-question","你叫什么名字？"]
  ];
  bubble(partner[1],"你好！","nihao");
  function line(n){
   const [hint,goal,extra,id,zh]=rounds[n],selected=[];controls.replaceChildren();const strip=el("div",null,"proof"),pool=el("div",null,"choices");strip.textContent="…";controls.append(el("p",hint),strip,pool);f.textContent="";
   shuffled([...goal,...extra]).forEach(token=>{const b=button(token,()=>{selected.push(b);b.disabled=true;strip.textContent=selected.map(x=>x.textContent).join("");f.textContent=""});pool.append(b)});
   controls.append(button("Убрать последнее",()=>{const last=selected.pop();if(last)last.disabled=false;strip.textContent=selected.map(x=>x.textContent).join("")||"…";f.textContent=""}),button("Сказать реплику",()=>{
    if(strip.textContent!==goal.join("")){sayResult(f,"Попробуй ещё раз. "+["Начни с 你.","Начни с 我叫.","Сначала обратись к собеседнику: 你."][n],false);return}
    bubble(actor[1],zh,id);play(id,f);controls.replaceChildren();sayResult(f,"✓ Реплика готова. Произнеси её за героя.",true);
    controls.append(button("Ход собеседника",()=>{
     if(n===0){bubble(partner[1],"你叫什么名字？","name-question");play("name-question",f)}
     if(n===2){bubble(partner[1],"我叫"+partner[0]+"。",partner[2]);play(partner[2],f);controls.replaceChildren(button("Завершить сцену",()=>finishGame(box,2,()=>theatreGame(box))));return}
     line(n+1)
    },"primary"))
   },"primary"))
  }line(0)
 }
}
const games=[toneGame,printingGame,theatreGame];

