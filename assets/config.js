// Port Virtual Game pilot 261214PVG – site configuration.
// After deploying apps-script/Code.gs as a web app, paste its URL below.
window.PVG_CONFIG = {
  ENDPOINT: 'ENDPOINT: 'https://script.google.com/macros/s/AKfycbyURoMkGl932t__bqxqRRKuyU5lpRYVMR884Pz9Xdi2wbaugHfx4bcRqWvLNE11TgVO/exec',',
  PILOT: '261214PVG',
  TEAMS: ['Ambar Team', 'Apricot Team', 'Aqua Team', 'Azure Team', 'Cherry Team', 'Garnet Team', 'Honey Team', 'Lime Team', 'TEST Team'],
  // Members proposed when a team is chosen; students can edit them (teams may change).
  MEMBERS: {
    'Ambar Team': 'DianaB, PatriciaG, PolB',
    'Apricot Team': 'AshlyM, DolorsC, ImadE',
    'Aqua Team': 'DilanM, DouniaA, RogerA',
    'Azure Team': 'ErikaA, GerardS, IvanE',
    'Cherry Team': 'ClaudiaR, DavidC, YamharB',
    'Garnet Team': 'LeonorG, NilM, SaraP',
    'Honey Team': 'GuyM, MarceloM, NarimaneA',
    'Lime Team': 'JoelM, NicolD'
  },
  // Workbook tabs unlock at these times (CET). Add ?staff=1 to the URL to open all tabs for testing.
  RELEASES: {
    // Day 1 forms unlock 10 minutes before Monday's session; Day 2 forms 10 minutes before Wednesday's.
    '1.1': '2026-12-14T15:20:00+01:00',
    '2.1': '2026-12-14T15:20:00+01:00',
    '3.1': '2026-12-14T15:20:00+01:00',
    'B.1': '2026-12-14T15:20:00+01:00',
    '4.1': '2026-12-16T15:20:00+01:00',
    '5.1': '2026-12-16T15:20:00+01:00'
  }
};

// Sends one form to the Apps Script web app. Resolves {ok:true} or throws.
window.pvgSend = async function (payload) {
  const url = window.PVG_CONFIG.ENDPOINT;
  if (!url || url.indexOf('PASTE_') === 0) {
    console.log('[PVG preview] Not sent: no endpoint configured.', payload);
    await new Promise(r => setTimeout(r, 600));
    return { ok: true, preview: true };
  }
  // text/plain keeps this a "simple" request: no CORS preflight for Apps Script.
  const res = await fetch(url, { method: 'POST', body: JSON.stringify(payload), redirect: 'follow' });
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || 'The server did not accept the data.');
  return data;
};
