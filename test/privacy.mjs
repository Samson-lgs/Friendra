// Run with Node 18+ against the local Realtime Database emulator only.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const rules = JSON.parse(readFileSync(new URL('../database.rules.json', import.meta.url)));
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
async function check(uid, path, body, allowed = true, method = body === undefined ? 'GET' : 'PUT') {
  const claims = { iss:'https://securetoken.google.com/demo-friendra', aud:'demo-friendra', sub: uid, user_id: uid, email: uid+'@example.com', email_verified: uid !== 'unverified', iat: Math.floor(Date.now()/1000) };
  const token = uid === 'admin' ? '' : encode({alg:'none',typ:'JWT'})+'.'+encode(claims)+'.';
  const res = await fetch('http://127.0.0.1:19001/'+path+'.json?ns=demo-friendra'+(token ? '&auth='+token : ''), {
    method, headers: uid === 'admin' ? {Authorization:'Bearer owner'} : {}, body: JSON.stringify(body)
  });
  const result = await res.json();
  assert.equal(res.status, allowed ? 200 : 401, uid+' '+method+' '+path+' '+JSON.stringify(result));
  return result;
}
await check('admin', '.settings/rules', rules);
await check('admin', '', null);
const location = 'users/a/locationV2';
await check('a', location, {sharing:true,latitude:1,longitude:2});
await check('b', location, undefined, false);
await check('b','connections/a_b',{userA:'a',userB:'b'},false);
const friend = uid => ({uid, name:uid,email:uid+'@example.com',requestId:'invite',status:'Connected'});
const one = 'friendsV2/a/b', two = 'friendsV2/b/a';
const accept = {[one]:friend('b'),[two]:friend('a'),'invites/invite':null};
const patch = (uid, data, ok) => check(uid,'',data,ok,'PATCH');
await patch('b',accept,false);
const timestamp = {'.sv':'timestamp'};
const remove = {[one]:null,[two]:null,'revokedAt/a/b':timestamp,'revokedAt/b/a':timestamp};
const invite = {createdAt:timestamp,senderUid:'a',senderName:'Alice',senderEmail:'a@example.com',recipientEmail:'b@example.com',status:'pending'};
await check('unverified','invites/unverified',{...invite,senderUid:'unverified',senderEmail:'unverified@example.com'},false);
await check('a','invites/old',invite);
await check('c','invites/invite',invite,false);
await check('a','invites/invite',invite);
await patch('a',accept,false);
await patch('c',accept,false);
await patch('b',{[one]:friend('b'),[two]:friend('a')},false);
await patch('b',accept,true);
assert.equal((await check('b',location)).latitude, 1);
await check('b',location,null,false);
await check('a',location,{sharing:true,latitude:3,longitude:4});
assert.equal((await check('b',location)).latitude,3);
await check('a',location,null);
assert.equal(await check('b',location),null);
await check('a',location,{sharing:true,latitude:5,longitude:6});
assert.equal((await check('b',location)).latitude,5);
const reverse = 'users/b/locationV2';
await check('b',reverse,{sharing:true,latitude:7,longitude:8});
assert.equal((await check('a',reverse)).latitude,7);
await check('b','users/a',undefined,false);
await check('b','friendsV2/a',undefined,false);
await check('b',one,null,false);
await patch('a',{[one]:null,[two]:null},false);
await patch('a',remove,true);
await check('a',reverse,undefined,false);
await patch('b',{[one]:{...friend('b'),requestId:'old'},[two]:{...friend('a'),requestId:'old'},'invites/old':null},false);
await check('b',location,undefined,false);
await patch('b',accept,false);
await check('a','invites/invite',invite);
await patch('b',accept,true);
await patch('b',remove,true);
await check('b',location,undefined,false);
console.log('Privacy checks passed');
