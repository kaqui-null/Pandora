const router = require('express').Router()
const controller = require('./comments.controller')
const auth = require('../../middleware/authMiddleware');

router.get('/midia/:id', controller.list);
router.post('/', auth, controller.create);
router.post('/:id/curtidas', auth, controller.like);
router.delete('/:id/curtidas', auth, controller.unlike);
router.delete('/:id', auth, controller.remove);

module.exports = router;
 