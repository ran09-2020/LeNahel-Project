const fs = require('fs');
let c = fs.readFileSync('src/hooks/useStationOutputsConfig.ts', 'utf8');
c = c.replace(/## \\/g, "## ${g('קח איתך לדרך', 'קחי איתך לדרך')}");
c = c.replace(/## \r?\n/g, "## ${g('קח איתך לדרך', 'קחי איתך לדרך')}\n");
fs.writeFileSync('src/hooks/useStationOutputsConfig.ts', c, 'utf8');
