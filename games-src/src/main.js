const G = { crows: () => import('./crows.js'), salt: () => import('./salt.js'), telegram: () => import('./telegram.js') };
const id = new URLSearchParams(location.search).get('g') || 'crows';
const gl = (() => { try { return document.createElement('canvas').getContext('webgl2'); } catch (e) { return null; } })();
document.body.dataset.g = id;
const fail = m => { document.querySelector('.loading').innerHTML = `<p>${m}</p><button onclick="parent!==window?parent.postMessage({wwcf:'close'},'*'):history.back()">Back to the story</button>`; };
if (!gl) fail('This game needs 3D graphics, which this browser has switched off.');
else (G[id] || G.crows)().then(async m => { await new Promise(r => setTimeout(r, 30)); const g = new m.default(); await g.boot(); }).catch(e => { console.error(e); window.__err = String(e && e.stack || e); fail('Sorry, this game couldn’t start on this device.'); });
