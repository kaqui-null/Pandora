const express = require('express')
const app = express();

const usuarioRoutes = require('./routes/users');
const authRoutes = require('./routes/authRoutes');
const omdbRoutes = require('./routes/OMDBRoutes');
const igdbRoutes = require('./routes/IGDBRoutes');
const musicBrainzRoutes = require('./routes/MusicBrainzRoutes');
const googleBooksRoutes = require('./routes/GoogleBooksRoutes');
const chatRoutes = require('./routes/chatRoutes')

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/users', usuarioRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/filmes', omdbRoutes);
app.use('/api/igdb', igdbRoutes);
app.use('/api/musicbrainz', musicBrainzRoutes);
app.use('/api/googlebooks', googleBooksRoutes);
app.use('/api/chats', chatRoutes)

// Default route
app.get('/', (req, res) => {
    res.json({ message: 'API is running' });
});

module.exports = app;
