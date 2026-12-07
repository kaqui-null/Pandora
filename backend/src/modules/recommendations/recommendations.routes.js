const router=require('express').Router()
const controller=require('./recommendations.controller')
const auth=require('../../middleware/authMiddleware');

router.get('/', auth, controller.get);

module.exports = router;
