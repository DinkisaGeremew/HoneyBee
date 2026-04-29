const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  email:       { type: String, required: true, unique: true },
  password:    { type: String, required: true },
  role:        { type: String, enum: ['user', 'company', 'private_client', 'admin'], default: 'user' },
  avatar:      { type: String, default: '' },
  resume:      { type: String, default: '' },
  headline:    { type: String, default: '' },
  phone:       { type: String, default: '' },
  savedJobs:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
  // company fields
  companyName: { type: String, default: '' },
  industry:    { type: String, default: '' },
  companyLogo: { type: String, default: '' },
  isVerified:  { type: Boolean, default: false },
  about:       { type: String, default: '' },
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.matchPassword = function (entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);
