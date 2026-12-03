import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, chmodSync } from 'node:fs';
import { getStore } from '../src/server/database';

// Deliberately opt-in, never called by normal startup or build.
const username = process.argv[2] || 'gecici_admin';
const password = 'Exim-' + randomBytes(12).toString('base64url') + '!';
const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
const db=getStore() as any;
try {
  db.transaction(()=>{
    db.createAdmin(username,password);
    db.addRecord('auth:temporary',{username,expiresAt});
  });
  let env = existsSync('.env') ? readFileSync('.env','utf8') : '';
  const settings = {WXM_TEMP_LOGIN_ENABLED:'true',WXM_TEMP_ADMIN_USERNAME:username,WXM_TEMP_ADMIN_PASSWORD:password,WXM_TEMP_ADMIN_EXPIRES_AT:String(expiresAt)};
  for(const [key,value] of Object.entries(settings)) {
    env = env.replace(new RegExp(`^${key}=.*(?:\\r?\\n|$)`,'gm'),'');
    env += `\n${key}=${JSON.stringify(value)}\n`;
  }
  writeFileSync('.env',env,{mode:0o600});chmodSync('.env',0o600);
  console.log(`Geçici yönetici oluşturuldu.\nKullanıcı adı: ${username}\nŞifre: ${password}\nBitiş (UTC): ${new Date(expiresAt).toISOString()}\nSunucuyu yeniden başlatın. Otomatik giriş için parola tarayıcıya gönderilmez.\nKapatmak için .env içinde WXM_TEMP_LOGIN_ENABLED=false yapıp sunucuyu yeniden başlatın.`);
} finally {(db as any).db.close();}
