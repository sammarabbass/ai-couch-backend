const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/apiResponse');
const authService = require('./auth.service');

const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  return success(res, 201, 'Registered successfully', result);
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  return success(res, 200, 'Login successful', result);
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.body.refreshToken || req.cookies?.refreshToken;
  const result = await authService.refresh(token);
  return success(res, 200, 'Token refreshed', result);
});

const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user._id);
  return success(res, 200, 'Logged out successfully');
});

const me = asyncHandler(async (req, res) => {
  return success(res, 200, 'Current user', req.user.toSafeObject());
});

module.exports = { register, login, refresh, logout, me };
