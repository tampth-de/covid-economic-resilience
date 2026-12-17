WITH shock AS (
    SELECT
        iso3,
        MAX(CASE WHEN year = 2020 THEN gdp_growth END)
        - (EXP(SUM(CASE WHEN year <= 2019 THEN LN(1 + gdp_growth / 100) END) / 3) - 1) * 100 AS shock
    FROM indicator
    WHERE year BETWEEN 2017 AND 2020
    GROUP BY iso3
    HAVING COUNT(gdp_growth) = 4
),
split AS (
    SELECT s.shock, f.tourism_share, NTILE(3) OVER (ORDER BY f.tourism_share) AS grp
    FROM shock AS s
    JOIN covid_factor AS f USING (iso3)
    JOIN country AS c USING (iso3)
    WHERE c.is_small = 0 AND f.tourism_share IS NOT NULL
),
ranked AS (
    SELECT *, ROW_NUMBER() OVER (PARTITION BY grp ORDER BY shock) AS rn, COUNT(*) OVER (PARTITION BY grp) AS n
    FROM split
)
SELECT
    CASE grp WHEN 1 THEN 'Low tourism dependence' WHEN 2 THEN 'Medium' ELSE 'High dependence' END AS country_group,
    MAX(n)                                                                                     AS countries,
    ROUND(MIN(tourism_share), 1) || ' – ' || ROUND(MAX(tourism_share), 1)                      AS tourism_pct_gdp,
    ROUND(AVG(CASE WHEN rn IN ((n + 1) / 2, (n + 2) / 2) THEN shock END), 1)                  AS median_shock
FROM ranked
GROUP BY grp
ORDER BY grp;
