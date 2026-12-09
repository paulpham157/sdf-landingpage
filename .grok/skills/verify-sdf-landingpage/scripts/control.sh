#!/usr/bin/env bash
# Launch, check, and tear down a verification instance of the sdf-landingpage site.
#
#   control.sh up [--port N]          build into a scratch run dir, serve it on 127.0.0.1
#   control.sh doctor                 read-only: is this instance worth driving?
#   control.sh url                    print the instance base URL
#   control.sh script <feature>       write the BrowserOS run script for drive/<feature>.js
#   control.sh collect <outputId> <label>   copy a BrowserOS saved output into evidence/
#   control.sh down                   stop the preview we started, keep evidence and logs
#   control.sh runs                   list runs (live or down)
#
# Every command except up/runs acts on $VERIFY_RUN, or on the newest live run.
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "$0")/.." && pwd)"
REPO="$(cd "$SKILL_DIR/../../.." && pwd)"
HOME_DIR="${VERIFY_SDF_LANDINGPAGE_HOME:-$HOME/.cache/verify-sdf-landingpage}"
BROWSEROS_OUT="${BROWSEROS_TOOL_OUTPUT:-$HOME/.browseros/tool-output}"
ASTRO="$REPO/node_modules/.bin/astro"
TITLE='<title>SDF: Know which agent work actually shipped</title>'
WATCHED=(src public astro.config.mjs package.json package-lock.json tsconfig.json)

die() { echo "error: $*" >&2; exit 1; }

port_busy() { lsof -nP -iTCP:"$1" -sTCP:LISTEN >/dev/null 2>&1; }

owns_port() {
  local out
  out="$(lsof -nP -a -p "$1" -iTCP:"$2" -sTCP:LISTEN 2>/dev/null || true)"
  [[ "$out" == *"127.0.0.1:$2 (LISTEN)"* ]]
}

serves_home() {
  local body
  body="$(curl -fsS --max-time 2 "$1/" 2>/dev/null || true)"
  [[ "$body" == *"$TITLE"* ]]
}

is_our_preview() {
  local cmd
  cmd="$(ps -o command= -p "$1" 2>/dev/null || true)"
  [[ "$cmd" == *"astro preview"*"--outDir $2"* ]]
}

latest_live_run() {
  local d
  while IFS= read -r d; do
    [[ -f "$d/state.env" ]] && { echo "$d"; return 0; }
  done < <(ls -1d "$HOME_DIR"/runs/*/ 2>/dev/null | sed 's:/$::' | sort -r)
  return 1
}

resolve_run() {
  if [[ -n "${VERIFY_RUN:-}" ]]; then
    [[ -d "$VERIFY_RUN" ]] || die "VERIFY_RUN=$VERIFY_RUN is not a directory"
    echo "$VERIFY_RUN"
    return
  fi
  latest_live_run || die "no live run under $HOME_DIR/runs; start one with: $0 up"
}

load_state() {
  RUN="$(resolve_run)"
  [[ -f "$RUN/state.env" ]] || die "$RUN has no state.env (already down; see $RUN/instance.env)"
  # shellcheck disable=SC1091
  source "$RUN/state.env"
}

cmd_up() {
  local port="" want=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --port) want="${2:-}"; shift 2 ;;
      *) die "unknown flag: $1" ;;
    esac
  done
  [[ -x "$ASTRO" ]] || die "missing $ASTRO; run npm ci in $REPO first"
  node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)' \
    || die "Node 22+ required, found $(node --version)"

  if [[ -n "$want" ]]; then
    port_busy "$want" && die "port $want is busy; omit --port to pick a free one"
    port="$want"
  else
    local p
    for p in $(seq 4321 4421); do
      port_busy "$p" || { port="$p"; break; }
    done
    [[ -n "$port" ]] || die "no free port in 4321-4421"
  fi

  RUN="$HOME_DIR/runs/$(date +%Y%m%d-%H%M%S)-$$"
  mkdir -p "$RUN/logs" "$RUN/evidence"
  : >"$RUN/build.stamp"

  echo "build: astro build --outDir $RUN/site"
  if ! (cd "$REPO" && "$ASTRO" build --outDir "$RUN/site") >"$RUN/logs/build.log" 2>&1; then
    tail -20 "$RUN/logs/build.log" >&2
    die "build failed; full log: $RUN/logs/build.log"
  fi
  [[ -f "$RUN/site/index.html" ]] || die "build wrote no $RUN/site/index.html"

  # setsid: the preview must outlive the agent shell that ran `up`.
  (cd "$REPO" && exec /usr/bin/perl -MPOSIX -e 'POSIX::setsid() or die "setsid: $!\n"; exec @ARGV or die "exec: $!\n"' \
    "$ASTRO" preview --ignore-lock --host 127.0.0.1 --port "$port" --outDir "$RUN/site") \
    >"$RUN/logs/preview.log" 2>&1 </dev/null &
  local pid=$! url="http://127.0.0.1:$port" ready=0 i
  for i in $(seq 1 120); do
    kill -0 "$pid" 2>/dev/null || { cat "$RUN/logs/preview.log" >&2; die "preview exited during startup"; }
    if grep -q "ready in" "$RUN/logs/preview.log" && serves_home "$url"; then
      ready=1
      break
    fi
    sleep 0.25
  done
  if [[ "$ready" != 1 ]] || ! owns_port "$pid" "$port"; then
    kill -TERM "$pid" 2>/dev/null || true
    cat "$RUN/logs/preview.log" >&2
    die "preview pid $pid never served $url"
  fi

  {
    printf 'PID=%q\n' "$pid"
    printf 'PORT=%q\n' "$port"
    printf 'URL=%q\n' "$url"
    printf 'SITE=%q\n' "$RUN/site"
    printf 'REPO_ROOT=%q\n' "$REPO"
    printf 'REV=%q\n' "$(git -C "$REPO" rev-parse --short HEAD 2>/dev/null || echo unknown)"
    printf 'DIRTY=%q\n' "$(git -C "$REPO" status --porcelain -- "${WATCHED[@]}" 2>/dev/null | wc -l | tr -d ' ')"
    printf 'STARTED=%q\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
  } >"$RUN/state.env"

  echo "ready: $url (preview pid $pid)"
  echo "RUN=$RUN"
  echo "evidence: $RUN/evidence"
}

cmd_doctor() {
  load_state
  local fail=0 code body css stale
  ok() { echo "ok:   $*"; }
  bad() { echo "FAIL: $*"; fail=1; }

  echo "run:  $RUN"
  [[ "$REPO_ROOT" == "$REPO" ]] && ok "built from $REPO" || bad "built from $REPO_ROOT, not $REPO"
  if kill -0 "$PID" 2>/dev/null && is_our_preview "$PID" "$SITE"; then
    ok "pid $PID is astro preview of $SITE"
  else
    bad "pid $PID is not our running preview"
  fi
  owns_port "$PID" "$PORT" && ok "pid $PID owns 127.0.0.1:$PORT" || bad "pid $PID does not own 127.0.0.1:$PORT"

  serves_home "$URL" && ok "GET / serves the SDF home page" || bad "GET $URL/ is not the SDF home page"
  body="$(curl -fsS --max-time 3 "$URL/" 2>/dev/null || true)"
  css="$(printf '%s' "$body" | grep -oE '/_astro/[^"]+\.css' | head -1 || true)"
  if [[ -n "$css" ]]; then
    code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 3 "$URL$css")"
    [[ "$code" == 200 ]] && ok "built stylesheet $css served" || bad "GET $css returned $code"
  else
    bad "home page links no /_astro/*.css"
  fi
  code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 3 "$URL/blog")"
  [[ "$code" == 200 ]] && ok "GET /blog 200" || bad "GET /blog returned $code"
  code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 3 "$URL/verify-doctor-missing")"
  [[ "$code" == 404 ]] && ok "unknown path 404" || bad "unknown path returned $code"

  stale="$(cd "$REPO" && { find "${WATCHED[@]}" -newer "$RUN/build.stamp" -type f ! -name .DS_Store 2>/dev/null || true; } | head -5 | tr '\n' ' ')"
  if [[ -z "$stale" ]]; then
    ok "build current: rev $REV, $DIRTY uncommitted watched file(s) at build"
  else
    bad "sources changed since build: $stale(run down, then up)"
  fi
  return "$fail"
}

cmd_url() {
  load_state
  echo "$URL"
}

cmd_script() {
  local feature="${1:-}" src out
  [[ -n "$feature" ]] || die "usage: $0 script <feature>"
  src="$SKILL_DIR/drive/$feature.js"
  [[ -f "$src" && "$feature" != lib ]] || die "no drive script $src; have: $(ls "$SKILL_DIR/drive" | grep -v '^lib\.js$' | sed 's/\.js$//' | tr '\n' ' ')"
  load_state
  out="$RUN/evidence/$feature/run.js"
  mkdir -p "$(dirname "$out")"
  { printf 'const BASE = "%s";\n' "$URL"; cat "$SKILL_DIR/drive/lib.js" "$src"; } >"$out"
  echo "$out"
}

cmd_collect() {
  local id="${1:-}" label="${2:-}" src dest
  [[ "$id" =~ ^[0-9a-f-]{36}$ ]] || die "usage: $0 collect <outputId> <label>"
  [[ "$label" =~ ^[A-Za-z0-9._-]+$ ]] || die "label must match [A-Za-z0-9._-]+"
  RUN="$(resolve_run)"
  src="$(ls -1d "$BROWSEROS_OUT"/*/"$id" 2>/dev/null | head -1 || true)"
  [[ -n "$src" && -d "$src" ]] || die "BrowserOS output $id not under $BROWSEROS_OUT (outputs expire after 24 h; BrowserOS must run on this machine)"
  dest="$RUN/evidence/$label/$id"
  mkdir -p "$dest"
  cp -R "$src"/. "$dest"/
  echo "collected $id -> $dest"
  ls -1 "$dest" | sed 's/^/  /'
}

cmd_down() {
  load_state
  local i
  if kill -0 "$PID" 2>/dev/null; then
    if is_our_preview "$PID" "$SITE"; then
      kill -TERM "$PID"
      for i in $(seq 1 20); do
        kill -0 "$PID" 2>/dev/null || break
        sleep 0.25
      done
      kill -0 "$PID" 2>/dev/null && kill -KILL "$PID"
      echo "stopped preview pid $PID"
    else
      echo "warn: pid $PID is no longer our preview; left it alone" >&2
    fi
  else
    echo "preview pid $PID already gone"
  fi
  owns_port "$PID" "$PORT" && die "pid $PID still listens on $PORT"

  [[ "$SITE" == "$HOME_DIR/runs/"*/site ]] || die "refusing to remove $SITE (outside $HOME_DIR/runs)"
  rm -rf "$SITE" "$RUN/build.stamp"
  mv "$RUN/state.env" "$RUN/instance.env"
  printf 'DOWN_AT=%q\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >>"$RUN/instance.env"
  echo "removed $SITE"
  echo "kept: $RUN"
  (cd "$RUN" && find evidence logs -type f | sort | sed 's/^/  /')
  echo "close any BrowserOS tab still on $URL"
}

cmd_runs() {
  local d
  for d in "$HOME_DIR"/runs/*/; do
    [[ -d "$d" ]] || continue
    if [[ -f "$d/state.env" ]]; then echo "live  ${d%/}"; else echo "down  ${d%/}"; fi
  done
}

case "${1:-}" in
  up) shift; cmd_up "$@" ;;
  doctor) cmd_doctor ;;
  url) cmd_url ;;
  script) shift; cmd_script "$@" ;;
  collect) shift; cmd_collect "$@" ;;
  down) cmd_down ;;
  runs) cmd_runs ;;
  *) sed -n '2,12p' "$0"; exit 2 ;;
esac
