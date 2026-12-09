import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Holiday = sequelize.define(
  "Holiday",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    // NULL means holiday applies to all batches
    batchId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    // HR/Admin user who created the holiday
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    tableName: "holidays",
    timestamps: true,
    indexes: [
      {
        fields: ["date"],
      },
      {
        fields: ["batchId", "date"],
      },
    ],
  }
);

export default Holiday;
