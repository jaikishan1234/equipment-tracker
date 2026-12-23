import express from "express";

import {
  createEquipment,
  deleteEquipment,
  getEquipment,
  getEquipmentById,
  updateEquipment,
} from "../controllers/equipment.controller.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createEquipmentValidator,
  updateEquipmentValidator,
  validateEquipmentId,
} from "../validators/equipment.validator.js";

const router = express.Router();

router.get("/", getEquipment);
router.get("/:id", validateEquipmentId, validate, getEquipmentById);
router.post("/", createEquipmentValidator, validate, createEquipment);
router.patch(
  "/:id",
  validateEquipmentId,
  updateEquipmentValidator,
  validate,
  updateEquipment
);
router.delete("/:id", validateEquipmentId, validate, deleteEquipment);

export default router;
