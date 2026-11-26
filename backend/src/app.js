const express = require('express')
const app = require('app');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Routes
app.use('/api/users', require('./routes/users'));


// Default route
app.get('/', (req, res) => {
    res.json({ message: 'API is running' });
});


module.exports = app;
