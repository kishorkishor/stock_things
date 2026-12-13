'use strict'
const $=s=>document.querySelector(s),main=$('#main'),modal=$('#modal')
const paths={
 down:'M6 9l6 6 6-6',close:'M6 6l12 12M18 6 6 18',check:'m4 12 5 5L20 6',add:'M5 12h14M12 5v14',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',calendar:'M3 6q0-2 2-2h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2zM3 10h18M8 2v5M16 2v5',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',edit:'M3 7h6m4 0h8M3 17h10m4 0h4M9 4v6h4V4zM13 14v6h4v-6z',
 link:'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 4a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
 matrix:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 graph:'M3 18l5-7 4 4 8-11M3 21h18', bars:'M4 20v-8m5 8V6m6 14v-9m5 9V3',
 bank:'M2 9 12 3l10 6H2zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20',
 gold:'M8 10l2-6h4l2 6zM2 19l2-6h5l2 6zm11 0 2-6h5l2 6z',
 coin:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 oil:'M12 2C9 8 5 10 5 15a7 7 0 0 0 14 0c0-5-4-7-7-13Z',
 tower:'M8 21l4-12 4 12M9 17h6M7 5q-4 4 0 8m10-8q4 4 0 8M4 2Q-2 9 4 16M20 2q6 7 0 14',
 bond:'M6 3h12v18H6zM9 7h6M9 11h6M9 15h3',money:'M12 2v20m5-15c-2-4-10-3-10 1 0 5 10 2 10 8 0 4-8 5-10 1',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5',reset:'M3 4v6h6M4 9a8 8 0 1 1 0 7'
}
const ico=(n,w=17)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"><path d="${paths[n]}"/></svg>`
const pref=['GOLD','SILVER','BRENT','DSEX','BRACBANK','GP','USDBDT','BD10Y'],important=[...pref,'SQURPHARMA','BATBC','ROBI','BXPHARMA','CITYBANK','ISLAMIBANK','BEXIMCO','DS30','WTI','COPPER','COTTON','BD91D','BD5Y','INFL','RESERVES','GS10','SP500']
const keys=Array.from(new Set([...important,...Object.keys(DB)])).filter(k=>DB[k])
const groups=[...new Set(keys.map(k=>DB[k].group))],fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:3})
const months=d=>+d.slice(0,4)*12+ +d.slice(5)-1,date=i=>Math.floor(i/12)+'-'+String(i%12+1).padStart(2,'0')
const pretty=d=>'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[+d.slice(5)-1]+' '+d.slice(0,4)
const range=(a,b)=>Array.from({length:months(b)-months(a)+1},(_,i)=>date(months(a)+i))
const end='2026-11',begin='1791-01'
let list=[...pref],pair=pref.slice(0,2),from='2021-12',to=end,mode='Changes',method='Pearson',chart='Performance',period=5,view,results={},draft=[],libPage=1
const meta={},total=keys.reduce((n,k)=>{let vs=Object.keys(DB[k].values);meta[k]={first:vs[0],last:vs.at(-1),count:vs.length};return n+vs.length},0)
function label(k){return ({GOLD:'Gold',SILVER:'Silver',BRENT:'Brent oil',DSEX:'DSEX',BRACBANK:'BRAC Bank',GP:'GP',USDBDT:'USD/BDT',BD10Y:'BD 10Y',WTI:'WTI oil'})[k]||k}
function tag(k){return ({BRACBANK:'BRAC',BRENT:'Brent',USDBDT:'USD/BDT'})[k]||label(k)}
function token(k){
 let [sym,clr,bg]=({GOLD:['gold','#ad7100','#fff2cd'],SILVER:['coin','#647080','#e9edf2'],BRENT:['oil','#334353','#e2e7eb'],DSEX:['graph','#008461','#d0f4e8'],BRACBANK:['bank','#2057a2','#e1edff'],GP:['tower','#0089cb','#dbf3ff'],USDBDT:['money','#22844c','#ddf5e5'],BD10Y:['bond','#7951b3','#efe7ff']})[k]||[DB[k].rate?'bond':DB[k].group=='Currencies'?'money':'bars','#47697b','#e8f0f4']
 return `<i class="token ${sym}" style="color:${clr};background:${bg}">${ico(sym,16)}</i>`
}
const btn=(act,txt,cls='',title='')=>`<button type="button" data-do="${act}" class="${cls}" ${title?'title="'+title+'" aria-label="'+title+'"':''}>${txt}</button>`
const sel=(id,values,current)=>`<label class="select"><select aria-label="${id.replace("edit","")}" id="${id}">${values.map(v=>`<option ${v==current?'selected':''}>${v}</option>`).join('')}</select>${ico('down',15)}</label>`
const ranks=a=>{const ord=a.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]),r=[];for(let i=0,j;i<a.length;i=j){j=i+1;while(j<a.length&&ord[j][0]===ord[i][0])j++;for(let l=i;l<j;l++)r[ord[l][1]]=(i+j+1)/2}return r}
function correlation(x,y){
 if(x.length<6||x.every(v=>v===x[0])||y.every(v=>v===y[0]))return null
 if(method==='Spearman'){x=ranks(x);y=ranks(y)}
 const mean=a=>a.reduce((s,v)=>s+v,0)/a.length,mx=mean(x),my=mean(y)
 let xy=0,xx=0,yy=0
 for(let i=0;i<x.length;i++){let a=x[i]-mx,b=y[i]-my;xy+=a*b;xx+=a*a;yy+=b*b}
 return Math.min(1,Math.max(-1,xy/Math.sqrt(xx*yy)))
}
function obs(k,d){
 let v=DB[k].values,n=v[d],p=v[date(months(d)-1)]
 if(mode==='Levels')return n
 if(n==null||p==null||(!DB[k].rate&&!p))return
 return +(DB[k].rate?n-p:(n/p-1)*100).toFixed(10)
}
function compute(a,b){
 const dates=[],x=[],y=[]
 for(const d of Object.keys(DB[a].values)){
  if(d<from||d>to)continue
  let u=obs(a,d),v=obs(b,d)
  if(u==null||v==null)continue
  dates.push(d);x.push(u);y.push(v)
 }
 return {r:correlation(x,y),n:dates.length,x,y,dates}
}
const num=r=>r==null?'—':(Math.abs(r)<.005?0:r).toFixed(2).replace('-','−')
function color(r){
 if(r==null)return '#f2f4f6'
 let a=r<0?[255,247,241]:[242,248,248],b=r<0?[211,80,51]:[0,113,94],t=Math.pow(Math.abs(r),.72)
 return 'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')'
}
function intro(title,sub,buttons){return `<div class="intro"><div><h1>${title}</h1><div class="sub">${sub}</div></div><div class="actions">${buttons}</div></div>`}
function render(){
 view=location.hash.slice(1);if(!['method','library'].includes(view))view='correlations'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.id==='n'+view))
 if(view==='method')return methodology()
 if(view==='library')return library()
 results={}
 for(const a of list)for(const b of list)results[a+'|'+b]=compute(a,b)
 if(pair.some(k=>!list.includes(k)))pair=list.slice(0,2)
 main.innerHTML=intro('Market correlations',`<span>${keys.length} series</span><b>·</b><span>${fmt(total)} observations</span><b>·</b>Monthly data`,
 btn('dates',ico('calendar')+pretty(from)+' – '+pretty(to)+ico('down',15))+btn('export',ico('download')+'Export data','primary'))+
 `<div class="layout"><section class="matrix panel">
 <div class="heading"><h2>Correlation matrix</h2>${btn('manage',ico('edit')+'Edit assets','small')}</div>
 <div class="filters"><div>${sel('Method',['Pearson','Spearman'],method)}${sel('Measure',['Changes','Levels'],mode)}</div><div class="periods">${[1,3,5,10,0].map(n=>btn('period:'+n,n?n+'Y':'Max',period===n?'active':'')).join('')}</div></div>
 <div class="overflow"><div class="grid" style="--size:${list.length};--min:${list.length*58+122}px"><div></div>
 ${list.map(k=>`<div title="${DB[k].name}" class="col">${tag(k)}</div>`).join('')}
 ${list.map(a=>`<div class="rowlabel" title="${DB[a].name}">${token(a)}<span>${label(a)}</span></div>`+list.map(b=>{
 let {r,n}=results[a+'|'+b],title=label(a)+' × '+label(b)+' · '+num(r)+' · '+n+' months'
 return `<button data-do="pair:${a}:${b}" ${a===b?'disabled':''} aria-label="${title}" title="${title}" class="cell ${r!=null&&(r>.56||r<-.7)?'white':''}" style="background:${color(r)}">${num(r)}</button>`
 }).join('')).join('')}</div></div>
 <div class="scale"><span>−1.00</span><i></i><span>+1.00</span></div>
 </section><section class="detail panel" id="detail"></section></div>
 ${mode==='Levels'?'<p class="warning">Trending price levels can produce misleading correlations. Check monthly changes before interpreting a relationship.</p>':''}
 <section class="panel tablepanel"><div class="heading"><h2>Selected datasets <small>${list.length}</small></h2><a href="#library" class="textlink">Browse all ${keys.length} series</a></div><div class="overflow">${table(list)}</div></section>`
 detail()
}
function sourceRefs(k){return DB[k].pages.map(i=>SOURCE_PAGES[i])}
function sourceLink(ref){
 return `<a class="source" href="${ref.url}" target="_blank" rel="noopener noreferrer" title="${ref.guide}">${ico('link',14)}${ref.title}</a>`
}
function links(k){return sourceRefs(k).map(sourceLink).join(' ')}
function verification(k){
 return '<h3>Verify the data</h3>'+sourceRefs(k).map(ref=>
  `<div class="verification">${sourceLink(ref)}<p>${ref.guide}</p>${ref.issues?'<p>'+ref.issues.join(' · ')+'</p>':''}</div>`
 ).join('')
}
function detail(){
 let [a,b]=pair,{r,n,dates}=results[pair.join('|')],abs=Math.abs(r)
 document.querySelectorAll('.cell').forEach(el=>{el.classList.toggle('picked',el.dataset.do==='pair:'+a+':'+b);el.classList.toggle('mirror',el.dataset.do==='pair:'+b+':'+a)})
 let desc=r==null?'Insufficient variation or data':abs<.1?'Near zero':(abs>=.7?'Strong':abs>=.4?'Moderate':'Weak')+(r>0?' positive':' negative')
 $('#detail').innerHTML=`<div class="heading"><h2>Pair analysis</h2>${btn('paircsv',ico('download',18),'icon','Download paired sample')}</div>
 <div class="pair">${pair.map((k,i)=>btn('pick:'+i,token(k)+'<span>'+label(k)+'</span>'+ico('down',15),'chooser',DB[k].name+' · change asset')).join('<span class="cross">×</span>')}</div>
 <div class="score"><strong>${r>0?'+':''}${num(r)}</strong><span class="badge ${r<-.1?'neg':abs<.1||r==null?'neutral':''}">${desc}</span></div>
 <div class="sample">${n} paired months${n?' &nbsp;·&nbsp; '+pretty(dates[0])+' – '+pretty(dates.at(-1)):''}</div>
 <div class="tabs">${['Performance','Rolling correlation','Scatter'].map(c=>btn('chart:'+c,c,c===chart?'active':'')).join('')}</div>
 <div id="chart"></div><div class="pairSources">${pair.map(k=>`<div><div class="sourceTitle">${token(k)}${label(k)}${['DSEX','DS30'].includes(k)?' · proxy':''} <span>${DB[k].unit}</span></div><div class="links">${links(k)}</div></div>`).join('')}</div>`
 draw()
}

const palette=k=>({GOLD:'#cb8612',SILVER:'#577ba9',BRENT:'#3e556e',DSEX:'#008670',BRACBANK:'#305fc6',GP:'#009cc6',USDBDT:'#408458',BD10Y:'#8157af'})[k]
const unit=k=>mode==='Changes'?(DB[k].rate?'pp':'%'):DB[k].unit
function draw(){
 const el=$('#chart'),[a,b]=pair,{dates,x,y,n}=results[a+'|'+b],roll=chart==='Rolling correlation',scatter=chart==='Scatter'
 const empty=msg=>el.innerHTML='<div class="empty">'+msg+'</div>'
 if(n<2)return empty('Too few paired months. Try Max or change the selected assets.')
 let c1=palette(a)||'#008776',c2=palette(b)||'#cd8243'
 if(c1===c2)c2='#6b60c8'
 let xx=dates.map(months),vs,legend
 if(roll){
   let values=dates.map((d,i)=>i>=11&&xx[i]-xx[i-11]===11?correlation(x.slice(i-11,i+1),y.slice(i-11,i+1)):null)
   if(!values.some(v=>v!=null))return empty('Rolling correlation needs 12 consecutive paired months with variation. Try a longer period.')
   vs=[values];c1='#00836e';legend='Trailing 12 months · '+method
 }else if(scatter){
   vs=[y];xx=x;legend='X · '+label(a)+' ('+unit(a)+') &nbsp;&nbsp; Y · '+label(b)+' ('+unit(b)+')'
 }else{
   if(pair.some(k=>DB[k].values[dates[0]]<=0))return empty('Indexing requires positive starting levels. Try Scatter or a later start.')
   vs=pair.map(k=>dates.map(d=>100*DB[k].values[d]/DB[k].values[dates[0]]))
   legend=pair.map((k,i)=>`<span><i style="background:${i?c2:c1}"></i>${label(k)}</span>`).join('')+'<span class="base">Base 100</span>'
 }
 const w=Math.max(el.clientWidth,260),h=215,L=44,R=w-12,T=14,B=h-30
 let min=Math.min(...vs.flat().filter(v=>v!=null)),max=Math.max(...vs.flat().filter(v=>v!=null)),lo=Math.min(...xx),hi=Math.max(...xx)
 if(hi===lo){lo--;hi++}
 let step=(max-min||1)/4,power=10**Math.floor(Math.log10(step));step=[1,1.5,2,2.5,3,4,5,6,8,10].find(v=>v*power>=step)*power
 min=Math.floor(min/step)*step;max=Math.ceil(max/step)*step;if(max===min){max+=step;min-=step}
 if(roll){min=-1;max=1;step=.5}
 const X=v=>L+(v-lo)/(hi-lo)*(R-L),Y=v=>B-(v-min)/(max-min)*(B-T)
 let svg='',points=[]
 const tick=v=>Math.abs(v)>=10000?(v/1000).toFixed(0)+'k':fmt(+v.toPrecision(6))
 for(let i=0;i<=Math.round((max-min)/step);i++){
  let v=min+i*step,t=Y(v);svg+=`<path d="M${L} ${t}H${R}" stroke="#dce3e6" stroke-dasharray="3 3"/><text x="${L-9}" y="${t+4}" text-anchor="end">${tick(v)}</text>`
 }
 for(let i=0;i<=4;i++){
  let v=lo+i*(hi-lo)/4,d=date(Math.round(v)),s=scatter?tick(v):hi-lo>=72?d.slice(0,4):pretty(d).slice(0,3)+" ’"+d.slice(2,4)
  svg+=`<text x="${X(v)}" y="${h-5}" text-anchor="${i===4?'end':i===0?'start':'middle'}">${s}</text>`
 }
 vs.forEach((values,j)=>{
  let path='',col=j?c2:c1
  values.forEach((v,i)=>{
   if(v==null)return
   let u=X(xx[i]),t=Y(v)
   if(scatter)svg+=`<circle cx="${u}" cy="${t}" r="3.4" fill="#008d77" opacity=".68"/>`
   else{
    let start=!i||values[i-1]==null||xx[i]-xx[i-1]>1
    path+=(start?'M':'L')+u.toFixed(1)+' '+t.toFixed(1)
    if(i===n-1||values[i+1]==null||xx[i+1]-xx[i]>1)svg+=`<circle cx="${u}" cy="${t}" r="3.1" fill="${col}"/>`
   }
   if(!j)points.push([u,t,i])
  })
  if(!scatter)svg+=`<path d="${path}" stroke="${col}" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
 })
 el.innerHTML=`<div class="legend">${legend}</div><div class="plot"><svg width="100%" viewBox="0 0 ${w} ${h}" role="img" aria-label="${chart} for ${label(a)} and ${label(b)}">${svg}<g id="cursor"></g></svg><div class="tip"></div></div>`
 let plot=$('.plot')
 plot.onpointermove=e=>{
  let rect=plot.getBoundingClientRect(),px=(e.clientX-rect.left)*w/rect.width,py=(e.clientY-rect.top)*h/rect.height
  let dist=p=>(p[0]-px)**2+(scatter?(p[1]-py)**2:0)
  let [u,t,i]=points.reduce((p,q)=>dist(p)<dist(q)?p:q)
  $('#cursor').innerHTML=`<path d="M${u} ${T}V${B}" stroke="#87959f" stroke-dasharray="3 2"/><circle fill="${c1}" cx="${u}" cy="${t}" r="4"/>`
  let tip=$('.tip');tip.style.cssText='display:block;left:'+(u>w/2?Math.max(0,u-156):u+8)+'px'
  tip.innerHTML=pretty(dates[i])+'<br>'+(roll?num(vs[0][i]):pair.map((k,j)=>label(k)+' '+fmt(scatter?(j?y[i]:x[i]):vs[j][i])).join('<br>'))
 }
 plot.onpointerleave=()=>{$('#cursor').innerHTML='';$('.tip').style.display='none'}
}
function spark(k){
 let d=DB[k].values,vals=range(date(months(meta[k].last)-23),meta[k].last).map(t=>d[t]),a=vals.filter(v=>v!=null),min=Math.min(...a),span=Math.max(...a)-min||1
 return `<svg width="108" height="32" viewBox="0 0 108 32"><path d="${vals.map((v,i)=>v==null?'':(vals[i-1]==null?'M':'L')+(i*4.5+2)+' '+(29-26*(v-min)/span)).join('')}" stroke="${a.at(-1)>=a[0]?'#008571':'#cd603e'}" stroke-width="1.8" fill="none"/></svg>`
}
function table(items){
 return `<table><thead><tr><th>Asset &amp; source page</th><th>Category</th><th>Coverage</th><th>Months</th><th>Latest 24M</th><th>Last value</th><th>Data</th></tr></thead><tbody>${items.map(k=>{
 let v=DB[k],m=meta[k]
 return `<tr><td><div class="asset">${token(k)}${btn('info:'+k,v.name,'bare')}<span>${k===v.name?'':k}</span></div><div class="links">${links(k)}</div></td><td>${v.group}</td><td>${pretty(m.first)} – ${pretty(m.last)}</td><td>${m.count}</td><td>${spark(k)}</td><td class="numeric">${fmt(v.values[m.last])}<small>${v.unit}</small></td><td>${btn('csv:'+k,ico('download',15)+'CSV','small')}</td></tr>`
 }).join('')}</tbody></table>`
}
function finder(prefix=''){return `<div class="find"><label class="search">${ico('search')}<input type="search" aria-label="Search series" id="${prefix}query" placeholder="Search name, ticker or sector"></label>${sel(prefix+'Category',['All categories',...groups],'All categories')}</div>`}
function filtered(prefix=""){
 let q=$('#'+prefix+'query').value.trim().toLowerCase(),g=$('#'+prefix+'Category').value
 return keys.filter(k=>(g==='All categories'||DB[k].group===g)&&[k,DB[k].name,label(k),DB[k].group,DB[k].note].join(' ').toLowerCase().includes(q))
}
function library(){
 main.innerHTML=intro('Data library',keys.length+' monthly series · '+fmt(total)+' observations',btn('manage',ico('edit')+'Edit assets')+btn('export',ico('download')+'Export data','primary'))+
 `<section class="panel tablepanel">${finder()}<div id="lib"></div></section>`
 libPage=1;$('#query').oninput=$('#Category').onchange=()=>{libPage=1;fillLib()};fillLib()
}
function fillLib(){
 let l=filtered(),start=(libPage-1)*25
 $('#lib').innerHTML=`<div class="pager"><span>${l.length?start+1:0}–${Math.min(start+25,l.length)} of ${l.length} series</span><div>${start?btn('page:-1','Previous','small'):''} ${start+25<l.length?btn('page:1','Next','small'):''}</div></div><div class="overflow">${l.length?table(l.slice(start,start+25)):'<p>No series match this search.</p>'}</div>`
}
function methodology(){
 main.innerHTML=intro('Methodology','Research snapshot · 13 December 2026',btn('export',ico('download')+'Export data','primary'))+
 `<section class="panel prose"><h2>How to read the matrix</h2>
 <p>Each cell compares two series over the selected dates. Select a cell to inspect its sample, chart and sources. Positive values mean the series tend to move together. Negative values mean they tend to move in opposite directions. Correlation alone cannot establish causation.</p>
 <h3>Monthly changes</h3><p>For prices, indices, FX and quantities, the change is 100 × (current / previous − 1). For interest rates, yields, unemployment and annual inflation, it is the difference in percentage points. A change is dated to its ending month and can use the month before the selected window. Levels use the original values. Common trends can make level correlations misleading.</p>
 <h3>Sample and missing values</h3><p>Pearson measures linear association. Spearman uses average ranks for ties within each pair. Only months observed for both series enter the calculation. A missing month breaks the change calculation. Nothing is interpolated. Six paired months and nonconstant series are required to show a coefficient. Short samples are unstable. Pairwise samples vary, so the resulting matrix may be unsuitable for portfolio optimization.</p>
 <p>Labels use absolute correlations below 0.10 for near zero, below 0.40 for weak, below 0.70 for moderate, and otherwise strong. These are descriptive labels. No significance or multiple-testing adjustment is implied.</p>
 <h3>Charts</h3><p>Performance compares original levels rebased to 100 on the first paired month. A yield index tracks relative yield levels and does not measure investment returns. Rolling correlation uses 12 consecutive paired months. Scatter shows the actual inputs to the matrix, including when Spearman ranks them.</p>
 <h3>Dhaka exchange</h3><p>Daily data from <a href="https://doi.org/10.7910/DVN/XIFYT1" target="_blank">Sunny, MD Abu Sayed, Harvard Dataverse</a> are combined by trading code with <a href="https://github.com/nifty1303/dse-data" target="_blank">DSE Data</a> from 30 September 2024. All 52,920 overlapping closes matched within 0.01. Dates on days 1–12 in the earlier archive show day/month ambiguity and are excluded. Duplicates are collapsed, conflicting closes excluded and the last positive retained quote per month used. Some quotes are stale. Check splits, price floors, dividends, suspensions and large jumps before publication. The series are unadjusted.</p>
 <p>Trading codes can change. The 360 stocks are sector-classified codes. Funds, debt and unclassified codes appear separately. A code is not proof of issuer identity, a merger or margin eligibility. The <a href="${SECTOR_PAGE}" target="_blank" rel="noopener noreferrer">sector file</a> is a snapshot. DSEX and DS30 use the last available monthly <b>open</b> field from <a href="https://github.com/o-rnob/Knightbase-DB" target="_blank">KnightBase</a> through July 2026 because its close fields were blank. Use these as proxies. DSES uses the older archive.</p>
 <h3>Rates, currencies and global prices</h3><p>Bangladesh Bank reports supply monthly weighted average Treasury yields and policy rates. Later reports take precedence for repeated months, including the June 2026 five-year yield. Missing auctions stay blank. From January 2026, selected reissued 15- and 20-year bonds are classified by remaining maturity. DSE debt series are quoted prices.</p>
 <p>World Bank Pink Sheet prices are international USD benchmarks. Local jewellery and pump prices can differ. DSE stocks use taka. BIS FX is the monthly average per USD, including historical back-series where available. Bangladesh macro series come from the World Bank Global Economic Monitor. SA means seasonally adjusted. FRED daily market indices use the last available value each month. Monthly averages and closing quotes have different timing, and macro data may be revised.</p>
 <h3>Reproducibility</h3><p>The snapshot stops at November 2026 or the last available complete month for each series. Verify individual end dates in the library. CSV exports include the paired inputs and full precision coefficients. The source links and catalog open publisher pages. Select an asset name for verification instructions. The CSV buttons download the monthly series used here. Upstream datasets may change. The all-pairs ZIP reports Pearson correlations of monthly changes over each pair’s full history and over December 2021 through November 2026. Blanks indicate fewer than six paired changes or constant values. Check original licensing before redistributing data.</p></section>`
}

function show(title,body,wide=false){
 modal.className=wide?'wide':''
 modal.innerHTML=`<div class="heading"><h2>${title}</h2>${btn('close',ico('close',20),'icon','Close')}</div>`+body
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
let pickIndex=-1
function manage(index=-1){
 pickIndex=index;draft=[...list]
 show(index===-1?'Edit assets':'Select asset',`<div id="basket"></div>${finder("edit")}<div id="options"></div><div class="dialogFoot">${btn('reset',ico('reset')+'Reset','bare')} ${btn('apply','Apply selection','primary')}</div>`,true)
 $('#editquery').oninput=$('#editCategory').onchange=options;options()
}
function options(){
 $('#basket').innerHTML=draft.map(k=>btn('toggle:'+k,label(k)+ico('close',13),'chip')).join('')+`<span>${draft.length} / 12</span>`
 $('#options').innerHTML=filtered('edit').map(k=>`<button class="option ${draft.includes(k)?'on':''}" data-do="toggle:${k}">${token(k)}<span>${DB[k].name}<small>${k} · ${DB[k].group}</small></span><small>${meta[k].first} – ${meta[k].last}</small>${ico(draft.includes(k)?'check':'add')}</button>`).join('')||'<p>No matching series</p>'
 modal.querySelector('[data-do="apply"]').disabled=draft.length<2
}
function save(name,rows){
 let csv=rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
 let a=document.createElement('a');a.download='delta-'+name+'.csv';a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function paired(){
 let [a,b]=pair,{dates,x,y,r,n}=compute(a,b)
 save(a+'-'+b,[['month',a+' level',b+' level',a+' '+mode+' '+unit(a),b+' '+mode+' '+unit(b),'method','coefficient','n','window_start','window_end'],...dates.map((d,i)=>[d,DB[a].values[d],DB[b].values[d],x[i],y[i],method,r,n,from,to])])
}
function exportDialog(){
 show('Export data',`<p>${pretty(from)} – ${pretty(to)} · ${method} · ${mode}</p><div class="exports">${btn('matrixcsv',ico('download')+'Correlations and sample sizes')}${btn('paircsv',ico('download')+label(pair[0])+' × '+label(pair[1])+' · paired data')}${btn('selectedcsv',ico('download')+'Selected assets · monthly levels')}<a href="monthly.csv" download>${ico('download')}Full dataset · ${keys.length} series</a><a href="catalog.csv" download>${ico('download')}Series catalog and source links</a><a href="pairs.zip" download>${ico("download")}All 213,531 pairs · CSV in ZIP</a></div>`)
}
function navigate(){
 modal.close()
 if(location.hash==='#correlations'||view==='correlations')render()
 else location.hash='correlations'
}
document.addEventListener('click',e=>{
 if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();return}
 let el=e.target.closest('[data-do]');if(!el)return
 let [op,a,b]=el.dataset.do.split(':')
 switch(op){
 case 'close':modal.close();break
 case 'period':period=+a;to=end;from=period?date(months(to)-12*period+1):begin;render();break
 case 'dates':
 show('Date range',`<form id="dates"><label>From<input type="month" min="${begin}" max="${end}" name="start" value="${from}" required></label><label>Through<input type="month" min="${begin}" max="${end}" name="stop" value="${to}" required></label><button class="primary">Apply dates</button></form>`)
 $('#dates').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),s=f.get('start'),t=f.get('stop');if(s>t){e.target.stop.setCustomValidity('Choose a later end month');e.target.stop.reportValidity();return}from=s;to=t;period=-1;modal.close();render()}
 $('#dates').oninput=e=>$('#dates').stop.setCustomValidity('')
 break
 case 'pair':pair=[a,b];detail();if(innerWidth<=1010)$('#detail').scrollIntoView({behavior:'smooth',block:'start'});break
 case 'chart':chart=a;detail();break
 case 'manage':manage();break
 case 'pick':manage(+a);break
 case 'reset':draft=[...pref];pickIndex=-1;$('#editquery').value='';$('#editCategory').selectedIndex=0;options();break
 case 'toggle':
 if(pickIndex>=0){
  if(a===pair[1-pickIndex])pair.reverse()
  else{if(!list.includes(a))list[list.indexOf(pair[pickIndex])]=a;pair[pickIndex]=a}
  navigate();break
 }
 if(draft.includes(a))draft=draft.filter(k=>k!==a)
 else if(draft.length<12)draft.push(a)
 else{$('#basket span').innerText='Remove an asset first';break}
 options();break
 case 'apply':if(draft.length>=2){list=[...draft];navigate()}break
 case 'page':libPage+=+a;fillLib();window.scrollTo(0,0);break
 case 'info':{
 let v=DB[a],m=meta[a]
 show(v.name,`<p>${a} · ${v.group} · ${v.unit}</p><p>${pretty(m.first)} – ${pretty(m.last)} · ${m.count} months</p><p>${v.note}</p>${verification(a)}<div class="dialogFoot">${btn('csv:'+a,ico('download')+'CSV')}${btn('use:'+a,list.includes(a)?'View matrix':list.length===12?'Replace last asset':'Add to matrix','primary')}</div>`)
 break}
 case 'use':if(!list.includes(a)){if(list.length===12)list.pop();list.push(a)}pair=[a,list.find(k=>k!==a)];navigate();window.scrollTo(0,0);break
 case 'export':exportDialog();break
 case 'csv':save(a,[['month',a,'unit'],...Object.entries(DB[a].values).map(([d,v])=>[d,v,DB[a].unit])]);break
 case 'paircsv':paired();modal.close();break
 case 'selectedcsv':save('selection',[['month',...list],...range(from,to).filter(d=>list.some(k=>DB[k].values[d]!=null)).map(d=>[d,...list.map(k=>DB[k].values[d])])]);modal.close();break
 case 'matrixcsv':save('correlations',[['asset_a','asset_b','method','measure','start','end','first_paired','last_paired','n','correlation'],...list.flatMap((k,i)=>list.slice(i+1).map(j=>{let {dates,r,n}=compute(k,j);return[k,j,method,mode,from,to,dates[0],dates.at(-1),n,r]}))]);modal.close();break
 }
})
document.addEventListener('change',e=>{
 if(e.target.id==='Method'){method=e.target.value;render()}
 if(e.target.id==='Measure'){mode=e.target.value;render()}
})
window.addEventListener('hashchange',()=>{modal.close();render();window.scrollTo(0,0)})
window.addEventListener('resize',()=>{if($('#chart'))draw()})
render()
