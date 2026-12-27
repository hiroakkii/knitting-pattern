// 使い方: node tests/test.js
const assert=require('assert'),K=require('../app/engine.js'),S=require('../app/samples.js'),X=require('../app/real.js');
const G=(ms,mr,even=0)=>({ps:16,pr:20,ms,mr,even}),NUM=[[200,136],[224,152],[248,172]];
for(const k of['raglan','yoke'])for(let i=0;i<3;i++){
  const R=K.run(S[k].text,i);assert.deepEqual(R.errs,[]);
  assert.deepEqual(R.checks.map(c=>c.got),NUM[i],`${k} サイズ${i+1}の目数`);
  // 同じゲージなら、割り出し後も元の目数・形に戻る
  const t=X.table(R,G(16,20));t.rows.forEach(r=>assert.equal(r[1],r[2],r[0]));
  t.P.list.forEach((p,q)=>p.grid.forEach((g,a)=>assert.equal(g.length,t.C[q].grid[a].length)));
}
const t=X.table(K.run(S.raglan.text,0),G(20,28)),v=n=>t.rows.find(r=>r[0]==n)[2];
assert.equal(v('増減の始め（全体）'),'88目');assert.equal(v('増減部分の段数'),'45段');assert.equal(v('増し目（片側）'),'20回');assert.equal(v('袖を分けた後の身頃'),'168目');
for(const[k,n,r]of[['lace',25,12],['cable',40,18]]){const R=K.run(S[k].text);assert.deepEqual(R.errs,[]);assert.equal(R.final,n);assert.equal(R.rows.length,r)}
assert(K.run('Cast on 12, join in the round\nRound 1: k5').errs.length,'残った目を知らせる');
// 指示のマス数の合計が、その段のマスの数と合う（指示を押して図の位置を示すため）
const cells=(t,i)=>K.run(t,i).rows.forEach(r=>assert.equal(r.runs.reduce((a,q)=>a+q.w,0),r.cells.size,r.label));
for(const k in S)for(let i=0;i<K.sizes(S[k].text);i++)cells(S[k].text,i);
cells('Cast on 12 stitches\nRow 1: kfb, k2tog, yo, ssk, 2/2 LC, k3\nRow 2: p');
// 輪にする指示だけなら「図にしなかった指示」に出さない。ほかの注意は残す
const memo=s=>K.run('Cast on 12 stitches'+s+'\nRound 1: k').memo.map(m=>m.text);
assert.deepEqual(memo(', join in the round'),[]);assert.deepEqual(memo(', join in the round, being careful not to twist'),['join in the round, being careful not to twist']);
console.log('すべて合格');
