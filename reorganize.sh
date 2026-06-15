#!/usr/bin/env bash
# reorganize.sh
# Reads the first-line path comment from each file and copies it to that
# path, relative to the directory where this script lives.
#
# Supported comment styles:
#   /* path/to/file */    CSS
#   // path/to/file       TypeScript / JS / JSONC
#   # path/to/file        shell / YAML / Python
#   <!-- path/to/file --> HTML
#
# If line 1 is a shebang (#!), line 2 is used instead.
#
# Usage:
#   bash reorganize.sh              # recurse current dir
#   bash reorganize.sh f1 f2 ...    # explicit file list

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SELF="$(realpath "${BASH_SOURCE[0]}")"

# ---------------------------------------------------------------------------
extract_path() {
  local file="$1"
  local line
  line="$(head -n1 "$file")"

  # Shebang on line 1? Use line 2 instead.
  if [[ "$line" == "#!"* ]]; then
    line="$(sed -n '2p' "$file")"
  fi

  # Strip CSS block comment  /* ... */
  if [[ "$line" == "/*"* ]]; then
    line="${line#/\*}"
    line="${line%\*/}"
  # Strip HTML comment  <!-- ... -->
  elif [[ "$line" == "<!--"* ]]; then
    line="${line#<!--}"
    line="${line%-->}"
  # Strip JS/TS line comment  // ...
  elif [[ "$line" == "//"* ]]; then
    line="${line#//}"
  # Strip shell/YAML/Python line comment  # ...
  elif [[ "$line" == "#"* ]]; then
    line="${line###}"
  fi

  # Trim surrounding whitespace
  line="$(echo "$line" | xargs 2>/dev/null || echo "$line")"

  # Validate: non-empty, relative (no leading /), no spaces
  if [[ -z "$line" || "$line" == /* || "$line" =~ [[:space:]] ]]; then
    echo ""
  else
    echo "$line"
  fi
}

# ---------------------------------------------------------------------------
unique_dest() {
  local dest="$1"
  [[ ! -e "$dest" ]] && { echo "$dest"; return; }
  local dir base ext n candidate
  dir="$(dirname "$dest")"
  base="$(basename "$dest")"
  if [[ "$base" == *.* ]]; then
    ext=".${base##*.}"; base="${base%$ext}"
  else
    ext=""
  fi
  n=1
  while true; do
    candidate="${dir}/${base}(${n})${ext}"
    [[ ! -e "$candidate" ]] && { echo "$candidate"; return; }
    ((n++))
  done
}

# ---------------------------------------------------------------------------
# strip_json_comment <file>
# Removes the path-comment line from a copied .json file so the result is
# valid JSON.  Works out which line to delete (1, or 2 when line 1 is a
# shebang) and rewrites the file via a temp file — portable on Linux & macOS.
strip_json_comment() {
  local file="$1"
  local first_line line_num tmp
  first_line="$(head -n1 "$file")"
  line_num=1
  [[ "$first_line" == "#!"* ]] && line_num=2
  tmp="$(mktemp)"
  sed "${line_num}d" "$file" > "$tmp" && mv "$tmp" "$file"
}

# ---------------------------------------------------------------------------
process_file() {
  local src
  src="$(realpath "$1")"
  [[ "$src" == "$SELF" ]] && return   # never process the script itself

  local rel_path
  rel_path="$(extract_path "$src")"

  if [[ -z "$rel_path" ]]; then
    echo "  [SKIP]   $(basename "$src")  (no path comment found)"
    return
  fi

  local dest="${SCRIPT_DIR}/${rel_path}"

  # Literally the same file — nothing to do
  if [[ -e "$dest" && "$(realpath "$dest")" == "$src" ]]; then
    echo "  [OK]     $rel_path  (already in place)"
    return
  fi

  if [[ -e "$dest" ]]; then
    local src_mtime dest_mtime
    src_mtime="$(stat -c %Y "$src" 2>/dev/null || stat -f %m "$src")"
    dest_mtime="$(stat -c %Y "$dest" 2>/dev/null || stat -f %m "$dest")"
    if [[ "$src_mtime" -ge "$dest_mtime" ]]; then
      echo "  [UPDATE] $rel_path"
      mkdir -p "$(dirname "$dest")"
      cp "$src" "$dest"
      if [[ "$dest" == *.json ]]; then strip_json_comment "$dest"; fi
    else
      local alt
      alt="$(unique_dest "$dest")"
      echo "  [KEEP]   $rel_path  (dest newer — saving source as $(basename "$alt"))"
      mkdir -p "$(dirname "$alt")"
      cp "$src" "$alt"
      if [[ "$alt" == *.json ]]; then strip_json_comment "$alt"; fi
    fi
  else
    echo "  [CREATE] $rel_path"
    mkdir -p "$(dirname "$dest")"
    cp "$src" "$dest"
    if [[ "$dest" == *.json ]]; then strip_json_comment "$dest"; fi
  fi
}

# ---------------------------------------------------------------------------
if [[ $# -gt 0 ]]; then
  files=("$@")
else
  mapfile -t files < <(
    find . -type f \
      ! -name "reorganize.sh" \
      ! -path '*/.git/*' \
      ! -path '*/node_modules/*' \
      ! -path '*/dist/*' \
    | sort
  )
fi

echo "Reorganizing ${#files[@]} file(s) into ${SCRIPT_DIR}/"
echo "---"
for f in "${files[@]}"; do
  process_file "$f"
done
echo "---"
echo "Done."