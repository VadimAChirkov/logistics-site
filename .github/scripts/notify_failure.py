#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Уведомление о сбое автообновления через GitHub Issue с дедупликацией.

Читает переменные окружения (GH_TOKEN, GITHUB_REPOSITORY, GITHUB_WORKFLOW,
GITHUB_RUN_ID, GITHUB_SERVER_URL, GITHUB_API_URL). Чувствительные данные не
включаются. Дедупликация — exact-match по заголовку среди открытых issue (не PR).
"""
import json
import os
import sys
import urllib.request


def env(name, required=True):
    val = os.environ.get(name)
    if required and not val:
        sys.exit(f"Переменная {name} не задана")
    return val


token = env("GH_TOKEN")
repo = env("GITHUB_REPOSITORY")
workflow = env("GITHUB_WORKFLOW")
run_id = env("GITHUB_RUN_ID")
server = env("GITHUB_SERVER_URL", required=False) or "https://github.com"
api = env("GITHUB_API_URL", required=False) or "https://api.github.com"
ref = env("GITHUB_REF_NAME", required=False) or "?"

title = f"[Auto-update] Сбой: {workflow}"
run_url = f"{server}/{repo}/actions/runs/{run_id}"
headers = {
    "Authorization": f"Bearer {token}",
    "Accept": "application/vnd.github+json",
    "Content-Type": "application/json",
}


def get(url):
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)


# Дедупликация: ищем открытый issue (не PR) с тем же заголовком.
try:
    issues = get(f"{api}/repos/{repo}/issues?state=open&per_page=100")
except Exception as e:
    sys.exit(f"Ошибка при проверке существующих issue: {e}")

count = sum(1 for i in issues if i.get("title") == title and not i.get("pull_request"))
if count > 0:
    print(f"Открытый issue о сбое уже существует ({count}) — пропускаю (дедупликация).")
    sys.exit(0)

body = (
    "Обновление не выполнено.\n\n"
    f"- Workflow: {workflow}\n"
    f"- Run: {run_url}\n"
    f"- Ветка: {ref}\n\n"
    "Авто-уведомление о сбое. Секреты не прилагаются. Проверьте лог запуска."
)
payload = json.dumps({"title": title, "body": body}).encode()
req = urllib.request.Request(
    f"{api}/repos/{repo}/issues", data=payload, headers=headers, method="POST"
)
try:
    with urllib.request.urlopen(req, timeout=20) as r:
        r.read()
except Exception as e:
    sys.exit(f"Ошибка при создании issue: {e}")

print(f"Создан issue: {title}")
