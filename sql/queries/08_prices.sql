WITH prices AS (
    SELECT
        c.income_group,
        p.idx - 100                                                              AS rise,
        ROW_NUMBER() OVER (PARTITION BY c.income_group ORDER BY p.idx)           AS rn,
        COUNT(*)     OVER (PARTITION BY c.income_group)                          AS n
    FROM price_index AS p
    JOIN country AS c USING (iso3)
    WHERE p.year = 2025 AND c.is_small = 0
)
SELECT
    income_group                                                              AS income_group_name,
    MAX(n)                                                                    AS countries,
    ROUND(AVG(CASE WHEN rn IN ((n + 1) / 2, (n + 2) / 2) THEN rise END), 1)   AS median_price_rise_pct,
    SUM(rise >= 100)                                                          AS countries_prices_doubled
FROM prices
GROUP BY income_group
ORDER BY median_price_rise_pct;
