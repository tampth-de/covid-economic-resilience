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
hoi_phuc AS (
    SELECT iso3, COALESCE(MIN(CASE WHEN idx >= 100 THEN year END) - 2020, 6) AS so_nam
    FROM gdp_index
    WHERE year >= 2020
    GROUP BY iso3
    HAVING MAX(year) = 2025
),
du_bao AS (
    SELECT iso3, 100 * EXP(SUM(LN(1 + growth / 100))) AS idx
    FROM imf_growth
    WHERE edition = '2019-10'
    GROUP BY iso3
    HAVING COUNT(*) = 5
),
goc AS (
    SELECT
        s.iso3,
        ROUND(s.cu_soc, 9)                  AS v1,
        -h.so_nam                           AS v2,
        ROUND(g.idx / d.idx, 11)            AS v3,
        -ROUND(p.idx, 9)                    AS v4
    FROM shock AS s
    JOIN hoi_phuc    AS h USING (iso3)
    JOIN du_bao      AS d USING (iso3)
    JOIN gdp_index   AS g ON g.iso3 = s.iso3 AND g.year = 2024
    JOIN price_index AS p ON p.iso3 = s.iso3 AND p.year = 2025
),
diem AS (
    SELECT
        iso3,
        (RANK() OVER (ORDER BY v1) + (COUNT(*) OVER (PARTITION BY v1) - 1) / 2.0 - 0.5) * 100 / COUNT(*) OVER () AS chong_soc,
        (RANK() OVER (ORDER BY v2) + (COUNT(*) OVER (PARTITION BY v2) - 1) / 2.0 - 0.5) * 100 / COUNT(*) OVER () AS hoi_phuc,
        (RANK() OVER (ORDER BY v3) + (COUNT(*) OVER (PARTITION BY v3) - 1) / 2.0 - 0.5) * 100 / COUNT(*) OVER () AS bat_kip,
        (RANK() OVER (ORDER BY v4) + (COUNT(*) OVER (PARTITION BY v4) - 1) / 2.0 - 0.5) * 100 / COUNT(*) OVER () AS giu_gia
    FROM goc
),
xep AS (
    SELECT
        *,
        (chong_soc + hoi_phuc + bat_kip + giu_gia) / 4                             AS diem,
        RANK() OVER (ORDER BY ROUND(chong_soc + hoi_phuc + bat_kip + giu_gia, 8) DESC) AS hang
    FROM diem
)
SELECT
    x.hang,
    c.name_vi              AS nuoc,
    CAST(ROUND(x.chong_soc) AS INTEGER)    AS chong_soc,
    CAST(ROUND(x.hoi_phuc)  AS INTEGER)    AS hoi_phuc,
    CAST(ROUND(x.bat_kip)   AS INTEGER)    AS bat_kip_du_bao,
    CAST(ROUND(x.giu_gia)   AS INTEGER)    AS giu_gia,
    ROUND(x.diem, 1)                       AS diem_suc_bat
FROM xep AS x
JOIN country AS c USING (iso3)
WHERE c.is_asean = 1
ORDER BY x.hang;
