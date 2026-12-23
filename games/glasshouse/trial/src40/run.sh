{ echo "(function (root) {'use strict'; const L = root.Glasshouse.LEVELS;"; cat /tmp/gh/v40/00-scale.js $(ls /tmp/gh/v40/[0-9][0-9]-*.js | grep -v 00-scale); echo "})(typeof window !== 'undefined' ? window : globalThis);"; } > /tmp/gh/v40/levels.js
cp /tmp/gh/v40/levels.js /home/user/v40-preview/levels.js
