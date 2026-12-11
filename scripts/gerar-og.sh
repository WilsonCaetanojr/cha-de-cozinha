#!/bin/sh
# Gera assets/img/og.jpg (1200 × 630, prévia do WhatsApp) a partir de assets/img/og.svg.
# Usa ferramentas que já vêm no macOS (qlmanage e sips).
set -e
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
# O qlmanage gera imagens quadradas: centraliza a arte num quadrado e depois recorta o meio.
sed 's/width="1200" height="630" viewBox="0 0 1200 630"/width="1200" height="1200" viewBox="0 -285 1200 1200"/' assets/img/og.svg > "$tmp/og.svg"
qlmanage -t -s 1200 -o "$tmp" "$tmp/og.svg" >/dev/null 2>&1
sips -c 630 1200 "$tmp/og.svg.png" --out "$tmp/og.png" >/dev/null
sips -s format jpeg -s formatOptions 84 "$tmp/og.png" --out assets/img/og.jpg >/dev/null
rm -rf "$tmp"
echo "assets/img/og.jpg atualizado"
