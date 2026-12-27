// ゲージ換算と実寸方眼。パターンの増減部分をパーツに分け、自分のゲージに割り出す。
(function(root){
const par=(n,k)=>Math.max(n%2?1:2,n+2*Math.round((n*k-n)/2)); // 偶数・奇数を保った丸め
const cnt=(a,f)=>a.reduce((s,x)=>s+(f(x)?1:0),0);
// パターンを、増減のある区間（マーカーの間）ごとの形に分ける
function parts(R){
  const rows=R.rows,init=R.castOn;if(!rows.length)return{list:[],plain:[]};
  const hr=rows.findIndex(w=>w.runs.some(q=>q.s=='hold')),lim=hr<0?rows.length:hr,was=(c,r)=>r<0?c<init:rows[r].live.has(c);
  const ch=[];for(let r=0;r<lim;r++)if(R.cols.some(c=>was(c,r-1)!=was(c,r)))ch.push(r);
  const shaped=ch.length>0,la=ch[ch.length-1],gap=ch.length>1?la-ch[ch.length-2]:1;
  const r0=shaped?ch[0]:0,r1=shaped?Math.min(lim-1,la+Math.max(1,gap-1)):lim-1;if(r1<r0)return{list:[],plain:[]};
  const use=R.cols.filter(c=>{for(let r=r0-1;r<=r1;r++)if(was(c,r))return true}),ix=new Map(use.map((c,i)=>[c,i]));
  const mk=[...new Set(rows[r1].marks.filter(c=>ix.has(c)).map(c=>ix.get(c)))].sort((a,b)=>a-b),circ=rows.some(w=>w.kind=='round');let seg=[];
  if(!mk.length)seg=[use];else{for(let k=0;k<mk.length-1;k++)seg.push(use.slice(mk[k],mk[k+1]));const a=use.slice(0,mk[0]),z=use.slice(mk[mk.length-1]);circ?seg.unshift(z.concat(a)):(seg.unshift(a),seg.push(z))}
  const rag=circ&&mk.length==8,list=[],plain=[];let no=0;
  seg.forEach((cols,k)=>{if(!cols.length)return;
    const grid=[],N=cols.length;let T=0,dead=0;
    cols.forEach((c,i)=>{const g=grid[i]=[];let un=0;for(let r=r1;r>=r0;r--){const v=rows[r].cells.get(c);if(v&&v.s!='hold'){const j=r1-r-un;g[j]=v;T=Math.max(T,j+1)}else if(was(c,r))un++}
      if(!was(c,r1))dead++});
    const core=cols.map(c=>was(c,r0-1)),f=core.indexOf(true),l=core.lastIndexOf(true),S=cnt(core,x=>x),E=cnt(cols,c=>was(c,r1)),moved=dead||S<N;
    if(shaped&&!moved){plain.push(N);return}
    const nR=f,nL=N-1-l,H=Math.max(0,...grid.slice(f,l+1).map(g=>g.length));
    const p={k,cols,grid,N,T,S,E,H,nR,nL,shaped,hold:hr>=0&&cols.some(c=>rows[hr].cells.get(c)?.s=='hold'),model:shaped&&!dead&&S>0&&l-f+1==S};
    if(p.model){p.dR=grid.slice(0,f).map(g=>g.length).reverse();p.dL=grid.slice(l+1).map(g=>g.length);const b=g=>g[g.length-1]?.s;p.sR=f?b(grid[0]):'';p.sL=nL?b(grid[N-1]):'';p.drop=grid.slice(f,l+1).map(g=>H-g.length)}
    no++;p.name=rag?{0:'後ろ',2:'袖',4:'前',6:'袖'}[k]||'区間'+no:seg.length==1?'全体':'区間'+no;p.count=1;
    const sig=JSON.stringify([p.S,p.E,p.model,p.dR,p.dL,p.drop,p.model?0:grid.map(g=>g.length)]),same=p.model&&list.find(q=>q.sig==sig);
    if(same){same.count++;if(!same.name.includes(p.name))same.name+='・'+p.name;return}p.sig=sig;list.push(p)});
  const co=hr<0?[]:rows[hr].runs.filter(q=>q.s=='co').map(q=>q.n);
  return{list,plain,co,hr,shaped,r0,r1}
}
// 増し目の段を割り出す。戻り値は下から数えた段（0始まり）
function sched(d,n,H,H2,even){const m=d.length,out=[];if(!m||!n)return out;const e=d.concat(Math.max(0,m>1?2*d[m-1]-d[m-2]:0));
  for(let k=0;k<n;k++){const t=k*m/n,i=Math.floor(t),D=e[i]+(e[i+1]-e[i])*(t-i);let b=(H-D)*H2/H;b=even?2*Math.round(b/2-1e-6):Math.round(b);out.push(Math.max(0,Math.min(H2-1,b)))}return out}
function dropAt(p,i,S2,ws,rs){const right=i<S2/2,a=right?p.drop:p.drop.slice().reverse(),h=a.slice(0,Math.ceil(p.S/2)),q=right?i:S2-1-i,mx=Math.max(...h);if(!mx)return 0;
  if(h.some((v,k)=>k&&v<h[k-1]))return Math.round(h[Math.min(h.length-1,Math.round(q/ws))]*rs);
  const u=h.every(v=>v%2==0)?2:1,m2=u*Math.round(mx*rs/u),st=[];h.forEach((v,k)=>{if(!k||v>h[k-1])st.push([k,v])});
  const x=q/ws;let v=mx;for(let k=0;k<st.length-1;k++)if(x<st[k+1][0]){v=st[k][1]+(st[k+1][1]-st[k][1])*(x-st[k][0])/(st[k+1][0]-st[k][0]);break}
  return u*Math.floor(v*m2/mx/u+1e-6)}
// パーツを自分のゲージの方眼に置き換える
function convert(p,G){
  const ws=G.ms/G.ps,rs=G.mr/G.pr;
  if(p.model){
    const H=Math.max(2,Math.round(p.H*rs)),S=par(p.S,ws),nR=Math.round(p.nR*ws),nL=Math.round(p.nL*ws),bR=sched(p.dR,nR,p.H,H,G.even),bL=sched(p.dL,nL,p.H,H,G.even),grid=[];
    for(let i=0;i<nR;i++){const g=Array(H-bR[nR-1-i]).fill(0).map(()=>({s:''}));g[g.length-1]={s:p.sR};grid.push(g)}
    const drop=[];for(let i=0;i<S;i++){const d=dropAt(p,i,S,ws,rs);drop.push(d);grid.push(Array(Math.max(0,H-d)).fill(0).map(()=>({s:''})))}
    for(let i=0;i<nL;i++){const g=Array(H-bL[i]).fill(0).map(()=>({s:''}));g[g.length-1]={s:p.sL};grid.push(g)}
    return{grid,N:nR+S+nL,T:H,S,E:nR+S+nL,H,nR,nL,bR,bL,drop,mid:nR+S/2,ws,rs}}
  const N=par(p.N,ws),T=Math.max(1,Math.round(p.T*rs)),grid=[];
  for(let i=0;i<N;i++){const g=[],x=Math.min(p.N-1,Math.max(0,Math.floor(p.N/2+(i+.5-N/2)/ws)));for(let j=0;j<T;j++)if(p.grid[x][Math.min(p.T-1,Math.floor((j+.5)/rs))])g[j]={s:''};grid.push(g)}
  const at=j=>cnt(grid,g=>g[j]);return{grid,N,T,S:p.shaped?par(p.S,ws):at(T-1),E:p.shaped?par(p.E,ws):at(0),H:T,mid:N/2,ws,rs,rough:true}}
const pmid=p=>p.model?p.nR+p.S/2:p.N/2;
function every(b,H){const m=new Map();b.forEach((x,i)=>{const d=(i+1<b.length?b[i+1]:H)-x;m.set(d,(m.get(d)||0)+1)});return[...m].sort((a,b)=>a[0]-b[0]).map(([d,n])=>d?`${d}段ごと×${n}回`:`同じ段で続けて×${n}回`).join('、')}
function steps(drop){const h=drop.slice(0,Math.ceil(drop.length/2)),o=[];h.forEach(v=>{const q=o[o.length-1];q&&q[0]==v?q[1]++:o.push([v,1])});return o.length<2?'':o.slice(0,-1).map(([v,n],i)=>(i?'次の':'両端の')+n+'目は'+(v?v+'段低く':'そのまま')).join('、')+`、中央は${o[o.length-1][0]}段低く`}
// 割り出し表
function table(R,G){
  const P=parts(R),rows=[],cm=(n,g)=>(n/g*10).toFixed(1)+'cm',add=(a,b,c,d='',e='')=>rows.push([a,b,c,d,e]);if(!P.list.length)return{P,C:[],rows,warn:[]};
  const C=P.list.map(p=>convert(p,G)),pl=P.plain,pl2=pl.map(n=>n<=4?n:par(n,G.ms/G.ps)),sum=a=>a.reduce((x,y)=>x+y,0),W=f=>sum(P.list.map((p,i)=>f(p,C[i])*p.count));
  const w=(n,a,b)=>add(n,a+'目',b+'目',cm(a,G.ps),cm(b,G.ms));
  if(P.shaped&&(P.list.length>1||pl.length))w('増減の始め（全体）',W(p=>p.S)+sum(pl),W((p,c)=>c.S)+sum(pl2));
  P.list.forEach((p,i)=>{const c=C[i];w(p.name+(p.shaped?'：始め':''),p.S,c.S);if(p.shaped)w(p.name+'：終わり',p.E,c.E)});
  if(pl.length&&pl.every(n=>n==pl[0]))add('ラグラン線など増減しない目',pl[0]+'目×'+pl.length,pl2[0]+'目×'+pl.length);
  const p=P.list[0],c=C[0];add(P.shaped?'増減部分の段数':'段数',p.H+'段',c.H+'段',cm(p.H,G.pr),cm(c.H,G.mr));
  if(p.model&&p.nR)add('増し目（片側）',p.nR+'回',c.nR+'回');
  if(P.shaped&&(P.list.length>1||pl.length))w('増減の終わり（全体）',W(p=>p.E)+sum(pl),W((p,c)=>c.E)+sum(pl2));
  if(P.co&&P.co.length){const k=G.ms/G.ps,c2=P.co.map(n=>par(n,k)),held=(p)=>p.hold?0:p.E;w('脇の作り目（1か所）',P.co[0],c2[0]);w('袖を分けた後の身頃',W(held)+sum(pl)+sum(P.co),W((p,c)=>p.hold?0:c.E)+sum(pl2)+sum(c2))}
  const text=[],warn=[];
  P.list.forEach((p,i)=>{const c=C[i];if(p.model){const key=JSON.stringify(c.bR);if(c.nR&&!text.some(t=>t.key==key))text.push({key,h:'増し目の間隔（両側とも）',t:every(c.bR,c.H)},{key,h:'増し目をする段（下から）',t:c.bR.map(x=>x+1).join('、')});
      const s=steps(c.drop);if(s)text.push({h:p.name+'の襟ぐり（引き返し）',t:s});
      if(new Set(c.bR).size<c.bR.length)warn.push('同じ段で2目以上増やす箇所があります。段数に対して増し目が多すぎるため、「1段単位」にするか、段数か目数を調整してください。')}
    else if(p.shaped)warn.push(p.name+'は、形をそのまま方眼に写した概算です。増減の位置は図を見て調整してください。')});
  return{P,C,rows,text,warn:[...new Set(warn)]}
}
root.Real={parts,convert,table,pmid};if(typeof module!='undefined')module.exports=root.Real;
})(globalThis);
