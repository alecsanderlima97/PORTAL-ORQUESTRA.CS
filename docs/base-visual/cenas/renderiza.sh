#!/usr/bin/env bash
# Refaz as três cenas de serviços. Uso: BPY=/caminho/do/python-com-bpy ./renderiza.sh [largura] [amostras]
# Largura diferente de 1280 é só prova: não altera public/site.
set -e
cd "$(dirname "$0")"
python3 tex.py
python3 tela.py
for i in 1 2 3; do "${BPY:-python3}" c$i.py "${1:-1280}" "${2:-96}" 2>&1 | grep "^c$i"; done
if [ "${1:-1280}" = 1280 ]; then python3 pos.py; fi
