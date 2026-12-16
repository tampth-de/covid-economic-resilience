WITH shock AS (
    SELECT
        iso3,
        MAX(CASE WHEN year = 2020 THEN gdp_growth END)                                         AS g2020,
        (EXP(SUM(CASE WHEN year <= 2019 THEN LN(1 + gdp_growth / 100) END) / 3) - 1) * 100     AS g_truoc
    FROM indicator
    WHERE year BETWEEN 2017 AND 2020
    GROUP BY iso3
    HAVING COUNT(gdp_growth) = 4
)
SELECT
    c.name_vi                        AS nuoc,
    ROUND(s.g_truoc, 1)              AS tang_truong_2017_2019,
    ROUND(s.g2020, 1)                AS tang_truong_2020,
    ROUND(s.g2020 - s.g_truoc, 1)    AS cu_soc
FROM shock AS s
JOIN country AS c USING (iso3)
WHERE c.is_small = 0
ORDER BY s.g2020 - s.g_truoc
LIMIT 10;
