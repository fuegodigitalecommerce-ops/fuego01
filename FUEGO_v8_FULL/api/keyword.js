const googleTrends = require('google-trends-api');
module.exports = async (req, res) => {
  try {
    const term = req.query.term;
    const geo = (req.query.geo || 'CO').toUpperCase();
    if(!term) return res.status(400).json({ ok:false, error:'term required' });
    const iotRaw = await googleTrends.interestOverTime({ keyword: term, geo });
    const iot = JSON.parse(iotRaw);
    const relatedRaw = await googleTrends.relatedQueries({ keyword: term, geo });
    const related = JSON.parse(relatedRaw);
    res.json({ ok:true, geo, term, interestOverTime: iot, relatedQueries: related });
  } catch(err) {
    console.error('keyword err', err);
    res.status(500).json({ ok:false, error: err.message || String(err) });
  }
};
