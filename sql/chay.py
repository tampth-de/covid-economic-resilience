import csv
import sqlite3
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE.parent / "data"
DB = HERE / "suc_bat.db"
TABLES = ["country", "indicator", "imf_growth", "covid_factor"]
QUESTIONS = {
    "01_do_day_du": "Dữ liệu có đủ để phân tích không?",
    "02_cu_soc_2020": "Ai ngã đau nhất năm 2020?",
    "03_vuot_muc_2019": "Mỗi năm có bao nhiêu nước vượt mức GDP năm 2019?",
    "04_thoi_gian_hoi_phuc": "Mất bao lâu để về lại mức 2019?",
    "05_lech_du_bao_imf": "GDP 2024 lệch bao nhiêu so với dự báo IMF công bố ngay trước COVID?",
    "06_doi_chung": "Phần hụt dự báo đó có phải do COVID không?",
    "07_asean": "Trong ASEAN, nước nào gần dự báo nhất và đã thay đổi ra sao?",
    "08_gia_ca": "Nhóm thu nhập nào chịu giá tăng mạnh nhất?",
    "09_du_lich": "Nước sống nhờ du lịch có ngã đau hơn không?",
    "10_diem_suc_bat": "Điểm sức bật của từng nước là bao nhiêu?",
}


def build(con):
    con.executescript((HERE / "01_tao_bang.sql").read_text(encoding="utf-8"))
    for table in TABLES:
        with open(DATA / f"{table}.csv", encoding="utf-8", newline="") as f:
            reader = csv.reader(f)
            header = next(reader)
            rows = [[None if v == "" else v for v in row] for row in reader]
        marks = ", ".join("?" * len(header))
        con.executemany(f"INSERT INTO {table} ({', '.join(header)}) VALUES ({marks})", rows)
    con.commit()


def show(value):
    if value is None:
        return "–"
    if isinstance(value, float):
        return f"{value:.1f}".replace("-", "−")
    return str(value).replace("-", "−") if isinstance(value, int) else str(value)


def markdown(cursor):
    names = [d[0] for d in cursor.description]
    lines = ["| " + " | ".join(names) + " |", "|" + "---|" * len(names)]
    lines += ["| " + " | ".join(show(v) for v in row) + " |" for row in cursor.fetchall()]
    return "\n".join(lines)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    only = int(sys.argv[1]) if len(sys.argv) > 1 else None
    con = sqlite3.connect(DB)
    build(con)
    out = ["# Kết quả 10 truy vấn SQL", ""]
    for number, (name, question) in enumerate(QUESTIONS.items(), 1):
        if only and number != only:
            continue
        sql = (HERE / "truy_van" / f"{name}.sql").read_text(encoding="utf-8")
        table = markdown(con.execute(sql))
        print(f"\nCâu {number}: {question}\n{table}")
        out += [f"## Câu {number}: {question}", "", f"[{name}.sql](truy_van/{name}.sql)", "", table, ""]
    if not only:
        (HERE / "ket_qua.md").write_text("\n".join(out), encoding="utf-8", newline="\n")
        print("\nĐã ghi ket_qua.md")
    con.close()


if __name__ == "__main__":
    main()
