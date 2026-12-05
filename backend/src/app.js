const express = require('express')
const app = express();

const usuarioRoutes = require('./routes/users');
const authRoutes = require('./routes/authRoutes');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Routes
app.use('/api/users', require('./routes/users'));
app.use('/api/auth', require('./routes/authRoutes'));


// Default route
app.get('/', (req, res) => {
    res.json({ message: 'API is running' });
});


module.exports = app;
