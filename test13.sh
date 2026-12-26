set -e
npm test >r13/npm.log 2>&1
node paths.cjs >r13/campaign.log
for i in save6 probe explore81 tests81 socialTests; do node $i.cjs >r13/$i.log;done
sha256sum -c SHA256SUMS
echo PASS > r13/regression.log
