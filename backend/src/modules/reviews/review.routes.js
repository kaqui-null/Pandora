const router=require('express').Router()
const controller=require('./reviews.controller')
const auth=require('../../middleware/authMiddleware');

router.get('/midia/:id', controller.list);
router.post('/', auth, controller.create);
router.delete('/:id', auth, controller.remove); 

module.exports=router;
