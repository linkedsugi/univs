const fs=require('fs'),path=require('path'),pp=require('puppeteer-core');
const {html}=require('./engine.js');const decks=require('./decks.js');
const only=process.argv[2];
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--font-render-hinting=none']});
 const pg=await b.newPage();await pg.setViewport({width:1920,height:1080});
 for(const d of decks){ if(only&&d.id!==only)continue;
  const f=path.join(__dirname,'out',d.id+'.html');fs.writeFileSync(f,html(d));
  await pg.goto('file://'+f,{waitUntil:'networkidle0'});await pg.evaluate(()=>document.fonts.ready);
  const dir=path.join(__dirname,'out','png',d.id);fs.mkdirSync(dir,{recursive:true});
  const els=await pg.$$('section.slide');
  // overflow check
  const over=await pg.$$eval('section.slide',ss=>ss.map((s,i)=>{const f=s.querySelector('footer');const lim=f?f.getBoundingClientRect().top:1080;let bad=[];s.querySelectorAll('*').forEach(e=>{if(e.closest('footer'))return;const r=e.getBoundingClientRect();if(r.height&&r.bottom>lim+2&&getComputedStyle(e).position!=='absolute')bad.push(e.className||e.tagName)});return bad.length?i+1+':'+[...new Set(bad)].slice(0,4).join(','):null}).filter(Boolean));
  if(over.length)console.log(d.id,'OVERFLOW',over.join(' | '));
  for(let i=0;i<els.length;i++){await els[i].screenshot({path:path.join(dir,String(i+1).padStart(2,'0')+'.jpg'),type:'jpeg',quality:84});}
  await pg.pdf({path:path.join(__dirname,'out',d.id+'.pdf'),width:'1920px',height:'1080px',printBackground:true});
  console.log(d.id,els.length);
 }
 await b.close();
})();
