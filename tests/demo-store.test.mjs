import assert from 'node:assert/strict';
import { DEMO_STORAGE_KEY, handleDemoRequest, memoryStorage } from '../client/src/services/demoDb.js';

const storage = memoryStorage();

const good = handleDemoRequest(storage, {
  method: 'post',
  url: '/auth/login',
  data: { username: 'demo@healthzone.app', password: 'demo123' },
});
assert.equal(good.status, 200, 'demo123 should sign in');
assert.equal(good.data.user.username, 'demo');
assert.equal(good.data.user.password, undefined);
assert.match(good.data.token, /^demo\.\d+\.local$/);

const alsoUsername = handleDemoRequest(storage, {
  method: 'post',
  url: '/auth/login',
  data: { username: 'demo', password: 'demo123' },
});
assert.equal(alsoUsername.status, 200, 'username demo should sign in with the same password');

const bad = handleDemoRequest(storage, {
  method: 'post',
  url: '/auth/login',
  data: { username: 'demo@healthzone.app', password: 'wrong-password' },
});
assert.equal(bad.status, 401, 'a wrong password should fail');
assert.equal(bad.data.error, 'Invalid credentials');
assert.equal(bad.data.token, undefined);

const headers = { authorization: `Bearer ${good.data.token}` };
const before = handleDemoRequest(storage, { method: 'get', url: '/water', headers });
assert.equal(before.status, 200);
const beforeTotal = before.data.total;

const posted = handleDemoRequest(storage, {
  method: 'post',
  url: '/water',
  headers,
  data: { amount: 250 },
});
assert.equal(posted.status, 201);

const after = handleDemoRequest(storage, { method: 'get', url: '/water', headers });
assert.equal(after.data.total, beforeTotal + 250, 'posting water should increase today\'s total');
assert.ok(storage.getItem(DEMO_STORAGE_KEY), 'the demo database stays after the session token is only held in memory');

console.log('demo store: login ok, wrong password 401, water total', beforeTotal, '->', after.data.total);
