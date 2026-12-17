WITH before AS (
    SELECT f.iso3, (EXP(SUM(LN(1 + a.growth / 100)) - SUM(LN(1 + f.growth / 100))) - 1) * 100 AS gap
    FROM imf_growth AS f
    JOIN imf_growth AS a ON a.iso3 = f.iso3 AND a.year = f.year AND a.edition = '2026-10'
    WHERE f.edition = '2014-10' AND f.year BETWEEN 2015 AND 2019
    GROUP BY f.iso3
    HAVING COUNT(*) = 5
),
after AS (
    SELECT f.iso3, (EXP(SUM(LN(1 + i.gdp_growth / 100)) - SUM(LN(1 + f.growth / 100))) - 1) * 100 AS gap
    FROM imf_growth AS f
    JOIN indicator AS i ON i.iso3 = f.iso3 AND i.year = f.year AND i.gdp_growth IS NOT NULL
    WHERE f.edition = '2019-10' AND f.year BETWEEN 2020 AND 2024
    GROUP BY f.iso3
    HAVING COUNT(*) = 5
),
combined AS (
    SELECT '2015–2019, no pandemic' AS period, t.iso3, t.gap
    FROM before AS t JOIN after USING (iso3) JOIN country AS c USING (iso3) WHERE c.is_small = 0
    UNION ALL
    SELECT '2020–2024, with COVID', s.iso3, s.gap
    FROM after AS s JOIN before USING (iso3) JOIN country AS c USING (iso3) WHERE c.is_small = 0
),
ranked AS (
    SELECT
        period, gap,
        ROW_NUMBER() OVER (PARTITION BY period ORDER BY gap) AS rn,
        COUNT(*)     OVER (PARTITION BY period)              AS n
    FROM combined
)
SELECT
    period,
    MAX(n)                                                                 AS countries,
    ROUND(AVG(CASE WHEN rn IN ((n + 1) / 2, (n + 2) / 2) THEN gap END), 1) AS median_gap_pct,
    ROUND(100.0 * AVG(gap < 0), 1)                                         AS pct_below_forecast
FROM ranked
GROUP BY period
ORDER BY period;
