import csv
import sqlite3
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent / "data"
DB = HERE / "suc_bat.db"
TABLES = ["country", "indicator", "imf_growth", "covid_factor", "sector"]
QUESTIONS = {
    "01_completeness": ("Is the data complete enough to analyse?", "Dữ liệu có đủ để phân tích không?"),
    "02_shock_2020": ("Who was hit hardest in 2020?", "Ai ngã đau nhất năm 2020?"),
    "03_above_2019": ("How many countries were above their 2019 GDP each year?", "Mỗi năm có bao nhiêu nước vượt mức GDP năm 2019?"),
    "04_recovery_time": ("How long did it take to regain the 2019 level?", "Mất bao lâu để về lại mức 2019?"),
    "05_imf_forecast_gap": ("How far was GDP in 2024 from the IMF forecast made just before COVID?", "GDP 2024 lệch bao nhiêu so với dự báo IMF công bố ngay trước COVID?"),
    "06_placebo": ("Was that shortfall caused by COVID?", "Phần hụt dự báo đó có phải do COVID không?"),
    "07_asean": ("In ASEAN, who is closest to the forecast and how has that changed?", "Trong ASEAN, nước nào gần dự báo nhất và đã thay đổi ra sao?"),
    "08_prices": ("Which income group saw the largest price rises?", "Nhóm thu nhập nào chịu giá tăng mạnh nhất?"),
    "09_tourism": ("Did tourism-dependent countries fall harder?", "Nước sống nhờ du lịch có ngã đau hơn không?"),
    "10_resilience_score": ("What is each country's resilience score?", "Điểm sức bật của từng nước là bao nhiêu?"),
    "11_sector_shortfall": ("Which sectors drove the shortfall in ASEAN?", "Ở ASEAN, ngành nào làm hụt tăng trưởng?"),
}
VIETNAMESE = {
    "year": "năm", "countries": "số nước", "missing_growth": "thiếu tăng trưởng", "missing_inflation": "thiếu lạm phát",
    "pct_complete": "% đủ cả hai", "country": "nước", "growth_2017_2019": "tăng trưởng 2017–2019", "growth_2020": "tăng trưởng 2020",
    "shock": "cú sốc", "above": "đã vượt", "pct_above": "% vượt", "change_from_previous_year": "thêm so với năm trước",
    "grp": "nhóm", "pct": "%", "cumulative_pct": "% cộng dồn", "rank": "hạng", "out_of": "trên tổng", "forecast_2024": "dự báo 2024",
    "actual_2024": "thực tế 2024", "gap_pct": "lệch %", "period": "giai đoạn", "median_gap_pct": "lệch trung vị %",
    "pct_below_forecast": "% thấp hơn dự báo", "gap_2015_2019": "lệch 2015–2019", "gap_2020_2024": "lệch 2020–2024", "change": "thay đổi",
    "income_group_name": "nhóm thu nhập", "median_price_rise_pct": "giá tăng trung vị %", "countries_prices_doubled": "số nước giá gấp đôi",
    "country_group": "nhóm nước", "tourism_pct_gdp": "du lịch, % GDP", "median_shock": "cú sốc trung vị",
    "shock_resistance": "chống sốc", "recovery": "hồi phục", "forecast_catch_up": "bắt kịp dự báo", "price_stability": "giữ giá",
    "resilience_score": "điểm sức bật", "agriculture": "nông nghiệp", "industry": "công nghiệp", "manufacturing": "chế biến chế tạo", "services": "dịch vụ", "total": "tổng",
    "No fall in 2020": "Không giảm năm 2020", "Not back to 2019 yet": "Chưa về lại mức 2019", "Back in": "Năm",
    "2015–2019, no pandemic": "2015–2019, không có đại dịch", "2020–2024, with COVID": "2020–2024, có COVID",
    "Low tourism dependence": "Ít phụ thuộc du lịch", "Medium": "Vừa", "High dependence": "Phụ thuộc nhiều",
    "High income": "Thu nhập cao", "Upper middle income": "Trung bình cao", "Lower middle income": "Trung bình thấp", "Low income": "Thu nhập thấp",
}


def build(con):
    con.executescript((HERE / "schema.sql").read_text(encoding="utf-8"))
    for table in TABLES:
        with open(DATA / f"{table}.csv", encoding="utf-8", newline="") as f:
            reader = csv.reader(f)
            header = next(reader)
            rows = [[None if v == "" else v for v in row] for row in reader]
        marks = ", ".join("?" * len(header))
        target = "sector_value_added" if table == "sector" else table
        con.executemany(f"INSERT INTO {target} ({', '.join(header)}) VALUES ({marks})", rows)
    con.commit()


def show(value, words):
    if value is None:
        return "–"
    if isinstance(value, float):
        text = f"{value:.1f}"
        text = "0.0" if text == "-0.0" else text
        return (text.replace(".", ",") if words else text).replace("-", "−")
    if isinstance(value, int):
        return str(value).replace("-", "−")
    if words is not None:
        head, _, tail = value.partition(" ")
        return words.get(value) or (f"{words[head]} {tail}" if head in words and tail.isdigit() else value)
    return value


def markdown(cursor, words):
    names = [d[0] for d in cursor.description]
    lines = ["| " + " | ".join(words.get(n, n) if words else n for n in names) + " |", "|" + "---|" * len(names)]
    lines += ["| " + " | ".join(show(v, words) for v in row) + " |" for row in cursor.fetchall()]
    return "\n".join(lines)


def report(con, vietnamese, only=None):
    words = None
    if vietnamese:
        words = dict(VIETNAMESE)
        words |= dict(con.execute("SELECT name_en, name_vi FROM country").fetchall())
    title = f"Kết quả {len(QUESTIONS)} truy vấn SQL" if vietnamese else f"Results of the {len(QUESTIONS)} SQL queries"
    out = [f"# {title}", ""]
    for number, (name, (english, viet)) in enumerate(QUESTIONS.items(), 1):
        if only and number != only:
            continue
        table = markdown(con.execute((HERE / "queries" / f"{name}.sql").read_text(encoding="utf-8")), words)
        label = "Câu" if vietnamese else "Query"
        out += [f"## {label} {number}: {viet if vietnamese else english}", "", f"[{name}.sql](queries/{name}.sql)", "", table, ""]
    return "\n".join(out)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    args = sys.argv[1:]
    vietnamese = "--vi" in args
    numbers = [int(a) for a in args if a.isdigit()]
    con = sqlite3.connect(DB)
    build(con)
    if numbers:
        print(report(con, vietnamese, numbers[0]))
    else:
        (HERE / "results.md").write_text(report(con, False), encoding="utf-8", newline="\n")
        (HERE / "ket_qua.md").write_text(report(con, True), encoding="utf-8", newline="\n")
        print("Wrote results.md and ket_qua.md")
    con.close()


if __name__ == "__main__":
    main()
