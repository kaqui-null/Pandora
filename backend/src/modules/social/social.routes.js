const router = require('express').Router()
const controller = require('./social.controller')
const auth = require('../../middleware/authMiddleware');

router.get('/feed', auth, controller.feed);
router.post('/:id/seguir', auth, controller.follow);
router.delete('/:id/seguir', auth, controller.unfollow);
router.get('/:id/seguidores', controller.followers);
router.get('/:id/seguindo', controller.following);

module.exports = router;
