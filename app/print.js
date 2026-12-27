// 印刷プレビュー：A4に分割して描き、PDFにする。index.html の PR から描画関数を受け取る。
{
const $=i=>document.getElementById(i),A=[210,297],M=10,HEAD=11,GL=11,GR=11,FOOT=6;
let pages=[],off=new Set(),tick=0,dl=null;
const opt=()=>PR.st.print;
const F='"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif';
const title=()=>PR.name()+(PR.R().sizes>1?`　サイズ${PR.st.size+1}`:'');
const real=()=>opt().mode=='real',blank=()=>opt().mode=='grid',ext=()=>opt().mode!='a4';let rdir='p',T=null;
function dims(D){const o=opt(),[a,b]=A,L=D||(ext()?rdir:o.dir),W=L=='l'?b:a,H=L=='l'?a:b;return{W,H,w:W-M*2-GL-GR,h:H-M*2-HEAD-FOOT}}
// ---- 実寸方眼 ----
const OV=10,RF=16; // のりしろmm、下の余白mm
function box(p,c){const G=PR.st.g,k=10/G.fix,my=G.grid=='my',a={grid:p.grid,N:p.N,T:p.T,mid:Real.pmid(p),w:100/G.ps*k,h:100/G.pr*k},b={grid:c.grid,N:c.N,T:c.T,mid:c.mid,w:100/G.ms*k,h:100/G.mr*k},m=my?b:a;
  const L=Math.max((m.N-m.mid)*m.w,my&&G.line?(a.N-a.mid)*a.w:0),R=Math.max(m.mid*m.w,my&&G.line?a.mid*a.w:0);return{m,a,my,cx:L,W:L+R,H:Math.max(m.T*m.h,my&&G.line?a.T*a.h:0)}}
function realPlan(){const G=PR.st.g;T=Real.table(PR.R(),G);pages=[];const bs=T.P.list.map((p,i)=>box(p,T.C[i]));
  const tiles=D=>{const d=dims(D),h=d.H-M*2-HEAD-RF,o=[];bs.forEach((b,i)=>{if(off.has('part'+i))return;const nx=b.W<=d.w+.01?1:Math.ceil((b.W-OV)/(d.w-OV)-1e-6),ny=b.H<=h+.01?1:Math.ceil((b.H-OV)/(h-OV)-1e-6);
      for(let y=ny-1;y>=0;y--)for(let x=nx-1;x>=0;x--){const X=x*(d.w-OV),Y=y*(h-OV);o.push({real:1,i,b,x:X,y:Y,w:Math.min(d.w,b.W-X),h:Math.min(h,b.H-Y),nx,ny,cx:x,cy:y,key:`r${i}-${x}-${y}`})}});return o};
  const a=tiles('p'),b=tiles('l'),want=opt().rdir;const t=want=='p'?a:want=='l'?b:a.length<=b.length?a:b;rdir=t===a?'p':'l';
  t.forEach((q,n)=>{q.no=n+1;q.tot=t.length});if(opt().cover&&T.rows.length)pages.push({table:1,key:'cover'});pages.push(...t)}
function wrap(g,s,x,y,w,mm,lh){g.font=mm+'px '+F;g.textAlign='left';g.textBaseline='middle';let l='';for(const c of s){if(g.measureText(l+c).width>w){g.fillText(l,x,y);y+=lh;l=''}l+=c}g.fillText(l,x,y);return y+lh}
function realTable(g,d){const G=PR.st.g;text(g,`${title()}　割り出し表`,M,M+3,4.6,'left',1);text(g,`パターン ${G.ps}目${G.pr}段 → 自分のゲージ ${G.ms}目${G.mr}段（10cm四方）`,M,M+10,3.8);
  const w=d.W-M*2,X=[M,M+w*.52,M+w*.68,M+w*.84,M+w];let y=M+19;text(g,'箇所',X[0],y,3.3);['パターン','自分のゲージ','元の寸法','割り出し後'].forEach((s,i)=>text(g,s,X[i+1],y,3.3,'right'));
  const lh=Math.min(7,(d.H*.52)/T.rows.length);T.rows.forEach(r=>{y+=lh;g.lineWidth=.15;g.strokeStyle='#888';g.beginPath();g.moveTo(M,y-lh/2);g.lineTo(d.W-M,y-lh/2);g.stroke();text(g,r[0],X[0],y,3.5);for(let i=1;i<5;i++)text(g,r[i],X[i],y,3.6,'right',i==2)});
  y+=lh+3;for(const t of T.text){text(g,t.h,M,y,3.5,'left',1);y=wrap(g,t.t,M+3,y+5.4,w-3,3.4,5)+2}for(const t of T.warn)y=wrap(g,'注意：'+t,M,y,w,3.3,5)+1}
function realPart(g,s,p,ox,oy){const{m,a,my,cx}=p.b,mono=opt().bw;
  g.save();g.setTransform(1,0,0,1,0,0);g.beginPath();g.rect(ox*s,oy*s,p.w*s,p.h*s);g.clip();
  const X=(q,i)=>(ox-p.x+cx+(q.mid-(i+1))*q.w)*s,Y=(q,j)=>(oy-p.y+j*q.h)*s,vis=(x,w)=>x<(ox+p.w)*s&&x+w>ox*s,W=m.w*s,H=m.h*s;
  m.grid.forEach((c,i)=>{const x=X(m,i);if(vis(x,W))c.forEach((v,j)=>PR.cellR(g,v,x,Y(m,j),W,H,mono))});
  m.grid.forEach((c,i)=>c.forEach((v,j)=>{if(v.s=='cab'&&v.j==0)PR.cabR(g,v,X(m,i+v.n-1),Y(m,j),W,H)}));
  // 5目・5段ごとの太線
  g.strokeStyle=mono?'#000':'#6d4653';g.lineWidth=.3*s;g.beginPath();m.grid.forEach((c,i)=>{const z=m.grid[i+1];c.forEach((v,j)=>{const x=X(m,i),y=Y(m,j);if((i+1)%5==0&&z&&z[j]){g.moveTo(x,y);g.lineTo(x,y+H)}if((m.T-j-1)%5==0&&j<m.T-1&&c[j+1]){g.moveTo(x,y+H);g.lineTo(x+W,y+H)}})});g.stroke();
  const edge=(q,col,lw,dash)=>{const w=q.w*s,h=q.h*s;g.strokeStyle=col;g.lineWidth=lw*s;g.setLineDash(dash.map(z=>z*s));g.beginPath();q.grid.forEach((c,i)=>c.forEach((v,j)=>{const x=X(q,i),y=Y(q,j);if(!q.grid[i+1]?.[j]){g.moveTo(x,y);g.lineTo(x,y+h)}if(!q.grid[i-1]?.[j]){g.moveTo(x+w,y);g.lineTo(x+w,y+h)}if(!c[j+1]){g.moveTo(x,y+h);g.lineTo(x+w,y+h)}if(!c[j-1]||j==0){g.moveTo(x,y);g.lineTo(x+w,y)}}));g.stroke();g.setLineDash([])};
  edge(m,'#111',.45,[]);if(my&&PR.st.g.line)edge(a,mono?'#555':'#d0103f',.45,[2,1.2]);
  const c0=X(m,m.mid-1);g.strokeStyle=mono?'#000':'#0a7f88';g.lineWidth=.35*s;g.setLineDash([4*s,1*s,1*s,1*s]);g.beginPath();g.moveTo(c0,oy*s);g.lineTo(c0,(oy+p.h)*s);g.stroke();g.setLineDash([]);
  g.restore();
  // 目・段の番号
  g.fillStyle='#111';for(let i=4;i<m.N;i+=5){const x=X(m,i)/s+m.w/2;if(x>ox+1&&x<ox+p.w-1)text(g,String(i+1),x,oy+p.h+2.4,2.5,'center')}
  const st=[1,2,5,10].find(z=>z*m.h>=3);for(let j=0;j<m.T;j++){const n=m.T-j,y=Y(m,j)/s+m.h/2;if((n%st&&n!=1)||y<oy+1||y>oy+p.h-1)continue;text(g,String(n),ox+p.w+1.2,y,2.8);text(g,String(n),ox-1.2,y,2.8,'right')}
}
function realPage(g,p,s,d){const G=PR.st.g,q=T.P.list[p.i],c=T.C[p.i],ox=M+GL+(p.nx==1?(d.w-p.w)/2:0),oy=M+HEAD;
  text(g,`${q.name}${q.count>1?`（同じ形×${q.count}）`:''}　実寸`,M,M+2.5,4.2,'left',1);text(g,p.nx*p.ny>1?`左から${p.cx+1}枚目 / ${p.nx}${p.ny>1?`、上から${p.cy+1}枚目 / ${p.ny}`:''}`:'1枚',d.W-M,M+2.5,3.4,'right');
  text(g,`${G.grid=='my'?`自分のゲージ ${G.ms}目${G.mr}段`:`パターンのゲージ ${G.ps}目${G.pr}段`}　${G.grid=='my'?`${c.S}目→${c.E}目・${c.H}段`:`${q.S}目→${q.E}目・${q.H}段`}`,M,M+7.6,3.1);
  realPart(g,s,p,ox,oy);
  // のりしろ：右と下の紙に重ねる
  g.strokeStyle='#111';g.lineWidth=.25;g.setLineDash([1.2,1.2]);g.beginPath();
  if(p.cx>0){g.moveTo(ox+OV,oy);g.lineTo(ox+OV,oy+p.h)}if(p.cx<p.nx-1){g.moveTo(ox+p.w-OV,oy);g.lineTo(ox+p.w-OV,oy+p.h)}if(p.cy>0){g.moveTo(ox,oy+OV);g.lineTo(ox+p.w,oy+OV)}if(p.cy<p.ny-1){g.moveTo(ox,oy+p.h-OV);g.lineTo(ox+p.w,oy+p.h-OV)}g.stroke();g.setLineDash([]);g.strokeRect(ox,oy,p.w,p.h);
  // 10cmの目盛り
  const k=10/G.fix,y=d.H-M-5;g.lineWidth=.35;g.beginPath();g.moveTo(M,y);g.lineTo(M+100*k,y);for(let i=0;i<=10;i++){g.moveTo(M+i*10*k,y);g.lineTo(M+i*10*k,y-(i%5?2:3.4))}g.stroke();g.fillStyle='#111';text(g,'10cm（定規で確認）',M+100*k+2,y-1.5,3);text(g,`${p.no} / ${p.tot}`,d.W-M,y-1.5,3.4,'right');
  text(g,G.grid=='my'?'空白のマスは表目。':'',M,y+3.4,2.8);if(G.grid=='my'&&G.line)text(g,'破線の輪郭は、パターンどおりの出来上がり寸法',M+28,y+3.4,2.8)}
function realUI(){const G=PR.st.g;for(const k of['ps','pr','ms','mr','fix','grid','line','even'])if(document.activeElement!=$('g-'+k))$('g-'+k).value=G[k];
  $('g-same').textContent=G.ps==G.ms&&G.pr==G.mr?'いまは同じ数字なので、パターンどおりの目数です。「自分のゲージ」を書き換えると割り出します。':`横 ${(G.ms/G.ps*100).toFixed(0)}%、縦 ${(G.mr/G.pr*100).toFixed(0)}% の目数・段数になります。`;
  $('g-parts').replaceChildren(...T.P.list.map((p,i)=>{const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=!off.has('part'+i);c.onchange=()=>{c.checked?off.delete('part'+i):off.add('part'+i);show()};l.append(c,p.name+(p.count>1?`（同じ形×${p.count}）`:''));return l}));
  $('g-tab').tBodies[0].replaceChildren(...T.rows.map(r=>{const e=document.createElement('tr');r.forEach((v,i)=>{const c=document.createElement('td');c.textContent=v;if((i==1||i==2)&&r[i+2]){const m=document.createElement('small');m.textContent=r[i+2];c.append(m)}e.append(c)});return e}));
  $('g-text').replaceChildren(...T.text.flatMap(t=>['h','t'].map(k=>{const e=document.createElement(k=='h'?'dt':'dd');e.textContent=t[k];return e})));$('g-warn').textContent=T.warn.join(' ')}
// ---- 白紙の方眼用紙 ----
let over=0;
function gridPlan(){const G=PR.st.g,q=PR.st.q,k=10/G.fix,w=100/G.ms*k,h=100/G.mr*k,page=q.size=='page';pages=[];over=0;
  const lay=D=>{const d=dims(D),H=d.H-M*2-HEAD-RF,nc=Math.max(1,Math.floor(d.w/w+1e-6)),nr=Math.max(1,Math.floor(H/h+1e-6)),N=page?nc:q.n,R=page?nr:q.m;
    const cut=(T,c,o)=>{o=Math.min(o,c-1);const a=[];for(let s=0;;s+=c-o){a.push([s,Math.min(T,s+c)]);if(s+c>=T)return a}};
    return{N,R,X:cut(N,nc,Math.ceil(OV/w)),Y:cut(R,nr,Math.ceil(OV/h))}};
  const a=lay('p'),b=lay('l'),want=opt().rdir,z=t=>t.X.length*t.Y.length,t=want=='p'?a:want=='l'?b:z(a)<=z(b)?a:b;rdir=t===a?'p':'l';
  if(z(t)>60){over=z(t);return}
  t.Y.forEach((y,r)=>t.X.forEach((x,c)=>pages.push({grid:1,w,h,x,y,c,r,nx:t.X.length,ny:t.Y.length,N:t.N,R:t.R,no:pages.length+1,tot:z(t),key:`g${c}-${r}`})))}
function gridPage(g,p,d){const G=PR.st.g,q=PR.st.q,{w,h,x,y}=p,W=(x[1]-x[0])*w,H=(y[1]-y[0])*h,ox=M+GL+(p.nx==1?(d.w-W)/2:d.w-W),oy=M+HEAD,ink={red:['#e3a3b4','#b5395b'],blue:['#9fc0dd','#2f6fa8'],gray:['#bdbdbd','#5f5f5f']}[q.col]||['#bdbdbd','#5f5f5f'];
  text(g,`方眼用紙　${G.ms}目${G.mr}段（10cm四方）`,M,M+2.5,4.2,'left',1);text(g,`${p.N}目×${p.R}段　${(p.N/G.ms*10).toFixed(1)}×${(p.R/G.mr*10).toFixed(1)}cm`+(p.tot>1?`　右から${p.c+1}枚目・下から${p.r+1}枚目`:''),d.W-M,M+2.5,3.2,'right');
  const V=i=>ox+W-(i-x[0])*w,U=j=>oy+H-(j-y[0])*h,B=n=>q.bold&&n%q.bold==0;
  for(const b of[0,1]){g.strokeStyle=ink[b];g.lineWidth=b?.35:.15;g.beginPath();for(let i=x[0];i<=x[1];i++)if(B(i)==!!b){g.moveTo(V(i),oy);g.lineTo(V(i),oy+H)}for(let j=y[0];j<=y[1];j++)if(B(j)==!!b){g.moveTo(ox,U(j));g.lineTo(ox+W,U(j))}g.stroke()}
  g.lineWidth=.35;g.strokeStyle=ink[1];g.strokeRect(ox,oy,W,H);
  // 重ねる範囲の目印（となりの紙の始まりの線）
  const ovx=Math.min(Math.ceil(OV/w),Math.max(0,Math.floor(d.w/w+1e-6)-1)),ovy=Math.min(Math.ceil(OV/h),Math.max(0,Math.floor((d.H-M*2-HEAD-RF)/h+1e-6)-1));
  g.strokeStyle='#111';g.lineWidth=.3;g.setLineDash([1.2,1.2]);g.beginPath();const vl=i=>{g.moveTo(V(i),oy);g.lineTo(V(i),oy+H)},hl=j=>{g.moveTo(ox,U(j));g.lineTo(ox+W,U(j))};
  if(p.c>0)vl(x[0]+ovx);if(p.c<p.nx-1)vl(x[1]-ovx);if(p.r>0)hl(y[0]+ovy);if(p.r<p.ny-1)hl(y[1]-ovy);g.stroke();g.setLineDash([]);
  g.fillStyle='#333';if(q.num){const e=q.bold||5;for(let i=x[0]+1;i<=x[1];i++)if(i%e==0)text(g,String(i),V(i)+w/2,oy+H+2.4,2.5,'center');for(let j=y[0]+1;j<=y[1];j++)if(j%e==0){text(g,String(j),ox+W+1.2,U(j)+h/2,2.6);text(g,String(j),ox-1.2,U(j)+h/2,2.6,'right')}}
  ruler(g,p,d);if(p.tot>1)text(g,'破線の間を重ねて貼り合わせます。',M,d.H-M-1.6,2.8)}
function ruler(g,p,d){const k=10/PR.st.g.fix,y=d.H-M-5;g.strokeStyle=g.fillStyle='#111';g.lineWidth=.35;g.beginPath();g.moveTo(M,y);g.lineTo(M+100*k,y);for(let i=0;i<=10;i++){g.moveTo(M+i*10*k,y);g.lineTo(M+i*10*k,y-(i%5?2:3.4))}g.stroke();text(g,'10cm（定規で確認）',M+100*k+2,y-1.5,3);text(g,`${p.no} / ${p.tot}`,d.W-M,y-1.5,3.4,'right')}
function gridUI(){const G=PR.st.g,q=PR.st.q;for(const k of['ms','mr','fix','size','n','m','bold','num','col'])if(document.activeElement!=$('q-'+k))$('q-'+k).value=k in q?q[k]:G[k];
  document.querySelectorAll('.qs').forEach(e=>e.hidden=q.size=='page');const p=pages[0];
  $('q-info').textContent=over?`A4で${over}枚になります。60枚以内になるように、目数か段数を減らしてください。`:`1マス 横${(100/G.ms).toFixed(2)}mm × 縦${(100/G.mr).toFixed(2)}mm。全体は${p.N}目×${p.R}段、${(p.N/G.ms*10).toFixed(1)}×${(p.R/G.mr*10).toFixed(1)}cmです。`}
function plan(){
  if(blank())return gridPlan();
  if(real())return realPlan();
  const o=opt(),R=PR.R(),ord=PR.order(),n=ord.length,m=R.rows.length,d=dims();pages=[];if(!n||!m)return;
  const r0=Math.min(m,Math.max(1,o.from||1))-1,r1=Math.max(r0,Math.min(m,o.to||m)-1),k=r1-r0+1;
  let mm=o.mm||Math.min(8,d.w/n,d.h/k);
  // 少しだけはみ出すときは、マスを最大12%縮めてページを減らす
  if(o.mm)for(const[len,cnt]of[[d.h,k],[d.w,n]]){const q=Math.ceil(cnt/Math.floor(len/mm));if(q>1){const z=len/Math.ceil(cnt/(q-1));if(z>=o.mm*.88)mm=Math.min(mm,z-1e-6)}}
  const nc=o.mm?Math.floor(d.w/mm):n,nr=o.mm?Math.floor(d.h/mm):k;
  const tiles=[];
  for(let r=r0;r<=r1;r+=nr)for(let c=0;c<n;c+=nc){const t={c0:c,c1:Math.min(n,c+nc)-1,r0:r,r1:Math.min(r1,r+nr-1),mm,key:c+'-'+r};
    // 目が1つもないページは作らない
    let any=false;for(let y=t.r0;y<=t.r1&&!any;y++)for(let x=t.c0;x<=t.c1;x++){const w=R.rows[y];if(w.cells.has(ord[x])||w.live.has(ord[x])){any=true;break}}
    if(any)tiles.push(t)}
  tiles.forEach((t,i)=>t.no=i+1);
  if(o.cover)pages.push({cover:1,key:'cover',tiles,r0,r1});pages.push(...tiles);
}
function text(g,s,x,y,mm,al='left',bold){g.font=(bold?'700 ':'')+mm+'px '+F;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y)}
// 目の範囲 c0..c1（右から数える）、段 r0..r1 を x,y の位置に描く
function part(g,s,x,y,c,t){const n=PR.order().length,m=PR.R().rows.length,cp=c*s,w=(t.c1-t.c0+1)*cp,h=(t.r1-t.r0+1)*cp;
  g.save();g.setTransform(1,0,0,1,x*s,y*s);g.beginPath();g.rect(0,0,w,h);g.clip();
  PR.paint(g,cp,(n-1-t.c1)*cp,PR.TOP+(m-1-t.r1)*cp,w,h,null,{print:1,bw:opt().bw});g.restore()}
function render(p,s){
  const d=dims(),R=PR.R(),n=PR.order().length,v=document.createElement('canvas');v.width=Math.round(d.W*s);v.height=Math.round(d.H*s);
  const g=v.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,v.width,v.height);g.scale(s,s);const ink=()=>g.fillStyle='#111';ink();
  if(p.grid){gridPage(g,p,d);return v}if(p.table){realTable(g,d);return v}if(p.real){realPage(g,p,s,d);return v}
  text(g,title(),M,M+3,4.4,'left',1);
  if(p.cover){
    text(g,`作り目 ${R.castOn}目・全${R.rows.length}段・編み終わり ${R.final}目`,M,M+9.5,3.5);
    const all={c0:0,c1:n-1,r0:p.r0,r1:p.r1},w=d.W-M*2,c=Math.min(w/n,(d.H*.5)/(p.r1-p.r0+1),5),x=M+(w-c*n)/2,y=M+17;part(g,s,x,y,c,all);
    g.lineWidth=.3;g.strokeStyle='#111';g.strokeRect(x,y,c*n,c*(p.r1-p.r0+1));
    if(p.tiles.length>1)for(const t of p.tiles){const tx=x+(n-1-t.c1)*c,ty=y+(p.r1-t.r1)*c,tw=(t.c1-t.c0+1)*c,th=(t.r1-t.r0+1)*c;g.strokeRect(tx,ty,tw,th);
      const q=Math.min(7,th*.7,tw*.7),cx=tx+tw/2,cy=ty+th/2;g.fillStyle='#fff';g.beginPath();g.arc(cx,cy,q*.75,0,7);g.fill();g.stroke();ink();text(g,String(t.no),cx,cy,q,'center',1)}
    let yy=y+c*(p.r1-p.r0+1)+7;if(p.tiles.length>1){text(g,'数字は編み図のページ番号',M,yy,3.2);yy+=8}
    text(g,'記号',M,yy,4,'left',1);yy+=5;const cw=d.W>d.H?92:95,per=Math.floor(w/cw);
    PR.used().forEach((k,i)=>{const X=M+(i%per)*cw,Y=yy+Math.floor(i/per)*8;g.save();g.translate(X,Y);PR.icon(g,k,6,opt().bw);g.restore();ink();text(g,PR.NAME[k],X+(/^cab/.test(k)?14:8),Y+3,3.1)});
    return v}
  const c=p.mm,w=(p.c1-p.c0+1)*c,h=(p.r1-p.r0+1)*c,x=d.W-M-GR-w,y=M+HEAD;
  text(g,`${p.no} / ${pages.filter(q=>!q.cover).length}ページ　${p.r0+1}〜${p.r1+1}段・右から${p.c0+1}〜${p.c1+1}目`,d.W-M,M+3,3.4,'right');
  part(g,s,x,y,c,p);g.strokeStyle='#111';g.lineWidth=.35;g.strokeRect(x,y,w,h);
  const fs=Math.min(3.2,Math.max(2.3,c*.8)),st=[1,2,5,10,20,50].find(k=>k*c>=fs*1.1);ink();
  for(let r=p.r0;r<=p.r1;r++){if((r+1)%st&&r!=p.r0)continue;if(r==p.r0&&st>1&&(r+1)%st&&st-(r+1)%st<st/2)continue;const Y=y+(p.r1-r+.5)*c,ws=R.rows[r].ws;
    text(g,(ws?'':'← ')+(r+1),x+w+1.2,Y,fs);text(g,(r+1)+(ws?' →':''),x-1.2,Y,fs,'right')}
  // 5目ごとの太線と目の番号
  g.lineWidth=.3;for(let i=p.c0;i<=p.c1;i++)if((i+1)%5==0){const X=x+w-(i-p.c0+1)*c;if(c>=2){g.beginPath();g.moveTo(X,y);g.lineTo(X,y+h);g.stroke()}if(c>=2||(i+1)%20==0)text(g,String(i+1),X+c/2,y+h+2.6,2.5,'center')}
  return v}
function show(){
  if(!document.body.classList.contains('pr'))return;
  const o=opt(),m=PR.R().rows.length;for(const k of['mode','mm','bw','cover'])$('p-'+k).value=String(o[k]);$('p-dir').value=ext()?o.rdir||'auto':o.dir;$('p-auto').hidden=!ext();$('gridp').hidden=!blank();$('l-cover').hidden=$('l-bw').hidden=$('p-title').hidden=blank();$('real').hidden=!real();document.querySelectorAll('.ptop .a4').forEach(e=>e.hidden=ext());$('p-h').textContent=blank()?'ゲージどおりの方眼用紙':real()?'ゲージ換算と実寸の方眼':'A4印刷プレビュー';$('p-from').value=o.from||1;$('p-to').value=o.to||m;$('p-from').max=$('p-to').max=m;
  plan();if(real())realUI();if(blank())gridUI();const L=$('pages'),my=++tick;L.replaceChildren();
  const d=dims(),each=pages.map(p=>{const li=document.createElement('li'),la=document.createElement('label'),cb=document.createElement('input'),box=document.createElement('div');cb.type='checkbox';cb.checked=!off.has(p.key);cb.onchange=()=>{cb.checked?off.delete(p.key):off.add(p.key);li.classList.toggle('no',!cb.checked);sum()};li.classList.toggle('no',!cb.checked);
    la.append(cb,p.grid?`${p.no}ページ`+(p.tot>1?`（右から${p.c+1}枚目・下から${p.r+1}枚目）`:''):p.table?'割り出し表':p.real?`${p.no}ページ（${T.P.list[p.i].name}${p.nx*p.ny>1?`・左から${p.cx+1}枚目${p.ny>1?`、上から${p.cy+1}枚目`:''}`:''}）`:p.cover?'表紙（全体図と記号）':`${p.no}ページ（${p.r0+1}〜${p.r1+1}段・${p.c0+1}〜${p.c1+1}目）`);box.className='sheet';box.style.aspectRatio=d.W+'/'+d.H;li.append(box,la);L.append(li);return[box,p]});
  sum();
  (async()=>{await document.fonts?.ready;for(const[b,p]of each){if(my!=tick)return;const v=render(p,Math.min(6,Math.max(3,(b.clientWidth*(devicePixelRatio||1))/d.W)));v.setAttribute('role','img');v.setAttribute('aria-label',p.cover?'表紙':p.no+'ページ');b.replaceChildren(v);await new Promise(r=>setTimeout(r))}})();
}
const chosen=()=>pages.filter(p=>!off.has(p.key));
function sum(){const k=chosen().length;$('p-sum').textContent=pages.length?`A4 ${k}枚`:'印刷するページがありません';$('p-save').disabled=!k||!dl}
// JPEGを並べただけの最小のPDF
async function pdf(list,step){
  const d=dims(),enc=new TextEncoder(),parts=[],at=[];let len=0;const put=x=>{const b=typeof x=='string'?enc.encode(x):x;parts.push(b);len+=b.length},obj=(i,...x)=>{at[i]=len;put(i+' 0 obj\n');x.forEach(put);put('\nendobj\n')};
  const pt=72/25.4,W=(d.W*pt).toFixed(2),H=(d.H*pt).toFixed(2);put('%PDF-1.4\n');
  obj(1,'<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>');obj(2,`<</Type/Pages/Count ${list.length}/Kids[${list.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
  for(let i=0;i<list.length;i++){step(i+1);await new Promise(r=>setTimeout(r));const v=render(list[i],9),b=new Uint8Array(await(await new Promise(r=>v.toBlob(r,'image/jpeg',.93))).arrayBuffer()),k=3+i*3,s=`q ${W} 0 0 ${H} 0 0 cm /I Do Q`;
    obj(k,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</I ${k+1} 0 R>>>>/Contents ${k+2} 0 R>>`);
    obj(k+1,`<</Type/XObject/Subtype/Image/Width ${v.width}/Height ${v.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>\nstream\n`,b,'\nendstream');
    obj(k+2,`<</Length ${s.length}>>\nstream\n${s}\nendstream`)}
  const x=len;put(`xref\n0 ${at.length}\n0000000000 65535 f \n`+at.slice(1).map(a=>String(a).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${at.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'})}
PR.pdf=()=>pdf(chosen(),()=>{});
$('p-save').onclick=async()=>{const b=$('p-save'),N=$('p-note'),l=chosen();b.disabled=true;
  try{const f=await pdf(l,i=>N.textContent=`PDFを作成中… ${i} / ${l.length}枚`);N.textContent='保存の確認が出たら許可してください。';await dl.save({filename:blank()?`hogan-${PR.st.g.ms}x${PR.st.g.mr}.pdf`:`amizu-${real()?'jissun':'A4'}-size${PR.st.size+1}.pdf`,data:f});N.textContent='保存しました。PDFを開き、倍率「100%」または「実際のサイズ」で印刷してください。'}
  catch(e){N.textContent=e?.code=='declined'?'保存を取り消しました。':'保存できませんでした。ブラウザでこのページを開いて、もう一度お試しください。'}
  sum()};
const upd=()=>{const o=opt(),m=PR.R().rows.length;if(ext())o.rdir=$('p-dir').value;else o.dir=$('p-dir').value;o.mm=+$('p-mm').value;o.bw=+$('p-bw').value;o.cover=+$('p-cover').value;
  const a=Math.min(m,Math.max(1,parseInt($('p-from').value)||1)),b=Math.min(m,Math.max(a,parseInt($('p-to').value)||m));o.from=a==1?0:a;o.to=b==m?0:b;off.clear();PR.save();show()};
for(const k of['dir','mm','bw','cover','from','to'])$('p-'+k).onchange=upd;
$('p-mode').onchange=e=>{opt().mode=e.target.value;off.clear();PR.save();show()};
let gt;for(const k of['ps','pr','ms','mr','fix','grid','line','even']){const el=$('g-'+k);el[el.tagName=='SELECT'?'onchange':'oninput']=()=>{const G=PR.st.g;if(el.tagName=='SELECT')G[k]=k=='grid'?el.value:+el.value;else{const v=parseFloat(el.value);if(!(v>=+el.min&&v<=+el.max))return;G[k]=v}PR.save();clearTimeout(gt);gt=setTimeout(show,200)}}
for(const k of['ms','mr','fix','size','n','m','bold','num','col']){const el=$('q-'+k),sel=el.tagName=='SELECT',S=()=>'ms mr fix'.split(' ').includes(k)?PR.st.g:PR.st.q;el[sel?'onchange':'oninput']=()=>{if(sel)S()[k]=/size|col/.test(k)?el.value:+el.value;else{const v=k=='n'||k=='m'?parseInt(el.value):parseFloat(el.value);if(!(v>=+el.min&&v<=+el.max))return;S()[k]=v}off.clear();PR.save();clearTimeout(gt);gt=setTimeout(show,200)}}
$('toGrid').onclick=()=>{opt().mode='grid';off.clear();PR.save();location.hash='print';route()};
$('toReal').onclick=()=>{opt().mode='real';off.clear();PR.save();location.hash='print';route()};
let ctx='';
const route=()=>{const on=location.hash=='#print',was=document.body.classList.contains('pr');document.body.classList.toggle('pr',on);
  if(on){const now=PR.st.pat+PR.st.size+PR.R().rows.length;if(ctx&&ctx!=now){off.clear();opt().from=opt().to=0}ctx=now;$('p-title').textContent=title();show();scrollTo(0,0)}else if(was)PR.redraw()};
$('toPrint').onclick=()=>{if(opt().mode!='a4'){opt().mode='a4';off.clear()}location.hash='print';route()};$('p-back').onclick=()=>{location.hash='chart';route()};
addEventListener('hashchange',route);PR.ready=route;if(PR.R())route();
(window.claude?.use?.('downloads')??Promise.resolve(null)).then(d=>{dl=d;if(!d)$('p-note').textContent='この開き方ではPDFを保存できません。claude.aiにログインして開くと保存できます。';sum()}).catch(()=>{});
}
