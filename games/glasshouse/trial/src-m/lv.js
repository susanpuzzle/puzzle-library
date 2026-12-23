// export level n from the built preview levels.js as a module for g.js
require('/home/user/puzzle-library/games/glasshouse/check-levels.js');   // loads the repo's levels first; clear them
globalThis.Glasshouse.LEVELS.length = 0; require('/tmp/gh/m/levels.js');
module.exports = globalThis.Glasshouse.LEVELS[+process.env.N - 1];
