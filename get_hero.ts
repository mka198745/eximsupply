import fs from 'fs';

const content = fs.readFileSync('fetched_arena_real.html', 'utf8');

const index = content.indexOf('function Z3');
if (index !== -1) {
  console.log('=== HERO SECTION ===');
  console.log(content.slice(index, index + 3500));
} else {
  console.log('Could not find Z3');
}
