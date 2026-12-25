const reportService = require('../services/ReportService');
const ApiResponse = require('../utils/ApiResponse');

class ReportController {
  create = async (req, res, next) => {
    try {
      const { targetType, targetId, reason, description } = req.body;
      const report = await reportService.createReport(req.user, {
        targetType,
        targetId,
        reason,
        description,
      });

      return ApiResponse.success(res, {
        message: 'Report submitted successfully',
        data: report,
        statusCode: 201,
      });
    } catch (err) {
      next(err);
    }
  };
}

module.exports = new ReportController();
