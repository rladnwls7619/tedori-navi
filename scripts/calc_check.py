"""lib/tax.ts の計算式を Python に写した検算用スクリプト（プロモ原稿の数値確認用）。"""
import math

HEALTH = 0.0985
CHILDCARE = 0.0023
NURSING = 0.0162
PENSION = 0.183
EMPLOY = 0.005
CAP_H = 1_390_000
CAP_P = 650_000
PER_CAPITA = 5_000


def salary_ded(income):
    if income <= 0:
        return 0
    if income < 741_000:
        return income
    if income < 2_200_000:
        return 740_000
    if income <= 3_600_000:
        return income * 0.3 + 80_000
    if income <= 6_600_000:
        return income * 0.2 + 440_000
    if income <= 8_500_000:
        return income * 0.1 + 1_100_000
    return 1_950_000


def basic_it(ti):
    if ti <= 4_890_000:
        return 1_040_000
    if ti <= 6_550_000:
        return 670_000
    if ti <= 23_500_000:
        return 620_000
    if ti <= 24_000_000:
        return 480_000
    if ti <= 24_500_000:
        return 320_000
    if ti <= 25_000_000:
        return 160_000
    return 0


def basic_rt(ti):
    if ti <= 24_000_000:
        return 430_000
    if ti <= 24_500_000:
        return 290_000
    if ti <= 25_000_000:
        return 150_000
    return 0


BR = [
    (1_950_000, 0.05, 0),
    (3_300_000, 0.10, 97_500),
    (6_950_000, 0.20, 427_500),
    (9_000_000, 0.23, 636_000),
    (18_000_000, 0.33, 1_536_000),
    (40_000_000, 0.40, 2_796_000),
    (float("inf"), 0.45, 4_796_000),
]


def bracket(ti):
    for up, r, d in BR:
        if ti <= up:
            return r, d
    return BR[-1][1], BR[-1][2]


def social(annual, age):
    if annual <= 0:
        return 0
    hb = min(annual, CAP_H * 12)
    pb = min(annual, CAP_P * 12)
    h = math.floor(hb * HEALTH / 2)
    c = math.floor(hb * CHILDCARE / 2)
    n = math.floor(hb * NURSING / 2) if 40 <= age < 65 else 0
    p = math.floor(pb * PENSION / 2)
    e = math.floor(annual * EMPLOY)
    return h + c + n + p + e


def calc(salary, age=35, insured=True, spouse=False, dependents=0, other=0):
    deduction = salary_ded(salary)
    sp = max(0, salary - deduction)
    ti = sp + other
    soc = social(salary + other, age) if insured else 0
    bd = basic_it(ti)
    sd = 380_000 if spouse else 0
    dd = dependents * 380_000
    base = max(0, ti - bd - sd - dd - soc)
    taxable = math.floor(base / 1_000) * 1_000
    r, d = bracket(taxable)
    base_tax = max(0, taxable * r - d)
    it = math.floor(base_tax / 100) * 100
    rec = math.floor(base_tax * 0.021)
    itt = it + rec
    rbd = basic_rt(ti)
    rs = 330_000 if spouse else 0
    rd = dependents * 330_000
    rtaxable = math.floor(max(0, ti - rbd - rs - rd - soc) / 1_000) * 1_000
    gross_rt = rtaxable * 0.10
    gap = bd - rbd + (380_000 - 330_000 if spouse else 0) + dependents * 50_000
    if rtaxable <= 2_000_000:
        adj = math.floor(min(gap, rtaxable) * 0.05)
    else:
        adj = math.floor(max(0, gap - (rtaxable - 2_000_000)) * 0.05)
    rrate = max(0, math.floor(gross_rt) - adj)
    per = PER_CAPITA if rtaxable > 0 else 0
    rtt = rrate + per
    tax = itt + rtt
    take = max(0, salary + other - tax - soc)
    return dict(take=take, soc=soc, tax=tax, it=itt, rt=rtt, ti=ti, taxable=taxable,
                rrate=rrate, rate=take / (salary + other) if salary + other else 0)


def furusato(r):
    rrate = max(0, r["rrate"])
    if rrate <= 0:
        return 0
    m, _ = bracket(r["taxable"])
    den = 0.9 - m * 1.021
    if den <= 0:
        return 0
    return math.floor((rrate * 0.2 / den + 2_000) / 1_000) * 1_000


if __name__ == "__main__":
    dep130 = calc(1_300_000, insured=False)
    print("扶養内130万 手取り:", round(dep130["take"]), "税:", round(dep130["tax"]))
    for inc in [1_301_000, 1_350_000, 1_400_000, 1_500_000, 1_530_000, 1_600_000, 1_700_000,
                1_780_000, 1_900_000, 2_000_000, 2_500_000]:
        r = calc(inc)
        print(f"{inc:>9} 手取り{round(r['take']):>8} 差vs扶養内{round(r['take'] - dep130['take']):>9} "
              f"社会{round(r['soc']):>7} 税{round(r['tax']):>7}")
    be = next(i for i in range(1_310_000, 4_000_001, 10_000) if calc(i)["take"] >= dep130["take"])
    print("損益分岐点:", be, round(calc(be)["take"]))

    print("--- 社会保険加入（年収別） ---")
    for inc in [1_030_000, 1_060_000, 1_170_000, 1_248_000, 3_000_000, 4_000_000, 5_000_000,
                6_000_000, 7_000_000, 8_000_000, 10_000_000]:
        r = calc(inc)
        print(f"{inc:>9} 手取り{round(r['take']):>8} 率{r['rate'] * 100:>5.1f}% "
              f"ふるさと{round(furusato(r)):>7}")

    print("--- 被扶養者（社会保険なし） ---")
    for inc in [1_170_000, 1_360_000, 1_500_000, 1_780_000, 1_900_000, 2_000_000]:
        r = calc(inc, insured=False)
        print(f"{inc:>9} 手取り{round(r['take']):>8} 税{round(r['tax']):>7} 率{r['rate'] * 100:.1f}%")

    print("--- 副業（本業500万・社会保険加入） ---")
    for rev, exp in [(250_000, 0), (300_000, 100_000), (400_000, 100_000), (500_000, 200_000)]:
        profit = max(0, rev - exp)
        base = calc(5_000_000)
        withs = calc(5_000_000, other=profit)
        add = withs["tax"] - base["tax"]
        print(f"売上{rev} 経費{exp} 所得{profit} 追加税{add} 手残り{profit - add}")
