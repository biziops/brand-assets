import assert from 'node:assert/strict';
import test from 'node:test';
import { refreshChina } from '../scripts/refresh-china.mjs';

test('revalidate only the zh-brand-assets hostname and refuse ambiguous zone selection', async () => {
  let requests = [];
  const zone = {ZoneName:'re8ch.com',ZoneId:'zone-test'};
  const client = {
    DescribeZones: async () => ({ Zones: [zone, {ZoneName:'other.example',ZoneId:'unused'}] }),
    CreatePurgeTask: async req => { requests.push(req); return {JobId:'test'}; },
  };
  assert.equal(await refreshChina(client), 'test');
  for (const Zones of [[],[zone,zone]]) {
    await assert.rejects(refreshChina({...client,DescribeZones:async()=>({Zones})}), /Expected one/);
  }
  await assert.rejects(refreshChina({...client, CreatePurgeTask: async () => ({FailedList: [{}]})}), /did not accept/);
  assert.deepEqual(requests, [{ZoneId:'zone-test', Type:'purge_host',Method:'invalidate',Targets:['zh-brand-assets.re8ch.com']}]);
});
