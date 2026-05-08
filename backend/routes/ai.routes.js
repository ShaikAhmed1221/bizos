const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const { chat } = require("../controllers/aiController");

router.use(auth);
router.post("/chat", chat);

module.exports = router;
