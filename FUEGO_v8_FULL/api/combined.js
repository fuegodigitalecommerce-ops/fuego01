const fetch = require('node-fetch');
module.exports = async (req, res) => {
  try {
    const geo = (req.query.geo || 'CO').toUpperCase();
    const seed = req.query.query || '';
    const site = (req.query.site || (geo==='MX'?'MLM':geo==='AR'?'MLA':geo==='CL'?'MLC':'MCO')).toUpperCase();
    let terms = [];
    if(seed){ terms = [seed]; }
    else{
      const host = req.headers['x-forwarded-host'] || req.get('host') || req.headers.host;
      const protocol = req.headers['x-forwarded-proto'] || 'https';
      const trendsUrl = `${protocol}://${host}/api/trends?geo=${geo}`;
      const tRes = await fetch(trendsUrl);
      const tJson = await tRes.json();
      terms = (tJson.trending || []).slice(0,3).map(t=>t.title);
    }
    const products = [];
    for(const term of terms){
      const mlUrl = `https://api.mercadolibre.com/sites/${site}/search?q=${encodeURIComponent(term)}&limit=6`;
      const r = await fetch(mlUrl);
      const j = await r.json();
      const items = (j.results || []).map(it=>({ id: it.id, title: it.title, price: it.price, currency_id: it.currency_id, thumbnail: it.thumbnail, permalink: it.permalink }));
      products.push({ term, items });
    }
    res.json({ ok:true, geo, site, terms, products });
  } catch(err){
    console.error('combined err', err);
    res.status(500).json({ ok:false, error: err.message || String(err) });
  }
};
