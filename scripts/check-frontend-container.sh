#!/usr/bin/env bash
set -euo pipefail
port=${1:-4180}
[[ "$port" =~ ^[0-9]+$ ]] || { echo "Expected a local port number" >&2; exit 2; }
base="http://127.0.0.1:$port"
response=$(mktemp)
trap 'rm -f "$response"' EXIT
# A published Docker port can reset connections before Nginx is listening.
for attempt in {1..12}; do
  if curl -fsS --max-time 2 "$base/" >/dev/null; then
    break
  fi
  if [[ "$attempt" == 12 ]]; then
    printf 'Frontend did not become ready at %s\n' "$base" >&2
    exit 1
  fi
  sleep 1
done
check() {
  local route=$1 expected=$2 needle=${3:-} status
  status=$(curl -sS --max-time 5 -o "$response" -w '%{http_code}' "$base$route")
  if [[ "$status" != "$expected" ]]; then
    printf '%s: expected %s, received %s\n' "$route" "$expected" "$status" >&2
    return 1
  fi
  if [[ -n "$needle" ]] && ! grep -Fq -- "$needle" "$response"; then
    printf '%s: expected response marker not found\n' "$route" >&2
    return 1
  fi
  printf '%s %s\n' "$status" "$route"
}
check / 200 'id="root"'
check /work/ 200 'No AI-written code ships unchecked.'
check /work/agentic-sdlc/ 200 'I rebuilt my software workflow around specialized AI agents'
check /work/architecture-reference/ 200 'From a tangled web to a clean architecture'
check /work/architecture-reference/explorer/ 200 'Public walkthrough'
check /work/contact-recovery/ 200 '<h1>The site was up. Inquiries'
check /work/execution-risk-review/ 200 '<h1>The risk checks passed'
check /work/obd-lab/ 200 'A diagnostic console that starts in read-only mode'
check /guides/ 200 '<h1>Guides</h1>'
check /guides/risks/ 200 'id="how-i-help"'
check /guides/guardrails/ 200 'id="how-i-help"'
check /guides/self-hosted/ 200 'id="how-i-help"'
check /guides/token-costs/ 200 'id="how-i-help"'
check /guides/model-routing/ 200 'Which model for which job'
check /guides/agentic-sdlc/ 200 'id="what-is-an-agent"'
check /news/ 200 '<h1>AI news</h1>'
check /robots.txt 200 'Sitemap:'
check /sitemap.xml 200 '<loc>https://jbresearchsolutions.com/work/</loc>'
check /sitemap.xml 200 '/work/architecture-reference/explorer/'
check /sitemap.xml 200 '/guides/model-routing/'
check /jbr-intentionally-missing-route 404

check_headers() {
  local route=$1 cors=$2 headers header
  headers=$(curl -fsSI --max-time 5 -H 'Origin: null' "$base$route" | tr -d '\r')
  for header in 'X-Content-Type-Options: nosniff' 'X-Frame-Options: SAMEORIGIN' \
    'Referrer-Policy: strict-origin-when-cross-origin'; do
    if ! grep -Fixq -- "$header" <<< "$headers"; then
      printf '%s: expected %s\n' "$route" "$header" >&2
      return 1
    fi
  done
  if [[ "$cors" == '*' ]]; then
    if ! grep -Fixq 'Access-Control-Allow-Origin: *' <<< "$headers"; then
      printf '%s: expected Access-Control-Allow-Origin: *\n' "$route" >&2
      return 1
    fi
  elif grep -iq '^Access-Control-Allow-Origin:' <<< "$headers"; then
    printf '%s: unexpected Access-Control-Allow-Origin\n' "$route" >&2
    return 1
  fi
  printf 'Headers OK %s\n' "$route"
}
check_headers /fonts/archivo-latin-v1.woff2 '*'
check_headers /fonts/LICENSE-archivo.txt none
check_headers / none
