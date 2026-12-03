
import { Role, AuditLog } from "../../models/index.js";

// =========================
// AUDIT LOG HELPER
// =========================
const logActivity = async ({
  req,
  action,
  targetType,
  targetId,
  targetName,
  description,
  type,
}) => {
  try {
    await AuditLog.create({
      userId: req.user?.id || null,
      action,
      targetType,
      targetId,
      targetName,
      description,
      type,
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

// =========================
// CREATE ROLE
// =========================
export const create = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Role name is required",
      });
    }

    const existingRole = await Role.findOne({
      where: { name },
    });

    if (existingRole) {
      return res.status(409).json({
        success: false,
        message: "Role already exists",
      });
    }

    const role = await Role.create({ name });

    await logActivity({
      req,
      action: "CREATE_ROLE",
      targetType: "Role",
      targetId: role.id,
      targetName: role.name,
      description: "Created a new role",
      type: "create",
    });

    return res.status(201).json({
      success: true,
      message: "Role created successfully",
      data: role,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// GET ALL ROLES
// =========================
export const getAll = async (req, res) => {
  try {
    const roles = await Role.findAll({
      order: [["createdAt", "ASC"]],
    });

    return res.status(200).json({
      success: true,
      count: roles.length,
      data: roles,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// GET ROLE BY ID
// =========================
export const getOne = async (req, res) => {
  try {
    const role = await Role.findByPk(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: role,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// UPDATE ROLE
// =========================
export const update = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Role name is required",
      });
    }

    const role = await Role.findByPk(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    const existingRole = await Role.findOne({
      where: { name },
    });

    if (existingRole && existingRole.id !== role.id) {
      return res.status(409).json({
        success: false,
        message: "Role already exists",
      });
    }

    role.name = name;
    await role.save();

    await logActivity({
      req,
      action: "UPDATE_ROLE",
      targetType: "Role",
      targetId: role.id,
      targetName: role.name,
      description: "Updated role details",
      type: "update",
    });

    return res.status(200).json({
      success: true,
      message: "Role updated successfully",
      data: role,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// DELETE ROLE
// =========================
export const remove = async (req, res) => {
  try {
    const role = await Role.findByPk(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    const deletedRoleId = role.id;
    const deletedRoleName = role.name;

    await role.destroy();

    await logActivity({
      req,
      action: "DELETE_ROLE",
      targetType: "Role",
      targetId: deletedRoleId,
      targetName: deletedRoleName,
      description: "Deleted a role",
      type: "delete",
    });

    return res.status(200).json({
      success: true,
      message: "Role deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
