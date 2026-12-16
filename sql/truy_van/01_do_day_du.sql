WITH khung AS (
    SELECT c.iso3, y.year
    FROM country AS c
    CROSS JOIN (SELECT DISTINCT year FROM indicator) AS y
)
SELECT
    k.year                                                                      AS nam,
    COUNT(*)                                                                    AS so_nuoc,
    SUM(i.gdp_growth IS NULL)                                                   AS thieu_tang_truong,
    SUM(i.inflation IS NULL)                                                    AS thieu_lam_phat,
    ROUND(100.0 * AVG(i.gdp_growth IS NOT NULL AND i.inflation IS NOT NULL), 1) AS pct_du_ca_hai
FROM khung AS k
LEFT JOIN indicator AS i ON i.iso3 = k.iso3 AND i.year = k.year
GROUP BY k.year
ORDER BY k.year;
