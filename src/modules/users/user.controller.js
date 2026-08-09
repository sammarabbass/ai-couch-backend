const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/apiResponse');
const userService = require('./user.service');

const listUsers = asyncHandler(async (req, res) => {
  const result = await userService.listUsers(req.query);
  return success(res, 200, 'Users fetched', result.users, {
    total: result.total,
    page: result.page,
    pages: result.pages,
  });
});

const getUser = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  return success(res, 200, 'User fetched', user.toSafeObject());
});

const updateMyProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user._id, req.body);
  return success(res, 200, 'Profile updated', user.toSafeObject());
});

const updateUserRole = asyncHandler(async (req, res) => {
  const user = await userService.updateUserRole(req.params.id, req.body.role);
  return success(res, 200, 'Role updated', user.toSafeObject());
});

const setActiveStatus = asyncHandler(async (req, res) => {
  const user = await userService.setActiveStatus(req.params.id, req.body.isActive);
  return success(res, 200, 'Status updated', user.toSafeObject());
});

const deleteUser = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id);
  return success(res, 200, 'User deleted');
});

module.exports = {
  listUsers,
  getUser,
  updateMyProfile,
  updateUserRole,
  setActiveStatus,
  deleteUser,
};
