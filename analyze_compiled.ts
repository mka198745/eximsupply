import fs from 'fs';

const content = fs.readFileSync('fetched_arena_real.html', 'utf8');

const targetNames = ['K3', 'Z3', 'W3', 'tT', 'aT', 'iT', 'rT', 'uT', 'fT', 'hT', 'yT', 'gT', 'vT'];

targetNames.forEach(name => {
  const index = content.indexOf(`function ${name}`);
  if (index !== -1) {
    console.log(`\n\n=== FUNCTION ${name} ===`);
    // Find next function or close bracket or slice 15000 chars to cover the component
    console.log(content.slice(index, index + 10000));
  } else {
    const index2 = content.indexOf(`const ${name}`);
    if (index2 !== -1) {
      console.log(`\n\n=== CONST ${name} ===`);
      console.log(content.slice(index2, index2 + 10000));
    } else {
      console.log(`\nCould not find function/const ${name}`);
    }
  }
});
