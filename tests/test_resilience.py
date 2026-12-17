import sqlite3
import sys
from pathlib import Path

import pandas as pd
import pytest

ROOT = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(ROOT / "analysis"), str(ROOT / "sql")]
import run
import resilience


@pytest.fixture(scope="session")
def sources():
    return resilience.load()


@pytest.fixture(scope="session")
def measures(sources):
    return resilience.measures(sources)


@pytest.fixture(scope="session")
def con():
    connection = sqlite3.connect(":memory:")
    run.build(connection)
    return connection


def test_one_row_per_country_and_year(sources):
    assert not sources["data"].duplicated(["iso3", "year"]).any()
    assert sources["data"]["iso3"].nunique() == 190


def test_gdp_index_matches_sql(sources, con):
    sql = pd.read_sql_query("SELECT * FROM gdp_index", con).pivot(index="iso3", columns="year", values="idx")
    index = resilience.index_2019(resilience.by_year(sources["data"], resilience.GROWTH))
    pd.testing.assert_frame_equal(sql, index, check_names=False, check_column_type=False)


def test_price_rise_matches_sql(measures, con):
    sql = pd.read_sql_query("SELECT iso3, idx FROM price_index WHERE year = 2025", con).set_index("iso3")["idx"]
    expected = measures["price_rise"].dropna() + 100
    pd.testing.assert_series_equal(sql.sort_index(), expected.sort_index(), check_names=False)


def test_score_matches_sql_for_every_country(measures, con):
    query = (ROOT / "sql" / "queries" / "10_resilience_score.sql").read_text(encoding="utf-8")
    query = query.replace("WHERE c.is_asean = 1\n", "").replace("x.rank,", "x.iso3, x.rank, x.score AS full_score,", 1)
    sql = pd.read_sql_query(query, con).set_index("iso3").sort_index()
    expected = measures.dropna(subset=["score"]).sort_index()
    assert list(sql.index) == list(expected.index)
    pd.testing.assert_series_equal(sql["full_score"], expected["score"], check_names=False)
    assert (sql["rank"] == expected["rank"]).all()


def test_hyperinflation_is_not_price_stability(measures):
    ranked = measures["price_rise"].dropna().rank(ascending=False)
    assert ranked["VEN"] == 1


@pytest.mark.parametrize("name", run.QUESTIONS)
def test_every_query_returns_rows(name, con):
    assert con.execute((ROOT / "sql" / "queries" / f"{name}.sql").read_text(encoding="utf-8")).fetchall()


def test_sector_shortfall_matches_sql(sources, con):
    query = (ROOT / "sql" / "queries" / "11_sector_shortfall.sql").read_text(encoding="utf-8")
    query = query.replace("WHERE c.is_asean = 1\n", "").replace("ROUND(", "(").replace(", 1)", ")").replace("c.name_en  ", "c.iso3, c.name_en  ", 1)
    sql = pd.read_sql_query(query, con).set_index("iso3").sort_index()
    expected = resilience.sector_gaps(sources).sort_index()
    assert list(sql.index) == list(expected.index)
    for column in ["agriculture", "industry", "manufacturing", "services", "total"]:
        pd.testing.assert_series_equal(sql[column], expected[column], check_names=False, rtol=1e-9)
