import { Op } from "sequelize";
import Holiday from "../../models/Holiday.js";
import Batch from "../../models/Batch.js";

const isValidDate = (date) => {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
};

const holidayService = {
  async createHoliday(data, createdBy) {
    const { name, date, batchId = null } = data;

    if (typeof name !== "string" || !name.trim()) {
      throw new Error("Holiday name is required");
    }

    if (!isValidDate(date)) {
      throw new Error("Valid holiday date is required (YYYY-MM-DD)");
    }

    if (batchId !== null) {
      const batch = await Batch.findByPk(batchId);
      if (!batch) throw new Error("Batch not found");
    }

    const existing = await Holiday.findOne({
      where: { date, batchId },
    });

    if (existing) {
      throw new Error("Holiday already exists for this date and scope");
    }

    return await Holiday.create({
      name: name.trim(),
      date,
      batchId,
      createdBy,
    });
  },

  async getAllHolidays() {
    return await Holiday.findAll({
      include: [
        {
          model: Batch,
          as: "batch",
          required: false,
          attributes: ["id", "name"],
        },
      ],
      order: [["date", "ASC"]],
    });
  },

  async getHolidayById(id) {
    const holiday = await Holiday.findByPk(id, {
      include: [
        {
          model: Batch,
          as: "batch",
          required: false,
          attributes: ["id", "name"],
        },
      ],
    });

    if (!holiday) throw new Error("Holiday not found");

    return holiday;
  },

  async updateHoliday(id, data) {
    const holiday = await Holiday.findByPk(id);

    if (!holiday) throw new Error("Holiday not found");

    const { name, date, batchId } = data;

    if (name !== undefined && (typeof name !== "string" || !name.trim())) {
      throw new Error("Holiday name cannot be empty");
    }

    if (date !== undefined && !isValidDate(date)) {
      throw new Error("Valid holiday date is required (YYYY-MM-DD)");
    }

    const nextBatchId = batchId !== undefined ? batchId : holiday.batchId;
    const nextDate = date !== undefined ? date : holiday.date;

    if (nextBatchId !== null) {
      const batch = await Batch.findByPk(nextBatchId);
      if (!batch) throw new Error("Batch not found");
    }

    const duplicate = await Holiday.findOne({
      where: {
        id: { [Op.ne]: id },
        date: nextDate,
        batchId: nextBatchId,
      },
    });

    if (duplicate) {
      throw new Error("Holiday already exists for this date and scope");
    }

    await holiday.update({
      ...(name !== undefined && { name: name.trim() }),
      ...(date !== undefined && { date }),
      ...(batchId !== undefined && { batchId }),
    });

    return holiday;
  },

  async deleteHoliday(id) {
    const holiday = await Holiday.findByPk(id);

    if (!holiday) throw new Error("Holiday not found");

    await holiday.destroy();
    return true;
  },
};

export default holidayService;
