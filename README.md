# Delta · Bangladesh market research

This folder contains a frozen research snapshot assembled 13 December 2026 in Bangladesh. It covers 654 series and 180,747 non-missing monthly values. November 2026 is the last eligible month. Individual series have different end dates. There is no live connection.

Open [Delta](delta/dist/index.html) in a browser. Select a matrix cell, edit the basket, or search the Data library. Click a dataset name for its notes. Source links under each series open the publisher or repository page. Click an asset name for verification instructions, including report dates and page numbers where applicable. Use the CSV button on the right for the monthly observations.

## Files for the paper

- [Monthly observations](delta/dist/monthly.csv) has one column per series. Empty cells denote missing observations.
- [Codebook](delta/dist/catalog.csv) gives units, source links, coverage and transformation rules.
- [Monthly changes](changes.csv) uses a complete calendar. A price or quantity change is 100 times the ratio of the current to previous month minus 100. Rates are differences in percentage points. Both months must be present.
- [Pairwise correlations](delta/dist/pairs.zip) contains all 213,531 unordered pairs. The first sample uses the full pairwise history and the second uses December 2021 through November 2026. For each, n counts matched monthly changes and r is Pearson's coefficient. A missing coefficient means fewer than six changes or no variation. Of 194,080 calculable full-history correlations, 145,600 have at least 60 matched changes.
- [DSE audit](dse_monthly_audit.csv) preserves the actual stock dates and originating file for every retained monthly quote.
- [Source manifest](sources.json) lists the 40 input files, original URLs and SHA-256 hashes. Original files remain in raw/. The older DSE data are from MD Abu Sayed Sunny, Harvard Dataverse, [DOI 10.7910/DVN/XIFYT1](https://doi.org/10.7910/DVN/XIFYT1). The newer feed and sector snapshots are from [nifty1303/dse-data](https://github.com/nifty1303/dse-data). The two broad market proxies are from [KnightBase](https://github.com/o-rnob/Knightbase-DB). The other providers are Bangladesh Bank, the World Bank, BIS and FRED.

## Interpretation and limits

The DSE categories count trading codes. Renamed, inactive and unclassified codes can appear separately. A merger or margin status cannot be inferred. The old archive contains ambiguous dates and repeated records. Days 1–12 are excluded from that source, conflicting closes are removed, and the latest positive retained quote is used. The newer feed takes over on 30 September 2024. All 52,920 overlapping closes matched within 0.01. This check cannot validate the full archive. The source files include raw daily data through 10 December 2026. Stocks are unadjusted for splits and dividends. Check company actions, thin trading, price floors, and abrupt movements before using estimates in a paper.

The DSEX and DS30 source has empty close fields. Delta uses its last available open field each month through July 2026. DSES uses the older archive. Bangladesh Treasury yields come from the Financial Sector Prices tables in seven Bangladesh Bank reports. Later releases take precedence in overlapping months. No-auction months stay missing. Selected reissued 15- and 20-year bonds changed tenor classification in January 2026. International commodities are USD benchmarks. Differences from local gold shop and retail fuel prices can be substantial. Bangladesh stocks are in BDT. BIS includes some historical back-series.

For research, specify the sample dates and variables before testing. Compare a common sample with the pairwise results, assess influential observations, and account for multiple comparisons. The dashboard is descriptive. Correlation alone cannot establish causality. See Methodology in Delta for additional details.

## Rebuild and verify

Python with pandas 3.0.1, numpy 2.3.5, openpyxl 3.1.5, pypdf 6.21.4 and Node.js 24 were used. Run from this folder with the original raw files in place.

```
python build.py
python verify.py
```

The build writes the website data files and the DSE audit. Verification checks input hashes against the manifest, tests the 256 displayed values across four configurations against pandas, and regenerates the all-pairs archive and changes.csv. Keep the original sources.json separately before rebuilding if changing the input files. The script assumes the downloaded report layouts and frozen cutoffs. Upstream links can change. Check the original providers’ terms before sharing the data outside your project.
