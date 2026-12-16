WITH hoi_phuc AS (
    SELECT g.iso3, MIN(CASE WHEN g.idx >= 100 THEN g.year END) AS nam_ve_muc_cu
    FROM gdp_index AS g
    JOIN country AS c USING (iso3)
    WHERE c.is_small = 0 AND g.year >= 2020
    GROUP BY g.iso3
    HAVING MAX(g.year) = 2025
),
nhom AS (
    SELECT
        CASE
            WHEN nam_ve_muc_cu = 2020 THEN 'Không giảm năm 2020'
            WHEN nam_ve_muc_cu IS NULL THEN 'Chưa về lại mức 2019'
            ELSE 'Năm ' || nam_ve_muc_cu
        END                              AS nhom,
        COALESCE(nam_ve_muc_cu, 9999)    AS thu_tu,
        COUNT(*)                         AS so_nuoc
    FROM hoi_phuc
    GROUP BY nhom, thu_tu
)
SELECT
    nhom,
    so_nuoc,
    ROUND(100.0 * so_nuoc / SUM(so_nuoc) OVER (), 1)                            AS pct,
    ROUND(100.0 * SUM(so_nuoc) OVER (ORDER BY thu_tu) / SUM(so_nuoc) OVER (), 1) AS pct_cong_don
FROM nhom
ORDER BY thu_tu;
