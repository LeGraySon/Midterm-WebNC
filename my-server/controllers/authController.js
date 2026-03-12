const Employee = require('../models/Employee');
const Customer = require('../models/Customer');

/**
 * POST /api/auth/login
 * Body: { email, role: 'employee' | 'customer' }
 * Returns the matching user document (id, name, email, role, position?)
 */
const login = async (req, res) => {
  try {
    const { email, role } = req.body;

    if (!email || !role) {
      return res.status(400).json({ message: 'Email và role là bắt buộc.' });
    }

    let user = null;

    if (role === 'employee') {
      user = await Employee.findOne({ email: email.toLowerCase().trim(), isActive: true })
                           .select('_id name email position phone');
    } else if (role === 'customer') {
      user = await Customer.findOne({ email: email.toLowerCase().trim() })
                           .select('_id name email phone isVIP totalSpent');
    } else {
      return res.status(400).json({ message: 'Role không hợp lệ. Chọn employee hoặc customer.' });
    }

    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy tài khoản với email này.' });
    }

    res.json({
      message: 'Đăng nhập thành công.',
      user: {
        id:       user._id,
        name:     user.name,
        email:    user.email,
        role:     role,
        position: user.position ?? null,
        isVIP:    user.isVIP    ?? false,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { login };
