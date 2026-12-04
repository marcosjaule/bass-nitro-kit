#!/bin/bash
# Abre el simulador del controlador en Chrome (doble clic desde el Finder).
cd "$(dirname "$0")"
PUERTO=8790
if ! curl -s -o /dev/null "http://localhost:$PUERTO/"; then
  python3 servidor.py >/dev/null 2>&1 &
  sleep 1
fi
open -a "Google Chrome" "http://localhost:$PUERTO/"
