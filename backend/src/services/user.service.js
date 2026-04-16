import mongoose from 'mongoose';
import { User, USER_ROLES, USER_STATUS } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { hashPassword, generateSecurePassword, verifyPassword } from '../utils/password.js';

const populateAudit = { path: 'createdBy updatedBy', select: 'name email' };

function assertObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(400, 'Invalid user id');
}

export async function listUsers({ page, limit, search, role, status }, actor) {
  if (![USER_ROLES.ADMIN, USER_ROLES.MANAGER].includes(actor.role)) {
    throw new ApiError(403, 'Forbidden');
  }

  const filter = {};
  if (actor.role === USER_ROLES.MANAGER) {
    filter.role = { $ne: USER_ROLES.ADMIN };
    if (role === USER_ROLES.ADMIN) {
      throw new ApiError(403, 'Forbidden');
    }
  }
  if (role && !(actor.role === USER_ROLES.MANAGER && role === USER_ROLES.ADMIN)) {
    filter.role = role;
  }
  if (status) filter.status = status;

  if (search?.trim()) {
    const q = escapeRegex(search.trim());
    filter.$or = [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate(populateAudit).lean(),
    User.countDocuments(filter),
  ]);

  return { items, total, page, limit, pages: Math.ceil(total / limit) || 1 };
}

export async function getUserById(id, actor) {
  assertObjectId(id);
  const user = await User.findById(id).populate(populateAudit).exec();
  if (!user) throw new ApiError(404, 'User not found');

  if (actor.role === USER_ROLES.USER && actor.id !== id) {
    throw new ApiError(403, 'Forbidden');
  }
  if (actor.role === USER_ROLES.MANAGER && user.role === USER_ROLES.ADMIN) {
    throw new ApiError(403, 'Forbidden');
  }

  return user;
}

export async function createUser(
  { name, email, role, status, password, autoGeneratePassword },
  actor,
) {
  if (actor.role !== USER_ROLES.ADMIN) throw new ApiError(403, 'Forbidden');

  let plainPassword = password;
  let generatedPassword;

  if (autoGeneratePassword) {
    generatedPassword = generateSecurePassword(14);
    plainPassword = generatedPassword;
  } else if (!plainPassword || plainPassword.length < 6) {
    throw new ApiError(400, 'Password is required (min 6 chars) or enable auto-generate');
  }

  const passwordHash = await hashPassword(plainPassword);

  try {
    const doc = await User.create({
      name,
      email: email.toLowerCase(),
      role: role ?? USER_ROLES.USER,
      status: status ?? USER_STATUS.ACTIVE,
      passwordHash,
      createdBy: actor.id,
      updatedBy: actor.id,
    });
    const populated = await User.findById(doc._id).populate(populateAudit).exec();
    return { user: populated, generatedPassword: autoGeneratePassword ? generatedPassword : undefined };
  } catch (e) {
    if (e?.code === 11000) throw new ApiError(409, 'Email already exists');
    throw e;
  }
}

export async function updateUser(id, body, actor) {
  assertObjectId(id);
  const user = await User.findById(id).select('+passwordHash').exec();
  if (!user) throw new ApiError(404, 'User not found');

  const isSelf = actor.id === id;

  if (actor.role === USER_ROLES.USER) {
    if (!isSelf) throw new ApiError(403, 'Forbidden');
    const { name, currentPassword, newPassword } = body;
    const updates = { updatedBy: actor.id };
    if (name !== undefined) updates.name = name;
    if (newPassword) {
      if (!currentPassword) throw new ApiError(400, 'Current password is required');
      const ok = await verifyPassword(currentPassword, user.passwordHash);
      if (!ok) throw new ApiError(400, 'Current password is incorrect');
      updates.passwordHash = await hashPassword(newPassword);
    }
    Object.assign(user, updates);
    await user.save();
    return User.findById(user._id).populate(populateAudit).exec();
  }

  if (actor.role === USER_ROLES.MANAGER) {
    if (user.role === USER_ROLES.ADMIN) throw new ApiError(403, 'Forbidden');
    const { name, email, status, role } = body;
    if (role !== undefined) throw new ApiError(403, 'Managers cannot change roles');
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email.toLowerCase();
    if (status !== undefined) user.status = status;
    user.updatedBy = actor.id;
    try {
      await user.save();
    } catch (e) {
      if (e?.code === 11000) throw new ApiError(409, 'Email already exists');
      throw e;
    }
    return User.findById(user._id).populate(populateAudit).exec();
  }

  if (actor.role === USER_ROLES.ADMIN) {
    const { name, email, status, role, password } = body;
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email.toLowerCase();
    if (status !== undefined) user.status = status;
    if (role !== undefined) user.role = role;
    if (password) user.passwordHash = await hashPassword(password);
    user.updatedBy = actor.id;
    try {
      await user.save();
    } catch (e) {
      if (e?.code === 11000) throw new ApiError(409, 'Email already exists');
      throw e;
    }
    return User.findById(user._id).populate(populateAudit).exec();
  }

  throw new ApiError(403, 'Forbidden');
}

export async function softDeleteUser(id, actor) {
  assertObjectId(id);
  if (actor.role !== USER_ROLES.ADMIN) throw new ApiError(403, 'Forbidden');

  const user = await User.findById(id).exec();
  if (!user) throw new ApiError(404, 'User not found');

  user.status = USER_STATUS.INACTIVE;
  user.updatedBy = actor.id;
  user.refreshTokenHash = null;
  await user.save();
  return user;
}

export async function getUserStats(actor) {
  if (![USER_ROLES.ADMIN, USER_ROLES.MANAGER].includes(actor.role)) {
    throw new ApiError(403, 'Forbidden');
  }
  const baseFilter = actor.role === USER_ROLES.MANAGER ? { role: { $ne: USER_ROLES.ADMIN } } : {};
  const [totalUsers, activeUsers, roleDistribution] = await Promise.all([
    User.countDocuments(baseFilter),
    User.countDocuments({ ...baseFilter, status: USER_STATUS.ACTIVE }),
    User.aggregate([
      { $match: baseFilter },
      { $group: { _id: '$role', count: { $sum: 1 } } },
      { $project: { _id: 0, role: '$_id', count: 1 } },
    ]),
  ]);
  return { totalUsers, activeUsers, roleDistribution };
}
