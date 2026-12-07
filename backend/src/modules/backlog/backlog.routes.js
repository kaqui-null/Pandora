const router = require('express').Router()
const controller = require('./backlog.controller')
const auth = require('../../middleware/authMiddleware');

router.use(auth);

router.get('/', controller.list);
router.post('/', controller.add);
router.patch('/:id', controller.update);
router.delete('/:id', controller.remove);
router.get('/preferencias/tempo', controller.preference);
router.put('/preferencias/tempo', controller.preference);
router.get('/sugestoes', controller.suggestions);

module.exports = router;
