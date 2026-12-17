WITH log_gap AS (
    SELECT
        f.iso3,
        f.edition,
        (EXP(SUM(LN(1 + COALESCE(CASE WHEN f.edition = '2019-10' THEN i.gdp_growth END, a.growth) / 100))
             - SUM(LN(1 + f.growth / 100))) - 1) * 100 AS gap
    FROM imf_growth AS f
    JOIN imf_growth AS a ON a.iso3 = f.iso3 AND a.year = f.year AND a.edition = '2026-10'
    LEFT JOIN indicator AS i ON i.iso3 = f.iso3 AND i.year = f.year
    WHERE f.edition IN ('2014-10', '2019-10')
    GROUP BY f.iso3, f.edition
    HAVING COUNT(*) = 5
),
pivoted AS (
    SELECT
        iso3,
        MAX(CASE WHEN edition = '2014-10' THEN gap END) AS g_2015_2019,
        MAX(CASE WHEN edition = '2019-10' THEN gap END) AS g_2020_2024
    FROM log_gap
    GROUP BY iso3
)
SELECT
    RANK() OVER (ORDER BY x.g_2020_2024 DESC)   AS rank,
    c.name_en                                   AS country,
    ROUND(x.g_2015_2019, 1)                     AS gap_2015_2019,
    ROUND(x.g_2020_2024, 1)                     AS gap_2020_2024,
    ROUND(x.g_2020_2024 - x.g_2015_2019, 1)     AS change
FROM pivoted AS x
JOIN country AS c USING (iso3)
WHERE c.is_asean = 1
ORDER BY rank;
