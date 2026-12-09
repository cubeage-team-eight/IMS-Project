import attendanceRegisterService from "../../services/hr/attendanceRegister.service.js";

export const getMonthlyAttendanceRegister = async (req, res, next) => {
  try {
    const { batchId, year, month } = req.query;

    const data = await attendanceRegisterService.getMonthlyRegister({
      batchId,
      year,
      month,
    });

    return res.status(200).json({
      success: true,
      message: "Monthly attendance register fetched successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};
