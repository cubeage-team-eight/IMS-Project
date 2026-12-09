import { google } from "googleapis";
import attendanceRegisterService from "./hr/attendanceRegister.service.js";
import Batch from "../models/Batch.js";

const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;

let sheetsClientPromise;

const getSheetsClient = () => {
  if (!sheetsClientPromise) {
    const auth = new google.auth.GoogleAuth({
      keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    sheetsClientPromise = auth.getClient().then((client) =>
      google.sheets({ version: "v4", auth: client })
    );
  }

  return sheetsClientPromise;
};

const quoteSheetTitle = (title) =>
  "'" + title.replace(/'/g, "''") + "'";

const getMonthName = (month) =>
  new Date(Date.UTC(2026, month - 1, 1)).toLocaleString("en-US", {
    month: "short",
    timeZone: "UTC",
  });

const getSheetTitle = (batch, year, month) => {
  const suffix = String(batch.id).replace(/-/g, "").slice(-8);
  const safeName = String(batch.name || "Batch")
    .replace(/[\[\]:*?/\\]/g, "-")
    .replace(/^'+|'+$/g, "")
    .trim()
    .slice(0, 55);

  return `${safeName}-${getMonthName(month)}-${year}-${suffix}`;
};

export const refreshMonthlyAttendanceSheet = async ({
  batchId,
  year,
  month,
}) => {
  if (!SPREADSHEET_ID) {
    throw new Error("Google Sheets spreadsheet ID is not configured.");
  }

  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    throw new Error("Google service account credentials are not configured.");
  }

  const register = await attendanceRegisterService.getMonthlyRegister({
    batchId,
    year,
    month,
  });

  const sheets = await getSheetsClient();
  const title = getSheetTitle(register.batch, year, month);
  const dateColumnEnd = 2 + register.daysInMonth * 2;
  const attendancePercentColumn = dateColumnEnd;
  const lastColumn = dateColumnEnd + 1;
  const studentCount = register.students.length;
  const totalMorningIndex = 4 + studentCount;
  const totalEveningIndex = totalMorningIndex + 1;
  const blankRowIndex = totalEveningIndex + 1;
  const legendIndex = blankRowIndex + 1;
  const requiredRows = legendIndex + 1;

  const spreadsheet = await sheets.spreadsheets.get({
    spreadsheetId: SPREADSHEET_ID,
    fields: "sheets.properties(sheetId,title)",
  });

  let sheet = (spreadsheet.data.sheets || []).find(
    (item) => item.properties?.title === title
  );

  if (!sheet) {
    const created = await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      requestBody: {
        requests: [{
          addSheet: {
            properties: {
              title,
              gridProperties: {
                rowCount: Math.max(100, requiredRows + 5),
                columnCount: lastColumn,
                frozenRowCount: 4,
                frozenColumnCount: 2,
              },
            },
          },
        }],
      },
    });

    sheet = {
      properties: {
        sheetId: created.data.replies[0].addSheet.properties.sheetId,
        title,
      },
    };
  }

  const sheetId = sheet.properties.sheetId;

  const header = ["Sr. No.", "Student Name"];
  const subHeader = ["", ""];

  for (let day = 1; day <= register.daysInMonth; day += 1) {
    header.push(day, "");
    subHeader.push("M", "E");
  }

  header.push("Attendance %");
  subHeader.push("");

  const studentRows = register.students.map((student, index) => {
    const row = [index + 1, student.name];

    for (const day of student.days) {
      row.push(day.morning || "", day.evening || "");
    }

    const presentCount = student.days.reduce(
      (count, day) =>
        count +
        (day.morning === "P" ? 1 : 0) +
        (day.evening === "P" ? 1 : 0),
      0
    );

    const markedCount = student.days.reduce(
      (count, day) =>
        count +
        (["P", "A"].includes(day.morning) ? 1 : 0) +
        (["P", "A"].includes(day.evening) ? 1 : 0),
      0
    );

    const attendancePercent = markedCount
      ? `${((presentCount / markedCount) * 100).toFixed(1)}%`
      : "—";

    row.push(attendancePercent);
    return row;
  });

  const morningTotals = ["Daily Total Present (Morning)", ""];
  const eveningTotals = ["Daily Total Present (Evening)", ""];

  for (const day of register.dailyTotals) {
    morningTotals.push(day.morning.present, "");
    eveningTotals.push("", day.evening.present);
  }

  const monthLabel = `${getMonthName(month)} ${year}`;

  const values = [
    ["", "", `${register.batch.name} - Monthly Attendance Sheet`],
    [`Month: ${monthLabel}`],
    header,
    subHeader,
    ...studentRows,
    morningTotals,
    eveningTotals,
    [""],
    ["Legend:", "", "P = Present  |  A = Absent  |  H = Holiday  |  M = Morning  |  E = Evening"],
  ];

  const range = `${quoteSheetTitle(title)}!A:ZZ`;

  await sheets.spreadsheets.values.clear({
    spreadsheetId: SPREADSHEET_ID,
    range,
  });

  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `${quoteSheetTitle(title)}!A1`,
    valueInputOption: "RAW",
    requestBody: { values },
  });

  const fullRange = {
    sheetId,
    startRowIndex: 0,
    endRowIndex: requiredRows,
    startColumnIndex: 0,
    endColumnIndex: lastColumn,
  };

  const requests = [
    {
      updateSheetProperties: {
        properties: {
          sheetId,
          gridProperties: {
            rowCount: Math.max(100, requiredRows + 5),
            columnCount: lastColumn,
            frozenRowCount: 4,
            frozenColumnCount: 2,
          },
        },
        fields: "gridProperties.rowCount,gridProperties.columnCount,gridProperties.frozenRowCount,gridProperties.frozenColumnCount",
      },
    },
    {
      unmergeCells: { range: fullRange },
    },
    {
      mergeCells: {
        range: { sheetId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: 2 },
        mergeType: "MERGE_ALL",
      },
    },
    {
      mergeCells: {
        range: { sheetId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 2, endColumnIndex: lastColumn },
        mergeType: "MERGE_ALL",
      },
    },
    {
      mergeCells: {
        range: { sheetId, startRowIndex: 1, endRowIndex: 2, startColumnIndex: 0, endColumnIndex: 2 },
        mergeType: "MERGE_ALL",
      },
    },
    {
      mergeCells: {
        range: { sheetId, startRowIndex: 1, endRowIndex: 2, startColumnIndex: 2, endColumnIndex: lastColumn },
        mergeType: "MERGE_ALL",
      },
    },
    {
      mergeCells: {
        range: {
          sheetId,
          startRowIndex: 2,
          endRowIndex: 4,
          startColumnIndex: 0,
          endColumnIndex: 1,
        },
        mergeType: "MERGE_ALL",
      },
    },
    {
      mergeCells: {
        range: {
          sheetId,
          startRowIndex: 2,
          endRowIndex: 4,
          startColumnIndex: 1,
          endColumnIndex: 2,
        },
        mergeType: "MERGE_ALL",
      },
    },
    {
      mergeCells: {
        range: {
          sheetId,
          startRowIndex: totalMorningIndex,
          endRowIndex: totalMorningIndex + 1,
          startColumnIndex: 0,
          endColumnIndex: 2,
        },
        mergeType: "MERGE_ALL",
      },
    },
    {
      mergeCells: {
        range: {
          sheetId,
          startRowIndex: totalEveningIndex,
          endRowIndex: totalEveningIndex + 1,
          startColumnIndex: 0,
          endColumnIndex: 2,
        },
        mergeType: "MERGE_ALL",
      },
    },
    {
      mergeCells: {
        range: { sheetId, startRowIndex: legendIndex, endRowIndex: legendIndex + 1, startColumnIndex: 0, endColumnIndex: 2 },
        mergeType: "MERGE_ALL",
      },
    },
    {
      mergeCells: {
        range: { sheetId, startRowIndex: legendIndex, endRowIndex: legendIndex + 1, startColumnIndex: 2, endColumnIndex: lastColumn },
        mergeType: "MERGE_ALL",
      },
    },
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 0,
          endRowIndex: 1,
          startColumnIndex: 0,
          endColumnIndex: lastColumn,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.12, green: 0.22, blue: 0.38 },
            textFormat: {
              foregroundColor: { red: 1, green: 1, blue: 1 },
              bold: true,
              fontSize: 15,
            },
            horizontalAlignment: "CENTER",
            verticalAlignment: "MIDDLE",
          },
        },
        fields: "userEnteredFormat",
      },
    },
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 1,
          endRowIndex: 2,
          startColumnIndex: 0,
          endColumnIndex: lastColumn,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.91, green: 0.94, blue: 0.97 },
            textFormat: { bold: true, fontSize: 10 },
            horizontalAlignment: "CENTER",
            verticalAlignment: "MIDDLE",
          },
        },
        fields: "userEnteredFormat",
      },
    },
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 2,
          endRowIndex: 3,
          startColumnIndex: 0,
          endColumnIndex: lastColumn,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.18, green: 0.34, blue: 0.53 },
            textFormat: {
              foregroundColor: { red: 1, green: 1, blue: 1 },
              bold: true,
            },
            horizontalAlignment: "CENTER",
            verticalAlignment: "MIDDLE",
          },
        },
        fields: "userEnteredFormat",
      },
    },
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 3,
          endRowIndex: 4,
          startColumnIndex: 0,
          endColumnIndex: lastColumn,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.84, green: 0.9, blue: 0.96 },
            textFormat: { bold: true },
            horizontalAlignment: "CENTER",
            verticalAlignment: "MIDDLE",
          },
        },
        fields: "userEnteredFormat",
      },
    },
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 4,
          endRowIndex: Math.max(4 + studentCount, 5),
          startColumnIndex: 0,
          endColumnIndex: lastColumn,
        },
        cell: {
          userEnteredFormat: {
            verticalAlignment: "MIDDLE",
            horizontalAlignment: "CENTER",
            textFormat: { fontSize: 10 },
          },
        },
        fields: "userEnteredFormat",
      },
    },
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 4,
          endRowIndex: Math.max(4 + studentCount, 5),
          startColumnIndex: 1,
          endColumnIndex: 2,
        },
        cell: {
          userEnteredFormat: { horizontalAlignment: "LEFT" },
        },
        fields: "userEnteredFormat.horizontalAlignment",
      },
    },
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: totalMorningIndex,
          endRowIndex: totalEveningIndex + 1,
          startColumnIndex: 0,
          endColumnIndex: lastColumn,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.88, green: 0.93, blue: 0.97 },
            textFormat: { bold: true, fontSize: 10 },
            horizontalAlignment: "CENTER",
            verticalAlignment: "MIDDLE",
          },
        },
        fields: "userEnteredFormat",
      },
    },
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: legendIndex,
          endRowIndex: legendIndex + 1,
          startColumnIndex: 0,
          endColumnIndex: lastColumn,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 1, green: 0.96, blue: 0.82 },
            textFormat: { bold: true, fontSize: 10 },
            horizontalAlignment: "LEFT",
          },
        },
        fields: "userEnteredFormat",
      },
    },
    {
      updateBorders: {
        range: {
          sheetId,
          startRowIndex: 2,
          endRowIndex: totalEveningIndex + 1,
          startColumnIndex: 0,
          endColumnIndex: lastColumn,
        },
        top: { style: "SOLID", color: { red: 0.75, green: 0.79, blue: 0.84 } },
        bottom: { style: "SOLID", color: { red: 0.75, green: 0.79, blue: 0.84 } },
        left: { style: "SOLID", color: { red: 0.75, green: 0.79, blue: 0.84 } },
        right: { style: "SOLID", color: { red: 0.75, green: 0.79, blue: 0.84 } },
        innerHorizontal: { style: "SOLID", color: { red: 0.86, green: 0.88, blue: 0.91 } },
        innerVertical: { style: "SOLID", color: { red: 0.86, green: 0.88, blue: 0.91 } },
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: "COLUMNS", startIndex: 0, endIndex: 1 },
        properties: { pixelSize: 58 },
        fields: "pixelSize",
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: "COLUMNS", startIndex: 1, endIndex: 2 },
        properties: { pixelSize: 190 },
        fields: "pixelSize",
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: "COLUMNS", startIndex: 2, endIndex: dateColumnEnd },
        properties: { pixelSize: 44 },
        fields: "pixelSize",
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: "ROWS", startIndex: 0, endIndex: 1 },
        properties: { pixelSize: 34 },
        fields: "pixelSize",
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: "ROWS", startIndex: 2, endIndex: 4 },
        properties: { pixelSize: 26 },
        fields: "pixelSize",
      },
    },
  ];

  requests.push(
    {
      mergeCells: {
        range: {
          sheetId,
          startRowIndex: 2,
          endRowIndex: 4,
          startColumnIndex: attendancePercentColumn,
          endColumnIndex: lastColumn,
        },
        mergeType: "MERGE_ALL",
      },
    },
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 2,
          endRowIndex: 4,
          startColumnIndex: attendancePercentColumn,
          endColumnIndex: lastColumn,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.18, green: 0.34, blue: 0.53 },
            textFormat: {
              foregroundColor: { red: 1, green: 1, blue: 1 },
              bold: true,
            },
            horizontalAlignment: "CENTER",
            verticalAlignment: "MIDDLE",
          },
        },
        fields: "userEnteredFormat",
      },
    },
    {
      updateDimensionProperties: {
        range: {
          sheetId,
          dimension: "COLUMNS",
          startIndex: attendancePercentColumn,
          endIndex: lastColumn,
        },
        properties: { pixelSize: 105 },
        fields: "pixelSize",
      },
    },
    {
      updateDimensionProperties: {
        range: {
          sheetId,
          dimension: "ROWS",
          startIndex: blankRowIndex,
          endIndex: legendIndex,
        },
        properties: { pixelSize: 16 },
        fields: "pixelSize",
      },
    }
  );

  for (let day = 0; day < register.daysInMonth; day += 1) {
    requests.push({
      mergeCells: {
        range: {
          sheetId,
          startRowIndex: 2,
          endRowIndex: 3,
          startColumnIndex: 2 + day * 2,
          endColumnIndex: 4 + day * 2,
        },
        mergeType: "MERGE_ALL",
      },
    });
  }

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SPREADSHEET_ID,
    requestBody: { requests },
  });

  console.log(`Monthly attendance register refreshed: ${title}`);

  return { title, spreadsheetId: SPREADSHEET_ID };
};

// Fetch existing raw and current-month attendance tab links.
// This function only reads spreadsheet metadata; it does not modify sheet data.
export const getBatchAttendanceSheetLinks = async ({ batchId }) => {
  if (!SPREADSHEET_ID) {
    throw new Error("Google Sheets spreadsheet ID is not configured.");
  }

  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    throw new Error("Google service account credentials are not configured.");
  }

  const batch = await Batch.findByPk(batchId);

  if (!batch) {
    throw new Error("Batch not found.");
  }

  const batchIdSuffix = String(batch.id).replace(/-/g, "").slice(-8);

  const rawSafeName = String(batch.name || "Batch")
    .replace(/[\[\]:*?/\\]/g, "-")
    .replace(/^'+|'+$/g, "")
    .trim()
    .slice(0, 90);

  const monthlySafeName = String(batch.name || "Batch")
    .replace(/[\[\]:*?/\\]/g, "-")
    .replace(/^'+|'+$/g, "")
    .trim()
    .slice(0, 55);

  const nowIST = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );

  const year = nowIST.getFullYear();
  const month = nowIST.getMonth() + 1;

  const rawTitle = `${rawSafeName || "Batch"}-${batchIdSuffix}`;
  const monthlyTitle =
    `${monthlySafeName || "Batch"}-${getMonthName(month)}-${year}-${batchIdSuffix}`;

  const sheets = await getSheetsClient();

  const spreadsheet = await sheets.spreadsheets.get({
    spreadsheetId: SPREADSHEET_ID,
    fields: "sheets.properties(sheetId,title)",
  });

  const sheetList = spreadsheet.data.sheets || [];

  const rawSheet = sheetList.find(
    (item) => item.properties?.title === rawTitle
  );

  const monthlySheet = sheetList.find(
    (item) => item.properties?.title === monthlyTitle
  );

  const makeUrl = (sheet) =>
    sheet
      ? `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit#gid=${sheet.properties.sheetId}`
      : null;

  return {
    batchId: batch.id,
    batchName: batch.name,
    raw: {
      title: rawTitle,
      url: makeUrl(rawSheet),
    },
    monthly: {
      title: monthlyTitle,
      url: makeUrl(monthlySheet),
      month,
      year,
    },
  };
};




