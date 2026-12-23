import { body, param } from "express-validator";

export const validateEquipmentId = [
  param("id").isMongoId().withMessage("Invalid equipment ID"),
];

export const createEquipmentValidator = [
  body("name")
    .exists({ values: "null" })
    .withMessage("Name is required")
    .bail()
    .isString()
    .withMessage("Name must be a string")
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters"),

  body("type")
    .exists({ values: "null" })
    .withMessage("Type is required")
    .bail()
    .isString()
    .withMessage("Type must be a string")
    .bail()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Type must be between 2 and 50 characters"),

  body("status")
    .optional()
    .isString()
    .withMessage("Status must be a string")
    .bail()
    .trim()
    .isIn(["available", "in_use", "maintenance", "out_of_service"])
    .withMessage(
      "Status must be one of: available, in_use, maintenance, out_of_service"
    ),
];

export const updateEquipmentValidator = [
  body().custom((value) => {
    const allowedFields = ["name", "type", "status"];
    const isObject =
      value !== null && typeof value === "object" && !Array.isArray(value);
    const hasField =
      isObject && allowedFields.some((field) => field in value);

    if (!hasField) {
      throw new Error("At least one of name, type, or status must be provided");
    }

    return true;
  }),

  body("name")
    .optional()
    .isString()
    .withMessage("Name must be a string")
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters"),

  body("type")
    .optional()
    .isString()
    .withMessage("Type must be a string")
    .bail()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Type must be between 2 and 50 characters"),

  body("status")
    .optional()
    .isString()
    .withMessage("Status must be a string")
    .bail()
    .trim()
    .isIn(["available", "in_use", "maintenance", "out_of_service"])
    .withMessage(
      "Status must be one of: available, in_use, maintenance, out_of_service"
    ),
];
