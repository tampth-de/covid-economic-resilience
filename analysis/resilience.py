from pathlib import Path

import numpy as np
import pandas as pd

DATA = Path(__file__).resolve().parent.parent / "data"
WORKBOOK = DATA / "du_lieu_suc_bat.xlsx"

GROWTH = "GDP growth (%)"
CPI = "CPI Inflation (%)"
PARTS = ["score_shock", "score_recovery", "score_forecast", "score_prices"]
T_95 = 1.98
SECTORS = ["agriculture", "industry", "manufacturing", "services"]
FACTORS = ["tourism", "stringency", "old", "log_income", "debt", "effectiveness", "trade", "resource_led"]


def load():
    sheets = pd.read_excel(WORKBOOK, sheet_name=["Data", "DuBaoIMF", "YeuToCOVID", "ChiSoBoSung", "NganhKinhTe", "DuBao_2026_IMF"])
    imf = sheets["DuBaoIMF"].set_axis(["iso3", "country", "year", "forecast_2014", "forecast_2019", "actual"], axis=1)
    covid = sheets["YeuToCOVID"].set_axis(["iso3", "country", "tourism", "stringency", "deaths", "vaccinated"], axis=1)
    social = sheets["ChiSoBoSung"].set_axis(["iso3", "country", "year", "old", "internet", "urban", "life"], axis=1)
    sector = sheets["NganhKinhTe"].set_axis(["iso3", "country", "year", *SECTORS], axis=1)
    return {
        "sector": sector,
        "data": sheets["Data"].rename(columns={"ISO3": "iso3", "Years": "year"}),
        "imf": imf,
        "covid": covid.set_index("iso3"),
        "social": social,
        "outlook": sheets["DuBao_2026_IMF"].set_index("ISO3"),
        "country": pd.read_csv(DATA / "country.csv", keep_default_na=False).set_index("iso3"),
    }


def by_year(table, column):
    return table.pivot(index="iso3", columns="year", values=column).astype(float)


def compound(rates, years):
    return (1 + rates.reindex(columns=list(years)) / 100).prod(axis=1, skipna=False)


def index_2019(rates, last=2025):
    index = pd.DataFrame({2019: pd.Series(100.0, index=rates.index)})
    for year in range(2020, last + 1):
        index[year] = index[year - 1] * (1 + rates[year] / 100)
    return index


def years_to_recover(index):
    later = index[range(2020, 2026)]
    first = (later >= 100).idxmax(axis=1) - 2020
    return first.where((later >= 100).any(axis=1), 6).where(later.notna().all(axis=1)).astype(float)


def percentile(series):
    return (series.round(10).rank(method="average") - 0.5) / series.notna().sum() * 100


def measures(d):
    growth = by_year(d["data"], GROWTH)
    prices = by_year(d["data"], CPI)
    old_forecast = by_year(d["imf"], "forecast_2014")
    forecast = by_year(d["imf"], "forecast_2019")
    actual = by_year(d["imf"], "actual")
    index = index_2019(growth)

    m = d["country"][["name_vi", "name_en", "income_group", "is_asean", "is_small"]].copy()
    m["growth_before"] = (compound(growth, range(2017, 2020)) ** (1 / 3) - 1) * 100
    m["shock"] = growth[2020] - m["growth_before"]
    m["years_to_recover"] = years_to_recover(index)
    m["gdp_2024"] = index[2024]
    m["gdp_2025"] = index[2025]
    m["gap"] = (index[2024] / 100 / compound(forecast, range(2020, 2025)) - 1) * 100
    m["gap_before"] = (compound(actual, range(2015, 2020)) / compound(old_forecast, range(2015, 2020)) - 1) * 100
    m["gap_trend"] = (index[2025] / (100 * (1 + m["growth_before"].clip(lower=0) / 100) ** 6) - 1) * 100
    m["inflation_before"] = prices[[2017, 2018, 2019]].mean(axis=1)
    m["inflation_peak"] = prices[[2021, 2022, 2023]].max(axis=1)
    m["price_rise"] = (compound(prices, range(2020, 2026)) - 1) * 100
    return add_score(m)


def add_score(m):
    complete = m[["shock", "years_to_recover", "gap", "price_rise"]].notna().all(axis=1)
    c = m[complete]
    m["score_shock"] = percentile(c["shock"])
    m["score_recovery"] = percentile(-c["years_to_recover"])
    m["score_forecast"] = percentile(c["gap"])
    m["score_prices"] = percentile(-c["price_rise"])
    m["score"] = m[PARTS].mean(axis=1, skipna=False)
    m["rank"] = m["score"].round(8).rank(ascending=False, method="min")
    return m


def rank_without(m, part):
    rest = m[[p for p in PARTS if p != part]].mean(axis=1, skipna=False)
    return rest.round(8).rank(ascending=False, method="min")


def factors(d):
    base = d["data"][d["data"]["year"] == 2019].set_index("iso3")
    old = by_year(d["social"], "old")[2019]
    led = d["data"].drop_duplicates("iso3").set_index("iso3")["National development strategy"]
    return pd.DataFrame({
        "tourism": d["covid"]["tourism"],
        "stringency": d["covid"]["stringency"],
        "old": old,
        "log_income": np.log(base["GDP per capita (USD)"].astype(float)),
        "debt": base["Government debt/GDP (%)"].astype(float),
        "effectiveness": base["Government Effectiveness (Governance estimate)"].astype(float),
        "trade": base["Trade (% of GDP)"].astype(float),
        "resource_led": (led == "Resource-driven Growth").astype(float),
    })


def regress(m, f, outcome):
    sample = m[(m["is_small"] == 0) & m["score"].notna()]
    table = sample[[outcome]].join(f[FACTORS]).dropna()
    table = table.clip(table.quantile(0.01), table.quantile(0.99), axis=1)
    z = (table - table.mean()) / table.std()
    x = np.column_stack([np.ones(len(z)), z[FACTORS]])
    y = z[outcome].to_numpy()
    inverse = np.linalg.inv(x.T @ x)
    coef = inverse @ x.T @ y
    residual = y - x @ coef
    leverage = np.einsum("ij,jk,ik->i", x, inverse, x)
    weight = (residual / (1 - leverage)) ** 2
    error = np.sqrt(np.diag(inverse @ (x.T * weight) @ x @ inverse))
    result = pd.DataFrame({"coef": coef, "low": coef - T_95 * error, "high": coef + T_95 * error}, index=["const", *FACTORS])
    return result.loc[FACTORS], 1 - residual @ residual / (y @ y), len(z)


def sector_growth(d):
    value = d["sector"].set_index(["iso3", "year"])[SECTORS]
    return (value / value.groupby(level=0).shift() - 1) * 100


def sector_gaps(d):
    value = d["sector"].pivot(index="iso3", columns="year", values=SECTORS)
    rows = {}
    for iso3, row in value.iterrows():
        level = row.unstack(0)
        main = level[["agriculture", "industry", "services"]]
        if main.loc[[2016, 2019, 2024]].isna().any().any():
            continue
        pace = (level.loc[2019] / level.loc[2016]) ** (1 / 3)
        trend = level.loc[2019] * pace ** 5
        base = trend[["agriculture", "industry", "services"]].sum()
        rows[iso3] = (level.loc[2024] - trend) / base * 100
    gaps = pd.DataFrame(rows).T[SECTORS]
    gaps["total"] = gaps[["agriculture", "industry", "services"]].sum(axis=1)
    return gaps
