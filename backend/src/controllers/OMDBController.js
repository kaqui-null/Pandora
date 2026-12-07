const service = require('../../services/OMDBService');
exports.searchMovies = async (req,res) => {
  try {
    const { title, year } = req.query;
    if (!title?.trim()) return res.status(400).json({error:'Informe title'});
    res.json(await service.searchMedia(title.trim(), year));
  } catch(e) { res.status(502).json({message:e.message}); }
};
exports.getMovieById = async (req,res) => {
  try { res.json(await service.getOMDBMediaById(req.params.imdbID)); }
  catch(e) { res.status(404).json({message:e.message}); }
};
exports.getMovieByTitle = async (req,res) => {
  try { res.json(await service.getOMDBMediaByTitle(req.params.title.trim(),req.query.year)); }
  catch(e) { res.status(404).json({message:e.message}); }
};
