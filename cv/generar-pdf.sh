#!/bin/sh
# Convierte el CV HTML en PDF de una página con Chrome sin interfaz (macOS).
# Uso: sh cv/generar-pdf.sh cv/cv-plantilla.html "CV.pdf"
set -e
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
ENTRADA="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
"$CHROME" --headless=new --no-pdf-header-footer --print-to-pdf="${2:-CV.pdf}" "file://$ENTRADA"
