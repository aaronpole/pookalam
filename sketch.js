
const S=1024,SEED=240826,WAIT=35;
const C={ground:[204,181,141],dark:[12,53,23],dark2:[20,73,29],green:[43,108,34],leaf:[61,130,37],lime:[145,183,40],lime2:[174,198,61],white:[255,249,226],orange:[239,103,12],orange2:[249,128,15],purple:[116,48,135],purple2:[140,62,150],yellow:[244,188,30],gold:[213,143,14],magenta:[163,48,111],mint:[57,153,77],mintDark:[31,103,48]};
let spr={};

function setup(){createCanvas(S,S).parent("canvas-wrap");pixelDensity(1);makeSprites();noLoop();build()}
function cc(c,a=255){return color(c[0],c[1],c[2],a)}
function P(r,a){let t=radians(a);return[512+cos(t)*r,512+sin(t)*r]}
function msg(x){document.getElementById("status").textContent=x}
async function pause(x){redraw();await new Promise(r=>setTimeout(r,WAIT))}
function makeSprites(){
  ["orange","purple","lime"].forEach(k=>{
    let g=createGraphics(48,48);g.pixelDensity(1);g.clear();
    let pal=k==="orange"?[C.orange,C.orange2,C.gold]:k==="purple"?[C.purple,C.purple2,C.magenta]:[C.lime,C.lime2,C.green];
    g.noStroke();
    for(let i=0;i<8;i++){
      g.push();g.translate(24,24);g.rotate(i*TWO_PI/8);
      g.fill(cc(pal[i%2],235));g.ellipse(10,0,15,6);g.pop();
    }
    g.fill(cc(pal[2]));g.circle(24,24,5);
    g.fill(cc(C.white,90));g.circle(23,23,2);
    spr[k]=g;
  });
}
function flower(x,y,r,k,a=0){push();imageMode(CENTER);translate(x,y);rotate(a);image(spr[k],0,0,r*2.7,r*2.7);pop()}
function jasmine(x,y,r){
  push();translate(x,y);rotate((x+y)*.01);noStroke();fill(cc(C.white));
  for(let i=0;i<7;i++){push();rotate(i*TWO_PI/7);ellipse(r*.43,0,r*.76,r*.34);pop()}
  fill(cc(C.yellow));circle(0,0,r*.22);pop();
}
function ring(r,n,size,k,rot=0){
  for(let i=0;i<n;i++){let p=P(r,rot+i*360/n);flower(p[0],p[1],size,k,radians(rot+i*360/n))}
}
function whiteRing(r,n,size,rot=0){
  for(let i=0;i<n;i++){let a=rot+i*360/n,p=P(r,a);jasmine(p[0],p[1],size)}
}
function leaf(x,y,l,w,a,c){
  push();translate(x,y);rotate(radians(a));noStroke();fill(cc(c));beginShape();vertex(0,0);bezierVertex(l*.18,-w*.6,l*.66,-w*.7,l,0);bezierVertex(l*.66,w*.7,l*.18,w*.6,0,0);endShape(CLOSE);stroke(180,195,75,150);strokeWeight(1);line(0,0,l,0);pop();
}
function leafRing(r,n,l,w){
  for(let i=0;i<n;i++){let a=i*360/n,p=P(r,a);leaf(p[0],p[1],l,w,a+90,i%3?C.leaf:C.lime)}
}
function petal(a,r0,r1,w,c){
  let pts=[];
  for(let i=0;i<=24;i++){let t=i/24,r=r0+(r1-r0)*t,q=w*pow(sin(PI*t),.72);pts.push(P(r,a-q))}
  for(let i=24;i>=0;i--){let t=i/24,r=r0+(r1-r0)*t,q=w*pow(sin(PI*t),.72);pts.push(P(r,a+q))}
  noStroke();fill(cc(c));beginShape();pts.forEach(q=>vertex(q[0],q[1]));endShape(CLOSE);
  noFill();stroke(cc(C.white));strokeWeight(7);beginShape();pts.forEach(q=>vertex(q[0],q[1]));endShape(CLOSE);
}
function fillPetal(a,r0,r1,w,k){
  // Structured floral tessellation: every petal gets the same nested
  // 4-row motif. Nothing is randomly scattered, so the close-up stays clean.
  const rows=[0.18,0.39,0.60,0.81];
  const counts=[3,5,5,3];
  for(let ri=0;ri<rows.length;ri++){
    let t=rows[ri],r=r0+(r1-r0)*t;
    let q=max(2,w*pow(sin(PI*t),.72)-4);
    let half=degrees(atan(q/r))*0.82;
    let n=counts[ri];
    for(let j=0;j<n;j++){
      let u=n===1?0:(j-(n-1)/2)/((n-1)/2);
      let aa=a+u*half;
      let p=P(r,aa);
      flower(p[0],p[1],ri===1||ri===2?5.0:4.5,k,radians(aa)+PI/2);
    }
  }
}
function mint(){
  // Crisp floral interpretation of the Linux Mint emblem.
  noStroke();fill(cc(C.mintDark));circle(512,512,274);
  fill(cc(C.mint));circle(512,512,248);
  whiteRing(126,56,7.2,3);
  noFill();stroke(cc(C.white));strokeWeight(7);circle(512,512,248);
  stroke(cc(C.mintDark));strokeWeight(4);circle(512,512,226);

  // Clean lowercase m with rounded strokes; jasmine buds are placed
  // at fixed intervals so the emblem remains legible.
  stroke(cc(C.white));strokeWeight(18);strokeCap(ROUND);strokeJoin(ROUND);noFill();
  beginShape();
    vertex(465,559);vertex(465,474);
    bezierVertex(465,449,500,444,514,470);
    vertex(514,559);
    vertex(514,474);
    bezierVertex(514,449,549,444,563,470);
    vertex(563,559);
  endShape();

  for(let y=475;y<=550;y+=15){
    jasmine(465,y,4.2);
    jasmine(514,y,4.2);
    jasmine(563,y,4.2);
  }
}

async function build(){
  background(cc(C.ground));
  noStroke();fill(cc(C.dark));circle(512,512,970);
  fill(cc(C.dark2));circle(512,512,936);
  await pause("Laying the radial foundation…");

  // V9 geometry is deliberately retained. Changes are proportional rather
  // than architectural: stronger petals, tighter green transition, cleaner texture.
  ring(461,92,9,"lime");
  whiteRing(439,76,7.5,2);
  ring(417,72,6.5,"orange");
  await pause("Building ordered outer bands…");

  for(let i=0;i<16;i++){
    let a=i*22.5;
    petal(a,280,414,16,C.orange);
    fillPetal(a,285,407,14,"orange");
    await pause("Forming orange petals "+(i+1)+"/16…");
  }

  for(let i=0;i<16;i++){
    let a=i*22.5+11.25;
    petal(a,276,401,14,C.purple);
    fillPetal(a,281,395,12,"purple");
    await pause("Forming purple petals "+(i+1)+"/16…");
  }

  whiteRing(270,64,7.2,0);
  whiteRing(414,64,6.5,5);
  await pause("Adding geometric jasmine separators…");

  ring(254,56,5.5,"lime");
  leafRing(222,16,64,23);
  ring(201,48,5.0,"lime");
  await pause("Building the structured transition band…");

  for(let i=0;i<12;i++){
    let a=i*30+15;
    petal(a,155,247,16,C.lime);
    fillPetal(a,159,243,13,"lime");
    await pause("Building lime petals "+(i+1)+"/12…");
  }

  noStroke();fill(cc(C.dark2));circle(512,512,338);
  ring(169,48,5,"lime");
  ring(153,44,4.6,"lime");
  await pause("Arranging the inner floral tracks…");

  mint();
  await pause("Growing the Linux Mint floral centerpiece…");

  whiteRing(178,48,4.0,3);
  whiteRing(423,72,3.8,0);

  msg("COMPLETE — press S to save the 1024×1024 PNG");
  redraw();
}

function keyPressed(){if(key==="r"||key==="R")build();if(key==="s"||key==="S")saveCanvas("pookalam_v10","png")}
