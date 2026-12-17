WITH grid AS (
    SELECT c.iso3, y.year
    FROM country AS c
    CROSS JOIN (SELECT DISTINCT year FROM indicator) AS y
)
SELECT
    k.year                                                                      AS year,
    COUNT(*)                                                                    AS countries,
    SUM(i.gdp_growth IS NULL)                                                   AS missing_growth,
    SUM(i.inflation IS NULL)                                                    AS missing_inflation,
    ROUND(100.0 * AVG(i.gdp_growth IS NOT NULL AND i.inflation IS NOT NULL), 1) AS pct_complete
FROM grid AS k
LEFT JOIN indicator AS i ON i.iso3 = k.iso3 AND i.year = k.year
GROUP BY k.year
ORDER BY k.year;
