import {test} from 'node:test';
import assert from 'node:assert/strict';
import {applyServerSnapshot,databaseState,flushDatabaseState,databaseStatus,initializeDatabaseState} from '../src/utils/databaseState';

test('render cache only commits through SQLite HTTP API; failures remain dirty and retryable',async()=>{
 const original=globalThis.fetch;let fail=true;const requests:any[]=[];
 try{
  applyServerSnapshot({engine:'SQLite',user:null,rows:[{key:'eximera_lang',value:'tr',revision:2}]});
  globalThis.fetch=async(input,options)=>{
    requests.push({input,options});
    if(fail)return new Response(JSON.stringify({error:'Database unavailable'}),{status:503});
    const changes=JSON.parse(options!.body as string).changes;
    return new Response(JSON.stringify({rows:changes.map((c:any)=>({...c,value:c.value??'null',revision:c.revision+1}))}),{status:200});
  };
  databaseState.setItem('eximera_lang','en');
  await assert.rejects(flushDatabaseState(),/Database unavailable/);
  assert.equal(databaseStatus().pending,1);assert.match(databaseStatus().error,/Database unavailable/);
  assert.equal(databaseState.getItem('eximera_lang'),'en');
  fail=false;await flushDatabaseState();assert.equal(databaseStatus().pending,0);
  assert.equal(requests[1].input,'/api/storage/state');
  assert.equal(JSON.parse(requests[1].options.body).changes[0].revision,2);
  databaseState.setItem('eximera_lang','tr');await flushDatabaseState();
  assert.equal(JSON.parse(requests[2].options.body).changes[0].revision,3);
  databaseState.removeItem('eximera_lang');await flushDatabaseState();assert.equal(databaseState.getItem('eximera_lang'),null);
  globalThis.fetch=async()=>new Response('not json',{status:500});
  await assert.rejects(initializeDatabaseState());
 }finally{globalThis.fetch=original;}
});

test('an older bootstrap response cannot roll back an edit committed during the fetch',async()=>{
 const original=globalThis.fetch;
 try{
  applyServerSnapshot({engine:'SQLite',user:null,rows:[{key:'eximera_lang',value:'tr',revision:5}]});
  let resolveBootstrap!:(value:Response)=>void;
  globalThis.fetch=async(input,options)=>{
    if(String(input).endsWith('/bootstrap'))return new Promise<Response>(resolve=>{resolveBootstrap=resolve;});
    const changes=JSON.parse(options!.body as string).changes;
    return new Response(JSON.stringify({rows:changes.map((c:any)=>({...c,revision:c.revision+1}))}));
  };
  const refresh=initializeDatabaseState();
  databaseState.setItem('eximera_lang','en');await flushDatabaseState();
  resolveBootstrap(new Response(JSON.stringify({engine:'SQLite',user:null,rows:[{key:'eximera_lang',value:'tr',revision:5}]})));
  await refresh;
  assert.equal(databaseState.getItem('eximera_lang'),'en');assert.equal(databaseStatus().pending,0);
 }finally{globalThis.fetch=original;}
});
