WITH by_year AS (
    SELECT
        g.year,
        COUNT(*)            AS countries,
        SUM(g.idx >= 100)   AS above
    FROM gdp_index AS g
    JOIN country AS c USING (iso3)
    WHERE c.is_small = 0 AND g.year >= 2020
    GROUP BY g.year
)
SELECT
    year                                                       AS year,
    countries,
    above,
    ROUND(100.0 * above / countries, 1)                        AS pct_above,
    above - LAG(above) OVER (ORDER BY year)                AS change_from_previous_year
FROM by_year
ORDER BY year;
