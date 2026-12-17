WITH recovery AS (
    SELECT g.iso3, MIN(CASE WHEN g.idx >= 100 THEN g.year END) AS year_back
    FROM gdp_index AS g
    JOIN country AS c USING (iso3)
    WHERE c.is_small = 0 AND g.year >= 2020
    GROUP BY g.iso3
    HAVING MAX(g.year) = 2025
),
grp AS (
    SELECT
        CASE
            WHEN year_back = 2020 THEN 'No fall in 2020'
            WHEN year_back IS NULL THEN 'Not back to 2019 yet'
            ELSE 'Back in ' || year_back
        END                              AS grp,
        COALESCE(year_back, 9999)    AS sort_key,
        COUNT(*)                         AS countries
    FROM recovery
    GROUP BY grp, sort_key
)
SELECT
    grp,
    countries,
    ROUND(100.0 * countries / SUM(countries) OVER (), 1)                            AS pct,
    ROUND(100.0 * SUM(countries) OVER (ORDER BY sort_key) / SUM(countries) OVER (), 1) AS cumulative_pct
FROM grp
ORDER BY sort_key;
