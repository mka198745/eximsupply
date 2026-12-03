import fs from 'fs';
const pkg = JSON.parse(fs.readFileSync('./node_modules/pdf-parse/package.json', 'utf8'));
console.log('Package Name:', pkg.name);
console.log('Package Version:', pkg.version);
console.log('Package Description:', pkg.description);
console.log('Package Main:', pkg.main);
