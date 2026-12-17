WITH forecast AS (
    SELECT iso3, 100 * EXP(SUM(LN(1 + growth / 100))) AS idx_forecast
    FROM imf_growth
    WHERE edition = '2019-10' AND year BETWEEN 2020 AND 2024
    GROUP BY iso3
    HAVING COUNT(*) = 5
),
gaps AS (
    SELECT
        c.iso3,
        c.name_en,
        d.idx_forecast,
        g.idx                                                AS idx_actual,
        (g.idx / d.idx_forecast - 1) * 100                     AS gap,
        ROW_NUMBER() OVER (ORDER BY g.idx / d.idx_forecast DESC) AS from_top,
        ROW_NUMBER() OVER (ORDER BY g.idx / d.idx_forecast)      AS from_bottom,
        COUNT(*)     OVER ()                                   AS total
    FROM forecast AS d
    JOIN gdp_index AS g ON g.iso3 = d.iso3 AND g.year = 2024
    JOIN country   AS c ON c.iso3 = d.iso3
    WHERE c.is_small = 0
)
SELECT
    from_top                  AS rank,
    total                     AS out_of,
    name_en                  AS country,
    ROUND(idx_forecast, 1)     AS forecast_2024,
    ROUND(idx_actual, 1)    AS actual_2024,
    ROUND(gap, 1)            AS gap_pct
FROM gaps
WHERE from_top <= 5 OR from_bottom <= 5 OR iso3 = 'VNM'
ORDER BY from_top;
