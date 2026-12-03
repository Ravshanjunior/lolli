// Builds index.html from src/head.html + src/data.js + src/app.js
const fs=require('fs'),p=f=>fs.readFileSync(__dirname+'/src/'+f,'utf8');
fs.writeFileSync(__dirname+'/index.html',p('head.html')+p('data.js').trimEnd()+'\n'+p('app.js'));
