const express = require("express");
const router = express.Router();
const leaveController = require("../controllers/leaveController");
const { protect, manager } = require("../middleware/authMiddleware");

router.post("/request", protect, leaveController.createLeaveRequest);

router.get(
  "/pending",
  protect,
  manager,
  leaveController.getPendingLeaveRequests
);
router.get("/on-leave", protect, manager, leaveController.getEmployeesOnLeave);
router.put(
  "/:id/approve",
  protect,
  manager,
  leaveController.approveLeaveRequest
);
router.put("/:id/reject", protect, manager, leaveController.rejectLeaveRequest);

router.get("/history/:employeeId", protect, leaveController.getLeaveHistory);
router.get("/summary/:employeeId", protect, leaveController.getLeaveSummary);

module.exports = router;
