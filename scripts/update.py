"""Adds new Israeli lotto draws to site/data/draws.json.

A draw is accepted only when two independent sites publish the same numbers.
pais.co.il blocks GitHub's servers, so it cannot be read from this workflow.
"""
import datetime as dt
import json
import pathlib
import re
import sys
import urllib.request

DATA = pathlib.Path(__file__).resolve().parent.parent / "site/data/draws.json"
UA = "lotto-stats/1.0 (+https://github.com/liron-zamir/lotto-stats)"
STALE_DAYS = 10

SOURCES = {
    "lottopro": (
        "https://lottopro.co.il/lotto/archive",
        r'drawNo:(\d+),date:"[^"]*",isoDate:"(\d{4}-\d\d-\d\d)",numbers:(?:\$R\[\d+\]=)?\[([\d,]+)\],strong:(\d+)',
    ),
    "lottoyashir": (
        "https://www.lottoyashir.co.il/lotto/results",
        r'"drawNumber":(\d+),"date":"(\d{4}-\d\d-\d\d)[^"]*","numbers":\[([\d,]+)\],"strong":(\d+)',
    ),
}


def parse(html, pattern):
    html = html.replace("\\", "")
    out = {}
    for no, date, nums, strong in re.findall(pattern, html):
        row = [int(no), date, sorted(map(int, nums.split(","))), int(strong)]
        if valid(row):
            out[row[0]] = row
    return out


def valid(row):
    _, _, nums, strong = row
    return len(nums) == 6 == len(set(nums)) and 1 <= nums[0] and nums[-1] <= 37 and 1 <= strong <= 7


def merge(draws, a, b):
    """Return the new rows both sources agree on; raise if anything conflicts."""
    known = {d[0]: d for d in draws}
    for src in (a, b):
        for no, row in src.items():
            if no in known and known[no] != row:
                raise ValueError(f"draw {no} differs from stored data: {row} / {known[no]}")
    new, no = [], draws[-1][0] + 1
    while no in a and no in b:
        if a[no] != b[no]:
            raise ValueError(f"sources disagree on draw {no}: {a[no]} / {b[no]}")
        new.append(a[no])
        no += 1
    return new


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read().decode("utf-8", "replace")


def save(draws):
    rows = ",\n".join(json.dumps(d, separators=(",", ":")) for d in draws)
    DATA.write_text('{"draws":[\n' + rows + "\n]}\n", encoding="utf-8")


def main():
    draws = json.loads(DATA.read_text(encoding="utf-8"))["draws"]
    found = {}
    for name, (url, pattern) in SOURCES.items():
        found[name] = parse(fetch(url), pattern)
        if not found[name]:
            sys.exit(f"{name}: no draws found, the page layout may have changed")
        print(f"{name}: {len(found[name])} draws, latest {max(found[name])}")
    new = merge(draws, *found.values())
    if new:
        draws += new
        save(draws)
        print("added", new)
    else:
        print("no new draw; latest is", draws[-1][0])
    age = (dt.date.today() - dt.date.fromisoformat(draws[-1][1])).days
    if age > STALE_DAYS:
        sys.exit(f"latest draw is {age} days old")


if __name__ == "__main__":
    main()
