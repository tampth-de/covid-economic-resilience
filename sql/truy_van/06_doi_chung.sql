WITH truoc AS (
    SELECT f.iso3, (EXP(SUM(LN(1 + a.growth / 100)) - SUM(LN(1 + f.growth / 100))) - 1) * 100 AS gap
    FROM imf_growth AS f
    JOIN imf_growth AS a ON a.iso3 = f.iso3 AND a.year = f.year AND a.edition = '2026-10'
    WHERE f.edition = '2014-10' AND f.year BETWEEN 2015 AND 2019
    GROUP BY f.iso3
    HAVING COUNT(*) = 5
),
sau AS (
    SELECT f.iso3, (EXP(SUM(LN(1 + i.gdp_growth / 100)) - SUM(LN(1 + f.growth / 100))) - 1) * 100 AS gap
    FROM imf_growth AS f
    JOIN indicator AS i ON i.iso3 = f.iso3 AND i.year = f.year AND i.gdp_growth IS NOT NULL
    WHERE f.edition = '2019-10' AND f.year BETWEEN 2020 AND 2024
    GROUP BY f.iso3
    HAVING COUNT(*) = 5
),
gop AS (
    SELECT '2015–2019, không có đại dịch' AS giai_doan, t.iso3, t.gap
    FROM truoc AS t JOIN sau USING (iso3) JOIN country AS c USING (iso3) WHERE c.is_small = 0
    UNION ALL
    SELECT '2020–2024, có COVID', s.iso3, s.gap
    FROM sau AS s JOIN truoc USING (iso3) JOIN country AS c USING (iso3) WHERE c.is_small = 0
),
xep AS (
    SELECT
        giai_doan, gap,
        ROW_NUMBER() OVER (PARTITION BY giai_doan ORDER BY gap) AS rn,
        COUNT(*)     OVER (PARTITION BY giai_doan)              AS n
    FROM gop
)
SELECT
    giai_doan,
    MAX(n)                                                                 AS so_nuoc,
    ROUND(AVG(CASE WHEN rn IN ((n + 1) / 2, (n + 2) / 2) THEN gap END), 1) AS lech_trung_vi_pct,
    ROUND(100.0 * AVG(gap < 0), 1)                                         AS pct_nuoc_thap_hon_du_bao
FROM xep
GROUP BY giai_doan
ORDER BY giai_doan;
