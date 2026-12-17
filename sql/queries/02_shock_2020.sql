WITH shock AS (
    SELECT
        iso3,
        MAX(CASE WHEN year = 2020 THEN gdp_growth END)                                         AS g2020,
        (EXP(SUM(CASE WHEN year <= 2019 THEN LN(1 + gdp_growth / 100) END) / 3) - 1) * 100     AS g_before
    FROM indicator
    WHERE year BETWEEN 2017 AND 2020
    GROUP BY iso3
    HAVING COUNT(gdp_growth) = 4
)
SELECT
    c.name_en                        AS country,
    ROUND(s.g_before, 1)              AS growth_2017_2019,
    ROUND(s.g2020, 1)                AS growth_2020,
    ROUND(s.g2020 - s.g_before, 1)    AS shock
FROM shock AS s
JOIN country AS c USING (iso3)
WHERE c.is_small = 0
ORDER BY s.g2020 - s.g_before
LIMIT 10;
