// 文章パターン → 編み図データ。parse(text,size) が段ごとのマスを返す。
(function(root){
const NUM={once:1,twice:2,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10};
const WS={k:'p',p:'k',k2tog:'p2tog',p2tog:'k2tog',ssk:'ssp',ssp:'ssk',ktbl:'ptbl',ptbl:'ktbl',m1lp:'m1l',m1rp:'m1r',m1l:'m1lp',m1r:'m1rp'};
const INC=new Set(['yo','m1l','m1r','m1lp','m1rp','kfb','co']);
// サイズ別の数字「72 (80, 88) (96)」から1つを選ぶ
function sizes(text){let n=1;for(const m of text.matchAll(/\d+((?:\s*\(\s*\d[\d,\s]*\))+)/g))n=Math.max(n,1+m[1].match(/\d+/g).length);return n}
function pick(text,i){return text.replace(/(\d+)((?:\s*\(\s*\d[\d,\s]*\))+)/g,(a,f,r)=>{const v=[f,...r.match(/\d+/g)];return i<v.length?v[i]:v[v.length-1]})}
const clean=s=>s.replace(/[’‘]/g,"'").replace(/[–—]/g,'-').replace(/＊/g,'*').replace(/，|、/g,', ').replace(/：/g,':');

// 1段分の文章を命令の木にする
function ops(src,unread){
  let s=src.toLowerCase(),out=[],stack=[out],star=null,last=null;
  const add=o=>stack[stack.length-1].push(o);
  const R=(re,f)=>{const m=re.exec(s);if(!m||m.index)return false;s=s.slice(m[0].length);f(m);return true};
  const cnt=t=>NUM[t]||+t;
  const N='(\\d+|once|twice|two|three|four|five|six|seven|eight|nine|ten)';
  const st='(k|p|knit|purl)';
  const T=x=>x[0];
  while(s=s.replace(/^[\s,.;:]+/,'')){
    if(R(/^\*/,()=>{if(stack.length>1&&stack[stack.length-1].star){const g=stack.pop();last=star=g;add({t:'grp',g,n:1});}else{const g=[];g.star=1;stack.push(g)}}))continue;
    if(R(/^[(\[]/,()=>{const g=[];stack.push(g)}))continue;
    if(R(/^[)\]]/,()=>{if(stack.length>1&&!stack[stack.length-1].star){const g=stack.pop();last=g;add({t:'grp',g,n:1})}}))continue;
    if(R(new RegExp('^(?:work|rep(?:eat)?)\\s*(?:from\\s*)?\\*\\s*-\\s*\\*\\s*(?:a total of\\s*)?'+N+'(?:\\s*times?)?(?:\\s*in total)?'),m=>{if(star)find(out,star).n=cnt(m[1])}))continue;
    if(R(/^(?:rep(?:eat)?|work)\s*(?:from\s*)?\*(?:\s*-\s*\*)?\s*(?:to\s*(?:the\s*)?(?:last\s*(\d+)\s*(?:stitches|sts?)|end(?: of (?:round|rnd|row))?|bor(?: marker)?|(next )?marker)|around|across)/,m=>{
      let g;if(stack.length>1&&stack[stack.length-1].star){g=stack.pop();star=g;add({t:'grp',g,n:1})}
      if(star){const o=find(out,star);o.n=0;o.left=+m[1]||0;o.mk=!!m[2]||/marker/.test(m[0])&&!/bor/.test(m[0])}}))continue;
    if(R(new RegExp('^(?:rep(?:eat)?|work)\\s*from\\s*\\*\\s*'+N+'\\s*(more\\s*)?times?(?:\\s*more)?'),m=>{
      if(stack.length>1&&stack[stack.length-1].star){const g=stack.pop();star=g;add({t:'grp',g,n:1})}
      if(star)find(out,star).n=cnt(m[1])+(/more/.test(m[0])?1:0)}))continue;
    if(last&&R(new RegExp('^(?:x\\s*'+N+'|'+N+'\\s*times?(?:\\s*in total)?|(once|twice))(?![a-z\\d])'),m=>{const o=find(out,last)||findS(stack,last);if(o)o.n=cnt(m[1]||m[2]||m[3])}))continue;
    if(last&&R(/^(?:around|across|to (?:the )?end(?: of (?:round|rnd|row))?)(?![a-z])/,()=>{const o=find(out,last);if(o){o.n=0;o.left=0}}))continue;
    const X=new RegExp('^'+st+'\\s*(?:until|to|up to)?\\s*');
    if(R(/^(k|p|knit|purl)\s*(?:to|until)\s*(\d+)\s*(?:stitch(?:es)?|sts?)\s*past\s*(?:the\s*)?(?:previous|last)\s*turn/,m=>add({t:'past',s:T(m[1]),n:+m[2]})))continue;
    if(R(/^(k|p|knit|purl)\s*(?:to|until)\s*(\d+)\s*(?:stitch(?:es)?|sts?)\s*before\s*(?:the\s*)?(?:next\s*)?marker/,m=>add({t:'mk',s:T(m[1]),left:+m[2]})))continue;
    if(R(/^(k|p|knit|purl)\s*(?:to|until)\s*(?:the\s*)?last\s*(\d+)\s*(?:stitch(?:es)?|sts?)/,m=>add({t:'end',s:T(m[1]),left:+m[2]})))continue;
    if(R(/^(k|p|knit|purl)\s*(?:to|until)\s*(?:the\s*)?bor(?:\s*marker)?/,m=>add({t:'bor',s:T(m[1])})))continue;
    if(R(/^(k|p|knit|purl)\s*(?:up\s*)?(?:to|until)\s*(?:the\s*)?(?:next|first)?\s*(?:marker|m\b)/,m=>add({t:'mk',s:T(m[1]),left:0})))continue;
    if(R(/^(k|p|knit|purl)\s*(?:(?:to|until)\s*(?:the\s*)?end(?:\s*of\s*(?:the\s*)?(?:round|rnd|row))?|all(?:\s*(?:stitches|sts?))?|across|around)(?![a-z])/,m=>add({t:'end',s:T(m[1]),left:0})))continue;
    if(R(/^(?:turn(?: work)?)(?![a-z])/,()=>add({t:'turn'})))continue;
    if(R(/^(?:and\s*)?slip\s*(?:the\s*)?bor(?:\s*marker)?/,()=>{}))continue;
    if(R(/^(?:slip\s*(?:the\s*)?marker|sl\s*m|sm)(?![a-z])/,()=>add({t:'sm'})))continue;
    if(R(/^(?:remove\s*(?:the\s*)?marker|rm)(?![a-z])/,()=>add({t:'rm'})))continue;
    if(R(/^(?:place\s*(?:a\s*)?marker|pm)(?![a-z])/,()=>add({t:'pm'})))continue;
    if(R(/^(?:put\s*(?:the\s*)?next|hold)\s*(\d+)\s*(?:stitches|sts?)?(?:\s*up to the next marker)?(?:\s*(?:onto|on)\s*(?:scrap yarn|waste yarn|hold|a holder))?/,m=>add({t:'hold',n:+m[1]})))continue;
    if(R(/^(?:cast on|co)\s*(\d+)\s*(?:underarm\s*)?(?:stitches|sts?)?/,m=>add({t:'make',s:'co',n:+m[1]})))continue;
    if(R(/^(?:m1|make 1)\s*(l|r)?(p)?(?![a-z\d])/,m=>add({t:'make',s:'m1'+(m[1]||'l')+(m[2]||''),n:1})))continue;
    if(R(/^yo\s*(\d+)?(?![a-z])/,m=>add({t:'make',s:'yo',n:+m[1]||1})))continue;
    if(R(/^(kfb|k1fb|k1f&b)(?![a-z])/,()=>add({t:'st',s:'kfb',take:1,make:['k','kfb'],n:1})))continue;
    if(R(/^(cdd|sk2p|sl\s*1,?\s*k2tog,?\s*psso|k3tog|sssk)(?![a-z])/,m=>{const c=m[1][0]=='c'?'cdd':m[1]=='k3tog'?'k3tog':'sk2p';add({t:'st',s:c,take:3,make:[c],n:1})}))continue;
    if(R(/^(k2tog|ssk|skp|p2tog|ssp)\s*(tbl)?(?![a-z\d])/,m=>{let c=m[1]=='skp'?'ssk':m[1];if(m[2])c=c[0]=='p'?'ssp':'ssk';add({t:'st',s:c,take:2,make:[c],n:1})}))continue;
    if(R(/^c(\d+)(f|b)(?![a-z\d])/,m=>{const n=+m[1];add({t:'st',s:'c',take:n,cab:m[2],make:Array(n).fill('cab'),n:1})}))continue;
    if(R(/^(\d+)\s*\/\s*(\d+)\s*(lc|rc)(?![a-z\d])/,m=>{const n=+m[1]+ +m[2];add({t:'st',s:'c',take:n,cab:m[3]=='lc'?'f':'b',make:Array(n).fill('cab'),n:1})}))continue;
    if(R(/^(k|p)\s*(\d+)?\s*tbl(?![a-z])/,m=>add({t:'st',s:m[1]+'tbl',take:1,make:[m[1]+'tbl'],n:+m[2]||1})))continue;
    if(R(/^(?:sl|slip)\s*(\d+)(?:\s*(?:wyif|wyib|purlwise|knitwise|pwise|kwise))*(?:\s*(?:stitches|sts?))?/,m=>add({t:'st',s:'sl',take:1,make:['sl'],n:+m[1]})))continue;
    if(R(/^(k|p|knit|purl)\s*(\d+)(?:\s*(?:stitches|sts?))?(?![a-z\d])/,m=>add({t:'st',s:T(m[1]),take:1,make:[T(m[1])],n:+m[2]})))continue;
    if(R(/^(k|p|knit|purl)(?![a-z\d])/,m=>add({t:'st',s:T(m[1]),take:1,make:[T(m[1])],n:1,bare:1})))continue;
    if(R(/^(and|then|times?|in total|stitches|sts?|the|to)(?![a-z])/,()=>{}))continue;
    const w=/^[^\s,.;]+/.exec(s);if(!w)break;unread.push(w[0]);s=s.slice(w[0].length);
  }
  while(stack.length>1){const g=stack.pop();add({t:'grp',g,n:1})}
  // 「k」だけの段は端まで
  if(out.length==1&&out[0].bare)out[0]={t:'end',s:out[0].s,left:0};
  return out;
}
function find(a,g){for(const o of a){if(o.g===g)return o;if(o.g){const r=find(o.g,g);if(r)return r}}}
function findS(st,g){for(const a of st){const r=find(a,g);if(r)return r}}

function run(text,size=0){
  text=clean(text);const nS=sizes(text);
  const rows=[],memo=[],errs=[],checks=[],cols=[];let seq=[],next=0,dir=1,cur=0,turn={},ds=false,N0=0,pend=[],warned=new Set();
  const live=()=>seq.reduce((a,e)=>a+(e.m?0:1),0);
  const err=(l,m)=>{const k=l+m;if(!warned.has(k)){warned.add(k);errs.push({line:l,msg:m})}};
  function work(d){
    const {tree,kind,no,label,line,src}=d;
    if(!seq.length){err(line,'作り目（Cast on）の行が先に必要です');return}
    const ws=d.side?d.side=='ws':kind=='row'&&no%2==0, D=ws?-1:1;
    let i=kind=='round'?0:D==dir&&!d.free?(D>0?0:seq.length):cur;
    if(d.free)i=cur;
    const start=i,cells=new Map(),runs=[],row={label,kind,ws,cells,line,src};let seg={old:[],ops:[]},prev=null,wrap=false,turned=false,worked=0,needDs=ds;ds=false;
    const peek=()=>D>0?seq[i]:seq[i-1];
    const note=(s,n=1)=>{const q=runs[runs.length-1];q&&q.s==s?q.n+=n:runs.push({s,n})};
    const take=()=>{const e=peek();if(!e||e.m)return null;if(D>0)seq.splice(i,1);else{seq.splice(i-1,1);i--}worked++;seg.old.push(e.c);return e.c};
    const toEdge=mk=>{let n=0;if(D>0){for(let j=i;j<seq.length;j++){if(seq[j].m){if(mk)break}else n++}}else for(let j=i-1;j>=0;j--){if(seq[j].m){if(mk)break}else n++}return n};
    function flush(){
      const {old,ops:o}=seg;seg={old:[],ops:[]};if(!o.length)return;
      const m=old.length,n=o.reduce((a,x)=>a+x.make.length,0);let up=Math.max(0,n-m),dn=Math.max(0,m-n),p=0;const add=[];
      const put=(c,s)=>{cells.set(c,s);add.push({c});prev=c};
      for(const x of o){
        let e=Math.min(dn,Math.max(0,x.take-x.make.length)),after=e;dn-=e;
        // 左右どちらの列を閉じるか（表から見た傾きで決める）
        const lean={k2tog:1,k3tog:1,p2tog:1,ssk:-1,sk2p:-1,ssp:-1,cdd:0}[x.s];
        if(e){const sideFirst=(lean||0)*D;if(sideFirst<0){p+=e;after=0}else if(lean===0){p+=e>>1;after=e-(e>>1)}}
        x.make.forEach((s,j)=>{
          let v={s:ws&&WS[s]?WS[s]:s};if(s=='cab')v={s:'cab',j:D>0?j:x.make.length-1-j,n:x.make.length,f:x.cab};
          if(x.ds)v={s:'ds'};
          if(up>0&&INC.has(s)){up--;const id=next++;let at;
            if(prev!=null)at=cols.indexOf(prev)+(D>0?1:0);
            else if(p<m)at=cols.indexOf(old[p])+(D>0?0:1);
            else{const L=seq.slice(0,i).filter(q=>!q.m).pop(),Q=seq.slice(i).find(q=>!q.m);at=L?cols.indexOf(L.c)+1:Q?cols.indexOf(Q.c):cols.length}
            cols.splice(at,0,id);put(id,v);
          }else put(old[p++],v);
        });
        p+=after;
      }
      if(D>0){seq.splice(i,0,...add);i+=add.length}else seq.splice(i,0,...add.reverse());
    }
    function stitch(o){
      if(toEdge(true)<o.take){
        if(toEdge(false)<o.take)return false;
        if(D>0?seq[i]?.m:seq[i-1]?.m){flush();i+=D}else{err(line,'目がマーカーをまたいでいます');flush();}
        if(toEdge(true)<o.take)return false}
      for(let k=0;k<o.take;k++)take();
      const x={s:o.s,take:o.take,make:o.make,cab:o.cab};if(needDs){x.ds=1;needDs=false}
      seg.ops.push(x);note(o.cab?'c'+o.take+o.cab:o.s);return true;
    }
    const plain=(s,n)=>{for(;n>0;n--)if(!stitch({s,take:1,make:[s]})){return false}return true};
    const short=()=>err(line,`${label}: 針の上の目が足りません`);
    function exec(a){for(const o of a){
      if(turned)return true;
      if(o.t=='grp'){
        if(o.n)for(let k=0;k<o.n;k++){if(!exec(o.g))return false}
        else{let g=0;while(toEdge(o.mk)>o.left&&g++<5000){const b=worked;if(!exec(o.g))return false;if(worked==b)break}
          if(toEdge(o.mk)<o.left)err(line,`${label}: 繰り返しが目数に合いません`)}
      }else if(o.t=='st'){for(let k=0;k<o.n;k++)if(!stitch(o)){short();return false}}
      else if(o.t=='make'){if(o.s=='co')flush();for(let k=0;k<o.n;k++)seg.ops.push({s:o.s,take:0,make:[o.s]});note(o.s,o.n);if(o.s=='co')flush()}
      else if(o.t=='mk'){ // BORは数えず、次のマーカーまで
        if(!seq.some((e,j)=>e.m&&(D>0?j>=i:j<i))){err(line,`${label}: 次のマーカーがありません`);return false}
        if(!plain(o.s,toEdge(true)-o.left))return false}
      else if(o.t=='end'){while(toEdge(false)>o.left){flushMarker();if(!plain(o.s,Math.min(toEdge(true),toEdge(false)-o.left)))return false}}
      else if(o.t=='bor'){while(toEdge(false)>0){flushMarker();if(!plain(o.s,toEdge(true)))return false}flush();i=D>0?0:seq.length;wrap=true}
      else if(o.t=='past'){const t=turn[D];if(t==null){err(line,`${label}: 前の引き返し位置がありません`);return false}
        const j=seq.findIndex(e=>e.c===t);let g=0;if(j<0||(D>0?j<i:j>=i)){err(line,`${label}: 前の引き返し位置を通り過ぎています`);return false}
        if(D>0)for(let q=i;q<=j;q++)g+=seq[q].m?0:1;else for(let q=i-1;q>=j;q--)g+=seq[q].m?0:1;
        g+=o.n;while(g>0){flushMarker();const h=Math.min(g,toEdge(true));if(!h||!plain(o.s,h)){short();return false}g-=h}}
      else if(o.t=='sm'||o.t=='rm'){flush();const e=peek();if(!e||!e.m){err(line,`${label}: ここにマーカーがありません`);return false}if(o.t=='sm')i+=D;else if(D>0)seq.splice(i,1);else{seq.splice(i-1,1);i--}note(o.t)}
      else if(o.t=='pm'){flush();seq.splice(i,0,{m:1});if(D>0)i++;note('pm')}
      else if(o.t=='hold'){flush();for(let k=0;k<o.n;k++){const c=take();if(c==null){short();return false}cells.set(c,{s:'hold'})}seg.old=[];note('hold',o.n);const e=peek();}
      else if(o.t=='turn'){flush();if(toEdge(false)>0){turned=true;turn[D]=prev;ds=true}return true}
    }return true}
    function flushMarker(){while(peek()?.m){flush();i+=D}}
    const ok=exec(tree);flush();
    if(ok&&!turned&&!wrap&&toEdge(false)>0)err(line,`${label}: ${toEdge(false)}目残っています`);
    // 指示ごとに、この段の何番目のマスから何マス分か（cells は編む順に並ぶ）
    let at=0;for(const q of runs){const m=/^c(\d+)[fb]$/.exec(q.s);q.at=at;q.w=/^(sm|rm|pm)$/.test(q.s)?0:m?q.n*m[1]:q.s=='kfb'?q.n*2:q.n;at+=q.w}
    cur=i;dir=D;row.count=live();row.live=new Set(seq.filter(e=>!e.m).map(e=>e.c));row.runs=runs;row.turned=turned;
    row.marks=[];seq.forEach((e,j)=>{if(e.m&&seq[j+1])row.marks.push(seq[j+1].c??seq[j+2]?.c)});
    if(d.setup){d.setup=0;row.setup=true;if(d.hide)return}
    rows.push(row);if(rows.length>1500)throw Error('段数が多すぎます');
  }
  const flushPend=()=>{const p=pend;pend=[];p.forEach(work)};
  const lines=text.split(/\n/);
  lines.forEach((raw,ln)=>{
    let s=pick(raw,size).trim();if(!s||s[0]=='#')return;const L=ln+1;let m;
    if(m=/^cast on\s*(\d+)/i.exec(s)){flushPend();const n=+m[1];if(n>1000){err(L,'作り目が多すぎます');return}seq=[];cols.length=0;for(let j=0;j<n;j++){cols.push(next);seq.push({c:next++})}N0=n;dir=1;cur=n;
      if(/round/i.test(s))cur=0;let r=s.slice(m[0].length).replace(/^\s*(stitches|sts?)?[\s.]*/i,'');r=r.replace(/^[\s,.;]+/,'');if(r&&!/^(?:and\s+)?join(?:ing)?\s+(?:in|for|to work in)\s+the\s+round[\s.]*$/i.test(r))memo.push({line:L,text:r});return}
    if(m=/(?:should (?:now )?have|total:?)\s*(\d+)\s*(?:stitches|sts?)?/i.exec(s)){flushPend();checks.push({line:L,want:+m[1],got:live()});return}
    if(m=/^(?:work|repeat|rep)\s*(?:rounds?|rnds?|rows?)\s*(\d+)\s*(?:(?:and|-|to|&)\s*(\d+))?\D*?(\d+|once|twice)\s*(more\s*)?(?:times?)?/i.exec(s)){
      const a=+m[1],b=+(m[2]||m[1]),n=(NUM[m[3].toLowerCase()]||+m[3])+(m[4]?1:0);
      const g=pend.filter(d=>d.no>=a&&d.no<=b),pre=pend.filter(d=>d.no<a),post=pend.filter(d=>d.no>b);
      if(!g.length){err(L,'繰り返す段が見つかりません');return}
      pend=[];pre.forEach(work);for(let k=0;k<n;k++)g.forEach(work);pend=post;return}
    if(m=/^(setup|markers?)\s*[:.]\s*(.+)/i.exec(s)){flushPend();const u=[];const tree=ops(m[2],u);u.length&&err(L,'読めない語: '+u.join(' '));work({tree,kind:'round',no:1,label:'準備',line:L,src:s,setup:1,hide:/^marker/i.test(m[1])});return}
    if(m=/^(rounds?|rnds?|rows?|r)\s*(\d+)(?:\s*(?:and|-|&|,)\s*(\d+))?\s*(?:\((rs|ws)[^)]*\))?\s*[:.]?\s*(.*)$/i.exec(s)){
      const kind=/^(ro?u?nd)/i.test(m[1])?'round':'row',a=+m[2],b=+(m[3]||a),u=[];
      if(!m[5]){err(L,'段の内容がありません（見出しと内容は同じ行に書いてください）');return}
      if(pend.some(d=>d.no>=a||d.kind!=kind))flushPend();
      const tree=ops(m[5],u);u.length&&err(L,'読めない語: '+[...new Set(u)].slice(0,8).join(' '));
      const step=/\band\b|&|,/.test(s.slice(0,s.indexOf(m[5])))?b-a||1:1;
      for(let q=a;q<=b&&q<a+400;q+=step)pend.push({tree,kind,no:q,side:m[4]?.toLowerCase(),label:(kind=='round'?'Round ':'Row ')+q,line:L,src:s});return}
    if(m=/^(knit|k|purl|p)\s*to\s*(?:the\s*)?bor/i.exec(s)){flushPend();work({tree:ops(s,[]),kind:'row',no:1,side:'rs',free:1,label:'BORまで',line:L,src:s});return}
    if(m=/^divide\s*[:.]\s*(.+)/i.exec(s)){flushPend();const u=[];const tree=ops(m[1],u);u.length&&err(L,'読めない語: '+u.join(' '));work({tree,kind:'round',no:1,label:'身頃と袖を分ける',line:L,src:s});return}
    memo.push({line:L,text:s});
  });
  flushPend();
  return {rows,cols:cols.slice(),memo,errs,checks,castOn:N0,sizes:nS,final:live()};
}
const api={run,sizes:t=>sizes(clean(t))};
if(typeof module!='undefined')module.exports=api;else root.Knit=api;
})(globalThis);
