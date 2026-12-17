WITH shock AS (
    SELECT
        iso3,
        MAX(CASE WHEN year = 2020 THEN gdp_growth END)
        - (EXP(SUM(CASE WHEN year <= 2019 THEN LN(1 + gdp_growth / 100) END) / 3) - 1) * 100 AS shock
    FROM indicator
    WHERE year BETWEEN 2017 AND 2020
    GROUP BY iso3
    HAVING COUNT(gdp_growth) = 4
),
recovery AS (
    SELECT iso3, COALESCE(MIN(CASE WHEN idx >= 100 THEN year END) - 2020, 6) AS years
    FROM gdp_index
    WHERE year >= 2020
    GROUP BY iso3
    HAVING MAX(year) = 2025
),
forecast AS (
    SELECT iso3, 100 * EXP(SUM(LN(1 + growth / 100))) AS idx
    FROM imf_growth
    WHERE edition = '2019-10'
    GROUP BY iso3
    HAVING COUNT(*) = 5
),
base AS (
    SELECT
        s.iso3,
        ROUND(s.shock, 9)                  AS v1,
        -h.years                           AS v2,
        ROUND(g.idx / d.idx, 11)            AS v3,
        -ROUND(p.idx, 9)                    AS v4
    FROM shock AS s
    JOIN recovery    AS h USING (iso3)
    JOIN forecast      AS d USING (iso3)
    JOIN gdp_index   AS g ON g.iso3 = s.iso3 AND g.year = 2024
    JOIN price_index AS p ON p.iso3 = s.iso3 AND p.year = 2025
),
score AS (
    SELECT
        iso3,
        (RANK() OVER (ORDER BY v1) + (COUNT(*) OVER (PARTITION BY v1) - 1) / 2.0 - 0.5) * 100 / COUNT(*) OVER () AS shock_resistance,
        (RANK() OVER (ORDER BY v2) + (COUNT(*) OVER (PARTITION BY v2) - 1) / 2.0 - 0.5) * 100 / COUNT(*) OVER () AS recovery,
        (RANK() OVER (ORDER BY v3) + (COUNT(*) OVER (PARTITION BY v3) - 1) / 2.0 - 0.5) * 100 / COUNT(*) OVER () AS catch_up,
        (RANK() OVER (ORDER BY v4) + (COUNT(*) OVER (PARTITION BY v4) - 1) / 2.0 - 0.5) * 100 / COUNT(*) OVER () AS price_stability
    FROM base
),
ranked AS (
    SELECT
        *,
        (shock_resistance + recovery + catch_up + price_stability) / 4                             AS score,
        RANK() OVER (ORDER BY ROUND(shock_resistance + recovery + catch_up + price_stability, 8) DESC) AS rank
    FROM score
)
SELECT
    x.rank,
    c.name_en              AS country,
    CAST(ROUND(x.shock_resistance) AS INTEGER)    AS shock_resistance,
    CAST(ROUND(x.recovery)  AS INTEGER)    AS recovery,
    CAST(ROUND(x.catch_up)   AS INTEGER)    AS forecast_catch_up,
    CAST(ROUND(x.price_stability)   AS INTEGER)    AS price_stability,
    ROUND(x.score, 1)                       AS resilience_score
FROM ranked AS x
JOIN country AS c USING (iso3)
WHERE c.is_asean = 1
ORDER BY x.rank;
