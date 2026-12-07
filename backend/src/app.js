const express = require('express')
const cors = require('cors')
const app = express();

const usuarioRoutes = require('./routes/users');
const authRoutes = require('./routes/authRoutes');
const omdbRoutes = require('./routes/OMDBRoutes');
const igdbRoutes = require('./routes/IGDBRoutes');
const musicBrainzRoutes = require('./routes/MusicBrainzRoutes');
const googleBooksRoutes = require('./routes/GoogleBooksRoutes');
const chatRoutes = require('./routes/chatRoutes')

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',') : true }))
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/users', usuarioRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/filmes', omdbRoutes);
app.use('/api/igdb', igdbRoutes);
app.use('/api/musicbrainz', musicBrainzRoutes);
app.use('/api/googlebooks', googleBooksRoutes);
app.use('/api/chats', chatRoutes)

// Modules
app.use('/api/midia', require('./modules/media/media.routes'));
app.use('/api/avaliacoes', require('./modules/reviews/reviews.routes'));
app.use('/api/comentarios', require('./modules/comments/comments.routes'));
app.use('/api/backlogs', require('./modules/backlog/backlog.routes'));
app.use('/api/recomendacoes', require('./modules/recommendations/recommendations.routes'));
app.use('/api/social', require('./modules/social/social.routes'));
app.use('/api/denuncia', require('./modules/moderation/moderation.routes'));

// Default route
app.get('/', (req, res) => {
    res.json({ message: 'API is running' });
});
app.use(require('./modules/shared/error.middleware'))

module.exports = app;
