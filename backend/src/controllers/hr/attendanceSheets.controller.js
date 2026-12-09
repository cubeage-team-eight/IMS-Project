import { getBatchAttendanceSheetLinks } from "../../services/attendanceMonthlySheets.service.js";

export const getBatchAttendanceSheetLinksController = async (req, res, next) => {
  try {
    const data = await getBatchAttendanceSheetLinks({
      batchId: req.params.batchId,
    });

    return res.status(200).json({
      success: true,
      message: "Batch attendance sheet links fetched successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};
