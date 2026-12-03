
import * as projectService from "../../services/hr/project.service.js";
import { AuditLog } from "../../models/index.js";

// Save activity log
const logActivity = async ({
  req,
  action,
  targetId,
  targetName,
  description,
  type,
}) => {
  try {
    await AuditLog.create({
      userId: req.user?.id || null,
      action,
      targetType: "Project",
      targetId: targetId || null,
      targetName: targetName || "Project",
      description,
      type,
    });
  } catch (error) {
    console.error("Audit Log Save Error:", error.message);
  }
};

const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    console.error("project controller error:", err);
    res.status(err.status || 500).json({
      success: false,
      message: err.message,
    });
  }
};

// Create Project
export const createProject = handle(async (req, res) => {
  const data = await projectService.createProject(req.body, req.user.id);

  await logActivity({
    req,
    action: "CREATE_PROJECT",
    targetId: data?.id,
    targetName: data?.name || data?.title || "Project",
    description: "Created a new project",
    type: "create",
  });

  res.status(201).json({ success: true, data });
});

// Get All Projects
export const getAllProjects = handle(async (req, res) => {
  res.json({ success: true, data: await projectService.getAllProjects() });
});

// Get Project By ID
export const getProjectById = handle(async (req, res) => {
  res.json({
    success: true,
    data: await projectService.getProjectById(req.params.id),
  });
});

// Update Project
export const updateProject = handle(async (req, res) => {
  const data = await projectService.updateProject(req.params.id, req.body);

  await logActivity({
    req,
    action: "UPDATE_PROJECT",
    targetId: data?.id || req.params.id,
    targetName: data?.name || data?.title || "Project",
    description: "Updated project details",
    type: "update",
  });

  res.json({ success: true, data });
});

// Delete Project
export const deleteProject = handle(async (req, res) => {
  await projectService.deleteProject(req.params.id);

  await logActivity({
    req,
    action: "DELETE_PROJECT",
    targetId: req.params.id,
    targetName: "Project",
    description: "Deleted a project",
    type: "delete",
  });

  res.json({ success: true, message: "Project deleted" });
});

// Permanently Delete Project
export const permanentlyDeleteProject = handle(async (req, res) => {
  await projectService.permanentlyDeleteProject(req.params.id);

  await logActivity({
    req,
    action: "PERMANENTLY_DELETE_PROJECT",
    targetId: req.params.id,
    targetName: "Project",
    description: "Permanently deleted a project",
    type: "delete",
  });

  res.json({
    success: true,
    message: "Project permanently deleted",
  });
});

// Assign Students / Mentors
export const assignToProject = handle(async (req, res) => {
  const { projectId, students, mentors } = req.body;

  const data = await projectService.assignToProject(
    projectId,
    students,
    mentors
  );

  await logActivity({
    req,
    action: "ASSIGN_TO_PROJECT",
    targetId: projectId,
    targetName: "Project",
    description: "Assigned students or mentors to a project",
    type: "update",
  });

  res.json({ success: true, data });
});

// Unassign Students / Mentors
export const unassignFromProject = handle(async (req, res) => {
  const { projectId, students, mentors } = req.body;

  const data = await projectService.unassignFromProject(
    projectId,
    students,
    mentors
  );

  await logActivity({
    req,
    action: "UNASSIGN_FROM_PROJECT",
    targetId: projectId,
    targetName: "Project",
    description: "Unassigned students or mentors from a project",
    type: "update",
  });

  res.json({ success: true, data });
});
