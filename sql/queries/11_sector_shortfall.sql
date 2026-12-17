WITH levels AS (
    SELECT
        iso3,
        sector,
        MAX(CASE WHEN year = 2016 THEN value_usd_2015 END) AS v2016,
        MAX(CASE WHEN year = 2019 THEN value_usd_2015 END) AS v2019,
        MAX(CASE WHEN year = 2024 THEN value_usd_2015 END) AS v2024
    FROM sector_value_added
    GROUP BY iso3, sector
),
trend AS (
    SELECT iso3, sector, v2024, v2019 * EXP(LN(v2019 / v2016) * 5.0 / 3) AS t2024
    FROM levels
    WHERE v2016 IS NOT NULL AND v2019 IS NOT NULL AND v2024 IS NOT NULL
),
base AS (
    SELECT iso3, SUM(t2024) AS trend_total
    FROM trend
    WHERE sector <> 'manufacturing'
    GROUP BY iso3
    HAVING COUNT(*) = 3
)
SELECT
    c.name_en                                                                                       AS country,
    ROUND(100 * SUM(CASE WHEN t.sector = 'agriculture' THEN t.v2024 - t.t2024 END) / b.trend_total, 1)   AS agriculture,
    ROUND(100 * SUM(CASE WHEN t.sector = 'industry' THEN t.v2024 - t.t2024 END) / b.trend_total, 1)      AS industry,
    ROUND(100 * SUM(CASE WHEN t.sector = 'manufacturing' THEN t.v2024 - t.t2024 END) / b.trend_total, 1) AS manufacturing,
    ROUND(100 * SUM(CASE WHEN t.sector = 'services' THEN t.v2024 - t.t2024 END) / b.trend_total, 1)      AS services,
    ROUND(100 * SUM(CASE WHEN t.sector <> 'manufacturing' THEN t.v2024 - t.t2024 END) / b.trend_total, 1) AS total
FROM trend AS t
JOIN base AS b USING (iso3)
JOIN country AS c USING (iso3)
WHERE c.is_asean = 1
GROUP BY c.iso3, c.name_en, b.trend_total
ORDER BY total DESC;
