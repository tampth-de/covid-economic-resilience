WITH shock AS (
    SELECT
        iso3,
        MAX(CASE WHEN year = 2020 THEN gdp_growth END)
        - (EXP(SUM(CASE WHEN year <= 2019 THEN LN(1 + gdp_growth / 100) END) / 3) - 1) * 100 AS cu_soc
    FROM indicator
    WHERE year BETWEEN 2017 AND 2020
    GROUP BY iso3
    HAVING COUNT(gdp_growth) = 4
),
chia AS (
    SELECT s.cu_soc, f.tourism_share, NTILE(3) OVER (ORDER BY f.tourism_share) AS nhom
    FROM shock AS s
    JOIN covid_factor AS f USING (iso3)
    JOIN country AS c USING (iso3)
    WHERE c.is_small = 0 AND f.tourism_share IS NOT NULL
),
xep AS (
    SELECT *, ROW_NUMBER() OVER (PARTITION BY nhom ORDER BY cu_soc) AS rn, COUNT(*) OVER (PARTITION BY nhom) AS n
    FROM chia
)
SELECT
    CASE nhom WHEN 1 THEN 'Ít phụ thuộc du lịch' WHEN 2 THEN 'Vừa' ELSE 'Phụ thuộc nhiều' END AS nhom_nuoc,
    MAX(n)                                                                                     AS so_nuoc,
    ROUND(MIN(tourism_share), 1) || ' – ' || ROUND(MAX(tourism_share), 1)                      AS du_lich_pct_gdp,
    ROUND(AVG(CASE WHEN rn IN ((n + 1) / 2, (n + 2) / 2) THEN cu_soc END), 1)                  AS cu_soc_trung_vi
FROM xep
GROUP BY nhom
ORDER BY nhom;
