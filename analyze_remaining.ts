import fs from 'fs';

const content = fs.readFileSync('fetched_arena_real.html', 'utf8');

const targetNames = ['rT', 'uT', 'fT', 'hT', 'yT', 'gT', 'vT'];

targetNames.forEach(name => {
  const index = content.indexOf(`function ${name}`);
  if (index !== -1) {
    console.log(`\n\n=== FUNCTION ${name} ===`);
    console.log(content.slice(index, index + 3500));
  } else {
    console.log(`\nCould not find function/const ${name}`);
  }
});
