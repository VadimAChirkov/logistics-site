#!/usr/bin/env python3
"""Автообновление новостей логистики из RSS-лент.

Вызывается из GitHub Actions (workflow .github/workflows/update-news.yml).
Тянет RSS-ленты, берёт свежие заголовки, пишет news-data.js.
Только стандартная библиотека — без pip-зависимостей.
"""
import json
import re
import sys
import urllib.request
import urllib.error
from urllib.parse import urlsplit
import ipaddress
import socket
from pathlib import Path
from tempfile import NamedTemporaryFile
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from datetime import datetime, timezone

# Источники: (url RSS, отображаемое имя)
SOURCES = [
    ("https://portnews.ru/news/rss/", "PortNews"),
    ("https://infranews.ru/rss/", "InfraNews"),
    ("https://logirus.ru/news/rss/", "Logirus"),
    ("https://www.freightwaves.com/rss", "FreightWaves"),
    ("https://splash247.com/feed/", "Splash 247"),
    ("https://gcaptain.com/feed/", "gCaptain"),
    ("https://theloadstar.com/feed/", "The Loadstar"),
    ("https://www.rzd-partner.ru/news/rss/", "РЖД-Партнер"),
    ("https://seanews.ru/rss/", "SeaNews"),
]

MAX_ITEMS = 16
PER_SOURCE = 2   # сколько самых свежих записей брать с каждого источника
MAX_BYTES = 2 * 1024 * 1024   # максимум на одну RSS-ленту (2 МБ) — защита от перераздутых ответов
MAX_TITLE = 200               # обрезка заголовков
MAX_URL = 2048                # обрезка/проверка ссылок
OUTPUT = Path(__file__).resolve().parent.parent / "news-data.js"
UA = "Mozilla/5.0 (compatible; logistics-news-bot/1.0)"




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


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    opener = urllib.request.build_opener(_SafeRedirect)
    with opener.open(req, timeout=20) as r:
        data = r.read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES:
            raise ValueError("Feed too large (>{:.1f} MB)".format(MAX_BYTES / 1048576))
        return data


def strip_tags(text):
    return re.sub(r"<[^>]+>", "", text or "").strip()


def clean(text):
    text = strip_tags(text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()[:MAX_TITLE]


def valid_link(link):
    if not link or len(link) > MAX_URL:
        return False
    try:
        url = urlsplit(link)
        return url.scheme in ("http", "https") and bool(url.hostname) and not url.username and not url.password
    except ValueError:
        return False


def parse_feed(data, src_name):
    items = []
    try:
        root = ET.fromstring(data)
    except ET.ParseError:
        return items

    # RSS 2.0
    for item in root.iter("item"):
        title = clean(item.findtext("title"))
        link = (item.findtext("link") or "").strip()
        pub = item.findtext("pubDate") or item.findtext("{http://purl.org/dc/elements/1.1/}date") or ""
        if not title or not valid_link(link):
            continue
        # отсев платных/премиум-материалов (например, у The Loadstar категория "Premium")
        cats = [(c.text or "").strip().lower() for c in item.findall("category")]
        if any("premium" in c for c in cats):
            continue
        items.append({"title": title, "url": link, "src": src_name, "date_raw": pub})

    # Atom
    ns = {"a": "http://www.w3.org/2005/Atom"}
    for entry in root.iter("{http://www.w3.org/2005/Atom}entry"):
        title = clean(entry.find("a:title", ns).text if entry.find("a:title", ns) is not None else "")
        link_el = next((link for link in entry.findall("a:link", ns)
                        if link.get("rel", "alternate") == "alternate"), None)
        link = link_el.get("href", "") if link_el is not None else ""
        pub = entry.findtext("a:updated", default="", namespaces=ns) or entry.findtext("a:published", default="", namespaces=ns)
        if not title or not valid_link(link):
            continue
        items.append({"title": title, "url": link, "src": src_name, "date_raw": pub})

    return items


def parse_date(raw):
    if not raw:
        return None
    try:
        result = parsedate_to_datetime(raw)
    except (TypeError, ValueError, OverflowError):
        try:
            result = datetime.fromisoformat(raw.strip().replace("Z", "+00:00"))
        except (TypeError, ValueError):
            return None
    return result if result.tzinfo else result.replace(tzinfo=timezone.utc)


def main():
    def sort_key(it):
        d = parse_date(it.get("date_raw"))
        return d.timestamp() if d else 0

    # 1) с каждого источника берём PER_SOURCE самых свежих записей,
    #    чтобы в ленте были представлены ВСЕ источники, а не только самые оперативные
    balanced = []
    for url, name in SOURCES:
        try:
            data = fetch(url)
            items = parse_feed(data, name)
            items.sort(key=sort_key, reverse=True)
            kept = items[:PER_SOURCE]
            balanced.extend(kept)
            print(f"[OK] {name}: {len(items)} записей, взято {len(kept)}")
        except Exception as e:  # noqa: BLE001
            print(f"[SKIP] {name}: {e}", file=sys.stderr)

    if not balanced:
        print("Не удалось получить ни одной записи. Выход без записи.", file=sys.stderr)
        return 1

    # 2) сортируем всё вместе по дате (новые сверху), без даты — в конец
    balanced.sort(key=sort_key, reverse=True)

    # 3) дедупликация по URL + ограничение MAX_ITEMS
    seen = set()
    picked = []
    for it in balanced:
        if it["url"] in seen:
            continue
        seen.add(it["url"])
        picked.append(it)
        if len(picked) >= MAX_ITEMS:
            break

    if not picked:
        print("Нет записей после дедупликации.", file=sys.stderr)
        return 1

    # дата обновления (сегодня, UTC → но для отображения ок)
    now = datetime.now(timezone.utc)

    items_out = []
    for it in picked:
        d = parse_date(it.get("date_raw"))
        date_str = d.strftime("%d.%m.%Y") if d else ""
        items_out.append({
            "title": it["title"],
            "src": it["src"],
            "date": date_str,
            "url": it["url"],
        })

    payload = {
        "updated": now.strftime("%d.%m.%Y"),
        "items": items_out,
    }

    js = "// Новости рынка логистики и перевозок (автообновление GitHub Actions из RSS).\n" \
         "// Ручная правка перезапишется при следующем автообновлении.\n" \
         "window.NEWS = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n"

    output = Path(OUTPUT)
    with NamedTemporaryFile(mode="w", encoding="utf-8", dir=output.parent, delete=False) as f:
        f.write(js)
        temporary = Path(f.name)
    try:
        temporary.chmod(0o644)
        temporary.replace(output)
    finally:
        temporary.unlink(missing_ok=True)

    print(f"Записано {len(items_out)} новостей в {OUTPUT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
