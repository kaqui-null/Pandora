const express = require('express')
const app = express();

const usuarioRoutes = require('./routes/users');
const authRoutes = require('./routes/authRoutes');
const omdbRoutes = require('./routes/OMDBRoutes');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/users', usuarioRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/filmes', omdbRoutes);

// Default route
app.get('/', (req, res) => {
    res.json({ message: 'API is running' });
});


module.exports = app;
