import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {SQLiteStore,ConflictError,tokenHash} from '../src/server/database';

test('SQLite persists state across connection close/reopen',()=>{
  const dir=mkdtempSync(path.join(os.tmpdir(),'eximera-db-test-'));const file=path.join(dir,'app.sqlite');
  try{
    const first=new SQLiteStore(file);first.put('wxm_header',JSON.stringify({brand:'Saved on server'}));first.addRecord('coffee:rfqRequests',{reference:'TEST-1'});first.db.close();
    const second=new SQLiteStore(file);assert.deepEqual(second.json('wxm_header',{}),{brand:'Saved on server'});assert.equal(second.records('coffee:rfqRequests').length,1);second.db.close();
  }finally{rmSync(dir,{recursive:true,force:true});}
});
test('revision check atomically rejects a stale concurrent multi-key update',()=>{
  const db=new SQLiteStore(':memory:');db.put('a','[]');db.put('b','[]');
  db.batch([{key:'a',value:'[1]',revision:1,scope:'global'}]);
  assert.throws(()=>db.batch([{key:'b',value:'[2]',revision:1,scope:'global'},{key:'a',value:'[3]',revision:1,scope:'global'}]),ConflictError);
  assert.deepEqual(db.json('a',[]),[1]);assert.deepEqual(db.json('b',[]),[]);db.db.close();
});
test('visitor preferences and namespace records remain isolated',()=>{
  const db=new SQLiteStore(':memory:');db.put('eximera_lang','tr','visitor:a');db.put('eximera_lang','en','visitor:b');
  assert.equal(db.get('eximera_lang','visitor:a')?.value,'tr');assert.equal(db.get('eximera_lang','visitor:b')?.value,'en');assert.equal(db.get('eximera_lang'),undefined);
  db.addRecord('buyer:rfqs',{id:1},'buyer-a');db.addRecord('buyer:rfqs',{id:2},'buyer-b');
  assert.deepEqual(db.records('buyer:rfqs','buyer-a'),[{id:1}]);db.db.close();
});
test('sessions require real password verification and survive reopening',()=>{
  const db=new SQLiteStore(':memory:');db.createAdmin('unit_admin','unit-test-password-at-least-12');
  assert.equal(db.login('unit_admin','incorrect'),null);assert.equal(db.session('admin_token_forged'),undefined);
  const token=db.login('unit_admin','unit-test-password-at-least-12')!;assert.ok(token);assert.equal(db.session(token)?.role,'admin');
  const row=db.db.prepare('SELECT password_hash FROM users').get()!;assert.ok(!String(row.password_hash).includes('unit-test-password'));
  db.logout(token);assert.equal(db.session(token),undefined);db.db.close();
});
test('delete tombstones retain revisions to prevent ABA overwrite',()=>{
  const db=new SQLiteStore(':memory:');db.put('history','[]');db.batch([{key:'history',value:null,revision:1,scope:'global'}]);
  assert.equal(db.get('history')?.revision,2);assert.equal(db.get('history')?.value,'null');
  assert.throws(()=>db.batch([{key:'history',value:'[1]',revision:0,scope:'global'}]),ConflictError);db.db.close();
});

test('module records retain their returned identifier',()=>{
  const db=new SQLiteStore(':memory:');const id=db.addRecord('buyer:rfqs',{title:'New RFQ'},'buyer-a');
  assert.equal(db.records('buyer:rfqs','buyer-a')[0].id,id);db.db.close();
});

test('temporary administrator password and active sessions stop working at account expiry',()=>{
  const db=new SQLiteStore(':memory:');
  db.createAdmin('temporary_admin','a-unique-password-123');
  const id=db.addRecord('auth:temporary',{username:'temporary_admin',expiresAt:Date.now()+60000});
  const token=db.login('temporary_admin','a-unique-password-123');assert.ok(token);
  assert.equal(db.session(token!)?.username,'temporary_admin');
  db.db.prepare("UPDATE records SET payload=json_set(payload,'$.expiresAt',?) WHERE id=?").run(Date.now()-1,id);
  assert.equal(db.login('temporary_admin','a-unique-password-123'),null);
  assert.equal(db.session(token!),undefined);db.db.close();
});

test('profile metadata is exposed without credentials',()=>{
  const db=new SQLiteStore(':memory:');db.createAdmin('profile_admin','current-password-123');
  const user=db.db.prepare("SELECT id FROM users WHERE username='profile_admin'").get() as {id:string};
  const profile=db.getProfile(user.id)!;
  assert.equal(profile.username,'profile_admin');assert.equal(profile.role,'admin');assert.ok(profile.createdAt);assert.equal(profile.temporaryUntil,null);
  db.db.close();
});

test('password change requires current password and closes other sessions',()=>{
  const db=new SQLiteStore(':memory:');db.createAdmin('profile_admin','current-password-123');
  const user=db.db.prepare("SELECT id FROM users WHERE username='profile_admin'").get() as {id:string};
  const first=db.login('profile_admin','current-password-123')!;const second=db.login('profile_admin','current-password-123')!;
  assert.throws(()=>db.changePassword(user.id,'wrong-password-123','new-password-1234'));
  assert.ok(db.login('profile_admin','current-password-123'));
  db.changePassword(user.id,'current-password-123','new-password-1234',tokenHash(first));
  assert.equal(db.session(first)?.username,'profile_admin','current session is preserved');
  assert.equal(db.session(second),undefined,'other sessions are revoked');
  assert.equal(db.login('profile_admin','current-password-123'),null,'old password is rejected');
  assert.ok(db.login('profile_admin','new-password-1234'));
  db.db.close();
});
