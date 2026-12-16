WITH theo_nam AS (
    SELECT
        g.year,
        COUNT(*)            AS so_nuoc,
        SUM(g.idx >= 100)   AS da_vuot
    FROM gdp_index AS g
    JOIN country AS c USING (iso3)
    WHERE c.is_small = 0 AND g.year >= 2020
    GROUP BY g.year
)
SELECT
    year                                                       AS nam,
    so_nuoc,
    da_vuot,
    ROUND(100.0 * da_vuot / so_nuoc, 1)                        AS pct_vuot,
    da_vuot - LAG(da_vuot) OVER (ORDER BY year)                AS them_so_voi_nam_truoc
FROM theo_nam
ORDER BY year;
