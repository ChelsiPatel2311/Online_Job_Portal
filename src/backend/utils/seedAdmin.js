const bcrypt = require('bcryptjs');
const User   = require('../models/User');

/**
 * Creates the default admin account if it doesn't exist.
 * Called once on server startup after DB connects.
 */
const seedAdmin = async () => {
  try {
    const existing = await User.findOne({ email: 'admin@jobportal.com' });
    if (existing) {
      // Make sure admin is verified and active
      if (!existing.isVerified || !existing.isActive) {
        existing.isVerified = true;
        existing.isActive   = true;
        await existing.save();
        console.log('✅ Admin account updated (verified + active)');
      }
      return;
    }

    // Create admin with fixed password MC@_09
    const salt     = await bcrypt.genSalt(12);
    const hashed   = await bcrypt.hash('MC@_09', salt);

    await User.create({
      fullName:   'Admin',
      email:      'admin@jobportal.com',
      password:   hashed,
      role:       'admin',
      isVerified: true,
      isActive:   true,
    });

    console.log('✅ Default admin account created');
    console.log('   Email:    admin@jobportal.com');
    console.log('   Username: MCA_09');
    console.log('   Password: MC@_09');
  } catch (err) {
    console.error('❌ Admin seed failed:', err.message);
  }
};

module.exports = seedAdmin;
