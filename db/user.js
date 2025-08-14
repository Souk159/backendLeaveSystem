const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
  name: String,
  surname: String,
  email: String,
  password: String,
  phone: String,
  position: String,
  isAdmin: Boolean,
});
const User = mongoose.model("users", userSchema);
module.exports = User;
