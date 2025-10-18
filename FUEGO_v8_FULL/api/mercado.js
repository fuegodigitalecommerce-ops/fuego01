const fetch = require('node-fetch');
const fs = require('fs');
const CACHE_DIR = '/tmp/ml_cache';
if(!fs.existsSync(CACHE_DIR)){ try{ fs.mkdirSync(CACHE_DIR); }catch(e){} }
function cacheFile(q){ return CACHE_DIR + '/' + encodeURIComponent(q) + '.json'; }
function readCache(q){ try{ const f=cacheFile(q); if(!fs.existsSync(f)) return null; const r=JSON.parse(fs.readFileSync(f,'utf8')); if(Date.now()-r._ts>1000*60*5) return null; return r.data; }catch(e){return null;} }
function writeCache(q,d){ try{ fs.writeFileSync(cacheFile(q), JSON.stringify({_ts:Date.now(), data:d}),'utf8'); }catch(e){} }

module.exports = async (req, res) => {
  try {
    const q = req.query.q;
    const site = (req.query.site || 'MCO').toUpperCase();
    if(!q) return res.status(400).json({ ok:false, error:'q param required' });
    const cached = readCache(q+'|'+site);
    if(cached) return res.json({ ok:true, source:'cache', site, q, items: cached });
    const url = `https://api.mercadolibre.com/sites/${site}/search?q=${encodeURIComponent(q)}&limit=12`;
    const r = await fetch(url);
    const j = await r.json();
    const items = (j.results || []).map(it => ({ id: it.id, title: it.title, price: it.price, currency_id: it.currency_id, thumbnail: it.thumbnail, permalink: it.permalink, condition: it.condition || '' }));
    writeCache(q+'|'+site, items);
    res.json({ ok:true, site, q, items });
  } catch(err) {
    console.error('mercado err', err);
    res.status(500).json({ ok:false, error: err.message || String(err) });
  }
};
