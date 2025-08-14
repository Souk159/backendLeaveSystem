const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const authRoutes = require("./routes/auth");
require("dotenv").config();
const cron = require("node-cron");
const User = require("./models/User");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

const userRoutes = require("./routes/user");
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

const leaveRoutes = require("./routes/leave");

app.use("/api/auth", authRoutes);
app.use("/api/leave", leaveRoutes);
app.use("/api/users", userRoutes);

cron.schedule("0 0 * * *", async () => {
  console.log("Running daily cron job to check and update leave days...");
  try {
    const today = new Date();
    const users = await User.find({});

    for (const user of users) {
      if (user.hireDate) {
        const hireDateThisYear = new Date(
          today.getFullYear(),
          user.hireDate.getMonth(),
          user.hireDate.getDate()
        );

        if (
          hireDateThisYear.getMonth() === today.getMonth() &&
          hireDateThisYear.getDate() === today.getDate()
        ) {
          user.totalLeaveDays += 15;
          user.leaveDaysUsed = 0;
          await user.save();
          console.log(`Updated leave days for user: ${user.email}`);
        }
      }
    }
    console.log("Daily cron job finished.");
  } catch (error) {
    console.error("Error during daily cron job:", error);
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
