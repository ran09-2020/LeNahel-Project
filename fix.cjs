const fs = require('fs');

const geminiPath = './src/lib/gemini.ts';
let content = fs.readFileSync(geminiPath, 'utf-8');

content = content.replace(/return \{ response: hebrewResponse, rawJson \};\r?\n\}\r?\n;\r?\n\}/g, 'return { response: hebrewResponse, rawJson };\n}');

fs.writeFileSync(geminiPath, content, 'utf-8');
console.log('Fixed extra braces');
