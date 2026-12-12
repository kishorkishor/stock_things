"""Independently verify website calculations and produce the all-pairs monthly study."""
from pathlib import Path
import numpy as np, pandas as pd, subprocess, json, hashlib
root=Path(__file__).resolve().parent
out=root/'delta'/'dist'
for f,v in json.loads((root/'sources.json').read_text()).items():
    assert hashlib.file_digest((root/'raw'/f).open('rb'),'sha256').hexdigest()==v['sha256'],f
catalog=pd.read_csv(out/'catalog.csv',index_col='code')
x=pd.read_csv(out/'monthly.csv',index_col='month')
x.index=pd.PeriodIndex(x.index,freq='M')
x=x.reindex(pd.period_range(x.index.min(),x.index.max(),freq='M'))
assert (x.count()==catalog.months).all()
assert np.isfinite(x.stack().dropna()).all()
changes=x.pct_change(fill_method=None)*100
rates=catalog.index[catalog.change=='percentage points']
changes[rates]=x[rates].diff()
changes=changes.replace([np.inf,-np.inf],np.nan).round(10)
changes.to_csv(root/'changes.csv',index_label='month')
# Use the website's pure math functions in Node without any browser or network dependencies.
code=(out/'data.js').read_text(encoding='utf8')+'\nconst paths='+(out/'app.js').read_text(encoding='utf8').split('const paths=')[1].split('function render')[0]
code+="""
let output=[]
for (method of ['Spearman','Pearson'])for(mode of ['Levels','Changes'])for(let a of pref)for(let b of pref){
 const {r,n}=compute(a,b)
 output.push({a,b,r,n,mode,method})
}
console.log(JSON.stringify(output))
"""
r=subprocess.run(['node','-'],input=code.encode(),capture_output=True)
if r.returncode:raise ValueError(r.stderr.decode()[-600:])
for q in json.loads(r.stdout):
    a,b=q['a'],q['b']
    t=(x if q['mode']=='Levels' else changes).tail(60)[[a,b]].dropna()
    if q['method']=='Spearman':t=t.rank()
    assert len(t)==q['n'] and abs(t.corr().iloc[0,1]-q['r'])<1e-8,q
print('Independent checks passed for all 256 cells across the four default configurations.')
# A row is retained even if the correlation cannot be computed.
def pairs(frame):
    use=frame.notna().to_numpy(dtype='int32')
    counts=use.T@use
    i,j=np.triu_indices(frame.shape[1],1)
    corr=frame.corr(min_periods=6).values
    return pd.DataFrame(dict(asset_a=frame.columns[i],asset_b=frame.columns[j],paired_months=counts[i,j],pearson_r=corr[i,j]))
a=pairs(changes)
print('All pairs',len(a),'valid',a.pearson_r.count(),'60+',a.pearson_r[a.paired_months>=60].count())
b=pairs(changes.tail(60))
print('5 year pairs',b.pearson_r.count())
a['n_Dec2021_Nov2026']=b.paired_months
a['r_Dec2021_Nov2026']=b.pearson_r
a.to_csv(out/'pairs.zip',index=False,compression={'method':'zip','archive_name':'all_pairs.csv'})
print(a[(a.asset_a.isin(['GOLD','DSEX','BRACBANK'])) & (a.asset_b.isin(['GOLD','SILVER','BRACBANK','GP','BD10Y']))].to_string(index=False))
print('Verified sources',len(json.loads((root/'sources.json').read_text())))

