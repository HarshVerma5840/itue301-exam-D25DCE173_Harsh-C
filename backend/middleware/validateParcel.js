const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

// validateParcel: Validates POST /api/v1/parcels body fields before hitting the database.
function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity must be a non-empty string.',
    });
  }

  if (typeof weightKg !== 'number' || Number.isNaN(weightKg) || weightKg <= 0) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a valid positive number.',
    });
  }

  if (serviceType !== undefined && !ALLOWED_SERVICE_TYPES.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either 'standard' or 'express'.",
    });
  }

  return next();
}

module.exports = validateParcel;
