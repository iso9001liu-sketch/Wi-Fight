(function(Wi) {
  "use strict";
  const {icon,round,friend,theme,heroes,B,skills}=Wi;
  const {W,H,MAX_HP,dist,cast,alive}=B;
  const stageName=n=>Wi.text.stage.replace("{n}",n);
  const isMobile=()=>matchMedia("(pointer: coarse)").matches||
    (navigator.maxTouchPoints>0&&matchMedia("(max-width: 1024px)").matches);
  function joystick(el,on,enabled){
    const knob=el.querySelector(".knob"),vector={x:0,y:0};
    let pointer=null,cx,cy,radius;
    function release(e){
      if(pointer===null||(e?.pointerId!=null&&e.pointerId!==pointer))return;
      const id=pointer;pointer=null;
      if(el.hasPointerCapture(id))el.releasePointerCapture(id);
      vector.x=vector.y=0;
      el.classList.remove("held");
      knob.style.transform="";
    }
    function update(e){
      if(pointer!==e.pointerId)return;
      const dx=e.clientX-cx,dy=e.clientY-cy,length=Math.hypot(dx,dy);
      const tilt=Math.min(1,length/radius);
      const weight=Math.max(0,(tilt-.12)/.88)/(length||1);
      vector.x=dx*weight;vector.y=dy*weight;
      const travel=radius*tilt/(length||1);
      knob.style.transform="translate3d("+dx*travel+"px,"+dy*travel+"px,0)";
    }
    on(el,"pointerdown",e=>{
      if(pointer!==null||!enabled()||e.button!==0)return;
      e.preventDefault();
      const b=el.getBoundingClientRect();
      cx=b.left+b.width/2;cy=b.top+b.height/2;radius=b.width*.275;
      pointer=e.pointerId;el.setPointerCapture(pointer);
      el.classList.add("held");update(e);
    });
    on(el,"pointermove",update);
    for(const type of ["pointerup","pointercancel","lostpointercapture"])on(el,type,release);
    on(el,"contextmenu",e=>e.preventDefault());
    on(window,"blur",release);
    on(window,"resize",release);
    on(document,"visibilitychange",release);
    return {vector,release};
  }
  function mount(game,state,beep,sound,end){
    const L=Wi.text,stage=state.level.index,lab=state.practice,mobile=state.mobile;
    const ctrl=new AbortController();
    const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:ctrl.signal});
    const $=q=>game.querySelector(q);
    const keys=new Set();
    let s=state, frame, last, cursor=null, press, ended=0, paused=false;
    function sfx(name,kind){
      if(name==="dash")beep([660,988],"sine",.045);
      else if(name==="ouch")beep([196,132],"triangle",.1);
      else beep([[185,130],[810,1250],[296,174],[990,1480],[494,587,698]][kind],"triangle",.066);
    }
    s.sound=sfx;
    game.innerHTML=`<section class="arena${mobile?" touch-game":""}${lab?" practice":""}">
      <header class="hud">
        <div class="stage-name"><span class="emblem">${icon(lab?"target":"wifi")}</span>
          <div><small>${lab?L.training:stageName(stage+1)+" / 5"}</small><strong>${lab?L.dojo:L.levels[stage]}</strong></div>
        </div>
        <span id="hearts" aria-label="${L.lives}"></span>
        <div class="count">${lab?L.total:L.left} <b id="count"></b></div>
        <div class="utility">
          ${round("sound",sound?"sound":"quiet",sound?L.mute:L.unmute)}
          ${round("help","help",L.help)}
          ${round(lab?"home":"pause",lab?"home":"pause",lab?L.home:L.pause)}
        </div>
      </header>
      <div class="field"><canvas aria-label="${lab?L.dojo:L.levels[stage]}"></canvas>
        <div id="ready">${mobile?L.stick:L.ready}</div>
      </div>
      <div class="shelf" id="kit"></div>
      ${mobile?`<div class="stick-zone">
        <div class="joystick" dir="ltr" role="group" aria-label="${L.stickHelp}">
          ${["up","right","down","left"].map(d=>icon("right",d)).join("")}
          <div class="knob">${icon("wifi")}</div>
        </div>
      </div>`:'<p id="mobile-skill"></p><div id="tip"></div>'}
    </section>`;
    const canvas=$("canvas"),paint=Wi.renderer(canvas,s);
    const stick=mobile?joystick($(".joystick"),on,()=>!paused&&!s.result):null;
    let cooldown;
    const hearts=$("#hearts"),count=$("#count"),ready=$("#ready");
    function kit(){
      const k=s.skill;
      $("#kit").innerHTML=`<button data-do="info" class="kit-info" style="${theme(s.body)}">
        <span class="avatar">${friend(s.body)}</span>
        <span><small>${k.type} · ${k.cooldown} ${L.sec}</small><strong>${k.name} ${icon("help")}</strong></span>
      </button>
      ${mobile?`<div class="auto-status"><span>${icon("target")}${L.auto}</span>
        <div class="cooldown"><i></i></div></div>`:""}
      ${lab?`<div class="quick">${heroes.map(h=>`<button data-lab="${h.id}" title="${skills[h.id].name}" aria-label="${skills[h.id].name}" aria-pressed="${s.skill.key===String(h.id)}" style="${theme(h.id)}">${friend(h.id)}</button>`).join("")}</div>
        ${round("book","book",L.book)}${round("reset","redo",L.reset)}
        ${mobile?"":`<button class="small-btn sun" data-do="demo">${icon("play")}${L.demo}</button>`}`:
        mobile?"":`<div class="shelf-text">${L.tips[stage]}</div>`}
      ${mobile?"":`<div class="powers">
        <button class="power" data-do="dash">${icon("dash")}<b>${L.dodge}</b><i></i></button>
        <button class="power" data-do="fire" style="${theme(s.body)}">${icon(heroes[s.body].icon)}<b>${L.cast}</b><i></i></button>
      </div>`}`;
      if(mobile){cooldown=$(".cooldown i");return}
      $("#mobile-skill").textContent=k.desc;
      $("#tip").textContent=lab?L.practiceTip:L.move+" "+L.shoot;
    }
    kit();
    let oldHp=-1;
    function sync(){
      if(oldHp!==s.p.hp){
        oldHp=s.p.hp;
        hearts.innerHTML=lab?"":Array.from({length:MAX_HP},(_,i)=>icon("heart",i<s.p.hp?"full":"empty")).join("");
        hearts.title=L.lives+" "+s.p.hp+"/"+MAX_HP;
      }
      const num=String(lab?s.damage:s.enemies.filter(alive).length);
      if(count.textContent!==num)count.textContent=num;
      ready.hidden=(!mobile&&lab)||s.started;
      if(mobile){
        cooldown.style.transform="scaleX("+(1-s.p.cd/s.skill.cooldown)+")";
        return;
      }
      for(const [id,cd,max] of [["dash",s.p.dash,2.25],["fire",s.p.cd,s.skill.cooldown]]){
        const el=$('[data-do="'+id+'"] i');
        el.style.height=cd/max*100+"%";
        el.parentNode.dataset.time=cd>.1?cd.toFixed(1):"";
        el.parentNode.classList.toggle("cooling",cd>.1);
      }
    }
    function reset(skill=s.skill,demo=false){
      stick?.release();
      s=B.spawn(B.dojo(),skill,undefined,undefined,mobile);s.sound=sfx;
      cursor=null;press=null;keys.clear();kit();
      if(demo&&!mobile)cast(s,s.enemies[skill.shape==="line"?1:0]);
    }
    const move=()=>stick?.vector||({
      x:Number(keys.has("KeyD")||keys.has("ArrowRight"))-Number(keys.has("KeyA")||keys.has("ArrowLeft")),
      y:Number(keys.has("KeyS")||keys.has("ArrowDown"))-Number(keys.has("KeyW")||keys.has("ArrowUp"))
    });
    function dash(){
      if(mobile)return;
      const v=move();
      let to=(v.x||v.y)?B.add(s.p,v,100):s.goto||cursor;
      if(!to){
        const a=s.enemies.filter(alive).sort((a,b)=>dist(s.p,a)-dist(s.p,b))[0];
        to=a?B.add(s.p,B.dir(a,s.p),100):{x:W/2,y:H/2};
      }
      B.dodge(s,to);
    }
    function attack(target){
      if(mobile)return;
      if(!target)target=s.enemies.filter(alive).sort((a,b)=>dist(s.p,a)-dist(s.p,b))[0];
      if(target&&!s.result){
        s.queued=target;s.started=true;
      }
    }
    function point(e){
      const b=canvas.getBoundingClientRect();
      return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height};
    }
    if(!mobile){
      on(canvas,"contextmenu",e=>e.preventDefault());
      on(canvas,"pointerdown",e=>{
        if(paused||s.result||!e.isPrimary)return;
        const p=point(e);
        if(e.button===2){press=null;s.goto=p;s.started=true;s.queued=null;return}
        canvas.setPointerCapture(e.pointerId);cursor=p;
        press={...p,time:performance.now(),id:e.pointerId};
      });
      on(canvas,"pointermove",e=>{if(e.isPrimary)cursor=point(e)});
      on(canvas,"pointercancel",()=>{cursor=null;press=null});
      on(canvas,"pointerleave",()=>{if(!press)cursor=null});
      on(canvas,"pointerup",e=>{
        if(!press||press.id!==e.pointerId||paused||s.result)return;
        const p=point(e),hold=performance.now()-press.time>215||dist(press,p)>19;
        const target=s.enemies.filter(alive).find(a=>dist(a,p)<=a.r*1.47+7);
        if(hold||dist(s.p,p)<31)cast(s,p);
        else if(target)attack(target);
        else{s.goto=p;s.queued=null;s.started=true}
        press=null;
        if(e.pointerType!=="mouse")cursor=null;
      });
      on(window,"keydown",e=>{
        if(paused||s.result||e.metaKey||e.altKey||e.ctrlKey)return;
        if(["Space","KeyJ","ArrowRight","ArrowLeft","ArrowDown","ArrowUp"].includes(e.code))e.preventDefault();
        keys.add(e.code);
        if(e.repeat)return;
        if(e.code==="Space")dash();
        if(e.code==="KeyJ")attack();
        if(lab&&/^Digit[1-5]$/.test(e.code))reset(skills[+e.code.slice(-1)-1]);
      });
      on(window,"keyup",e=>keys.delete(e.code));
    }
    function loop(t){
      if(!paused){
        const dt=Math.min(.06,Math.max(0,(t-(last||t))*.001));
        let left=dt*(press?.17:1);
        while(left>0){
          const step=Math.min(left,1/90);B.step(s,step,move());left-=step;
        }
        sync();paint(s,cursor||s.queued,t*.001);
        if(s.result&&(ended+=dt)>.72){end(s);return}
      }
      last=t;frame=requestAnimationFrame(loop);
    }
    loop(performance.now());
    return {get state(){return s},reset,dash,attack,
      pause(b){paused=b;stick?.release();keys.clear();press=null;cursor=null;last=null},
      destroy(){stick?.release();cancelAnimationFrame(frame);ctrl.abort()}};
  }
  Object.assign(Wi,{mount,stageName,isMobile});
})(window.Wi);
