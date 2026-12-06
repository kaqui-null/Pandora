const express = require("express")
const router = express.Router()

const chatController = require("../controllers/chatController")
const authMiddleware = require("../middleware/authMiddleware")

router.use(authMiddleware)

router.get('/', chatController.getChats)
router.post('/', chatController.createChat)

router.get('/:id/messages', chatController.getMessages)
router.post('/:id/messages', chatController.sendMessage)

module.exports = router