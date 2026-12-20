(function(root) {
  "use strict";
  const W=960,H=540,MAX_HP=6;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const pos=a=>({x:a.x,y:a.y});
  const unit=(x,y)=>{const d=Math.hypot(x,y);return d?{x:x/d,y:y/d}:{x:1,y:0}};
  const dir=(a,b)=>unit(b.x-a.x,b.y-a.y);
  const add=(a,u,n)=>({x:a.x+u.x*n,y:a.y+u.y*n});
  const alive=e=>e.hp>0;
  const maps=[
    [
      [[[560,143,41],[712,406,38]],[[358,252,0],[761,250,0]]],
      [[[620,93,38],[507,399,42]],[[362,285,0],[701,285,0]]]],
    [
      [[[440,139,56],[534,403,55]],[[376,354,0],[702,281,1],[788,128,0]]],
      [[[498,259,62],[754,415,39]],[[345,159,0],[648,394,0],[810,140,1]]]],
    [
      [[[346,172,44],[542,370,45],[735,227,38]],[[410,315,0],[705,104,2],[695,381,2],[849,292,0]]],
      [[[405,290,48],[628,135,54],[678,442,41]],[[502,137,1],[796,142,2],[760,357,2],[450,400,0]]]],
    [
      [[[344,401,47],[447,136,47],[662,243,48]],[[370,249,1],[818,104,3],[801,384,2,1],[547,421,0],[628,100,0]]],
      [[[344,153,53],[444,413,40],[630,254,64]],[[424,262,0],[803,381,3],[782,154,1,1],[575,104,1],[580,426,2]]]],
    [
      [[[356,133,42],[379,411,46],[722,272,49]],[[568,271,4,1],[825,125,3],[803,411,2],[464,87,1],[507,450,0]]],
      [[[439,110,46],[439,430,46],[616,266,40]],[[766,279,4,1],[522,272,3],[736,98,2],[732,444,1],[318,155,0]]]]
  ];
  function route(random=Math.random) {
    return maps.map((layouts,index)=>{
      const [rocks,foes]=layouts[Math.floor(random()*layouts.length)],flip=random()<.5;
      const y0=y=>flip?H-y:y;
      return {index,rocks:rocks.map(([x,y,r])=>({x,y:y0(y),r})),
        foes:foes.map(([x,y,kind,shield])=>({x,y:y0(y),kind,shield}))};
    });
  }
  function dojo(){
    return {index:-1,rocks:[{x:424,y:270,r:40},{x:719,y:400,r:48}],
      foes:[[300,270],[271,202],[361,141],[302,350],[630,270]].map(([x,y])=>({x,y,kind:0}))};
  }
  function spawn(level,skill,hp=MAX_HP,body=skill.parts[0],mobile=false){
    const practice=level.index===-1;
    // Reposition objects on a taller field. Keep hitboxes, speeds and radii circular.
    const width=mobile?800:W,height=mobile?704:H;
    const place=o=>({...o,x:o.x*width/W,y:o.y*height/H});
    const enemies=level.foes.map((f,i)=>{
      const life=practice?10:([4,5,4,5,18][f.kind]+(level.index>=3&&f.kind===0?1:0));
      return {...place(f),id:i,r:f.kind===4?44:25,hp:life,max:life,wait:.5+i*.32,slow:0,ice:0,flash:0,attack:null,turn:0};
    });
    return {level,skill,body,practice,mobile,width,height,
      p:place({x:practice?172:138,y:270,r:26,hp,cd:0,safe:0,dash:0}),
      enemies,rocks:level.rocks.map(place),fx:[],echoes:[],time:0,started:false,result:null,shots:0,damage:0,
      goto:null,queued:null,shaking:0,sound:()=>{}};
  }
  function protectedBy(s,e) {
    if(e.shield) return s.enemies.find(o=>alive(o)&&o.kind===3);
  }
  // Ray / circle intersection. Return travel along a unit vector, or infinity.
  function ray(a,u,b,r){
    const x=b.x-a.x,y=b.y-a.y,dot=x*u.x+y*u.y,offset=x*u.y-y*u.x;
    if(dot<0||Math.abs(offset)>r)return Infinity;
    return Math.max(0,dot-Math.sqrt(Math.max(0,r*r-offset*offset)));
  }
  function border(s,a,d,r){
    return Math.min(d.x>0?(s.width-r-a.x)/d.x:d.x<0?(r-a.x)/d.x:Infinity,
      d.y>0?(s.height-r-a.y)/d.y:d.y<0?(r-a.y)/d.y:Infinity);
  }
  function travel(s,a,u,n,r,ignore=false){
    let length=Math.min(n,border(s,a,u,r));
    if(!ignore) for(const o of s.rocks)length=Math.min(length,ray(a,u,o,o.r+r));
    return Math.max(0,length);
  }
  function constrain(s,o){
    for(const b of s.rocks){
      const min=o.r+b.r;
      if(dist(b,o)<min)Object.assign(o,add(b,dir(b,o),min+.01));
    }
    o.x=clamp(o.x,o.r,s.width-o.r);o.y=clamp(o.y,o.r,s.height-o.r);
  }
  function aim(s,to) {
    const a=s.p,k=s.skill,u=dir(a,to),shape=k.shape;
    const fixed=shape==="line"||shape==="dash";
    const size=shape==="dash"||shape==="leap"?a.r:shape==="line"?12:10;
    let n=travel(s,a,u,fixed?k.range:Math.min(k.range,dist(a,to)),size,k.pierceRock);
    let hits=s.enemies.filter(alive).map(e=>({e,t:ray(a,u,e,e.r+size)}))
      .filter(h=>h.t<=n+.1).sort((h1,h2)=>h1.t-h2.t);
    if(shape==="orb"||shape==="dash"){
      hits=hits.slice(0,1);
      if(hits.length)n=hits[0].t;
    }else if(shape!=="line")hits=[];
    let target=add(a,u,n);
    if(shape==="leap"){
      // Can jump over stone but must land on open ground within range.
      while(n>0 && s.rocks.some(b=>dist(target,b)<a.r+b.r))target=add(a,u,n=Math.max(0,n-4));
    }
    const center=shape==="ring"?pos(a):hits.length?pos(hits[0].e):target;
    const zone=k.radius?s.enemies.filter(e=>alive(e)&&dist(center,e)<=k.radius+e.r*.5):[];
    return {u,from:pos(a),target,center,hits:hits.map(h=>h.e),zone};
  }
  // Score the actual contacts, including splash, blocked shots and piercing.
  // Looking for targets must never enqueue movement or waste a cooldown.
  function autoTarget(s){
    let best=null,bestScore=0;
    for(const e of s.enemies){
      if(!alive(e)||protectedBy(s,e))continue;
      const {hits,zone}=aim(s,e);
      const targets=new Set([...hits,...zone]);
      if(!targets.has(e))continue;
      let score=0;
      for(const hit of targets){
        if(protectedBy(s,hit))continue;
        score+=hit.kind===3?10:1;
        if(hit.attack&&(s.skill.freeze||s.skill.root||s.skill.push))score+=1;
      }
      score+=1/(1+dist(s.p,e));
      if(score>bestScore){best=e;bestScore=score}
    }
    return best;
  }
  function fx(s,type,o,life,props={}){
    s.fx.push({type,...pos(o),life,left:life,...props});
  }
  function label(s,p,text,color="#fff"){
    fx(s,"label",{x:p.x,y:p.y-39},.79,{text,color});
  }
  function hurt(s,e,n){
    if(!alive(e))return false;
    if(protectedBy(s,e)){label(s,e,"shield","#8bffff");return false}
    const loss=Math.min(n,e.hp);
    e.hp-=loss;s.damage+=loss;e.flash=.15;
    fx(s,"burst",e,.33,{color:"#fff6a1",r:42});
    label(s,e,"−"+loss);
    if(!alive(e)){
      e.attack=null;
      fx(s,"poof",e,.5,{color:"#e9caff",r:66});
      if(e.kind===3)s.enemies.filter(a=>a.shield).forEach(a=>label(s,a,"✓","#fff481"));
    }
    return true;
  }
  function control(s,e,k,center){
    if(!alive(e))return;
    if(k.pull){
      const to=pos(e);
      const d=dir(e,center),n=Math.max(0,dist(e,center)-(k.shape==="line"?10:s.p.r+e.r+2));
      Object.assign(e,add(e,d,travel(s,e,d,n,e.r)));
      fx(s,"pull",to,.32,{to:pos(e),color:"#51ae4b"});
    }
    if(k.freeze||k.root||k.push){
      e.attack=null;e.wait=Math.max(e.wait,.5);
      const scale=e.kind===4?.55:1;
      e.slow=Math.max(e.slow,(k.root||0)*scale);
      e.ice=Math.max(e.ice,(k.freeze||0)*scale);
    }
  }
  function push(s,e,u,k){
    const from=pos(e),n=k.push*(e.kind===4?.45:1);
    let length=travel(s,e,u,n,e.r),other;
    for(const b of s.enemies){
      if(e===b||!alive(b))continue;
      const d=ray(e,u,b,e.r+b.r);
      if(d<length){other=b;length=d}
    }
    Object.assign(e,add(e,u,length));
    fx(s,"rush",from,.21,{to:pos(e),color:"#ffdb89"});
    if(length<n-.01){
      s.shaking=.16;
      fx(s,"wave",e,.29,{color:"#ffb647",r:k.shock||62});
      if(k.shock){
        for(const b of s.enemies)if(dist(e,b)<=k.shock+b.r*.5)hurt(s,b,3);
      }else{
        hurt(s,e,2);if(other)hurt(s,other,2);
      }
      fx(s,"label",{x:e.x,y:e.y+8},.72,{text:"slam",color:"#ffed62"});
    }
  }

  // Resolve exactly the same geometry drawn by the preview, then animate the effects.
  function cast(s,to){
    if(s.result||s.p.cd>0)return false;
    const p=s.p,k=s.skill,{u,from,target,center,hits,zone}=aim(s,to);
    s.started=true;s.shots++;s.goto=null;s.queued=null;
    p.cd=k.cooldown;
    const color=["#ff6277","#ffb80a","#ff6934","#20baff","#6ecf3a"][k.parts.at(-1)];
    const projectile=k.shape==="orb"||k.shape==="line";
    if(projectile){
      fx(s,k.shape,from,.24,{to:k.shape==="line"?target:center,color,ice:!!k.freeze});
    }else if(k.shape!=="ring"){
      // An automatic lunge returns to the stick position instead of relocating
      // the player into a telegraphed strike.
      if(!s.mobile)Object.assign(p,target);
      p.safe=Math.max(p.safe,.26);
      fx(s,"rush",from,s.mobile?.31:.21,{to:target,color,leap:k.shape==="leap",hero:true});
    }
    if(k.radius)fx(s,"wave",center,.4,{r:k.radius,color,leaf:k.pull,ice:k.freeze});
    if(k.echo)s.echoes.push({...center,delay:.7,power:k.echo,r:k.echoRadius||k.radius,color:k.key==="44"?color:"#ff6632"});
    const affected=[...new Set([...hits,...zone])];
    for(const e of affected) {
      const n=k.splash && hits[0]!==e ? k.splash : k.power;
      if(!hurt(s,e,n))continue;
      control(s,e,k,center);
      if(k.push&&alive(e))push(s,e,u,k);
    }
    if(k.burst)for(const hit of hits){
      fx(s,"wave",hit,.35,{r:k.burst,color:"#ff7829"});
      for(const e of s.enemies)if(dist(hit,e)<k.burst+e.r*.5)hurt(s,e,1);
    }
    s.sound("cast",k.parts.at(-1));
    return true;
  }
  function dodge(s,towards){
    const p=s.p;
    if(p.dash>0||s.result)return;
    s.started=true;
    const u=dir(p,towards),from=pos(p);
    Object.assign(p,add(p,u,travel(s,p,u,142,p.r)));
    s.goto=null;s.queued=null;p.safe=.39;p.dash=2.25;
    fx(s,"rush",from,.19,{to:pos(p),color:"#78dfff",hero:true});
    s.sound("dash");
  }
  function strike(s,e){
    const a=e.attack;
    fx(s,a.to?"rush":"danger",a,.28,{r:a.r,to:a.to,color:"#fc5361"});
    if(a.to) Object.assign(e,a.to);
    if(a.to?ray(a,dir(a,a.to),s.p,a.r+9)<=dist(a,a.to)||dist(a,s.p)<a.r+9:dist(a,s.p)<a.r+9){
      if(!s.practice && s.p.safe<=0){
        s.p.hp--;s.p.safe=1.1;s.shaking=.2;
        label(s,s.p,"−1","#ff7d84");s.sound("ouch");
      }
    }
    e.attack=null;e.wait= e.kind===4?.72:1.2;
  }
  function advance(s,e,dt){
    e.flash=Math.max(0,e.flash-dt);
    if(e.ice>0||e.slow>0){e.ice=Math.max(0,e.ice-dt);e.slow=Math.max(0,e.slow-dt);return}
    if(e.attack){
      if((e.attack.delay-=dt)<=0)strike(s,e);
      return;
    }
    e.wait-=dt;
    if(s.practice && e.id!==0)return;
    const p=s.p,kind=e.kind,d=dist(e,p),u=dir(e,p);
    const melee=kind===0||kind===3, charge=kind===1;
    const range=melee?94:charge?350:760;
    if(e.wait<=0 && (d<range||s.practice)){
      const delay=kind===4?1.05:1.16;
      const a={...pos(e),delay,total:delay,r:109};
      if(charge){a.to=add(e,u,travel(s,e,u,Math.min(390,d+82),e.r));a.r=38}
      else if(!melee){
        if(kind!==4||e.turn++%2===0)Object.assign(a,pos(p));
        a.r=kind===4?147:89;
      }
      e.attack=a;
    }else if(!s.practice && d>range*.72){
      let v=u;
      for(const rock of s.rocks){
        const reach=e.r+rock.r+2;
        if(ray(e,u,rock,reach)<18){
          const sign=(rock.x-e.x)*u.y-(rock.y-e.y)*u.x>=0?1:-1;
          const radial=dir(e,rock);
          v={x:-radial.y*sign,y:radial.x*sign};break;
        }
      }
      Object.assign(e,add(e,v,dt*(kind===3?48:kind===4?56:80)));
    }
  }
  function separate(s){
    const all=[s.p,...s.enemies.filter(alive)];
    for(let i=1;i<all.length;i++){
      const e=all[i];
      for(let j=0;j<i;j++){
        const b=all[j],n=e.r+b.r-dist(e,b);
        if(n>0){
          const u=dir(b,e);
          Object.assign(e,add(e,u,j?n*.5:n));
          if(j) Object.assign(b,add(b,u,-n*.5));
        }
      }
    }
    all.forEach(o=>constrain(s,o));
  }
  // Steer around the first obstruction along a tap-to-move path. Keep the
  // same side while circling it, even if the goal is exactly behind it.
  function walkDirection(s){
    const p=s.p,goal=s.goto,u=dir(p,goal);
    let near=null,limit=dist(p,goal);
    for(const rock of s.rocks){
      const hit=ray(p,u,rock,p.r+rock.r);
      if(hit<limit){near=rock;limit=hit}
    }
    if(!near){s.bypass=null;return u}
    if(dist(near,goal)<near.r+p.r-.1 && limit<3){
      s.goto=null;s.bypass=null;
      return {x:0,y:0};
    }
    if(s.bypass?.rock!==near){
      const v=dir(p,near);
      s.bypass={rock:near,side:v.x*u.y-v.y*u.x>=0?1:-1};
    }
    const radial=dir(p,near);
    const angle=s.bypass.side*Math.asin(Math.min(1,(p.r+near.r+2)/dist(p,near)));
    const x=radial.x*Math.cos(angle)-radial.y*Math.sin(angle);
    return {x,y:radial.x*Math.sin(angle)+radial.y*Math.cos(angle)};
  }
  function step(s,dt,move={x:0,y:0}){
    for(const f of s.fx)f.left-=dt;
    s.fx=s.fx.filter(f=>f.left>0);
    s.shaking=Math.max(0,s.shaking-dt);
    if(s.result)return;
    const p=s.p;
    const steering=!!(move.x||move.y);
    if(steering){s.started=true;s.goto=null;s.bypass=null}
    if(!s.started&&(s.mobile||!s.practice))return;
    s.time+=dt;
    for(const key of ["cd","safe","dash"])p[key]=Math.max(0,p[key]-dt);
    if(!s.mobile&&s.queued){
      const target=s.queued;
      if(!alive(target)){s.goto=null;s.queued=null}
      else if(dist(target,p)<=s.skill.range+target.r*.32){
        s.goto=null;
        if(p.cd===0)cast(s,target);
      }else if(steering)s.queued=null;
      else s.goto=pos(target);
    }
    if(s.goto && dist(s.goto,p)<5)s.goto=null;
    const v=s.goto?walkDirection(s):move;
    if(v.x||v.y){
      const speed=s.mobile?Math.min(1,Math.hypot(v.x,v.y)):1;
      Object.assign(p,add(p,unit(v.x,v.y),232*speed*dt));constrain(s,p);
    }
    if(s.mobile&&s.started&&p.cd===0){
      const target=autoTarget(s);
      if(target)cast(s,target);
    }
    for(const echo of s.echoes)if((echo.delay-=dt)<=0){
      fx(s,"wave",echo,.4,{color:echo.color,r:echo.r});
      for(const e of s.enemies)if(dist(e,echo)<=echo.r+e.r*.5)hurt(s,e,echo.power);
      s.sound("cast",s.skill.key==="44"?4:2);
    }
    s.echoes=s.echoes.filter(e=>e.delay>0);
    for(const e of s.enemies)if(alive(e))advance(s,e,dt);
    separate(s);
    if(!s.practice){
      if(!alive(p))s.result="loss";
      else if(!s.enemies.some(alive))s.result="win";
    }
  }
  const data={W,H,MAX_HP,dist,dir,add,alive,protectedBy,aim,autoTarget,spawn,route,dojo,step,cast,dodge};
  if(typeof module!=="undefined"&&module.exports)module.exports=data;
  else root.Wi.B=data;
})(globalThis);
