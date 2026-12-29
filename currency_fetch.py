#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Курсы ЦБ РФ: рубли за единицу валюты, дата котировки из XML.
При неполном/некорректном ответе существующий снимок не перезаписывается.
"""
import datetime as dt
from decimal import Decimal, ROUND_HALF_UP
import json
import urllib.request
import urllib.error
from urllib.parse import urlsplit
import ipaddress
import socket
import xml.etree.ElementTree as ET
from pathlib import Path
from tempfile import NamedTemporaryFile

SITE = Path(__file__).resolve().parent
CODES = ["USD", "EUR", "CNY", "AED"]
EN_NAMES = {"USD": "US Dollar", "EUR": "Euro", "CNY": "Chinese Yuan", "AED": "UAE Dirham"}
URL_DAILY = "https://www.cbr.ru/scripts/XML_daily.asp"
MAX_BYTES = 1 * 1024 * 1024   # максимум на ответ ЦБ (1 МБ)




def _host_blocked(host):
    """True, если host — loopback/private/link-local/reserved или резолвится только в такие адреса."""
    if not host:
        return True
    h = str(host).strip().lower().rstrip(".")
    if h in ("localhost", "localhost.localdomain", "ip6-localhost", "ip6-loopback"):
        return True
    try:
        ip = ipaddress.ip_address(h)
        return (ip.is_loopback or ip.is_private or ip.is_link_local
                or ip.is_reserved or ip.is_unspecified or ip.is_multicast)
    except ValueError:
        pass
    try:
        for info in socket.getaddrinfo(h, None, proto=socket.IPPROTO_TCP):
            ip = ipaddress.ip_address(info[4][0])
            if (ip.is_loopback or ip.is_private or ip.is_link_local
                    or ip.is_reserved or ip.is_unspecified or ip.is_multicast):
                return True
    except socket.gaierror:
        return True  # не резолвится — не доверяем
    return False


class _SafeRedirect(urllib.request.HTTPRedirectHandler):
    """Валидирует каждый редирект ДО перехода: только http(s), не на локальные/приватные хосты."""
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        u = urlsplit(newurl)
        if u.scheme not in ("http", "https"):
            raise urllib.error.URLError("Blocked redirect to non-http(s) scheme")
        if _host_blocked(u.hostname):
            raise urllib.error.URLError("Blocked redirect to local/private host")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(date_str=None):
    url = URL_DAILY + (("?date_req=" + date_str) if date_str else "")
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (currency-fetch)"})
    opener = urllib.request.build_opener(_SafeRedirect)
    with opener.open(req, timeout=25) as resp:
        data = resp.read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES:
            raise ValueError("CBR XML too large")
        return data  # XML declaration supplies the encoding.


def parse(xml_text):
    root = ET.fromstring(xml_text)
    if root.tag != "ValCurs":
        raise ValueError("Unexpected CBR XML root")
    effective = dt.datetime.strptime(root.attrib["Date"], "%d.%m.%Y").date()
    out = {}
    for item in root.findall("Valute"):
        code = item.findtext("CharCode")
        if code not in CODES:
            continue
        if code in out:
            raise ValueError(f"Duplicate currency: {code}")
        nominal = Decimal(item.findtext("Nominal", "").replace(",", "."))
        value = Decimal(item.findtext("Value", "").replace(",", "."))
        if not nominal.is_finite() or not value.is_finite() or nominal <= 0 or value <= 0:
            raise ValueError(f"Invalid rate or nominal: {code}")
        out[code] = {"name": item.findtext("Name") or code, "value": value / nominal}
    if set(out) != set(CODES):
        raise ValueError("Incomplete CBR response: " + ", ".join(sorted(set(CODES) - set(out))))
    return effective, out


def rounded(value):
    result = value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    return abs(result) if result == 0 else result


def main():
    effective, cur = parse(fetch())
    previous_day = effective - dt.timedelta(days=1)
    prev_date, prev = parse(fetch(previous_day.strftime("%d/%m/%Y")))
    if prev_date >= effective:
        raise ValueError("Previous quote date is not earlier than current quote date")

    rates = []
    for code in CODES:
        value = rounded(cur[code]["value"])
        change = rounded(cur[code]["value"] - prev[code]["value"])
        rates.append({
            "code": code, "nameRu": cur[code]["name"], "nameEn": EN_NAMES[code],
            "value": f"{value:.2f}".replace(".", ","),
            "change": f"{change:+.2f}".replace(".", ","),
            "up": change >= 0,
        })
    js = "// Курсы валют ЦБ РФ (автообновление ежедневно).\n"
    js += "window.CURRENCY = " + json.dumps({
        "updated": effective.strftime("%d.%m.%Y"), "rates": rates,
    }, ensure_ascii=False) + ";\n"
    out = SITE / "currency-data.js"
    # Write only a fully validated snapshot; replace on the same filesystem.
    with NamedTemporaryFile(mode="w", encoding="utf-8", dir=SITE, delete=False) as tmp:
        tmp.write(js)
        path = Path(tmp.name)
    try:
        path.chmod(0o644)
        path.replace(out)
    finally:
        path.unlink(missing_ok=True)
    print("OK updated=" + effective.strftime("%d.%m.%Y"))
    for rate in rates:
        print(f"  {rate['code']}: {rate['value']} ({rate['change']})")


if __name__ == "__main__":
    main()
