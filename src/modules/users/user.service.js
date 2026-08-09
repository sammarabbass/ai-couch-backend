const User = require('../../models/User');
const ApiError = require('../../utils/apiError');

async function listUsers({ page = 1, limit = 20, search = '' }) {
  const query = search
    ? { $or: [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }] }
    : {};

  const [users, total] = await Promise.all([
    User.find(query)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 }),
    User.countDocuments(query),
  ]);

  return { users, total, page: Number(page), pages: Math.ceil(total / limit) };
}

async function getUserById(id) {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found');
  return user;
}

async function updateProfile(id, updates) {
  const allowed = ['name', 'avatarUrl'];
  const payload = {};
  allowed.forEach((key) => {
    if (updates[key] !== undefined) payload[key] = updates[key];
  });
  const user = await User.findByIdAndUpdate(id, payload, { new: true });
  if (!user) throw new ApiError(404, 'User not found');
  return user;
}

async function updateUserRole(id, role) {
  const user = await User.findByIdAndUpdate(id, { role }, { new: true });
  if (!user) throw new ApiError(404, 'User not found');
  return user;
}

async function setActiveStatus(id, isActive) {
  const user = await User.findByIdAndUpdate(id, { isActive }, { new: true });
  if (!user) throw new ApiError(404, 'User not found');
  return user;
}

async function deleteUser(id) {
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new ApiError(404, 'User not found');
  return user;
}

module.exports = {
  listUsers,
  getUserById,
  updateProfile,
  updateUserRole,
  setActiveStatus,
  deleteUser,
};
