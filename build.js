// Builds index.html from src/template.html + src/data.js
// Usage: node build.js
const fs = require('fs');
const tpl = fs.readFileSync('src/template.html', 'utf8');
const data = fs.readFileSync('src/data.js', 'utf8').trim();
fs.writeFileSync('index.html', tpl.replace('/*__DATA__*/', data));
console.log('index.html written');
