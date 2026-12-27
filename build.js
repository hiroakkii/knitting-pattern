// app/ のファイルを1つにまとめ、単体で動く dist/編み図メーカー.html を作る。 使い方: node build.js
const fs=require('fs'),path=require('path'),A=path.join(__dirname,'app');
let s=fs.readFileSync(path.join(A,'index.html'),'utf8');
const shim=`<script>
// 単体HTML用：保存をブラウザの通常のダウンロードで行う
window.claude={use:async n=>n!='downloads'?null:{save:async({filename,data})=>{const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data])),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return{status:'saved'}}}};
</script>
`;
for(const f of['engine','samples','real','print']){
  const t=`<script src="${f}.js"></script>`,j=fs.readFileSync(path.join(A,f+'.js'),'utf8');
  if(s.split(t).length!=2)throw Error(t+' が index.html に1つだけ必要です');
  if(j.includes('</script'))throw Error(f+'.js に </script を含められません');
  s=s.split(t).join((f=='engine'?shim:'')+'<script>\n'+j+'</script>');
}
fs.mkdirSync(path.join(__dirname,'dist'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'dist','編み図メーカー.html'),s);console.log('dist/編み図メーカー.html を作成しました');
