(function (Wi) {
  "use strict";
  const {alive,aim,protectedBy}=Wi.B;
  const atlas=new Image();
  atlas.src=document.getElementById("mascots").getAttribute("href");
  const tau=Math.PI*2;
  const shades=[["#acf07c","#71cf70"],["#ffe89b","#e8b475"],["#aff6c9","#64d29e"],["#d8e8ff","#92c1ed"],["#e6cdff","#a894e8"]];
  function renderer(canvas,{width:W,height:H,mobile}){
    const c=canvas.getContext("2d");
    // Increase the backing resolution for retina displays, keeping world coordinates stable.
    const res=Math.min(mobile?1.5:2,Math.max(1,devicePixelRatio));
    canvas.width=W*res;canvas.height=H*res;
    c.scale(res,res);
    c.lineJoin=c.lineCap="round";
    function finish(fill,line,size){
      if(fill){c.fillStyle=fill;c.fill()}
      if(line){c.strokeStyle=line;c.lineWidth=size;c.stroke()}
    }
    function oval(x,y,rx,ry,fill,line,size=2){
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);finish(fill,line,size);
    }
    function ring(o,r,fill,line,size){oval(o.x,o.y,r,r,fill,line,size)}
    function seg(a,b,line,size){
      c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);finish(null,line,size);
    }
    function path(pts,fill,line,size=2){
      c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
      if(fill)c.closePath();finish(fill,line,size);
    }
    function text(t,x,y,size=22,color="#fff",stroke="#24375c"){
      c.font="900 "+size+"px 'Arial Rounded MT Bold','PingFang SC',sans-serif";
      c.textAlign="center";c.textBaseline="middle";
      c.lineWidth=size*.22;c.strokeStyle=stroke;c.strokeText(t,x,y);
      c.fillStyle=color;c.fillText(t,x,y);
    }
    function star(x,y,r,color){
      path([[x,y-r],[x+r*.27,y-r*.28],[x+r*.83,y],[x+r*.23,y+r*.26],[x,y+r],[x-r*.24,y+r*.29],[x-r*.8,y],[x-r*.27,y-r*.27]],color);
    }
    function sprite(i,x,y,size,rotation=0,filter="none"){
      if(!atlas.naturalWidth)return;
      const [sx,sy,sw,sh]=Wi.frames[i];
      c.save();c.translate(x,y);c.rotate(rotation);
      if(filter!=="none")c.filter=filter;
      const w=size*sw/sh;
      c.drawImage(atlas,sx,sy,sw,sh,-w/2,-size/2,w,size);c.restore();
    }
    function flower(x,y,r){
      for(let i=0;i<5;i++){
        const a=i*tau/5;
        oval(x+Math.cos(a)*r*.65,y+Math.sin(a)*r*.65,r*.5,r*.5,"#fffdf4");
      }
      oval(x,y,r*.5,r*.5,"#ffbb35");
    }
    function rock({x,y,r}){
      c.save();c.translate(x,y);c.scale(r/45,r/45);
      oval(1,24,49,26,"#33476d32");
      const p=new Path2D("M-44 11 Q-42 -9 -30 -28 Q-21 -42 4 -41 Q25 -41 36 -19 Q48 5 44 24 Q39 39 11 40 L-17 39 Q-47 35 -44 11Z");
      c.fillStyle="#798fae";c.strokeStyle="#3b5b77";c.lineWidth=3.7;c.fill(p);c.stroke(p);
      path([[-41,13],[-29,-18],[-14,-28],[17,-29],[29,-11],[22,12],[0,25],[-24,20]],"#afc6d5");
      path([[-40,0],[-32,-20],[-16,-35],[6,-39],[23,-29],[26,-20],[0,-16],[-16,-3]],"#dce8e7");
      path([[3,25],[25,11],[30,-9],[41,17],[31,26]],"#91a8c7");
      oval(-20,10,6,4,"#8ca4bd");oval(-6,14,3,2,"#8ca4bd");
      oval(9,-32,21,10,"#60b560","#467869",2.4);
      oval(-11,-32,16,8,"#89d759");oval(8,-36,17,7,"#b2ea69");
      flower(-8,-40,6);c.restore();
    }
    let background,lastLevel;
    function paintGround(s){
      const pal=shades[Math.max(0,s.level.index)];
      const gradient=c.createRadialGradient(W/2,H/2,20,W/2,H/2,580);
      gradient.addColorStop(0,pal[0]);gradient.addColorStop(1,pal[1]);
      c.fillStyle=gradient;c.fillRect(0,0,W,H);
      c.save();c.globalAlpha=.16;
      for(let y=0;y<=H;y+=45)for(let x=y%90?20:0;x<=W;x+=45)oval(x,y,2,2,"#fff");
      for(let i=1;i<=80;i++){
        const x=(((i*347)%8291)*43)%W,y=(((i*167)%2101)*17)%H;
        oval(x,y,9+i%8,4+i%5,"#fff9b9");
        path([[x-3,y+4],[x-6,y-2],[x,y+1],[x+1,y-6],[x+4,y+3],[x+10,y]],null,"#398562",2.6);
      }
      c.restore();
      for(let i=0;i<21;i++){
        const x=32+141*i%(W-55),y=i%2?10+(i*29%45):H-12-i*39%40;
        oval(x,y+2,11,5,"#3e8a6844");flower(x,y,5+i%4);
        if(i%3===0)flower(x+13,y+6,4);
      }
      c.setLineDash([7,10]);c.beginPath();c.roundRect(14,14,W-28,H-28,26);
      finish(null,"#fff9",3);c.setLineDash([]);
      s.rocks.forEach(rock);
      background=document.createElement("canvas");
      background.width=canvas.width;background.height=canvas.height;
      background.getContext("2d").drawImage(canvas,0,0);
    }
    function telegraph(a){
      const f=1-a.delay/a.total;
      if(a.to){
        seg(a,a.to,"#b43a4b",a.r*2+4);
        seg(a,a.to,"#ffad94",a.r*2);
        seg(a,{x:a.x+(a.to.x-a.x)*f,y:a.y+(a.to.y-a.y)*f},"#ff6158",a.r*2);
      }else{
        ring(a,a.r,"#ff64683f","#ba3456",4);ring(a,a.r*f,"#ff313c76");
        c.setLineDash([6,8]);ring(a,a.r-5,null,"#fff8e4",2);c.setLineDash([]);
      }
      text("!",a.x,a.y-a.r+17,25,"#fff","#c63344");
    }
    function preview(s,to){
      const {from,u,target,center,hits,zone}=aim(s,to),k=s.skill;
      c.save();
      if(s.p.cd>.05)c.globalAlpha=.42;
      if(k.radius)ring(center,k.radius,"#faffe44d","#fff",3);
      if(k.shape!=="ring"){
        const end=k.shape==="orb"?center:target;
        seg(from,end,"#0a5dff3a",k.shape==="dash"?50:23);
        c.setLineDash([6,9]);seg(from,end,"#fff",4);c.setLineDash([]);
        const {x,y}=end;
        c.translate(x,y);c.rotate(Math.atan2(u.y,u.x));
        path([[-12,-9],[5,0],[-12,9]],null,"#246bcb",8);path([[-12,-9],[5,0],[-12,9]],null,"white",4);
      }
      c.restore();
      for(const e of new Set([...hits,...zone])){
        ring(e,e.r+8,null,"#fff",4);ring(e,e.r+12,null,"#ffb933",3);
      }
    }
    function bar(e){
      const w=e.kind===4?104:53,x=e.x-w/2,y=e.y-e.r-22;
      c.beginPath();c.roundRect(x,y,w,9,5);finish("#4b365d","#39375b",2);
      c.beginPath();c.roundRect(x+1,y+1,(w-2)*e.hp/e.max,7,4);finish(e.kind===3?"#60f9ff":"#ff6673");
      if(e.max<11){
        for(let i=1;i<e.max;i++)seg({x:x+w*i/e.max,y:y+1},{x:x+w*i/e.max,y:y+8},"#6f3f6477",1.5);
      }
    }
    function enemy(s,e,t){
      const {x,y,r,kind}=e;
      const y1=y+(e.ice?0:Math.sin(t*4+e.id*2.3)*3)-5;
      const color=["none","hue-rotate(57deg)","hue-rotate(29deg) brightness(1.14)","hue-rotate(-115deg) brightness(1.14)","saturate(1.45)"][kind];
      oval(x,y+r*.68,r*1.06,r*.48,"#29256136");
      sprite(5,x,y1,r*2.96,e.attack?Math.sin(t*28)*.05:0,e.flash>.07?"brightness(1.8)":color);
      // Silhouettes identify attack types even on canvases without color filters.
      if(kind===1){
        path([[x-10,y1-19],[x,y1-25],[x+10,y1-19],[x,y1-14]],"#ffc65b","#ac372c",2);
      }
      if(kind===2){
        path([[x-21,y1-18],[x-11,y1-34],[x+3,y1-30],[x+12,y1-37],[x+17,y1-18]],"#ff86bd","#76295f",2);
        oval(x,y1-18,25,5,"#fa6daf","#76295f");
        star(x-1,y1-25,7,"#fff6b0");
      }
      if(kind===3){
        ring({x,y:y1},r+10,"#64feff22","#118997",4);ring({x,y:y1},r+7,null,"#c2ffff",2);
        path([[x+10,y1+5],[x+19,y1+2],[x+28,y1+5],[x+26,y1+17],[x+19,y1+22],[x+12,y1+17]],"#2ae6dd","#155a7e",2);
        star(x+19,y1+11,6,"white");
      }
      if(kind===4){
        path([[x-20,y1-39],[x-22,y1-61],[x-9,y1-51],[x,y1-66],[x+10,y1-51],[x+21,y1-61],[x+18,y1-39]],"#ffda45","#793a23",3);
      }
      if(protectedBy(s,e))ring(e,r+12,"#00e5ff38","#fff",3);
      if(e.ice){
        c.save();c.translate(x,y);c.scale(r/27,r/27);
        path([[-32,-9],[-18,-31],[0,-38],[26,-27],[35,-4],[25,27],[-20,32],[-30,16]],"#8debff9c","#e8ffff",3);
        path([[-24,-5],[-12,-22],[4,-29]],null,"white",4);star(19,12,11,"white");c.restore();
      }
      if(e.slow)for(const y2 of [y,y+10])oval(x,y2,r+5,10,null,"#438238",5);
      bar(e);
    }

    function hero(s,t){
      const {p,skill:k,body}=s,{x,y}=p,id=k.parts.find(i=>i!==body);
      const motion=s.fx.find(f=>f.hero);
      const f=motion?1-motion.left/motion.life:1;
      let bodyX=x,bodyY=y;
      if(motion){
        const reach=mobile?Math.sin(f*Math.PI):1-Math.sin(f*Math.PI/2);
        const end=mobile?motion.to:motion;
        bodyX+=(end.x-x)*reach;
        bodyY+=(end.y-y)*reach-(motion.leap?Math.sin(f*Math.PI)*64:0);
      }
      oval(x,y+19,32,11,"#24446849");
      oval(x,y+18,34,14,null,"#fff",3);
      if(p.safe>0)ring(p,40,"#fff3","#eaffff",4);
      if(k.parts.length>1){
        c.save();c.setLineDash([16,10]);c.lineDashOffset=-t*51;
        ring(p,40,null,Wi.heroes[k.parts[0]].color,4);
        c.lineDashOffset+=13;ring(p,40,null,Wi.heroes[k.parts[1]].color,4);c.restore();
      }
      sprite(body,bodyX,bodyY-8+Math.sin(t*4)*1.9,70,motion?Math.sin(f*Math.PI)*.28:0);
      if(id!==undefined){
        const b={x:bodyX+32,y:bodyY-30+Math.sin(t*5)*3};
        ring(b,17,Wi.heroes[id].light,"white",2);sprite(id,b.x,b.y,30);
      }
      if(!s.started || k.parts.length>1){
        const col=k.parts.length>1&&id===undefined?"#ffb32f":"#177edf";
        for(let i=0;i<3;i++){
          c.beginPath();c.arc(bodyX,bodyY-51,3+i*6,Math.PI*1.23,Math.PI*1.77);
          finish(null,"#fff",7);finish(null,col,4);
        }
      }
    }
    function effects(s){
      for(const f of s.fx){
        c.save();
        const progress=1-f.left/f.life,{x,y,r,to,color}=f;
        c.globalAlpha=Math.min(1,(1-progress)*2);
        if(f.type==="label"){
          text(Wi.text[f.text]||f.text,x,Math.max(17,y-progress*34),25,color);
        }else if(to){
          const p=Math.min(1,progress*1.65);
          const end={x:x+(to.x-x)*p,y:y+(to.y-y)*p};
          const start={x:x+(to.x-x)*p*p*p,y:y+(to.y-y)*p*p*p};
          seg(start,end,color,f.type==="rush"?36:12);
          seg(start,end,"white",4);
          if(f.type==="orb"){
            ring(end,18,color,"#fff8c7",4);star(end.x,end.y,15,"white");
          }else if(f.type==="line"){
            c.translate(end.x,end.y);c.rotate(Math.atan2(to.y-y,to.x-x));
            path([[10,0],[-12,-13],[-7,0],[-12,13]],"white",color,3);
          }
        }else{
          const rad=r*Math.pow(progress,.56);
          if(["wave","danger"].includes(f.type)){
            ring(f,rad,color+"44",color,11*(1-progress)+1);ring(f,rad*.85,null,"white",3);
          }
          for(let i=0;i<13;i++){
            const a=(i+.4)*2.4,dx=Math.cos(a)*rad,dy=Math.sin(a)*rad;
            if(f.leaf)oval(x+dx,y+dy,10,6,"#aaff67","#3d9456");
            else if(f.type==="poof")oval(x+dx,y+dy,14*(1-progress),13*(1-progress),"white");
            else star(x+dx,y+dy,6+(i%3)*3,i%2?color:"white");
          }
        }
        c.restore();
      }
    }
    return (s,to,t)=>{
      if(lastLevel!==s.level){paintGround(s);lastLevel=s.level}
      else c.drawImage(background,0,0,W,H);
      c.save();
      if(s.shaking>0)c.translate(Math.sin(t*159)*s.shaking*22,Math.cos(t*182)*s.shaking*22);
      if(mobile&&!s.result&&s.skill.range<300){
        c.save();c.setLineDash([8,11]);
        ring(s.p,s.skill.range,null,s.p.cd?"#fff5":"#fffd",3.5);
        c.restore();
      }
      for(const e of s.enemies.filter(alive)){
        if(e.attack)telegraph(e.attack);
        const guard=protectedBy(s,e);
        if(guard){
          seg(guard,e,"#118899",9);c.setLineDash([8,11]);
          c.lineDashOffset=-t*40;seg(guard,e,"#bffeff",5);c.setLineDash([]);c.lineDashOffset=0;
        }
      }
      s.echoes.forEach(a=>ring(a,a.r,a.color+"39",a.color,3));
      if(s.goto)ring(s.goto,10,"#5bc9ff","#fff",3);
      if(to&&!s.result)preview(s,to);
      for(const e of s.enemies.filter(alive))enemy(s,e,t);
      hero(s,t);effects(s);c.restore();
    };
  }
  Wi.renderer=renderer;
})(window.Wi);
