import 'dotenv/config';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { getStore } from '../src/server/database';
let muted=false;
const output=new Writable({write(chunk,_encoding,callback){if(!muted)process.stdout.write(chunk);callback();}});
const terminal=createInterface({input:process.stdin,output,terminal:!!process.stdin.isTTY});
try {
  const username=await terminal.question('Yönetici kullanıcı adı: ');
  process.stdout.write('Parola (en az 12 karakter, gösterilmez): ');muted=true;
  const password=await terminal.question('');muted=false;process.stdout.write('\n');
  getStore().createAdmin(username.trim(),password);
  console.log('Yönetici SQLite veritabanında oluşturuldu. /wxm adresinden giriş yapabilirsiniz.');
}catch(error){console.error(error instanceof Error?error.message:error);process.exitCode=1;}
finally{terminal.close();}
