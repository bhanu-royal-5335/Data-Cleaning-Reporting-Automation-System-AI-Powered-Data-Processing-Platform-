const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { getIsConnected } = require('../config/db');

// In-memory mock user store fallback if MongoDB not connected
const mockUsers = [
  {
    _id: 'guest-user-id',
    name: 'Demo Admin',
    email: 'admin@platform.ai',
    passwordHash: bcrypt.hashSync('admin123', 10),
    role: 'admin',
    createdAt: new Date()
  }
];

const generateToken = (id, email, name, role) => {
  return jwt.sign(
    { id, email, name, role },
    process.env.JWT_SECRET || 'super_secret_jwt_key_data_cleaning_ai_2026',
    { expiresIn: '30d' }
  );
};

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (getIsConnected()) {
      const userExists = await User.findOne({ email });
      if (userExists) return res.status(400).json({ message: 'User already exists' });

      const user = await User.create({ name, email, password });
      const token = generateToken(user._id, user.email, user.name, user.role);

      return res.status(201).json({
        user: { _id: user._id, name: user.name, email: user.email, role: user.role },
        token
      });
    } else {
      // In-Memory Fallback
      const userExists = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (userExists) return res.status(400).json({ message: 'User already exists' });

      const newUser = {
        _id: 'user-' + Date.now(),
        name,
        email,
        passwordHash: bcrypt.hashSync(password, 10),
        role: 'user',
        createdAt: new Date()
      };
      mockUsers.push(newUser);

      const token = generateToken(newUser._id, newUser.email, newUser.name, newUser.role);
      return res.status(201).json({
        user: { _id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role },
        token
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter email and password' });
    }

    if (getIsConnected()) {
      const user = await User.findOne({ email });
      if (user && (await user.matchPassword(password))) {
        const token = generateToken(user._id, user.email, user.name, user.role);
        return res.json({
          user: { _id: user._id, name: user.name, email: user.email, role: user.role },
          token
        });
      }
      return res.status(401).json({ message: 'Invalid email or password' });
    } else {
      // In-Memory Fallback
      const user = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (user && bcrypt.compareSync(password, user.passwordHash)) {
        const token = generateToken(user._id, user.email, user.name, user.role);
        return res.json({
          user: { _id: user._id, name: user.name, email: user.email, role: user.role },
          token
        });
      }
      // Demo credentials fallback
      if (email === 'admin@platform.ai' && password === 'admin123') {
        const token = generateToken('guest-user-id', 'admin@platform.ai', 'Demo Admin', 'admin');
        return res.json({
          user: { _id: 'guest-user-id', name: 'Demo Admin', email: 'admin@platform.ai', role: 'admin' },
          token
        });
      }
      return res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    if (getIsConnected()) {
      const user = await User.findById(req.user.id).select('-password');
      if (user) return res.json(user);
    }
    return res.json({
      _id: req.user.id || 'guest-user-id',
      name: req.user.name || 'Demo User',
      email: req.user.email || 'demo@platform.ai',
      role: req.user.role || 'user',
      createdAt: new Date()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
