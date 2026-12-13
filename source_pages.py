"""Human-readable source pages. Keep raw download URLs in sources.json for reproducibility."""
from urllib.parse import urlsplit

DSE_VERSION = "0649b5a74069c5ba260e8c2f93950abdc2b14194"
DSE_PAGE = f"https://github.com/nifty1303/dse-data/blob/{DSE_VERSION}/data/"
BB_ARCHIVE = "https://www.bb.org.bd/en/index.php/publication/publictn/3/11"
PINK_SHEET = ("https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/"
              "world-bank-commodities-price-data-the-pink-sheet")


def page_for(filename, file, code):
    """Return a source's public page, label and verification instructions."""
    path = urlsplit(file['url']).path
    if filename == 'new.xlsx':
        return PINK_SHEET, file['title'], 'Open CMO-Historical-Data-Monthly.xlsx in Related. Use Monthly Prices for individual commodities and Monthly Indices for baskets.'
    if filename == 'knight.db':
        return ('https://github.com/o-rnob/Knightbase-DB/releases/tag/database', 'KnightBase · Release',
                f'In the release assets, open knightbase.db and check the open column of {code.lower()}_index.')
    if filename == 'dse.tab':
        return ('https://doi.org/10.7910/DVN/XIFYT1', file['title'],
                'In the Files section, find DSE_Data.tab and filter Trading_Code by the ticker.')
    if filename in ('prices.csv', 'fund.csv'):
        return DSE_PAGE + path.split('/')[-1], file['title'], 'This GitHub revision matches the archived file. Filter the symbol column by ticker.'
    if path.startswith('/api/v1/data/WS_XRU/'):
        key = path.split('/')[-1]
        return ('https://data.bis.org/topics/XRU/BIS%2CWS_XRU%2C1.0/' + key, file['title'],
                f'BIS series {key} gives the monthly average in domestic currency per US dollar.')
    if '/country/BGD/series/' in path:
        key = path.split('/series/')[1].split('/')[0]
        return ('https://databank.worldbank.org/source/global-economic-monitor',
                file['title'], f'Select Bangladesh and series {key} in DataBank. Choose monthly periods under Time.')
    if filename in ('fred2', 'us.csv', 'global.csv'):
        return ('https://fred.stlouisfed.org/series/' + code, 'FRED · ' + code,
                'Check the series ID, units and frequency on FRED. Use Download for the original observations.')
    if filename.endswith('.pdf'):
        return (BB_ARCHIVE, 'Bangladesh Bank · Archive',
                'Open Major Economic Indicators and find Financial Sector Prices. Check the dates and PDF pages in the asset details.')
    raise ValueError(f'No verification page defined for {filename}')


def source_pages(files, data):
    """Resolve grouped API responses by series and collapse issues sharing one archive."""
    pages = {}
    for code, series in data.items():
        refs = {}
        for filename in series['src']:
            file = files[filename]
            page, title, help_text = page_for(filename, file, code)
            ref = refs.setdefault(page, dict(url=page, title=title, guide=help_text))
            if filename.endswith('.pdf'):
                issue = file['title'].split(' · ')[-1]
                page_number = file['url'].split('#page=')[-1]
                ref.setdefault('issues', []).append(f'{issue} (p. {page_number})')
        pages[code] = list(refs.values())
    return pages
