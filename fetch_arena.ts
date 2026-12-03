import https from 'https';
import fs from 'fs';

function request(url: string, headers: any = {}): Promise<{ statusCode?: number, headers: any, data: string }> {
  return new Promise((resolve, reject) => {
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
        ...headers
      }
    };
    https.get(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data
        });
      });
    }).on('error', reject);
  });
}

async function run() {
  try {
    console.log('Step 1: fetching main page...');
    const step1 = await request('https://019ef4f1-acdc-7e2b-bb8b-e0b75ccf9f16.arena.site/');
    console.log('Step 1 Status:', step1.statusCode);
    const cookiesArr = step1.headers['set-cookie'] || [];
    console.log('Step 1 Cookies:', cookiesArr);

    const cookies = cookiesArr.map((c: string) => c.split(';')[0]).join('; ');
    console.log('Formatted cookies for Step 2:', cookies);

    console.log('\nStep 2: fetching embed page with cookie...');
    const step2 = await request('https://019ef4f1-acdc-7e2b-bb8b-e0b75ccf9f16.arena.site/?embed=true', {
      'Cookie': cookies,
      'Referer': 'https://019ef4f1-acdc-7e2b-bb8b-e0b75ccf9f16.arena.site/'
    });
    console.log('Step 2 Status:', step2.statusCode);
    console.log('Step 2 Headers:', JSON.stringify(step2.headers, null, 2));
    console.log('Step 2 Data Length:', step2.data.length);
    if (step2.data.length > 0) {
      fs.writeFileSync('fetched_arena_real.html', step2.data);
      console.log('Wrote actual content to fetched_arena_real.html!');
    }
  } catch (err: any) {
    console.error('Error in run:', err.message);
  }
}

run();
