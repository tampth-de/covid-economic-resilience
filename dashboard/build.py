import base64
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT / "analysis"))
import resilience

YEARS = range(2017, 2026)
SCRIPTS = ["charts.js", "globe.js", "overview.js", "pages.js"]
MEASURES = {
    "pre": "growth_before", "shock": "shock", "yrs": "years_to_recover", "gap": "gap", "gap3": "gap_trend",
    "plc": "gap_before", "i25": "gdp_2025", "infpre": "inflation_before", "infpk": "inflation_peak",
    "cum": "price_rise", "s1": "score_shock", "s2": "score_recovery", "s3": "score_forecast", "s4": "score_prices",
    "score": "score", "rank": "rank",
}
FACTORS = {"tour": "tourism", "strg": "stringency", "dth": "deaths", "vac": "vaccinated"}
REGRESSION_KEYS = {
    "tourism": "tour", "stringency": "strg", "old": "old", "log_income": "lgdp", "debt": "debt",
    "effectiveness": "ge", "trade": "trade", "resource_led": "res",
}


def read(path):
    return (HERE / path).read_text(encoding="utf-8")


def encode(path):
    return base64.b64encode((HERE / path).read_bytes()).decode()


def short(value, digits=5):
    if value is None or pd.isna(value):
        return None
    value = float(value)
    if value == 0:
        return 0
    value = round(value, digits - 1 - int(np.floor(np.log10(abs(value)))))
    return int(value) if value == int(value) else round(value, 6)


def country_rows(d, labels):
    latest = d["data"].drop_duplicates("iso3", keep="last").set_index("iso3")
    rows = []
    for iso3, c in d["country"].iterrows():
        x = latest.loc[iso3]
        rows.append([
            iso3, c["name_vi"], c["name_en"], labels["continent"][c["continent"]], labels["region"][c["region"]],
            labels["income"][c["income_group"]], labels["political"][x["Political System"]],
            labels["situation"][x["Political/social situation"]], labels["strategy"][x["National development strategy"]],
            labels["climate"][x["Climate Zone"]], int(c["is_small"]), int(c["is_asean"]),
        ])
    return rows


def indicator_series(d, indicators, codes):
    series = {}
    for item in indicators:
        source = d["social"] if item["table"] == "social" else d["data"]
        table = resilience.by_year(source, item["column"]).reindex(index=codes, columns=YEARS)
        series[item["key"]] = [short(v) for v in table.to_numpy().ravel()]
    return series


def dashboard_data():
    d = resilience.load()
    m = resilience.measures(d)
    f = resilience.factors(d)
    codes = list(d["country"].index)
    labels = json.loads(read("labels.json"))
    old_forecast = resilience.by_year(d["imf"], "forecast_2019").reindex(index=codes, columns=range(2020, 2025))

    regressions = {}
    for outcome in ("shock", "gap"):
        table, r2, n = resilience.regress(m, f, outcome)
        rows = [[REGRESSION_KEYS[k], *(round(float(v), 2) for v in row)] for k, row in zip(table.index, table.to_numpy())]
        regressions[outcome] = {"n": n, "r2": round(r2, 2), "t": rows}

    values = {k: [short(v, 4) for v in m[c].reindex(codes)] for k, c in MEASURES.items()}
    values |= {k: [short(v, 4) for v in d["covid"][c].reindex(codes)] for k, c in FACTORS.items()}
    gaps = resilience.sector_gaps(d)
    values |= {f"sg_{k}": [short(v, 4) for v in gaps[k].reindex(codes)] for k in [*resilience.SECTORS, "total"]}
    growth = resilience.sector_growth(d)
    outlook = d["outlook"].reindex(codes)
    return {
        "Y": list(YEARS),
        "C": country_rows(d, labels),
        "I": [[i[k] for k in ("key", "name", "unit", "decimals", "group", "source", "direction")] for i in labels["indicators"]],
        "X": indicator_series(d, labels["indicators"], codes),
        "A": values,
        "F": {
            "g": [short(v) for v in outlook["GDP growth (%)"]],
            "cpi": [short(v) for v in outlook["CPI Inflation (%)"]],
            "old": [short(v) for v in old_forecast.to_numpy().ravel()],
        },
        "R": regressions,
        "SG": {k: [short(v, 4) for v in growth[k].unstack().reindex(index=codes, columns=YEARS).to_numpy().ravel()] for k in resilience.SECTORS},
        "geo": json.loads(read("assets/map.json")),
        "fl": {c: encode(f"assets/flags/{c}.png") for c in codes},
    }


def font_faces():
    ranges = json.loads(read("assets/fonts/ranges.json"))
    rule = "@font-face{{font-family:'Be Vietnam Pro';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{d}) format('woff2');unicode-range:{r}}}"
    return "".join(
        rule.format(w=w, d=encode(f"assets/fonts/{w}-{s}.woff2"), r=r) for w in (400, 500, 600) for s, r in ranges.items()
    )


def main():
    data = json.dumps(dashboard_data(), ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    parts = {
        "{{style}}": read("src/style.css"),
        "{{fonts}}": font_faces(),
        "{{body}}": read("src/body.html"),
        "{{data}}": data,
        "{{globe}}": read("assets/globe.json"),
        "{{en}}": json.dumps(json.loads(read("en.json")), ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/"),
        "{{script}}": "".join(read(f"src/{name}") for name in SCRIPTS),
    }
    page = read("src/template.html")
    for mark, text in parts.items():
        page = page.replace(mark, text)
    (ROOT / "index.html").write_text(page, encoding="utf-8", newline="\n")
    print(f"index.html: {len(page.encode()) / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
