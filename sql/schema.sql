PRAGMA foreign_keys = ON;

DROP VIEW  IF EXISTS gdp_index;
DROP VIEW  IF EXISTS price_index;
DROP TABLE IF EXISTS sector_value_added;
DROP TABLE IF EXISTS covid_factor;
DROP TABLE IF EXISTS imf_growth;
DROP TABLE IF EXISTS indicator;
DROP TABLE IF EXISTS country;

CREATE TABLE country (
    iso3          TEXT PRIMARY KEY,
    name_en       TEXT NOT NULL,
    name_vi       TEXT NOT NULL,
    continent     TEXT NOT NULL,
    region        TEXT NOT NULL,
    income_group  TEXT NOT NULL,                              -- phân loại hiện hành của World Bank
    is_asean      INTEGER NOT NULL CHECK (is_asean IN (0, 1)),
    is_small      INTEGER NOT NULL CHECK (is_small IN (0, 1)) -- 1 = dưới 1 triệu dân, thường loại khi so sánh
);

CREATE TABLE indicator (
    iso3            TEXT    NOT NULL REFERENCES country (iso3),
    year            INTEGER NOT NULL,
    gdp_growth      REAL,   -- tăng trưởng GDP thực, %
    inflation       REAL,   -- lạm phát giá tiêu dùng, %
    gdp_usd         REAL,
    gdp_per_capita  REAL,   -- USD
    population      REAL,
    gov_debt        REAL,   -- % GDP
    unemployment    REAL,   -- %
    trade           REAL,   -- % GDP
    fdi             REAL,   -- % GDP
    PRIMARY KEY (iso3, year)
);

CREATE TABLE imf_growth (
    iso3     TEXT    NOT NULL REFERENCES country (iso3),
    year     INTEGER NOT NULL,
    edition  TEXT    NOT NULL CHECK (edition IN ('2014-10', '2019-10', '2026-10')),
    growth   REAL    NOT NULL,
    PRIMARY KEY (iso3, year, edition)
);

CREATE TABLE covid_factor (
    iso3                TEXT PRIMARY KEY REFERENCES country (iso3),
    tourism_share       REAL,  -- thu từ khách quốc tế, % GDP, năm 2019 hoặc gần nhất trước đó
    stringency_2020     REAL,  -- độ chặt giãn cách bình quân 2020, 0–100
    deaths_per_million  REAL,  -- đến hết 2021, số báo cáo cho WHO
    fully_vaccinated    REAL   -- % dân số, đến hết 2021
);

CREATE TABLE sector_value_added (
    iso3            TEXT    NOT NULL REFERENCES country (iso3),
    year            INTEGER NOT NULL,
    sector          TEXT    NOT NULL CHECK (sector IN ('agriculture', 'industry', 'manufacturing', 'services')),
    value_usd_2015  REAL    NOT NULL,  -- giá trị gia tăng, USD giá cố định 2015
    PRIMARY KEY (iso3, year, sector)
);

CREATE INDEX idx_indicator_year ON indicator (year);

CREATE VIEW gdp_index AS
WITH RECURSIVE chain (iso3, year, idx) AS (
    SELECT iso3, 2019, 100.0
    FROM country
    UNION ALL
    SELECT c.iso3, i.year, c.idx * (1 + i.gdp_growth / 100)
    FROM chain AS c
    JOIN indicator AS i ON i.iso3 = c.iso3 AND i.year = c.year + 1
    WHERE i.gdp_growth IS NOT NULL
)
SELECT iso3, year, idx FROM chain;

CREATE VIEW price_index AS
WITH RECURSIVE chain (iso3, year, idx) AS (
    SELECT iso3, 2019, 100.0
    FROM country
    UNION ALL
    SELECT c.iso3, i.year, c.idx * (1 + i.inflation / 100)
    FROM chain AS c
    JOIN indicator AS i ON i.iso3 = c.iso3 AND i.year = c.year + 1
    WHERE i.inflation IS NOT NULL
)
SELECT iso3, year, idx FROM chain;
