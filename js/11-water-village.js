// ===== Aldeia da Maré =====
// Arquivo: js/11-water-village.js
"use strict";

// ===== ALDEIA DA MARÉ =====
{const Vx=-460,Vz=-460,G=new THREE.Group();scene.add(G);const PEARL=0xeee8d8,STN=0xb9c8cf,BLUE=0x2f6f9a,SIL=0xd5dde0;
const bx=(w,h,d,c,x,y,z,ry=0,o)=>{const m=add(B(w,h,d),c,x,y,z,o);m.rotation.y=ry;G.add(m);return m},ms=(g,c,x,y,z,o)=>add(g,c,x,y,z,o);
// água: rasa turquesa, funda azul, ondas e espuma na margem
const aqua=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{wt,uHz:HZ},vertexShader:'attribute vec3 aL;uniform float wt;varying vec3 w,l;void main(){vec4 p=modelMatrix*vec4(position,1.);p.y+=sin(p.x*.4+wt*1.4)*sin(p.z*.5-wt*1.1)*.08;w=p.xyz;l=aL;gl_Position=projectionMatrix*viewMatrix*p;}',
fragmentShader:`uniform float wt;uniform vec3 uHz;varying vec3 w,l;
void main(){vec2 p=l.z>0.?vec2(l.x*l.z,l.y-wt*2.2):w.xz+vec2(wt*.6,wt*.3);
float a=sin(p.x*.9+sin(p.y*.6))*sin(p.y*1.1+sin(p.x*.7-wt)),b=sin((p.x+p.y)*2.3+wt*2.)*sin((p.x-p.y)*1.9-wt);
float e=abs(l.x),shal=l.z>0.?.5:smoothstep(.35,1.,e);vec3 n=normalize(vec3(a*.18,1.,b*.14)),V=normalize(cameraPosition-w);float fr=pow(1.-max(dot(n,V),0.),3.);
vec3 c=mix(vec3(.01,.16,.34),vec3(.12,.72,.7),shal);c=mix(c,uHz,fr*.75)+pow(max(dot(reflect(-V,n),normalize(vec3(-.4,.7,.5))),0.),90.)*.9;
float foam=smoothstep(.9,1.,e+.04*sin(wt*1.5+p.x*.6+p.y*.4)+b*.02);c=mix(c,vec3(.93,.98,1.),foam*.8);
gl_FragColor=vec4(c,mix(.92,.5,shal)+foam*.4+fr*.2);}`});
const disc=(x,y,z,rr)=>{const P=[],L=[],I=[];for(let i=0;i<=12;i++)for(let j=0;j<=72;j++){const a=j/72*6.283,q=rr*i/12;P.push(x+Math.cos(a)*q,y,z+Math.sin(a)*q);L.push(i/12,0,0);if(i<12&&j<72){const b=i*73+j;I.push(b,b+73,b+1,b+1,b+73,b+74)}}const m=new THREE.Mesh(lavaGeo(P,L,I),aqua);scene.add(m)};
disc(-640,3.62,-260,76);
// canais escavados: anel e quatro ramais
const cv=document.createElement('canvas');cv.width=cv.height=1024;const cx=cv.getContext('2d'),K=1024/400;cx.fillStyle='#000';cx.fillRect(0,0,1024,1024);cx.strokeStyle='#fff';cx.lineCap='round';
const cCS=16,cGW=26,cGrid=Array.from({length:cGW*cGW},()=>[]);
const cPut=(x0,z0,x1,z1,r,it)=>{const i0=clamp(Math.floor((Math.min(x0,x1)-r+660)/cCS),0,cGW-1),i1=clamp(Math.floor((Math.max(x0,x1)+r+660)/cCS),0,cGW-1),j0=clamp(Math.floor((Math.min(z0,z1)-r+660)/cCS),0,cGW-1),j1=clamp(Math.floor((Math.max(z0,z1)+r+660)/cCS),0,cGW-1);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)cGrid[j*cGW+i].push(it)};
const ring=[...Array(73)].map((_,i)=>[Vx+Math.cos(i/72*6.283)*27,Vz+Math.sin(i/72*6.283)*27]);
for(const path of[ring,...[...CAN,[AQ[1],[-460+(AQ[1][0]+460)*.62,-460+(AQ[1][1]+460)*.62]]].map(([a,b])=>[...Array(48)].map((_,i)=>[mix(a[0],b[0],i/47),mix(a[1],b[1],i/47)]))]){const P=[],L=[],I=[];let len=0,prev;
path.forEach(([x,z],i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],m=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/m,dz=(b[1]-a[1])/m,y=Math.max(at(x,z),4.3),w=1.8+noise(x/9,z/9)*.8;if(i)len+=Math.hypot(x-a[0],z-a[1]);
for(const e of[-1,0,1]){P.push(x-dz*e*w,y-.8,z+dx*e*w);L.push(e*.8,len,w)}if(i<path.length-1){const q=i*3;for(const c of[0,1])I.push(q+c,q+c+3,q+c+1,q+c+1,q+c+3,q+c+4)}
if(prev){const[px,pz,py]=prev,mx=(x+px)/2,mz=(z+pz)/2,my=(y+py)/2,l=Math.hypot(x-px,z-pz)+.25,ry=Math.atan2(x-px,z-pz);for(const e of[-1,1]){bx(.5,2.3,l,STN,mx-dz*e*2.35,my-1.05,mz+dx*e*2.35,ry);bx(.9,.3,l,PEARL,mx-dz*e*2.6,my+.14,mz+dx*e*2.6,ry)}bx(4.6,.3,l,BLUE,mx,my-1.9,mz,ry);
cPut(px,pz,x,z,2.5,[px,pz,x,z,2.35,my-1.75]);
cx.lineWidth=4.8*K;cx.beginPath();cx.moveTo((px+660)*K,(pz+660)*K);cx.lineTo((x+660)*K,(z+660)*K);cx.stroke()}prev=[x,z,y]});
scene.add(new THREE.Mesh(lavaGeo(P,L,I),aqua))}
const ct=new THREE.CanvasTexture(cv);ct.flipY=false;ct.generateMipmaps=false;ct.minFilter=THREE.LinearFilter;CUT2.value=ct;
CUT_FLOORS.push((x,z)=>{if(x<-660||z<-660||x>-260||z>-260)return null;const i=Math.floor((x+660)/cCS),j=Math.floor((z+660)/cCS);if(i<0||j<0||i>=cGW||j>=cGW)return null;const list=cGrid[j*cGW+i];if(!list.length)return null;let out=null;for(const[ax,az,bx,bz,hw,fy]of list){const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1,t=clamp(((x-ax)*dx+(z-az)*dz)/l2,0,1),d=Math.hypot(x-ax-dx*t,z-az-dz*t);if(d<hw&&(out===null||fy<out))out=fy}return out});
const stream=(parent,pts,w)=>{const P=[],L=[],I=[];let len=0;pts.forEach(([x,y,z],i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],m=Math.hypot(b[0]-a[0],b[2]-a[2])||1,dx=(b[0]-a[0])/m,dz=(b[2]-a[2])/m;if(i)len+=Math.hypot(x-a[0],y-a[1],z-a[2]);
for(const e of[-1,0,1]){P.push(x-dz*e*w/2,y+(e?0:.15),z+dx*e*w/2);L.push(e*.85,len,w/2)}if(i<pts.length-1){const q=i*3;for(const c of[0,1])I.push(q+c,q+c+3,q+c+1,q+c+1,q+c+3,q+c+4)}});const m=new THREE.Mesh(lavaGeo(P,L,I),aqua);parent.add(m)};
// pontes em arco
const arch=(x,y,z,ry,rr,c,thick)=>{const m=ms(new THREE.TorusGeometry(rr,thick,6,20,Math.PI),c,x,y,z);m.rotation.y=ry;return m};
const bridge=(x,z,dirx,dirz,v)=>{const y=at(x,z),ry=Math.atan2(dirx,dirz),bw=4+v;bx(bw,.3,7,PEARL,x,y+.12,z,ry);const F=Fr(x,z,ry,y+.27);F.in=()=>false;F.floors.push((lx,lz)=>Math.abs(lx)<=bw/2+.3&&Math.abs(lz)<=3.8?0:null);frames.push(F);for(const e of[-1,1]){const ox=dirz*e*(2+v/2),oz=-dirx*e*(2+v/2);arch(x+ox,y-2,z+oz,ry+1.5708,2.6,STN,.35);for(let q=-3;q<=3;q++){bx(.22,1,.22,SIL,x+ox+dirx*q,y+.7,z+oz+dirz*q,ry)}bx(.35,.22,7,PEARL,x+ox,y+1.25,z+oz,ry);ms(new THREE.SphereGeometry(.3,8,6),0x55b8ff,x+ox+dirx*3.4,y+1.6,z+oz+dirz*3.4,{emissive:0x1a60c0})}};
// pontes pequenas só onde uma estrada cruza o fosso ou um canal, alinhadas com ela
{const feitas=[],poe=(x,z,dx,dz,w)=>{if(feitas.some(([a,b])=>Math.hypot(a-x,b-z)<9))return;feitas.push([x,z]);const m=Math.hypot(dx,dz)||1;bridge(x,z,dx/m,dz/m,Math.min(w,10)-4)};
for(const{w,s:pts}of profiles)for(let i=1;i<pts.length;i++){const[ax,az]=pts[i-1],[bx2,bz]=pts[i],rx=bx2-ax,rz=bz-az;
if((Math.hypot(ax-Vx,az-Vz)-27)*(Math.hypot(bx2-Vx,bz-Vz)-27)<=0)poe((ax+bx2)/2,(az+bz)/2,rx,rz,w);
for(const[[cx,cz],[ex,ez]]of CAN){const qx=ex-cx,qz=ez-cz,d=rx*qz-rz*qx;if(!d)continue;const t=((cx-ax)*qz-(cz-az)*qx)/d,u=((cx-ax)*rz-(cz-az)*rx)/d;if(t>=0&&t<=1&&u>=0&&u<=1)poe(ax+rx*t,az+rz*t,rx,rz,w)}}}
// aqueduto
{const[a,b]=AQ,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l,ry=Math.atan2(ux,uz),top=Math.max(at(...a),at(...b))+17,N2=Math.round(l/13),st=l/N2;
for(let i=0;i<=N2;i++){const x=a[0]+ux*st*i,z=a[1]+uz*st*i,g=at(x,z)-1;bx(3.6,top-g,2.6,STN,x,(top+g)/2,z,ry);bx(4.4,.8,3.4,PEARL,x,top-st/2,z,ry);if(i<N2){const mx=x+ux*st/2,mz=z+uz*st/2;arch(mx,top-st/2,mz,ry+1.5708,st/2-1.1,PEARL,1.1);bx(4,1.2,st+.1,STN,mx,top+.4,mz,ry);for(const e of[-1.7,1.7])bx(.6,1,st+.1,PEARL,mx+uz*e,top+1.4,mz-ux*e,ry);bx(2.6,.2,st+.1,0x2f87ad,mx,top+1.2,mz,ry)}}
{const rm=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),mat(0x6d746c),80),o=new THREE.Object3D(),cx0=a[0]-ux*13,cz0=a[1]-uz*13,g0=at(cx0,cz0),Ht=top+9-g0;
for(let i=0;i<80;i++){const u=hash(i,1),an=i*2.4,q=(1-u)*13+2+hash(i,2)*3,v=2.5+hash(i,3)*3.5;let x=cx0+Math.cos(an)*q,z=cz0+Math.sin(an)*q;if((x-cx0)*ux+(z-cz0)*uz>4&&u>.5){x-=ux*9;z-=uz*9}o.position.set(x,g0+u*Ht,z);o.rotation.set(i,i*2,i);o.scale.set(v,v*1.15,v);o.updateMatrix();rm.setMatrixAt(i,o.matrix)}rm.frustumCulled=false;scene.add(rm);
stream(scene,[[cx0,top+10,cz0],[a[0]-ux*7,top+6,a[1]-uz*7],[a[0]-ux*3,top+2,a[1]-uz*3],[a[0]+ux*2,top+1.35,a[1]+uz*2]],2.6)}
const m=fall(2.8,top-at(...b)+1);m.position.set(b[0]+ux*2,(top+at(...b))/2+1,b[1]+uz*2);m.rotation.y=ry;scene.add(m)}
// grande cachoeira: paredão alto e quedas acima da passagem secreta
{const g=group(W),rm=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshPhongMaterial({color:0x5b625c,shininess:35,specular:0x445566,flatShading:true}),150),o=new THREE.Object3D();
for(let i=0;i<150;i++){const e=i%2?1:-1,back=i<70,x=back?(hash(i,1)-.5)*56:e*(14+hash(i,2)*14),y=(back?36:6)+hash(i,3)*(back?30:52)-Math.abs(x)*.25,z=back?-18-hash(i,4)*8:-hash(i,5)*16,v=3+hash(i,6)*5;o.position.set(x,y,z);o.rotation.set(i,i*2,i*3);o.scale.set(v,v*1.2,v);o.updateMatrix();rm.setMatrixAt(i,o.matrix)}rm.frustumCulled=false;g.add(rm);
for(const[w,h,x,y,z]of[[13,31,0,51,-8],[4,26,-11,47,-7],[3,21,12,44,-6]]){const m=fall(w,h);m.position.set(x,y,z);g.add(m)}
// cursos d'água visíveis que alimentam cada queda, nascendo de fendas nas rochas
for(const[pts,w]of[[[[0,73,-22],[1,68,-15],[0,66.6,-8]],5],[[[0,36.4,-7],[-1,36.2,-3],[0,35.6,1.8]],8],[[[-17,66,-18],[-13,61,-10],[-11,60,-7]],1.6],[[[18,61,-17],[14,56,-10],[12,54.6,-6]],1.3]]){stream(g,pts,w);for(let i=0;i<14;i++){const q=pts[i%3],m=new THREE.Mesh(new THREE.DodecahedronGeometry(1.2+hash(i,w)*2,0),mat(i%3?0x5b625c:0x3f6b45));m.position.set(q[0]+(i%2?1:-1)*(w/2+1.5+hash(i,2)),q[1]-.8,q[2]+hash(i,3)*3-1.5);m.rotation.set(i,i,i);g.add(m)}}}
// casas de pedra clara, três variações
frames.filter(F=>F.hw&&Math.hypot(F.x-Vx,F.z-Vz)<330).forEach((F,i)=>{const g=group(F),{hw,hd,h}=F,p=(w,ht,d,c,x,y,z,o)=>part(F,g,w,ht,d,c,x,y,z,false,o),wx=1.2+(hw-1.2)/2;
p(hw*2+.9,.45,hd*2+.9,PEARL,0,h-.1,0);p(hw*2+.5,.6,hd*2+.5,STN,0,.1,-.01);p(hw*2+.4,.25,.3,BLUE,0,3.9,hd+.3);
for(const k of[-1,1]){p(.5,h,.5,PEARL,k*hw,h/2,hd+.15);p(1.9,.2,.45,BLUE,k*wx,3.25,hd+.4);p(1.7,.45,.55,STN,k*wx,1.4,hd+.55);for(let q=0;q<4;q++)p(.3,.35,.3,q%2?0x4a8ae0:0xf4f0e0,k*wx-.55+q*.36,1.75,hd+.58);
p(.45,3.4,.45,PEARL,k*1.7,1.7,hd+(i%3==0?2:.45));p(.3,.45,.3,0xffd98a,k*2.3,2.7,hd+.55,{emissive:0xaa7722})}
p(4.2,.4,i%3==0?2.6:.9,PEARL,0,3.6,hd+(i%3==0?1.1:.35));
if(i%3==1){p(hw*1.5,.25,1.5,PEARL,0,4.8,hd+.9);for(let q=0;q<11;q++)p(.12,1,.12,SIL,hw*1.5*(q/10-.5),5.4,hd+1.55);p(hw*1.5,.18,.2,SIL,0,5.95,hd+1.55);p(1.3,1.8,.2,0x55b8ff,0,5.8,hd+.3,{emissive:0x1a4a70})}
if(i%3==2){p(hw*.9,3.5,hd*1.4,PEARL,hw+hw*.45,1.75,-hd*.2);p(hw*.95,.3,hd*1.5,BLUE,hw+hw*.45,3.65,-hd*.2);for(let q=0;q<3;q++)p(.5,.7,.5,0x3f8a52,hw+.4+q*hw*.35,4.15,hd*.5-.3)}
const v=i%6,TL=0x2f6f9a;for(const k of[-1,1]){const x=k*wx;p(1.9,.22,.55,STN,x,1.62,hd+.45);p(2,.3,.5,PEARL,x,3.12,hd+.4);for(const e of[-.85,.85])p(.22,1.5,.45,PEARL,x+e,2.4,hd+.4);p(.1,1.4,.12,SIL,x,2.4,hd+.36);
for(let q=0;q<h/1.1;q++)p(q%2?.9:.6,.5,.7,STN,k*(hw-.1),.4+q*1.1,hd+.05);if(h>=8){p(1.3,1.6,.2,0x55b8ff,x,h-2,hd+.28,{emissive:0x14384f});for(const e of[-.8,.8])p(.2,1.9,.45,PEARL,x+e,h-2,hd+.4);p(2.1,.3,.6,PEARL,x,h-1,hd+.45);p(2,.2,.7,STN,x,h-3,hd+.5)}}
for(const[rr,y,c]of[[1.35,3.45,PEARL],[1.65,3.45,STN]]){const m=new THREE.Mesh(new THREE.TorusGeometry(rr,.16,6,16,Math.PI),mat(c));m.position.set(0,y,hd+.35);g.add(m)}
for(let q=0;q<10;q++)p(.28,.4,.6,PEARL,-hw+.4+q*(hw*2-.8)/9,h-.55,hd+.3);
const M=(geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);g.add(m);return m};
if(v==0&&h>=8){p(hw*1.6,.3,1.7,PEARL,0,h-3.4,hd+1);for(let q=0;q<13;q++)p(.14,1,.14,SIL,hw*1.6*(q/12-.5),h-2.7,hd+1.75);p(hw*1.6,.16,.22,PEARL,0,h-2.15,hd+1.75);for(const k of[-1,1])p(.25,.25,1.8,STN,k*hw*.7,h-3.8,hd+.8).rotation.x=-.6}
if(v==1){M(cyl(2,2.2,h+4,12),PEARL,-hw,(h+4)/2,-hd);M(new THREE.SphereGeometry(2.3,14,8,0,6.29,0,1.571),TL,-hw,h+4,-hd);M(cyl(.08,.2,2.4,6),SIL,-hw,h+7,-hd)}
if(v==2){for(let q=0;q<5;q++)M(cyl(.28,.34,3.2,8),PEARL,-hw+.5+q*(hw*2-1)/4,1.6,hd+2.4);p(hw*2,.35,2.6,STN,0,3.35,hd+1.4)}
if(v==3){p(hw*2-.6,.18,2.2,i%4?TL:0xd8a060,0,3.3,hd+1.3).rotation.x=.3;for(let q=0;q<4;q++)soltavel(F,p(.8,.8,.8,0x8a6a45,-hw+.8+q*.9,.4,hd+1.8),.4)}
if(v==4){p(1,3.6,1,STN,hw*.55,h+2.6,-hd*.4);p(1.4,.3,1.4,PEARL,hw*.55,h+4.5,-hd*.4);for(let q=0;q<8;q++)p(2.4,.22,.45,STN,-hw-1,.2+q*.4,hd-q*.45)}
instance(g)});
// pontes monumentais onde as estradas cruzam a água
let grand=0;for(const{w,s:pts,y}of profiles){let run=[];const build=()=>{if(run.length>2){grand++;const hw2=w/2+.4;let acc=0;run.forEach((i,n)=>{const[x,z]=pts[i],[nx,nz]=pts[i+1]||pts[i],l=Math.hypot(nx-x,nz-z);if(!l)return;const ry=Math.atan2(nx-x,nz-z),ux=(nx-x)/l,uz=(nz-z)/l,top=y[i]+1,mx=x+ux*l/2,mz=z+uz*l/2;
for(const e of[-1,1]){const px=mx+uz*e*hw2,pz=mz-ux*e*hw2;bx(.8,.45,l+.2,PEARL,px,top+1.3,pz,ry);bx(.9,.7,l+.2,STN,px,top-.2,pz,ry);for(let q=0;q<l;q+=1.4)bx(.3,1.1,.3,PEARL,x+ux*q+uz*e*hw2,top+.6,z+uz*q-ux*e*hw2,ry)}
acc+=l;if(acc>=11||!n){acc=0;const bed=at(x,z)-1;bx(w+2.6,Math.max(1,top-bed-.6),2.6,STN,x,(top+bed)/2-.3,z,ry);for(const e of[-1,1]){const px=x+uz*e*(hw2+.6),pz=z-ux*e*(hw2+.6);bx(1.4,3.4,1.4,PEARL,px,top+1.2,pz,ry);ms(new THREE.SphereGeometry(.55,10,8),0xffd98a,px,top+3.4,pz,{emissive:0xaa7722});
const rr=Math.min(5,Math.max(1.6,top-bed-1.4));for(const t of[0,.7])ms(new THREE.TorusGeometry(rr+t,.4,6,18,Math.PI),t?STN:PEARL,x+ux*5.5+uz*e*hw2,top-rr-1.1,z+uz*5.5-ux*e*hw2).rotation.y=ry+1.5708}}});
for(const i of[run[0],run[run.length-1]]){const[x,z]=pts[i],[nx,nz]=pts[i+1]||pts[i-1],m=Math.hypot(nx-x,nz-z)||1;for(const e of[-1,1]){const px=x+(nz-z)/m*e*(hw2+1.6),pz=z-(nx-x)/m*e*(hw2+1.6),g0=at(px,pz);bx(2.4,y[i]+2-g0+1,2.4,STN,px,(y[i]+2+g0)/2,pz);ms(cyl(.6,.9,6,10),PEARL,px,y[i]+5,pz);ms(new THREE.ConeGeometry(.9,2.6,8),SIL,px,y[i]+9.3,pz);ms(new THREE.TorusGeometry(1,.3,6,14,4.6),0x2f6f9a,px,y[i]+7.6,pz)}}}run=[]};
pts.forEach(([x,z],i)=>{if(Math.hypot(x-Vx,z-Vz)<330&&wet[idx(x,z)])run.push(i);else build()});build()}
globalThis.grandBridges=grand;
// templo sobre o lago, com duas pontes transitáveis
{const F=Fr(-640,-260,Math.atan2(Vx+640,Vz+260),5.6);F.y=5.6;const g=group(F),p=(w,h,d,c,x,y,z,hard,o)=>part(F,g,w,h,d,c,x,y,z,hard,o),M=(geo,c,x,y,z,o)=>{const m=new THREE.Mesh(geo,mat(c,o));m.position.set(x,y,z);g.add(m);return m};
M(cyl(25,25,1.4,48),PEARL,0,-.7,0);M(cyl(27,27,.5,48),STN,0,-1.5,0);for(let i=0;i<16;i++){const a=i*.393;M(cyl(1.4,1.8,13,8),STN,Math.cos(a)*23,-8,Math.sin(a)*23)}
const br=[[0,1],[1,0]].map(([ux,uz])=>{const[wx,wz]=toW(F,ux*78,uz*78);return{ux,uz,end:at(wx,wz)-F.y}});
const hb=(b,u)=>b.end*sm((u-24)/54)+Math.sin(clamp((u-24)/54,0,1)*Math.PI)*3;
for(const b of br)for(let u=25;u<78;u+=3){const y=hb(b,u),p2=(w,h,d,c,off,yy)=>p(b.uz?w:d,h,b.uz?d:w,c,b.ux*u+b.uz*off,yy,b.uz*u+b.ux*off);p2(6,.5,3.15,PEARL,0,y-.25);for(const e of[-3,3]){p2(.35,.25,3.15,SIL,e,y+1.2);p2(.3,1.2,.3,PEARL,e,y+.6)}
if((u-25)%12==0){p2(6.4,12,1.4,STN,0,y-6.5);const a=M(new THREE.TorusGeometry(5,.7,6,16,Math.PI),STN,b.ux*(u+6),y-6,b.uz*(u+6));a.rotation.y=b.uz?1.5708:0}}
F.floors.push((x,z)=>{if(Math.hypot(x,z)<25)return 0;for(const b of br){const u=x*b.ux+z*b.uz,o=x*b.uz-z*b.ux;if(u>=24&&u<=79&&Math.abs(o)<3)return hb(b,u)}return null});F.in=(x,z)=>Math.abs(x)<10&&Math.abs(z)<9;
for(let i=0;i<20;i++){const a=i/20*6.283+.157,x=Math.cos(a)*18,z=Math.sin(a)*18;M(cyl(.7,.85,11,10),PEARL,x,5.5,z);M(cyl(1.1,1.1,.5,10),SIL,x,11.2,z);F.walls.push({x,z,hw:.8,hd:.8,y0:F.y,y1:F.y+11,on:true})}
M(new THREE.TorusGeometry(18,1,6,64).rotateX(Math.PI/2),PEARL,0,12,0);
for(const k of[-1,1]){p(.8,13,18,PEARL,k*10,6.5,0,true);p(7,13,.8,PEARL,k*6.5,6.5,9,true);for(const y of[4,9])M(gem(.9),0x55b8ff,k*5,y,9.7,{emissive:0x1a60c0})}p(20,13,.8,PEARL,0,6.5,-9,true);p(6,4,.8,PEARL,0,11,9);p(22,.8,20,STN,0,13.4,0);
M(cyl(8,8,4,24),PEARL,0,15.8,0);M(new THREE.SphereGeometry(8.4,32,16,0,6.29,0,1.571),BLUE,0,17.8,0,{emissive:0x0a2a40});M(cyl(.2,.5,6,8),SIL,0,29,0);M(gem(1.4),0x55b8ff,0,33,0,{emissive:0x1a60c0}).scale.y=2;
p(7,1.2,3,STN,0,.6,-6.5,true);M(gem(1.2),0x55b8ff,0,2.8,-6.5,{emissive:0x1a60c0});for(const k of[-1,1])for(let q=0;q<4;q++)p(1,3,2.6,[0x6b4a2c,BLUE][q%2],k*9,1.5,-6+q*3.4);
for(const k of[-1,1]){M(new THREE.ConeGeometry(1.2,5,8),STN,k*7,2.5,14);M(new THREE.SphereGeometry(.9,10,8),STN,k*7,5.6,14);M(new THREE.TorusGeometry(1.4,.25,6,16,4),SIL,k*7,4,14);}
chest(F,g,-6,0,-6,'Câmara das Marés: você encontrou um tesouro antigo.');instance(g);frames.push(F)}
// ruínas no fundo do lago
for(let i=0;i<44;i++){const a=i*2.4,q=32+hash(i,1)*30,x=-640+Math.cos(a)*q,z=-260+Math.sin(a)*q,g=at(x,z),h=1+hash(i,2)*Math.max(0,3-g);const m=ms(cyl(.6,.7,h,8),STN,x,g+h/2,z);m.rotation.z=(hash(i,3)-.5)*.6;if(i%7==0){arch(x,g,z,a,2.4,STN,.5);ms(gem(.6),0x55b8ff,x+2,g+.8,z,{emissive:0x1a60c0})}else if(i%3==0)bx(2,.8,1.2,0x6f8a80,x+1.5,g+.4,z,a)}
// salgueiros na margem
{const n=26,strand=new THREE.PlaneGeometry(1.1,5.5).translate(0,-2.75,0),sm2=new THREE.MeshLambertMaterial({map:leafTex,alphaTest:.3,side:THREE.DoubleSide,color:0x8fb45a}),lv=new THREE.InstancedMesh(strand,sm2,n*70),tr=new THREE.InstancedMesh(new THREE.CylinderGeometry(.35,.8,6,7).translate(0,3,0),mat(0x5b4330),n),o=new THREE.Object3D();
for(let t=0;t<n;t++){const a=t/n*6.283,q=83+hash(t,1)*8,x=-640+Math.cos(a)*q,z=-260+Math.sin(a)*q,y=at(x,z)-.3;o.position.set(x,y,z);o.rotation.set((hash(t,2)-.5)*.3,a,0);o.scale.setScalar(1);o.updateMatrix();tr.setMatrixAt(t,o.matrix);
for(let k=0;k<70;k++){const b=k*2.4,rr=Math.sqrt(hash(t,k))*4.6;o.position.set(x+Math.cos(b)*rr,y+8.4-rr*rr*.12,z+Math.sin(b)*rr);o.rotation.set(Math.sin(b)*.2,b+1.57,Math.cos(b)*.2);o.scale.set(1,.7+hash(k,t)*.5,1);o.updateMatrix();lv.setMatrixAt(t*70+k,o.matrix)}}lv.frustumCulled=tr.frustumCulled=false;scene.add(tr,lv)}
// Pedra da Água na praça
{const y=at(Vx,Vz);ms(cyl(9,9.6,1.1,32),PEARL,Vx,y+.55,Vz);disc(Vx,y+1.2,Vz,8);ms(cyl(2,3,3.4,8),STN,Vx,y+1.7,Vz);solid.push([Vx,Vz,9.8]);
const geo=new THREE.IcosahedronGeometry(1,2),P=geo.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),yy=P.getY(i),z=P.getZ(i),k=.8+noise(x*3+z*2,yy*3-z)*.55;P.setXYZ(i,x*k*2,yy*k*3.6,z*k*1.7)}geo.computeVertexNormals();
const stone=new THREE.Mesh(geo,new THREE.MeshPhongMaterial({color:0x2fd0e0,emissive:0x0a5a90,specular:0xffffff,shininess:130,transparent:true,opacity:.6,flatShading:true,depthWrite:false}));stone.position.set(Vx,y+7,Vz);scene.add(stone);
const inner=cloud(160,0x9ff4ff,.35,true),out=cloud(110,0x55c8ff,.3,true),light=new THREE.PointLight(0x3fc8ff,1.4,45);light.position.set(Vx,y+8,Vz);scene.add(light);
globalThis.tide=s=>{stone.material.emissiveIntensity=.8+Math.sin(s*1.7)*.25+night*.3;light.intensity=1+night+Math.sin(s*1.7)*.2;
const a=inner.geometry.attributes.position,b=out.geometry.attributes.position;for(let i=0;i<160;i++){const u=(hash(i,1)+s*(.08+hash(i,2)*.1))%1,g=i*2.4+s*1.6+u*5,q=(.3+hash(i,3))*Math.sin(u*3.14)*1.1;a.setXYZ(i,Vx+Math.cos(g)*q,y+4+u*6,Vz+Math.sin(g)*q)}
for(let i=0;i<110;i++){const g=i*2.4+s*(.2+hash(i,4)*.3),q=3+hash(i,5)*5;b.setXYZ(i,Vx+Math.cos(g)*q,y+2+((hash(i,6)+s*.04)%1)*11,Vz+Math.sin(g)*q)}a.needsUpdate=b.needsUpdate=true}}
instance(G)}
