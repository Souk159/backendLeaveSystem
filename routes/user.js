const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { protect, manager } = require("../middleware/authMiddleware");

router.get("/", protect, manager, userController.getAllUsers);

router.get("/:id", protect, userController.getUserById);

router.get("/profile", protect, userController.getProfile);

module.exports = router;
