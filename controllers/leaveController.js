const LeaveRequest = require("../models/LeaveRequest");
const User = require("../models/User");

const calculateDays = (start, end) => {
  let count = 0;
  const currentDate = new Date(start.getTime());
  while (currentDate <= end) {
    const dayOfWeek = currentDate.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      count++;
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }
  return count;
};

exports.getEmployeesOnLeave = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const onLeaveEmployees = await LeaveRequest.find({
      status: "Approved",
      startDate: { $lte: today },
      endDate: { $gte: today },
    }).populate("employeeId", "firstName lastName");

    res.status(200).json(onLeaveEmployees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createLeaveRequest = async (req, res) => {
  try {
    const { employeeId, startDate, endDate, reason } = req.body;
    const user = await User.findById(employeeId);

    if (!user) {
      return res.status(404).json({ message: "Employee not found." });
    }

    const hasPendingRequest = await LeaveRequest.findOne({
      employeeId,
      status: "Pending",
    });

    if (hasPendingRequest) {
      return res.status(400).json({
        message:
          "You already have a pending leave request. Please wait for it to be approved or rejected before submitting a new one.",
      });
    }

    const daysRequested = calculateDays(new Date(startDate), new Date(endDate));

    if (daysRequested !== 7) {
      return res
        .status(400)
        .json({ message: "Leave request must be for exactly 7 days." });
    }

    const remainingDays = user.totalLeaveDays - user.leaveDaysUsed;

    if (daysRequested > remainingDays) {
      return res.status(400).json({ message: "Insufficient leave days." });
    }

    const newRequest = new LeaveRequest({
      employeeId,
      startDate,
      endDate,
      reason,
      daysRequested,
    });

    await newRequest.save();
    res.status(201).json(newRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPendingLeaveRequests = async (req, res) => {
  try {
    const pendingRequests = await LeaveRequest.find({
      status: "Pending",
    }).populate("employeeId", "name");
    res.status(200).json(pendingRequests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.approveLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const leaveRequest = await LeaveRequest.findById(id);

    if (!leaveRequest) {
      return res.status(404).json({ message: "Leave request not found." });
    }

    const user = await User.findById(leaveRequest.employeeId);
    if (!user) {
      return res.status(404).json({ message: "Employee not found." });
    }

    if (leaveRequest.status === "Approved") {
      return res.status(400).json({ message: "Request already approved." });
    }

    user.leaveDaysUsed += leaveRequest.daysRequested;
    await user.save();

    leaveRequest.status = "Approved";
    await leaveRequest.save();

    res.status(200).json(leaveRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.rejectLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const leaveRequest = await LeaveRequest.findByIdAndUpdate(
      id,
      { status: "Rejected" },
      { new: true }
    );

    if (!leaveRequest) {
      return res.status(404).json({ message: "Leave request not found." });
    }

    res.status(200).json(leaveRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getLeaveHistory = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const history = await LeaveRequest.find({ employeeId }).sort({
      createdAt: -1,
    });
    res.status(200).json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getLeaveSummary = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const user = await User.findById(employeeId);

    if (!user) {
      return res.status(404).json({ message: "Employee not found." });
    }

    const summary = {
      totalLeaveDays: user.totalLeaveDays,
      leaveDaysUsed: user.leaveDaysUsed,
      leaveDaysRemaining: user.totalLeaveDays - user.leaveDaysUsed,
    };

    res.status(200).json(summary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
