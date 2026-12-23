import { body } from "express-validator";

export const registerValidator = [
  body("name")
    .exists({ values: "null" })
    .withMessage("Name is required")
    .bail()
    .isString()
    .withMessage("Name must be a string")
    .bail()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),

  body("email")
    .exists({ values: "null" })
    .withMessage("Email is required")
    .bail()
    .isString()
    .withMessage("Email must be a string")
    .bail()
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage("Invalid email address"),

  body("password")
    .exists({ values: "null" })
    .withMessage("Password is required")
    .bail()
    .isString()
    .withMessage("Password must be a string")
    .bail()
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .bail()
    .custom((value) => {
      if (Buffer.byteLength(value, "utf8") > 72) {
        throw new Error("Password must not exceed 72 bytes");
      }
      return true;
    }),
];

export const loginValidator = [
  body("email")
    .exists({ values: "null" })
    .withMessage("Email is required")
    .bail()
    .isString()
    .withMessage("Email must be a string")
    .bail()
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage("Invalid email address"),

  body("password")
    .exists({ values: "null" })
    .withMessage("Password is required")
    .bail()
    .isString()
    .withMessage("Password must be a string")
    .bail()
    .notEmpty()
    .withMessage("Password is required")
    .bail()
    .custom((value) => {
      if (Buffer.byteLength(value, "utf8") > 72) {
        throw new Error("Password must not exceed 72 bytes");
      }
      return true;
    }),
];
