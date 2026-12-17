# COVID Economic Resilience

**Live dashboard: [tampth-de.github.io/covid-economic-resilience](https://tampth-de.github.io/covid-economic-resilience/)**
in English and Vietnamese ([English](https://tampth-de.github.io/covid-economic-resilience/?lang=en) · [Tiếng Việt](https://tampth-de.github.io/covid-economic-resilience/?lang=vi)). One self-contained HTML file that also works offline.

[![Dashboard overview](docs/img/overview.png)](https://tampth-de.github.io/covid-economic-resilience/)

Which economies got back on their feet after COVID-19 and the 2021–2023 inflation surge,
what went along with it, and where does Vietnam stand? 190 countries, 2017–2025, official
sources only.

## Key findings

| Question | Answer |
|---|---|
| Who was hit hardest in 2020? | Growth slowed in 148 of 152 countries. The drop was deeper where tourism matters most (median −9.3 points, against −5.1 where it matters least) and where lockdowns were strict. |
| Who has recovered? | 63% of countries were back above their 2019 GDP in 2021 and 93% in 2025. |
| Was the shortfall against forecasts caused by COVID? | **Not most of it.** Median GDP ended 5.2% below the IMF's pre-pandemic forecast, but it had also ended 3.3% below forecast in 2015–2019, when there was no pandemic. |
| Where does Vietnam stand? | GDP never fell in 2020, and Vietnam is the second closest to its forecast in ASEAN. It went from 6.2% *above* forecast in 2015–2019 to 6.1% *below* in 2020–2024, mainly because of 2020 and 2021. |
| Which sectors drove Vietnam's shortfall? | **Industry, not services.** Against each sector's 2017–2019 pace, industry accounts for 5.5 of the 9.3 points (manufacturing alone 6.0), services 4.0. In Thailand, the Philippines and Malaysia services dominate. Vietnam's two slowest industrial years coincide with its strictest lockdown (Q3 2021) and a fall in exports (2023). |

Cross-country figures use countries with at least 1 million people.

[![Vietnam's shortfall by sector](docs/img/sectors.png)](https://tampth-de.github.io/covid-economic-resilience/?lang=en#khu-vuc)

## So what?

- **Judge recovery against forecasts only after allowing for their optimism.** Without the
  2015–2019 comparison, the loss looks more than twice as large as the extra shortfall that
  the COVID period actually shows (5.2% against about 2 points).
- **For Vietnam, watch industry first.** Industrial production, new orders and exports are the
  early indicators, because that is where growth fell short, not tourism.
- **Tourism-dependent economies need a buffer.** The most dependent third fell 9.3 points in
  2020, close to twice the least dependent third, so reserves or other sources of income matter.

## How it fits together

```
data/du_lieu_suc_bat.xlsx        one workbook: 190 countries, sources, notes, known gaps
        │
        ├── analysis/resilience.py     measures, score, regression (pandas, numpy)
        │       ├── analysis/analysis.ipynb    the analysis, step by step (also in Vietnamese)
        │       └── dashboard/build.py         builds index.html
        │
        └── data/*.csv  ──►  sql/   the same questions answered in SQL (SQLite)
```

| Folder | What is inside |
|---|---|
| [analysis/](analysis/) | Notebook with charts and conclusions, in [English](analysis/analysis.ipynb) and [Vietnamese](analysis/phan_tich.ipynb), and the module behind it |
| [sql/](sql/) | Schema, [11 queries](sql/queries) and their results in [English](sql/results.md) and [Vietnamese](sql/ket_qua.md): recursive CTEs, window functions, medians, percentile ranks |
| [dashboard/](dashboard/) | Vanilla JavaScript source, hand-written SVG charts and a WebGL globe, with an English/Vietnamese switch. No libraries |
| [tests/](tests/) | Checks that SQL and pandas give the same score and sector breakdown for every country |

## Problems worth noting

- **A forecast gap is not a COVID effect.** IMF forecasts tend to be optimistic. Running the
  same calculation on the October 2014 forecast for 2015–2019 works as a placebo test, and
  it removes most of what first looked like a pandemic loss
  ([query](sql/queries/06_placebo.sql)).
- **A metric that rewarded hyperinflation.** Price stability was first measured as peak
  inflation minus pre-COVID inflation. Venezuela came out on top, because its inflation had
  been even higher before. It is now the total rise in consumer prices since 2019.
- **A weak baseline.** Extending 2017–2019 growth made fast growers look like failures.
  Replacing it with the IMF forecast of October 2019 changed the sign for 40 of 146 countries.
- **Errors in the starting spreadsheet.** The two Congos had their figures swapped in 14
  columns, a USD column held percentages, and 13 countries had the wrong flag. Every figure
  was collected again from official sources. Gaps were left empty, never estimated.

## Resilience score

The average of four percentile ranks: the 2020 shock, years needed to regain 2019 GDP, GDP
in 2024 against the IMF forecast of October 2019, and the rise in consumer prices since 2019.

It is a summary built for this project, not an official index, and it is sensitive to its
parts: Vietnam ranks 26th of 172, but anywhere from 13th to 47th when one part is dropped.

## Run it

The SQL part needs only Python 3.10 or later:

```
python sql/run.py          all queries, written to results.md and ket_qua.md
python sql/run.py 6        one query
python sql/run.py 6 --vi   one query, in Vietnamese
```

The notebook, the dashboard build and the tests need a few packages:

```
pip install -r requirements.txt
python dashboard/build.py
pytest
```

## Limits

- Correlations and regressions here do not show cause.
- The gap against the forecast includes everything since 2020, such as wars and debt crises.
- The October 2019 forecast ends in 2024, so that part stops there. The rest runs to 2025.
- The sector breakdown uses each sector's 2017–2019 pace, because the IMF does not forecast by
  sector. Fast-growing sectors, such as Vietnam's manufacturing at about 11% a year, face a high
  benchmark.
- 2025 figures may still be revised.

## Data sources

| Source | Used for |
|---|---|
| [World Bank](https://data.worldbank.org), update of 11 November 2026 | Most economic and social indicators |
| [IMF World Economic Outlook](https://data.imf.org/en/datasets/IMF.RES:WEO), October 2026 | Public debt, growth in 2015–2024, 2026 outlook |
| [IMF WEO, October 2019](https://www.imf.org/en/Publications/WEO/weo-database/2019/October) and [historical forecasts](https://www.imf.org/external/pubs/ft/weo/data/WEOhistorical.xlsx) | Pre-pandemic forecast and the placebo test |
| [UN National Accounts](https://unstats.un.org/unsd/snaama) | Gaps in World Bank data, only where the two sources agree |
| [Oxford COVID-19 Government Response Tracker](https://github.com/OxCGRT/covid-policy-dataset), [WHO](https://data.who.int/dashboards/covid19), [Our World in Data](https://ourworldindata.org/covid-vaccinations) | Lockdown strictness, deaths, vaccination |
| [Transparency International](https://www.transparency.org/en/cpi/2025), [Worldwide Governance Indicators](https://www.worldbank.org/en/publication/worldwide-governance-indicators), [CIA World Factbook](https://www.cia.gov/the-world-factbook/) | Governance and political system |
| [World Bank value added by sector](https://data.worldbank.org/indicator/NV.IND.TOTL.KD), constant 2015 USD | Breakdown of the shortfall by sector |
| [Natural Earth](https://www.naturalearthdata.com) | Borders, Vietnam point-of-view edition |

The `Nguon` sheet of the workbook lists the source, series code and link for every column.
The raw downloads and the collection scripts are not in this repository. Each dataset stays
under its publisher's terms.
