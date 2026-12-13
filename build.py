"""Rebuild the Delta research snapshot from the files in raw/ with Python, pandas, openpyxl and pypdf."""
import pandas as pd, json, re, sqlite3, pypdf, hashlib, calendar, math
from pathlib import Path
from source_pages import source_pages, page_for
root=Path(__file__).resolve().parent
raw=root/'raw'
out=root/'delta'/'dist'
urls=json.loads((root/'urls.json').read_text())
data={}
files={}
dates=[]
def source(f,title,pg=''):
    if f not in files:
        files[f]=dict(title=title,url=urls[f]+pg,sha256=hashlib.file_digest((raw/f).open('rb'),'sha256').hexdigest())
    return f
def add(k,label,group,unit,values,src,note='',rate=False):
    s={str(d).replace('M','-')[:7]:round(float(v),9) for d,v in values.items() if pd.notna(v) and math.isfinite(float(v)) and str(d).replace('M','-')[:7]<='2026-11'}
    s=dict(sorted(s.items()))
    if len(s)<12 or len(set(s.values()))<2: return
    assert k not in data,k
    assert all(re.fullmatch(r'\d{4}-(0[1-9]|1[0-2])',d) for d in s)
    data[k]=dict(name=label,group=group,unit=unit,src=src,note=note,rate=rate,values=s)
def monthly(t,col):
    t=t.dropna(subset=[col]).sort_values('date')
    return t.groupby(t.date.str[:7])[col].last()
db=sqlite3.connect('file:'+str(raw/'knight.db')+'?mode=ro',uri=True)
kn=source('knight.db','KnightBase · SQLite')
for k,label in [('DSEX','DSE Broad Index'),('DS30','DSE 30 Index')]:
    t=pd.read_sql('select date,open from '+k.lower()+'_index',db)
    t['open']=pd.to_numeric(t.open.str.replace(',',''))
    add(k,label,'DSE indices','points',monthly(t[t.date<'2026-08'],'open'),[kn],'Last available open field each month. KnightBase has no close field values for this index. Excludes partial August 2026. Treat as a proxy.')
wb=source('new.xlsx','World Bank · Pink Sheet')
for sheet,start in [(1,6),(2,9)]:
    x=pd.read_excel(raw/wb,sheet_name=sheet,header=None)
    for i in range(1,x.shape[1]):
        label=' '.join(' '.join(str(v) for v in x.iloc[4:start if sheet==2 else 5,i].dropna()).replace('**','').split())
        unit=str(x.iloc[5,i]).strip('()') if sheet==1 else '2010=100'
        k={1:'CRUDE',2:'BRENT',3:'DUBAI',4:'WTI',7:'GAS',22:'PALM',32:'RICE',37:'WHEAT',54:'COTTON',60:'UREA',64:'COPPER',69:'GOLD',70:'PLAT',71:'SILVER'}.get(i,'WB%02d'%i) if sheet==1 else 'CMI%02d'%i
        label={'BRENT':'Brent crude','WTI':'WTI crude','DUBAI':'Dubai crude'}.get(k,label)
        a=pd.to_numeric(x.iloc[start:,i],errors='coerce')
        add(k,label,'Commodities' if sheet==1 else 'Commodity indices',unit,dict(zip(x.iloc[start:,0],a)),[wb],'World Bank monthly '+('benchmark in nominal US dollars' if sheet==1 and i!=10 else 'index')+'.')
for f in ['bis.csv','INR.csv','CNY.csv','PKR.csv','JPY.csv','GBP.csv','EUR.csv','LKR.csv','MYR.csv','SGD.csv','THB.csv','IDR.csv']:
    if not (raw/f).exists() or not (raw/f).read_bytes().startswith(b'FREQ'):continue
    x=pd.read_csv(raw/f)
    cur=x.CURRENCY.iloc[0]
    add('USD'+cur,'USD / '+cur,'Currencies',cur+' per USD',dict(zip(x.TIME_PERIOD,x.OBS_VALUE)),[source(f,'BIS · '+cur)],'Average units of domestic currency per US dollar over the month.')
for f,label,unit in [('gem','Consumer price index','index'),('CPTOTSAXNZGY','Inflation, year over year','%'),('CPTOTSAXN','CPI, seasonally adjusted','index'),('TOTRESV','Total reserves','USD millions'),('IMPCOV','Reserve import cover','months'),('IPTOTNSKD','Industrial production','constant USD'),('IPTOTSAKD','Industrial production, SA','constant USD'),('DMGSRMRCHNSCD','Merchandise imports','USD millions'),('DXGSRMRCHNSCD','Merchandise exports','USD millions'),('DMGSRMRCHSACD','Merchandise imports, SA','USD millions'),('DXGSRMRCHSACD','Merchandise exports, SA','USD millions'),('DMGSRMRCHNSKD','Real merchandise imports','constant USD millions'),('DMGSRMRCHNSXD','Merchandise import prices','index')]:
    a=json.load((raw/f).open())['source']['data']
    k={'gem':'CPI','CPTOTSAXNZGY':'INFL','TOTRESV':'RESERVES','DMGSRMRCHNSCD':'IMPORTS','DXGSRMRCHNSCD':'EXPORTS'}.get(f,f)
    add(k,label,'BD economy',unit,{v['variable'][-1]['id']:v['value'] for v in a if 'M' in v['variable'][-1]['id']},[source(f,'World Bank · GEM')],'Bangladesh · '+a[0]['variable'][1]['id']+'. SA means seasonally adjusted.',unit=='%')
bonds={}
reports=[]
for y,(f,page,offset,policy,nn) in enumerate([('2021_jun.pdf',8,0,-3,11),('2022_mei.pdf',9,0,-3,12),('2023_alt.pdf',9,0,-3,13),('2024_june.pdf',9,1,-4,13),('2025_june.pdf',9,0,-4,13),('2026_june.pdf',10,1,-4,13),('2026_october.pdf',9,1,-4,5)],2021):
    reports.append(source(f,'BB · '+('Oct 2026' if y==2027 else 'Jun '+str(y)),'#page='+str(page)))
    s=pypdf.PdfReader(raw/f).pages[page-1].extract_text()
    lines=[l.split() for l in s.splitlines() if l.split() and l.split()[0] in calendar.month_name[1:] and len(l.split())>=12 and re.fullmatch(r"[0-9.-]+",l.split()[1])]
    assert len(lines)==nn, (f,lines)
    for m,*a in lines:
        month=list(calendar.month_name).index(m)
        yr=2026 if y==2027 else y-1 if month>6 or (m=='June' and a==lines[0][1:]) else y
        key=f'{yr}-{month:02}'
        row=a[offset:offset+8]+[a[policy],a[-1]]+([a[offset+8]] if y>=2025 else ['---'])+(a[-3:-1] if y>=2024 else ['---','---'])
        bonds[key]=[float(v) if re.fullmatch(r'\d+\.\d+',v) else None for v in row]
assert len(bonds)==76
for i,(k,label) in enumerate([('BD91D','91-day Treasury bill'),('BD182D','182-day Treasury bill'),('BD364D','364-day Treasury bill')]+[('BD'+str(n)+'Y',str(n)+'-year Treasury bond') for n in [2,5,10,15,20]]+[('REPO','Policy repo rate'),('CALL','Call money rate'),('FRTB','3-year floating rate Treasury bond'),('SLF','Standing lending facility'),('SDF','Standing deposit facility')]):
    add(k,'BD '+label,'BD yields & rates','%',{d:v[i] for d,v in bonds.items()},reports[4 if i==10 else 3 if i>=11 else 0:],'Bangladesh Bank monthly '+('weighted average yield. No-auction months are missing.' if i<8 or i==10 else 'interest rate.'),True)
for f in ['fred2','us.csv','global.csv']:
    if f=='global.csv':
        import zipfile
        z=zipfile.ZipFile(raw/f)
        a=pd.concat([pd.read_csv(z.open(s),index_col=0) for s in z.namelist() if s.endswith('.csv')],axis=1).reset_index()
    else:a=pd.read_csv(raw/f)
    a=a.rename(columns={'observation_date':'date'})
    for k in a.columns[1:]:
        label,unit={'CPIAUCSL':('US CPI, SA','index'),'UNRATE':('US unemployment','%'),'INDPRO':('US industrial production','index'),'M2SL':('US M2, SA','USD billions'),'AAA':('US Aaa corporate yield','%'),'BAA':('US Baa corporate yield','%'),'TB3MS':('US 3-month T-bill','%'),'FEDFUNDS':('Federal funds rate','%'),'SP500':('S&P 500','points'),'DJIA':('Dow Jones Industrial Average','points'),'NASDAQCOM':('Nasdaq Composite','points'),'VIXCLS':('CBOE Volatility Index','points'),'DTWEXBGS':('Broad US dollar index','index')}.get(k,('US '+k[2:]+'-year Treasury','%'))
        add(k,label,'Global markets',unit,monthly(a,k),[source(f,'FRED · Series CSV')],'FRED '+k+' · '+('last available value each month.' if f=='global.csv' else 'monthly series.'),unit=='%')

old=source('dse.tab','Harvard Dataverse · DSE')
new=source('prices.csv','DSE Data · Daily prices')
source('fund.csv','DSE Data · Sectors')
x=pd.read_csv(raw/old,sep='\t',usecols=['Trading_Code','Date','Close']).rename(columns={'Trading_Code':'code','Date':'date','Close':'value'})
x.code=x.code.str.strip()
z=pd.read_csv(raw/new,usecols=['date','symbol','close']).rename(columns={'symbol':'code','close':'value'})
fund=pd.read_csv(raw/'fund.csv').drop_duplicates('symbol').set_index('symbol').sector.to_dict()
overlap=x.merge(z,on=['date','code'])
print('DSE overlap',len(overlap),'differences > 0.01',sum(abs(overlap.value_x-overlap.value_y)>.01))
x=x[(x.date.str[8:]>'12') & (x.date<'2024-09-30') & (x.value>0)]
x=x.drop_duplicates().drop_duplicates(['code','date'],keep=False)
z=z[(z.date<'2026-12') & (z.value>0)].drop_duplicates().drop_duplicates(['code','date'],keep=False)
a=pd.concat([x.assign(src=old),z.assign(src=new)]).sort_values('date')
a=a[~a.code.isin(['DSEX','DS30'])].copy()
a['month']=a.date.str[:7]
a=a.drop_duplicates(['code','month'],keep='last')
names={'GP':'Grameenphone','SQURPHARMA':'Square Pharmaceuticals','BRACBANK':'BRAC Bank','BATBC':'British American Tobacco Bangladesh','BXPHARMA':'Beximco Pharmaceuticals','ROBI':'Robi Axiata','CITYBANK':'City Bank','BEXIMCO':'Bangladesh Export Import Company','ISLAMIBANK':'Islami Bank Bangladesh','EBL':'Eastern Bank','RENATA':'Renata','MARICO':'Marico Bangladesh','WALTONHIL':'Walton Hi-Tech Industries','BERGERPBL':'Berger Paints Bangladesh','TITASGAS':'Titas Gas','DUTCHBANGL':'Dutch-Bangla Bank','DSES':'DSE Shariah Index','UPGDCL':'United Power Generation & Distribution','POWERGRID':'Power Grid Bangladesh','LHB':'LafargeHolcim Bangladesh','LHBL':'LafargeHolcim Bangladesh','BSRMSTEEL':'BSRM Steels','ACI':'Advanced Chemical Industries','BEXGSUKUK':'Beximco Green Sukuk','BSC':'Bangladesh Shipping Corporation','OLYMPIC':'Olympic Industries','IDLC':'IDLC Finance','JAMUNAOIL':'Jamuna Oil','MJLBD':'MJL Bangladesh','PUBALIBANK':'Pubali Bank','BANKASIA':'Bank Asia'}
for k,t in a.groupby('code'):
    sector=fund.get(k,'')
    group='DSE indices' if k=='DSES' else 'DSE debt' if sector in ['Corporate Bond','Debenture'] or 'BOND' in k else 'DSE funds' if sector=='Mutual Funds' else 'DSE stocks' if sector else 'Other DSE codes'
    add(k,names.get(k,k),group,'points' if k=='DSES' else 'BDT',dict(zip(t.month,t.value)),list(t.src.unique()),(sector+' · ' if sector else '')+'Last retained close. No adjustment for dividends or splits. Historical codes are separate.')
a[a.code.isin(data)].to_csv(root/'dse_monthly_audit.csv',index=False)
df=pd.DataFrame({k:v['values'] for k,v in data.items()}).sort_index()
df.to_csv(out/'monthly.csv',index_label='month')
pages = source_pages(files, data)
lookup = {}
for code, series in data.items():
    series['pages'] = []
    for ref in pages[code]:
        key = (ref['url'], tuple(ref.get('issues', [])), ref['guide'])
        series['pages'].append(lookup.setdefault(key, len(lookup)))
refs = [None] * len(lookup)
for code, series in data.items():
    for idx, ref in zip(series['pages'], pages[code]):
        refs[idx] = ref
sector_page = page_for('fund.csv', files['fund.csv'], '')[0]
pd.DataFrame([dict(code=k,**{p:v[p] for p in ['name','group','unit','note']},change='percentage points' if v['rate'] else '%',first=min(v['values']),last=max(v['values']),months=len(v['values']),sources=' | '.join(ref['url'] for ref in pages[k])) for k,v in data.items()]).to_csv(out/'catalog.csv',index=False)
(out/'data.js').write_text('const DB='+json.dumps(data,separators=(',',':'))+';\nconst SOURCE_PAGES='+json.dumps(refs)+';\nconst SECTOR_PAGE='+json.dumps(sector_page)+';',encoding='utf8')
(root/'sources.json').write_text(json.dumps(files,indent=2))
print(len(data),df.count().sum(),df.index.min(),df.index.max(),pd.Series([v['group'] for v in data.values()]).value_counts())
print(df[['DSEX','BRACBANK','GP','GOLD','SILVER','BRENT','USDBDT','BD10Y']].tail(6))
print('usable months >=60',sum(df.count()>=60),'120+',sum(df.count()>=120))

