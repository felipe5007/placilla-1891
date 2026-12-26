set -e
tmp=$(mktemp -d)
unzip -q Placilla-1891-V0.13-fuentes.zip -d "$tmp"
cd "$tmp"
npm ci --no-audit --no-fund --prefer-offline
node build.cjs
sha256sum -c SHA256SUMS
node run9.cjs replay12
echo PASS
