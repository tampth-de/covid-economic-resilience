# Kết quả 11 truy vấn SQL

## Câu 1: Dữ liệu có đủ để phân tích không?

[01_completeness.sql](queries/01_completeness.sql)

| năm | số nước | thiếu tăng trưởng | thiếu lạm phát | % đủ cả hai |
|---|---|---|---|---|
| 2017 | 190 | 0 | 2 | 98,9 |
| 2018 | 190 | 0 | 2 | 98,9 |
| 2019 | 190 | 1 | 3 | 98,4 |
| 2020 | 190 | 1 | 4 | 97,9 |
| 2021 | 190 | 2 | 4 | 97,9 |
| 2022 | 190 | 2 | 4 | 97,9 |
| 2023 | 190 | 3 | 4 | 97,9 |
| 2024 | 190 | 4 | 7 | 96,3 |
| 2025 | 190 | 10 | 16 | 91,6 |

## Câu 2: Ai ngã đau nhất năm 2020?

[02_shock_2020.sql](queries/02_shock_2020.sql)

| nước | tăng trưởng 2017–2019 | tăng trưởng 2020 | cú sốc |
|---|---|---|---|
| Libya | 8,3 | −29,5 | −37,7 |
| Panama | 4,2 | −17,8 | −22,1 |
| Li-băng | −2,7 | −21,4 | −18,7 |
| Mauritius | 3,6 | −14,2 | −17,8 |
| Philippines | 6,5 | −9,5 | −16,0 |
| Bolivia | 2,9 | −12,7 | −15,6 |
| Myanmar | 6,3 | −9,0 | −15,4 |
| Iraq | 2,1 | −12,0 | −14,1 |
| Armenia | 6,8 | −7,2 | −14,0 |
| Peru | 2,9 | −10,9 | −13,8 |

## Câu 3: Mỗi năm có bao nhiêu nước vượt mức GDP năm 2019?

[03_above_2019.sql](queries/03_above_2019.sql)

| năm | số nước | đã vượt | % vượt | thêm so với năm trước |
|---|---|---|---|---|
| 2020 | 152 | 33 | 21,7 | – |
| 2021 | 151 | 95 | 62,9 | 62 |
| 2022 | 151 | 129 | 85,4 | 34 |
| 2023 | 150 | 133 | 88,7 | 4 |
| 2024 | 150 | 134 | 89,3 | 1 |
| 2025 | 147 | 136 | 92,5 | 2 |

## Câu 4: Mất bao lâu để về lại mức 2019?

[04_recovery_time.sql](queries/04_recovery_time.sql)

| nhóm | số nước | % | % cộng dồn |
|---|---|---|---|
| Không giảm năm 2020 | 32 | 21,8 | 21,8 |
| Back in 2021 | 62 | 42,2 | 63,9 |
| Back in 2022 | 35 | 23,8 | 87,8 |
| Back in 2023 | 5 | 3,4 | 91,2 |
| Back in 2024 | 1 | 0,7 | 91,8 |
| Back in 2025 | 3 | 2,0 | 93,9 |
| Chưa về lại mức 2019 | 9 | 6,1 | 100,0 |

## Câu 5: GDP 2024 lệch bao nhiêu so với dự báo IMF công bố ngay trước COVID?

[05_imf_forecast_gap.sql](queries/05_imf_forecast_gap.sql)

| hạng | trên tổng | nước | dự báo 2024 | thực tế 2024 | lệch % |
|---|---|---|---|---|---|
| 1 | 149 | Iran | 104,1 | 123,9 | 19,0 |
| 2 | 149 | Nicaragua | 102,0 | 121,0 | 18,6 |
| 3 | 149 | Tajikistan | 123,4 | 144,8 | 17,3 |
| 4 | 149 | Ireland | 115,9 | 133,9 | 15,6 |
| 5 | 149 | Guinea Xích Đạo | 79,9 | 92,1 | 15,3 |
| 85 | 149 | Việt Nam | 137,0 | 128,7 | −6,1 |
| 145 | 149 | Timor-Leste | 126,7 | 82,1 | −35,2 |
| 146 | 149 | Myanmar | 135,3 | 83,2 | −38,5 |
| 147 | 149 | Afghanistan | 124,6 | 75,6 | −39,3 |
| 148 | 149 | Li-băng | 112,2 | 67,0 | −40,3 |
| 149 | 149 | Sudan | 99,9 | 56,9 | −43,1 |

## Câu 6: Phần hụt dự báo đó có phải do COVID không?

[06_placebo.sql](queries/06_placebo.sql)

| giai đoạn | số nước | lệch trung vị % | % thấp hơn dự báo |
|---|---|---|---|
| 2015–2019, không có đại dịch | 148 | −3,3 | 67,6 |
| 2020–2024, có COVID | 148 | −5,2 | 75,0 |

## Câu 7: Trong ASEAN, nước nào gần dự báo nhất và đã thay đổi ra sao?

[07_asean.sql](queries/07_asean.sql)

| hạng | nước | lệch 2015–2019 | lệch 2020–2024 | thay đổi |
|---|---|---|---|---|
| 1 | Singapore | 0,4 | 7,3 | 6,8 |
| 2 | Việt Nam | 6,2 | −6,1 | −12,3 |
| 3 | Malaysia | −0,6 | −8,2 | −7,6 |
| 4 | Indonesia | −3,8 | −8,6 | −4,7 |
| 5 | Brunei | −15,7 | −12,3 | 3,5 |
| 6 | Thái Lan | −4,5 | −13,2 | −8,7 |
| 7 | Campuchia | 1,1 | −15,6 | −16,7 |
| 8 | Philippines | 2,5 | −15,9 | −18,4 |
| 9 | Lào | −4,9 | −17,4 | −12,4 |
| 10 | Timor-Leste | −25,7 | −35,2 | −9,4 |
| 11 | Myanmar | −7,6 | −38,5 | −30,9 |

## Câu 8: Nhóm thu nhập nào chịu giá tăng mạnh nhất?

[08_prices.sql](queries/08_prices.sql)

| nhóm thu nhập | số nước | giá tăng trung vị % | số nước giá gấp đôi |
|---|---|---|---|
| Thu nhập cao | 47 | 22,1 | 0 |
| Trung bình cao | 42 | 35,3 | 3 |
| Trung bình thấp | 38 | 38,4 | 10 |
| Thu nhập thấp | 17 | 52,3 | 6 |

## Câu 9: Nước sống nhờ du lịch có ngã đau hơn không?

[09_tourism.sql](queries/09_tourism.sql)

| nhóm nước | số nước | du lịch, % GDP | cú sốc trung vị |
|---|---|---|---|
| Ít phụ thuộc du lịch | 43 | 0.0 – 2.0 | −5,1 |
| Vừa | 43 | 2.0 – 4.2 | −5,8 |
| Phụ thuộc nhiều | 43 | 4.3 – 20.1 | −9,3 |

## Câu 10: Điểm sức bật của từng nước là bao nhiêu?

[10_resilience_score.sql](queries/10_resilience_score.sql)

| hạng | nước | chống sốc | hồi phục | bắt kịp dự báo | giữ giá | điểm sức bật |
|---|---|---|---|---|---|---|
| 9 | Brunei | 96 | 90 | 19 | 97 | 75,3 |
| 23 | Singapore | 46 | 60 | 91 | 81 | 69,5 |
| 26 | Việt Nam | 69 | 90 | 47 | 71 | 69,3 |
| 41 | Timor-Leste | 99 | 90 | 1 | 63 | 63,2 |
| 74 | Indonesia | 43 | 60 | 33 | 83 | 54,9 |
| 104 | Malaysia | 25 | 29 | 35 | 93 | 45,5 |
| 117 | Lào | 57 | 90 | 7 | 9 | 40,6 |
| 126 | Thái Lan | 28 | 14 | 14 | 95 | 37,8 |
| 143 | Campuchia | 17 | 29 | 11 | 78 | 34,0 |
| 155 | Philippines | 8 | 29 | 10 | 57 | 26,2 |

## Câu 11: Ở ASEAN, ngành nào làm hụt tăng trưởng?

[11_sector_shortfall.sql](queries/11_sector_shortfall.sql)

| nước | nông nghiệp | công nghiệp | chế biến chế tạo | dịch vụ | tổng |
|---|---|---|---|---|---|
| Singapore | 0,0 | 0,5 | −0,8 | 2,4 | 2,9 |
| Brunei | 0,2 | −6,6 | 3,5 | 1,2 | −5,2 |
| Indonesia | −1,3 | −2,1 | −1,2 | −4,1 | −7,4 |
| Việt Nam | 0,2 | −5,5 | −6,0 | −4,0 | −9,3 |
| Malaysia | −0,6 | −1,8 | −1,1 | −7,5 | −9,9 |
| Thái Lan | −0,8 | −2,8 | −2,5 | −9,8 | −13,5 |
| Lào | 0,5 | −6,7 | −0,2 | −9,7 | −15,9 |
| Philippines | −0,8 | −6,2 | −3,3 | −9,4 | −16,4 |
| Campuchia | 0,1 | −15,1 | −3,9 | −9,6 | −24,6 |
| Myanmar | −4,0 | −17,2 | −11,4 | −18,5 | −39,7 |
| Timor-Leste | 1,1 | −50,1 | −2,6 | 3,2 | −45,8 |
