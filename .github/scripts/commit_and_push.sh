#!/usr/bin/env bash
# Устойчивый commit+push для авто-генерируемых файлов (защита от гонки автокоммитов).
# Аргументы: <файл> <сообщение_коммита> <режим_регенерации: news|currency>
# Без force push. При исчерпании попыток -> exit 1 (notify_failure создаёт issue).
set -uo pipefail

TARGET_FILE="$1"
COMMIT_MSG="$2"
REGEN_MODE="$3"

git config user.name "github-actions[bot]"
git config user.email "github-actions[bot]@users.noreply.github.com"

# Проверка, что изменён только целевой файл (повторяется перед каждым коммитом).
verify_only_expected() {
  local unexpected
  unexpected=$(git status --porcelain | cut -c4- | grep -vFx "$TARGET_FILE" || true)
  if [ -n "$unexpected" ]; then
    echo "::error::Изменены неожиданные файлы: $unexpected"
    exit 1
  fi
}

# Перегенерация целевого файла заранее определённой командой (без eval).
regen() {
  case "$REGEN_MODE" in
    news)     python3 scripts/fetch_news.py ;;
    currency) python3 currency_fetch.py ;;
    *) echo "::error::Неизвестный режим регенерации: $REGEN_MODE"; exit 1 ;;
  esac
}

git add "$TARGET_FILE"
if git diff --cached --quiet; then
  echo "Нет изменений в $TARGET_FILE — коммит не требуется."
  exit 0
fi

pushed=0
for attempt in 1 2 3; do
  echo "== Попытка push $attempt/3 =="
  verify_only_expected
  git commit -m "$COMMIT_MSG"
  if git pull --rebase origin main && git push origin main; then
    pushed=1
    break
  fi
  echo "Конфликт/отказ (попытка $attempt): откат rebase, сброс на актуальный HEAD, перегенерация."
  git rebase --abort 2>/dev/null || true
  git fetch origin main
  git reset --hard origin/main
  regen
  git add "$TARGET_FILE"
  if git diff --cached --quiet; then
    echo "После перегенерации изменений нет — состояние уже актуально."
    pushed=1
    break
  fi
done

if [ "$pushed" -ne 1 ]; then
  echo "::error::Не удалось запушить после 3 попыток (гонка автокоммитов)."
  exit 1
fi
echo "Успешно запушено: $TARGET_FILE"
