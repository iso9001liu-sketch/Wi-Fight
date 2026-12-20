(function (){
  "use strict";
  const {heroes,skills,choices,combine,icon,friend,round,heroCard,theme}=Wi;
  const game=document.querySelector("#game"), popup=document.querySelector("#popup");
  let page, selected=0, sound=true, ctx, run=null, L=Wi.text;
  let stage=0, kept, partner, offers, bookHero;
  let battle=null;
  function beep(notes, type="sine", vol=.052){
    if(!sound || !(window.AudioContext || window.webkitAudioContext)) return;
    try{
      ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      if(ctx.state==="suspended") ctx.resume();
      notes.forEach((freq,i)=>{
        const o=ctx.createOscillator(), a=ctx.createGain(), t=ctx.currentTime+.072*i;
        o.type=type; o.frequency.value=freq;
        a.gain.setValueAtTime(.0001,t);
        a.gain.exponentialRampToValueAtTime(vol,t+.014);
        a.gain.exponentialRampToValueAtTime(.0001,t+.24);
        o.connect(a);a.connect(ctx.destination);o.start(t);o.stop(t+.25);
      });
    }catch{ /* 音频不可用时仍可离线玩。 */ }
  }
  function toolbar(){
    return `<nav class="tools-left"><button class="small-btn" data-do="book">${icon("book")}${L.book}</button></nav>
      <nav class="tools"><button class="small-btn language" data-do="lang" aria-label="${L.language}">${icon("globe")}<span>${Wi.languages[Wi.lang]}</span>${icon("down")}</button>${round("sound",sound?"sound":"quiet",sound?L.mute:L.unmute)}${round("help","help",L.help)}</nav>`;
  }
  function home(){
    stop(); page="home";
    game.innerHTML=toolbar()+`<section class="menu screen">
      <img class="logo" src="assets/title.svg" alt="Wi-Fight" draggable="false">
      <h1 class="heading"><i></i>${L.title}<i></i></h1>
      <div class="lineup">${heroes.map(h=>heroCard(h,selected)).join("")}</div>
      <div class="actions"><button class="btn" data-do="practice">${icon("target")}${L.practice}</button>
      <button class="btn primary" data-do="start">${icon("play")}${L.start}</button></div>
    </section>`;
  }
  function pick(i){
    selected=i;
    document.querySelectorAll("[data-pick]").forEach(el=>el.setAttribute("aria-pressed",+el.dataset.pick===i));
    beep([392,494+i*55]);
  }
  function action(e){
    const el=e.target.closest("button");
    if(!el||el.disabled)return;
    const d=el.dataset;
    if(d.pick!==undefined)return pick(+d.pick);
    if(d.do==="sound"){
      sound=!sound;
      el.outerHTML=round("sound",sound?"sound":"quiet",sound?L.mute:L.unmute);
      beep([740]);return;
    }
    handle(d);
  }
  const primary=(id,label,g="play")=>`<button class="btn primary" data-do="${id}">${icon(g)}${label}</button>`;
  const secondary=(id,label,g="home")=>`<button class="btn" data-do="${id}">${icon(g)}${label}</button>`;
  function dialog(title,body,extra=""){
    battle?.pause(true);
    popup.className=extra;
    popup.innerHTML=`<header><h2>${title}</h2>${round("close","close",L.close)}</header>${body}`;
    if(!popup.open)popup.showModal();
    popup.scrollTop=0;
  }
  function close(){
    if(popup.open)popup.close();
    battle?.pause(false);
  }
  function languages(){
    dialog(L.language,`<div class="language-grid">${Object.entries(Wi.languages).map(([k,name])=>
      `<button lang="${k}" data-lang="${k}" aria-pressed="${k===Wi.lang}">${name}${k===Wi.lang?icon("check"):""}</button>`).join("")}</div>`);
  }
  function help(){
    const controls=(battle?.state.mobile??Wi.isMobile())?[L.stickHelp,L.autoHelp]:[L.move,L.shoot,L.avoid];
    dialog(L.help,`<div class="instructions">
      <h3>${icon("target")}${L.controls}</h3>
      ${controls.map(p=>`<p>${p}</p>`).join("")}
      <h3>${icon("wifi")}${L.guide}</h3>
      <p>${L.objective}</p><p>${L.rule}</p></div>
      ${page==="home"?secondary("practice",L.practice,"target"):primary("close",L.back,"check")}`);
  }
  function chosenSkill(k){
    const [a,b]=k.parts;
    return `<div class="result-skill" style="${theme(a)}">
      <div class="pair-icons">${friend(a)}${b===undefined?"":friend(b)}</div>
      <div><div class="spell"><strong>${k.name}</strong> <span>${k.type}</span></div>
      <p>${k.desc}</p><small>${L.wait} · ${k.cooldown} ${L.sec}</small></div>
    </div>`;
  }
  function book(i,key){
    bookHero=i;
    const k=skills[key??i];
    const variants=[skills[i],...heroes.map(h=>combine(i,h.id))];
    dialog(L.book,`<div class="book-cast">${heroes.map(h=>`<button data-hero="${h.id}" style="${theme(h.id)}" aria-pressed="${i===h.id}">${friend(h.id)}${h.name}</button>`).join("")}</div>
      <div class="recipe-list">${variants.map(r=>`<button data-recipe="${r.key}" aria-pressed="${r===k}" style="${theme(i)}">
        ${r.parts.length===1?icon(heroes[i].icon):friend(r.parts[0]===i?r.parts[1]:r.parts[0])}
        <span>${r.name}</span></button>`).join("")}</div>
      ${chosenSkill(k)}
      <button class="btn primary" data-test="${k.key}">${icon("target")}${L.practice}</button>`,"wide");
  }
  function stop(){
    close();battle?.destroy();battle=null;
  }
  function pause(){
    if(popup.open||!battle||battle.state.result)return;
    dialog(L.pause,`${chosenSkill(battle.state.skill)}<div class="stack">
      ${primary("close",L.resume)}${page==="run"?secondary("start",L.retry,"redo"):""}
      ${secondary("home",L.home)}</div>`);
  }
  function start(){
    stop();run={maps:Wi.B.route(),hp:Wi.B.MAX_HP,skill:skills[selected],body:selected,shots:0};
    stage=0;enter();
  }
  function enter(){
    stop();page="run";
    beep([392,494,587,784]);
    battle=Wi.mount(game,Wi.B.spawn(run.maps[stage],run.skill,run.hp,run.body,Wi.isMobile()),beep,sound,finish);
  }
  function lab(k){
    stop();page="lab";beep([523,659]);
    battle=Wi.mount(game,Wi.B.spawn(Wi.B.dojo(),k,undefined,undefined,Wi.isMobile()),beep,sound,finish);
  }
  function finish(state){
    stop();
    const won=state.result==="win";
    run.shots+=state.shots;
    run.hp=Math.min(Wi.B.MAX_HP,state.p.hp+1);
    beep(won?[523,659,784,1047]:[392,349,294,220]);
    if(won && stage<run.maps.length-1){
      page="pair";kept=run.body;
      const avail=choices(run.skill);
      const pool=heroes.map(h=>h.id).filter(i=>!avail.includes(i));
      // Every retained element must have both a boost and a fusion available.
      offers=avail.slice();
      while(offers.length<3)offers.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
      partner=offers.find(i=>i!==kept);
      return linkMenu();
    }
    page="end";
    game.innerHTML=`<section class="window ending">
      <div class="confetti">${icon("spark")}${friend(won?run.body:5)}${icon("spark")}</div>
      <h1>${won?L.win:L.loss}</h1>
      <p>${L.battles} <b>${stage+(won?1:0)} / 5</b>　 ${L.shots} <b>${run.shots}</b></p>
      ${chosenSkill(run.skill)}
      <div class="actions">${secondary("home",L.home)}${primary("start",L.again,"redo")}</div></section>`;
  }
  function option(h,keep){
    const k=keep?skills[h]:combine(kept,h);
    return `<button class="link-unit" data-${keep?"keep":"partner"}="${h}" style="${theme(h)}" aria-pressed="${h===(keep?kept:partner)}">
      ${friend(h)}<span><strong>${heroes[h].name}</strong><small>${k.name}</small></span>${h===(keep?kept:partner)?icon("check"):""}</button>`;
  }
  function linkMenu(){
    const next=stage+1;
    game.innerHTML=`<section class="window link">
      <div class="banner"><h1>${icon("wifi")}${L.clear}</h1>
      <span>${icon("heart")}${run.hp} / ${Wi.B.MAX_HP}</span></div>
      <div class="next-stage">
        <canvas aria-label="${L.next}"></canvas><div><b>${Wi.stageName(next+1)} · ${L.levels[next]}</b><p>${L.tips[next]}</p></div>
      </div>
      <h3>1　${L.keep}</h3><div class="link-row">${choices(run.skill).map(h=>option(h,true)).join("")}</div>
      <h3>2　${L.pair}</h3><div class="link-row">${offers.map(h=>option(h,false)).join("")}</div>
      ${chosenSkill(combine(kept,partner))}
      ${primary("link",L.connect,"wifi")}</section>`;
    const map=Wi.B.spawn(run.maps[next],combine(kept,partner),run.hp,kept,Wi.isMobile());
    Wi.renderer(game.querySelector("canvas"),map)(map,null,0);
  }
  function connect(){
    page="connecting";
    run.body=kept;run.skill=combine(kept,partner);
    game.innerHTML=`<section class="window pairing">
       <div class="link-air">${friend(kept)}${icon("wifi")}${friend(partner)}</div>
       <h1>${L.scan}</h1><strong>${run.skill.name}</strong></section>`;
    beep([392,523,659,784]);
    setTimeout(()=>{
      game.querySelector("h1").textContent=L.linked;
      game.querySelector(".pairing").classList.add("complete");
      beep([784,988,1175]);
    },690);
    setTimeout(()=>{stage++;enter()},1390);
  }

  function handle(d){
    if(d.lang){
      Wi.change(d.lang);L=Wi.text;
      try{localStorage.setItem("wi-fight-locale",d.lang)}catch{}
      return home();
    }
    if(d.hero!=null)return book(+d.hero);
    if(d.recipe!=null)return book(bookHero,d.recipe);
    if(d.lab!=null)return battle.reset(skills[d.lab]);
    if(d.test!=null){close();return battle?battle.reset(skills[d.test]):lab(skills[d.test])}
    if(d.keep!=null||d.partner!=null){
      if(d.keep!=null)kept=+d.keep;
      else partner=+d.partner;
      beep([523,659]);return linkMenu();
    }
    switch(d.do){
      case "close": close();break;
      case "lang": languages();break;
      case "home": home();break;
      case "book": book(battle?.state.body??selected);break;
      case "pause": pause();break;
      case "help": help();break;
      case "info": {
        const k=battle.state.skill;
        dialog(k.name,chosenSkill(k)+primary("close",L.back,"check"));
        break;
      }
      case "practice": lab(skills[selected]);break;
      case "start": start();break;
      case "reset": battle.reset();break;
      case "demo": battle.reset(undefined,true);break;
      case "fire": battle.attack();break;
      case "dash": battle.dash();break;
      case "link": connect();break;
    }
  }
  document.addEventListener("click",action);
  popup.addEventListener("cancel",e=>{e.preventDefault();close()});
  popup.addEventListener("click",e=>{
    if(e.target!==popup)return;
    const b=popup.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();
  });
  window.addEventListener("keydown",e=>{
    if(popup.open||e.metaKey||e.altKey||e.ctrlKey)return;
    if(e.key==="Escape"){e.preventDefault();pause();return}
    if(page!=="home")return;
    if(e.key==="ArrowRight"||e.key==="ArrowLeft"){
      const step=(e.key==="ArrowRight"?1:-1)*(Wi.lang==="ar"?-1:1);
      e.preventDefault();pick((selected+step+5)%5);
    }
    if(/^Digit[1-5]$/.test(e.code))pick(+e.code.slice(-1)-1);
    if(e.key==="Enter"&&(!e.target.closest("button")||e.target.closest(".card"))){
      e.preventDefault();start();
    }
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&page==="run")pause()});
  window.addEventListener("blur",()=>{if(page==="run")pause()});
  home();
})();
