
import certificateService from "../../services/coordinator/certificate.service.js";

// Get certificates for coordinator's college
const getCollegeCertificates = async (req, res) => {
  try {
    const certificates =
      await certificateService.getCollegeCertificates(req.user.id);

    return res.status(200).json({
      success: true,
      count: certificates.length,
      data: certificates,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Download certificate
const downloadCollegeCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;

    await certificateService.downloadCollegeCertificate(
      req.user.id,
      certificateId,
      res
    );
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export default {
  getCollegeCertificates,
  downloadCollegeCertificate,
};
