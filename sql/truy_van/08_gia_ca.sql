WITH gia AS (
    SELECT
        c.income_group,
        p.idx - 100                                                              AS tang,
        ROW_NUMBER() OVER (PARTITION BY c.income_group ORDER BY p.idx)           AS rn,
        COUNT(*)     OVER (PARTITION BY c.income_group)                          AS n
    FROM price_index AS p
    JOIN country AS c USING (iso3)
    WHERE p.year = 2025 AND c.is_small = 0
)
SELECT
    income_group                                                              AS nhom_thu_nhap,
    MAX(n)                                                                    AS so_nuoc,
    ROUND(AVG(CASE WHEN rn IN ((n + 1) / 2, (n + 2) / 2) THEN tang END), 1)   AS gia_tang_trung_vi_pct,
    SUM(tang >= 100)                                                          AS so_nuoc_gia_gap_doi
FROM gia
GROUP BY income_group
ORDER BY gia_tang_trung_vi_pct;
