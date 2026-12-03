import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const base=process.env.TEST_BASE_URL;
class Client {
  cookies=new Map<string,string>();
  async request(route:string,method='GET',data?:unknown){
    const res=await fetch(base+route,{method,headers:{Cookie:[...this.cookies].map(([k,v])=>`${k}=${v}`).join('; '),'Content-Type':'application/json','X-WXM-Request':'1'},...(data===undefined?{}:{body:JSON.stringify(data)})});
    for(const cookie of res.headers.getSetCookie()){const pair=cookie.split(';')[0];const index=pair.indexOf('=');this.cookies.set(pair.slice(0,index),pair.slice(index+1));}
    return {status:res.status,data:await res.json()};
  }
}
test('SQLite HTTP integration: auth, public/private isolation, CAS, preferences, forms, coffee and shared persistence',{skip:!base},async()=>{
  const admin=new Client();const guest=new Client();const other=new Client();
  const bootstrap=await guest.request('/api/storage/bootstrap');assert.equal(bootstrap.status,200);assert.equal(bootstrap.data.engine,'SQLite');
  assert.ok(!bootstrap.data.rows.some((r:any)=>r.key==='wxm_submissions'));
  assert.equal((await guest.request('/api/storage/database')).status,401);
  assert.equal((await guest.request('/api/storage/state','PATCH',{changes:[{key:'wxm_header',value:'{}',revision:0}]})).status,403);
  const login=await admin.request('/api/storage/login','POST',{username:process.env.TEST_ADMIN_USERNAME,password:readFileSync(process.env.TEST_ADMIN_PASSWORD_FILE!,'utf8')});assert.equal(login.status,200);
  let state=(await admin.request('/api/storage/bootstrap')).data;
  assert.equal(state.user.role,'admin');assert.ok(state.rows.some((r:any)=>r.key==='wxm_submissions'));
  const prefs=await guest.request('/api/storage/state','PATCH',{changes:[{key:'eximera_lang',value:'en',revision:0}]});assert.equal(prefs.status,200);
  await other.request('/api/storage/bootstrap');
  assert.ok(!(await other.request('/api/storage/bootstrap')).data.rows.some((r:any)=>r.key==='eximera_lang'));
  const key='wxm_performance_history_v1';const row=state.rows.find((r:any)=>r.key===key);
  const revision=row.revision;
  assert.equal((await admin.request('/api/storage/state','PATCH',{changes:[{key,value:'[]',revision}]})).status,200);
  assert.equal((await admin.request('/api/storage/state','PATCH',{changes:[{key,value:'[]',revision}]})).status,409);
  const form=await guest.request('/api/storage/submissions','POST',{formId:'form-contact',formName:'Integration form',data:{Name:'SQLite persistence test',Email:'integration@example.com'}});assert.equal(form.status,201);
  const persisted=(await admin.request('/api/storage/bootstrap')).data.rows.find((r:any)=>r.key==='wxm_submissions');
  assert.ok(JSON.parse(persisted.value).some((r:any)=>r.id===form.data.id));
  assert.ok(!(await guest.request('/api/storage/bootstrap')).data.rows.some((r:any)=>r.key==='wxm_submissions'));
  assert.equal((await guest.request('/api/storage/submissions','POST',{formId:'invalid',formName:'invalid',data:{}})).status,422);
  const coffee=await guest.request('/api/contact','POST',{name:'Persistence test',email:'integration@example.com',message:'Durable SQLite integration test message'});assert.equal(coffee.status,200);
  const backup=await admin.request('/api/storage/export');assert.equal(backup.status,200);
  assert.ok(backup.data.records.some((r:any)=>r.collection==='coffee:contactMessages'&&JSON.parse(r.payload).reference===coffee.data.reference));
  const sqlite=(await admin.request('/api/storage/database')).data;assert.equal(sqlite.engine,'SQLite');assert.equal(sqlite.journalMode,'wal');
  const noCsrf=await fetch(base+'/api/storage/state',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({changes:[]})});assert.equal(noCsrf.status,403);
  const profile=await admin.request('/api/storage/profile');assert.equal(profile.status,200);assert.equal(profile.data.username,process.env.TEST_ADMIN_USERNAME);assert.equal(profile.data.role,'admin');assert.ok(profile.data.createdAt);
  const originalPassword=readFileSync(process.env.TEST_ADMIN_PASSWORD_FILE!,'utf8');
  const reused=new Client();await reused.request('/api/storage/login','POST',{username:process.env.TEST_ADMIN_USERNAME,password:originalPassword});
  assert.equal((await reused.request('/api/storage/password','POST',{currentPassword:'wrong-password-123',newPassword:'another-password-123'})).status,422);
  const changed=await admin.request('/api/storage/password','POST',{currentPassword:originalPassword,newPassword:'integration-new-password-123'});assert.equal(changed.status,200);
  assert.equal((await reused.request('/api/storage/database')).status,401,'other session is revoked');
  assert.equal((await admin.request('/api/storage/database')).status,200,'current session remains valid');
  await admin.request('/api/storage/password','POST',{currentPassword:'integration-new-password-123',newPassword:originalPassword});
  await admin.request('/api/storage/logout','POST');assert.equal((await admin.request('/api/storage/database')).status,401);
});
