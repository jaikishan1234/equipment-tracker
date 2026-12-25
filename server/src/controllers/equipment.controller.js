import Equipment from "../models/equipment.model.js";
import { getIO } from "../sockets/socket.js";

export async function getEquipment(req, res, next) {
  try {
    const equipment = await Equipment.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Equipment retrieved successfully",
      data: equipment,
    });
  } catch (error) {
    next(error);
  }
}

export async function getEquipmentById(req, res, next) {
  try {
    const equipment = await Equipment.findById(req.params.id);

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: "Equipment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Equipment retrieved successfully",
      data: equipment,
    });
  } catch (error) {
    next(error);
  }
}

export async function createEquipment(req, res, next) {
  try {
    const { name, type, status } = req.body;

    const equipment = await Equipment.create({ name, type, status });

    getIO().emit("equipment:created", equipment);

    res.status(201).json({
      success: true,
      message: "Equipment created successfully",
      data: equipment,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateEquipment(req, res, next) {
  try {
    const { name, type, status } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (type !== undefined) updates.type = type;
    if (status !== undefined) updates.status = status;

    const equipment = await Equipment.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: "Equipment not found",
      });
    }

    getIO().emit("equipment:updated", equipment);

    res.status(200).json({
      success: true,
      message: "Equipment updated successfully",
      data: equipment,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteEquipment(req, res, next) {
  try {
    const equipment = await Equipment.findByIdAndDelete(req.params.id);

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: "Equipment not found",
      });
    }

    getIO().emit("equipment:deleted", equipment._id.toString());

    res.status(200).json({
      success: true,
      message: "Equipment deleted successfully",
      data: equipment,
    });
  } catch (error) {
    next(error);
  }
}
