import { asyncHandler } from '../utils/asyncHandler.js';
import * as userService from '../services/user.service.js';

export const listUsers = asyncHandler(async (req, res) => {
  const page = req.query.page ?? 1;
  const limit = req.query.limit ?? 10;
  const { search, role, status } = req.query;
  const result = await userService.listUsers({ page, limit, search, role, status }, req.user);
  res.json(result);
});

export const createUser = asyncHandler(async (req, res) => {
  const result = await userService.createUser(req.body, req.user);
  res.status(201).json(result);
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id, req.user);
  res.json({ user });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body, req.user);
  res.json({ user });
});

export const deleteUser = asyncHandler(async (req, res) => {
  await userService.softDeleteUser(req.params.id, req.user);
  res.status(204).send();
});

export const getUserStats = asyncHandler(async (req, res) => {
  const stats = await userService.getUserStats(req.user);
  res.json(stats);
});
