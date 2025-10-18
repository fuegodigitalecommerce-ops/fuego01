const googleTrends = require('google-trends-api');
const fs = require('fs');
const CACHE = '/tmp/trends_cache.json';
const TTL = 1000 * 60 * 10; // 10 min

function readCache(){ try{ if(!fs.existsSync(CACHE)) return null; const r = JSON.parse(fs.readFileSync(CACHE,'utf8')); if(Date.now()-r._ts>TTL) return null; return r.data; }catch(e){return null;} }
function writeCache(d){ try{ fs.writeFileSync(CACHE, JSON.stringify({_ts:Date.now(), data:d}),'utf8'); }catch(e){} }

module.exports = async (req, res) => {
  try {
    const geo = (req.query.geo || 'CO').toUpperCase();
    const cached = readCache();
    if(cached && cached.geo===geo) return res.json({ ok:true, source:'cache', geo, trending: cached.trending });
    const raw = await googleTrends.dailyTrends({ geo });
    const parsed = JSON.parse(raw);
    const days = parsed.default && parsed.default.trendingSearchesDays ? parsed.default.trendingSearchesDays : [];
    const trending = (days[0] && days[0].trendingSearches) ? days[0].trendingSearches.map(t => ({
      title: t.title ? t.title.query : '',
      formattedTraffic: t.formattedTraffic || '',
      articles: (t.articles || []).slice(0,3).map(a=>({ title: a.title, source: a.source, url: a.url }))
    })) : [];
    writeCache({geo, trending});
    res.json({ ok:true, source:'google-trends', geo, trending });
  } catch(err) {
    console.error('trends err', err && err.stack ? err.stack : err);
    res.status(500).json({ ok:false, error: err.message || String(err) });
  }
};
