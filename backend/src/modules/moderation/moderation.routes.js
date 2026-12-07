const router = require('express').Router()
const controller = require('./moderation.controller')
const auth = require('../../middleware/authMiddleware')
const admin = require('../../middleware/adminMiddleware');

router.post('/', auth, controller.create);
router.get('/', auth, admin, controller.list);
router.patch('/:id', auth, admin, controller.resolve);

module.exports = router;
