# build the preview: redesigned machine levels in odd slots, current glasshouse levels in even slots
V=/tmp/gh/v40; M=/tmp/gh/m
{ echo "(function (root) {'use strict'; const L = root.Glasshouse.LEVELS;"; cat $V/00-scale.js
  for n in $(seq -w 1 41); do if [ -f $M/$n.js ]; then cat $M/$n.js; else f=$(ls $V/$n-*.js 2>/dev/null | head -1); [ -n "$f" ] && cat $f; fi; done
  echo "})(typeof window !== 'undefined' ? window : globalThis);"; } > $M/levels.js
mkdir -p /home/user/m-preview; cp /home/user/puzzle-library/games/glasshouse/{engine.js,art.js} /home/user/m-preview/; cp /home/user/puzzle-library/games/glasshouse/index.html /home/user/m-preview/index.html; cp $M/levels.js /home/user/m-preview/levels.js
python3 - <<'PY'
p='/home/user/m-preview/index.html'; s=open(p).read()
hook=open('/tmp/gh/m/hook.txt').read()
s=s.replace("const KEY = 'glasshouse-v1'","const KEY = 'glasshouse-40-test'").replace("n > save.open ? 'disabled'","n > save.open && !L.sample ? 'disabled'")
s=s.replace("n > save.open && !L.sample ? 'disabled' : ''","''")
s=s.replace("<b>${L.kind === 'machine' ? '⚙' : n}</b>","<b>${L.kind === 'machine' ? '⚙' + n : n}</b>")
s=s.replace("made = (save.made || {})[n - 1] || 0;","made = (save.made || {})[n - 1] || (LEVELS[n - 2] && LEVELS[n - 2].well) || 0;")
if 'glasshouseAct' not in s: s=s.replace('requestAnimationFrame(frame);\n', hook+'\nrequestAnimationFrame(frame);\n', 1)
open(p,'w').write(s)
PY
