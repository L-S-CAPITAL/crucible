import requests
from bs4 import BeautifulSoup
from datetime import datetime, date
from typing import Optional, Literal
import pandas as pd

BASE_URL = "https://www.westmetall.com/en/markdaten.php"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; ResearchBot/1.0)"
}

def _parse_price(value: str) -> float:
    """Convert '13,455.68' -> 13455.68"""
    return float(value.replace(",", ""))

def _parse_stock(value: str) -> int:
    return int(value.replace(",", ""))

def fetch_daily() -> pd.DataFrame:
    """
    Fetch daily LME Copper Cash + 3-month + Stocks.
    Returns DataFrame sorted newest -> oldest.
    """
    params = {"action": "table", "field": "LME_Cu_cash"}
    resp = requests.get(BASE_URL, params=params, headers=HEADERS, timeout=30)
    resp.raise_for_status()

    soup = BeautifulSoup(resp.text, "html.parser")
    tables = soup.find_all("table")

    target = None
    for table in tables:
        headers = [th.get_text(strip=True).lower() for th in table.find_all("th")]
        if "date" in headers and "lme copper cash-settlement" in headers:
            target = table
            break

    if not target:
        raise ValueError("Daily LME Copper table not found")

    rows = []
    for tr in target.find_all("tr"):
        cells = [td.get_text(strip=True) for td in tr.find_all(["td", "th"])]
        if len(cells) < 4 or "date" in cells[0].lower():
            continue
        try:
            d = datetime.strptime(cells[0], "%d. %B %Y").date()
            rows.append({
                "date": d.isoformat(),
                "cash_settlement": _parse_price(cells[1]),
                "three_month": _parse_price(cells[2]),
                "stock_tonnes": _parse_stock(cells[3]),
            })
        except (ValueError, IndexError):
            continue

    df = pd.DataFrame(rows).sort_values("date", ascending=False).reset_index(drop=True)
    return df


def fetch_monthly_averages() -> pd.DataFrame:
    """
    Fetch monthly averages for LME Copper Cash + 3-month + Stocks.
    Returns DataFrame with most recent month first.
    Note: Year is not provided by the site - only month name.
    """
    params = {"action": "averages", "field": "LME_Cu_cash"}
    resp = requests.get(BASE_URL, params=params, headers=HEADERS, timeout=30)
    resp.raise_for_status()

    soup = BeautifulSoup(resp.text, "html.parser")
    tables = soup.find_all("table")

    target = None
    for table in tables:
        headers = [th.get_text(strip=True).lower() for th in table.find_all("th")]
        if "month" in headers and "lme copper cash-settlement" in headers:
            target = table
            break

    if not target:
        raise ValueError("Monthly averages table not found")

    rows = []
    for tr in target.find_all("tr"):
        cells = [td.get_text(strip=True) for td in tr.find_all(["td", "th"])]
        if len(cells) < 4 or "month" in cells[0].lower():
            continue
        try:
            rows.append({
                "month": cells[0],
                "cash_settlement": _parse_price(cells[1]),
                "three_month": _parse_price(cells[2]),
                "stock_tonnes": _parse_stock(cells[3]),
            })
        except (ValueError, IndexError):
            continue

    return pd.DataFrame(rows)


def get_latest_daily() -> Optional[dict]:
    df = fetch_daily()
    return df.iloc[0].to_dict() if not df.empty else None


def get_latest_monthly() -> Optional[dict]:
    df = fetch_monthly_averages()
    return df.iloc[0].to_dict() if not df.empty else None


if __name__ == "__main__":
    print("=== Latest Daily ===")
    print(get_latest_daily())
    print("\n=== Latest Monthly Average ===")
    print(get_latest_monthly())
    print("\n=== Monthly Averages (last 5) ===")
    print(fetch_monthly_averages().head())
