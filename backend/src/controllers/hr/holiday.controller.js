import holidayService from "../../services/hr/holiday.service.js";
import { AuditLog, Batch } from "../../models/index.js";
import { refreshMonthlyAttendanceSheet } from "../../services/attendanceMonthlySheets.service.js";

// Refresh affected monthly registers without blocking holiday operations
const triggerHolidayRegisterRefresh = async ({ date, batchId = null }) => {
  try {
    const [year, month] = String(date).split("-").map(Number);

    if (!year || !month) {
      throw new Error("Invalid holiday date for register refresh");
    }

    const batches = batchId
      ? [{ id: batchId }]
      : await Batch.findAll({ attributes: ["id"], raw: true });

    await Promise.all(
      batches.map(({ id }) =>
        refreshMonthlyAttendanceSheet({ batchId: id, year, month }).catch(
          (error) => {
            console.error(
              "Holiday monthly register refresh failed:",
              error.message
            );
          }
        )
      )
    );
  } catch (error) {
    console.error("Holiday register refresh trigger failed:", error.message);
  }
};

const logActivity = async ({ req, action, targetId, targetName, description, type }) => {
  try {
    await AuditLog.create({
      userId: req.user?.id || null,
      action,
      targetType: "Holiday",
      targetId: targetId || null,
      targetName: targetName || "Holiday",
      description,
      type,
    });
  } catch (error) {
    console.error("Holiday Audit Log Error:", error.message);
  }
};

export const createHoliday = async (req, res, next) => {
  try {
    const holiday = await holidayService.createHoliday(
      req.body,
      req.user.id
    );

    await triggerHolidayRegisterRefresh({
      date: holiday.date,
      batchId: holiday.batchId,
    });

    await logActivity({
      req,
      action: "CREATE_HOLIDAY",
      targetId: holiday.id,
      targetName: holiday.name,
      description: "Created a holiday",
      type: "create",
    });

    return res.status(201).json({
      success: true,
      message: "Holiday created successfully",
      data: holiday,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllHolidays = async (req, res, next) => {
  try {
    const holidays = await holidayService.getAllHolidays();

    return res.status(200).json({
      success: true,
      message: "Holidays fetched successfully",
      data: holidays,
    });
  } catch (error) {
    next(error);
  }
};

export const getHolidayById = async (req, res, next) => {
  try {
    const holiday = await holidayService.getHolidayById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Holiday fetched successfully",
      data: holiday,
    });
  } catch (error) {
    next(error);
  }
};

export const updateHoliday = async (req, res, next) => {
  try {
    const previousHoliday = await holidayService.getHolidayById(req.params.id);

    const holiday = await holidayService.updateHoliday(
      req.params.id,
      req.body
    );

    await triggerHolidayRegisterRefresh({
      date: previousHoliday.date,
      batchId: previousHoliday.batchId,
    });

    await triggerHolidayRegisterRefresh({
      date: holiday.date,
      batchId: holiday.batchId,
    });

    await logActivity({
      req,
      action: "UPDATE_HOLIDAY",
      targetId: holiday.id,
      targetName: holiday.name,
      description: "Updated holiday details",
      type: "update",
    });

    return res.status(200).json({
      success: true,
      message: "Holiday updated successfully",
      data: holiday,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteHoliday = async (req, res, next) => {
  try {
    const holiday = await holidayService.getHolidayById(req.params.id);

    await holidayService.deleteHoliday(req.params.id);

    await triggerHolidayRegisterRefresh({
      date: holiday.date,
      batchId: holiday.batchId,
    });

    await logActivity({
      req,
      action: "DELETE_HOLIDAY",
      targetId: holiday.id,
      targetName: holiday.name,
      description: "Deleted a holiday",
      type: "delete",
    });

    return res.status(200).json({
      success: true,
      message: "Holiday deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};


