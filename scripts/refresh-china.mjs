// Revalidate changed objects only on the COS-backed production hostname.
export async function refreshChina(client) {
  const { Zones = [] } = await client.DescribeZones({
    Filters: [{ Name: 'zone-name', Values: ['re8ch.com'] }],
  });
  const exact = Zones.filter(z => z.ZoneName === 're8ch.com' && z.ZoneId);
  if (exact.length !== 1) throw new Error('Expected one accessible re8ch.com EdgeOne zone');
  const { JobId, FailedList } = await client.CreatePurgeTask({
    ZoneId: exact[0].ZoneId, Type: 'purge_host', Method: 'invalidate', Targets: ['zh-brand-assets.re8ch.com'],
  });
  if (!JobId || FailedList?.length) throw new Error('EdgeOne did not accept the zh-brand-assets refresh');
  return JobId;
}
