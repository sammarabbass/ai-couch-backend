const User = require('../../models/User');
const ApiError = require('../../utils/apiError');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../../utils/jwt');

async function issueTokens(user) {
  const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role });
  const refreshToken = signRefreshToken({ sub: user._id.toString() });
  user.refreshToken = refreshToken;
  return { accessToken, refreshToken };
}

async function register({ name, email, password }) {
  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'Email already in use');

  const user = await User.create({ name, email, password });
  const tokens = await issueTokens(user);
  await user.save();
  return { user: user.toSafeObject(), ...tokens };
}

async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) throw new ApiError(403, 'Account is deactivated');

  user.lastLoginAt = new Date();
  const tokens = await issueTokens(user);
  await user.save();

  return { user: user.toSafeObject(), ...tokens };
}

async function refresh(token) {
  if (!token) throw new ApiError(401, 'Refresh token missing');

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const user = await User.findById(decoded.sub).select('+refreshToken');
  if (!user || user.refreshToken !== token) {
    throw new ApiError(401, 'Refresh token not recognized');
  }

  const tokens = await issueTokens(user);
  await user.save();
  return tokens;
}

async function logout(userId) {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
}

module.exports = { register, login, refresh, logout };
