WITH du_bao AS (
    SELECT iso3, 100 * EXP(SUM(LN(1 + growth / 100))) AS idx_du_bao
    FROM imf_growth
    WHERE edition = '2019-10' AND year BETWEEN 2020 AND 2024
    GROUP BY iso3
    HAVING COUNT(*) = 5
),
lech AS (
    SELECT
        c.name_vi,
        d.idx_du_bao,
        g.idx                                                AS idx_thuc_te,
        (g.idx / d.idx_du_bao - 1) * 100                     AS gap,
        ROW_NUMBER() OVER (ORDER BY g.idx / d.idx_du_bao DESC) AS tu_tren,
        ROW_NUMBER() OVER (ORDER BY g.idx / d.idx_du_bao)      AS tu_duoi,
        COUNT(*)     OVER ()                                   AS tong
    FROM du_bao AS d
    JOIN gdp_index AS g ON g.iso3 = d.iso3 AND g.year = 2024
    JOIN country   AS c ON c.iso3 = d.iso3
    WHERE c.is_small = 0
)
SELECT
    tu_tren                  AS hang,
    tong                     AS tren_tong,
    name_vi                  AS nuoc,
    ROUND(idx_du_bao, 1)     AS du_bao_2024,
    ROUND(idx_thuc_te, 1)    AS thuc_te_2024,
    ROUND(gap, 1)            AS lech_pct
FROM lech
WHERE tu_tren <= 5 OR tu_duoi <= 5 OR name_vi = 'Việt Nam'
ORDER BY tu_tren;
