
import PDFDocument from "pdfkit";
import XLSX from "xlsx";

const formatCellValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  if (value instanceof Date) {
    return value.toLocaleDateString("en-IN");
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
};

// Generate Excel report
const generateExcelBuffer = ({ title, columns, rows = [] }) => {
  if (!columns || columns.length === 0) {
    throw new Error("Report columns are required");
  }

  const generatedAt = new Date().toLocaleString("en-IN");

  const headers = columns.map((column) => column.header);

  const dataRows = rows.map((row) =>
    columns.map((column) => formatCellValue(row[column.key]))
  );

  const worksheetData = [
    [title],
    [`Generated on: ${generatedAt}`],
    [],
    headers,
    ...dataRows,
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

  // Merge report title across all columns
  if (columns.length > 1) {
    worksheet["!merges"] = [
      {
        s: { r: 0, c: 0 },
        e: { r: 0, c: columns.length - 1 },
      },
    ];
  }

  // Set column widths
  worksheet["!cols"] = columns.map((column) => ({
    wch: column.width || 20,
  }));

  // Freeze title and header rows
  worksheet["!freeze"] = {
    xSplit: 0,
    ySplit: 4,
  };

  const lastColumn = XLSX.utils.encode_col(columns.length - 1);
  const lastRow = rows.length + 4;

  worksheet["!autofilter"] = {
    ref: `A4:${lastColumn}${lastRow}`,
  };

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Report");

  return XLSX.write(workbook, {
    type: "buffer",
    bookType: "xlsx",
  });
};

// Generate PDF report
const generatePdfBuffer = ({ title, columns, rows = [] }) => {
  return new Promise((resolve, reject) => {
    if (!columns || columns.length === 0) {
      reject(new Error("Report columns are required"));
      return;
    }

    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margins: {
        top: 35,
        bottom: 35,
        left: 30,
        right: 30,
      },
      bufferPages: true,
    });

    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const leftMargin = 30;
    const rightMargin = 30;
    const bottomMargin = 35;

    const availableWidth = pageWidth - leftMargin - rightMargin;

    // Column widths can be customized using column.width
    const totalWeight = columns.reduce(
      (sum, column) => sum + (column.width || 1),
      0
    );

    const columnWidths = columns.map(
      (column) => availableWidth * ((column.width || 1) / totalWeight)
    );

    let currentY = 35;

    const drawPageHeading = () => {
      doc
        .font("Helvetica-Bold")
        .fontSize(16)
        .fillColor("#1E3A5F")
        .text(title, leftMargin, currentY, {
          width: availableWidth,
        });

      currentY += 25;

      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor("#64748B")
        .text(`Generated on: ${new Date().toLocaleString("en-IN")}`);

      currentY += 22;
    };

    const drawTableHeader = () => {
      let currentX = leftMargin;
      const headerHeight = 42;

      columns.forEach((column, index) => {
        const width = columnWidths[index];

        doc
          .rect(currentX, currentY, width, headerHeight)
          .fillAndStroke("#E8F0FA", "#CBD5E1");

        doc
          .font("Helvetica-Bold")
          .fontSize(6)
          .fillColor("#1E293B")
          .text(String(column.header), currentX + 4, currentY + 8, {
            width: width - 8,
            height: headerHeight - 8,
          });

        currentX += width;
      });

      currentY += headerHeight;
    };

    const drawRow = (row) => {
      const cellValues = columns.map((column) =>
        formatCellValue(row[column.key])
      );

      const cellHeights = cellValues.map((value, index) => {
        doc.font("Helvetica").fontSize(7);

        return doc.heightOfString(value, {
          width: Math.max(columnWidths[index] - 8, 10),
          fontSize: 7,
        });
      });

     const rowHeight = Math.max(...cellHeights, 18) + 10;

      if (currentY + rowHeight > pageHeight - bottomMargin) {
        doc.addPage();
        currentY = 35;
        drawPageHeading();
        drawTableHeader();
      }

      let currentX = leftMargin;

      cellValues.forEach((value, index) => {
        const width = columnWidths[index];

        doc
          .rect(currentX, currentY, width, rowHeight)
          .fillAndStroke("#FFFFFF", "#E2E8F0");

        doc
          .font("Helvetica")
          .fontSize(7)
          .fillColor("#334155")
          .text(value, currentX + 4, currentY + 5, {
            width: width - 8,
            height: rowHeight - 8,
          });

        currentX += width;
      });

      currentY += rowHeight;
    };

    try {
      drawPageHeading();
      drawTableHeader();

      if (rows.length === 0) {
        doc
          .font("Helvetica")
          .fontSize(10)
          .fillColor("#64748B")
          .text("No records found for this report.", leftMargin, currentY + 12);
      } else {
        rows.forEach(drawRow);
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};


const generateStudentProgressPdfBuffer = ({ title, columns, rows = [] }) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margins: { top: 35, bottom: 35, left: 30, right: 30 },
      bufferPages: true,
    });

    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const pageWidth = doc.page.width;
    const left = 30;
    const availableWidth = pageWidth - 60;

    const studentKeys = [
      "enrollmentNumber",
      "studentName",
      "email",
      "branch",
      "semester",
      "status",
      "mentorNames",
    ];

    const taskKeys = [
      "totalTasks",
      "completedTasks",
      "pendingTasks",
      "inProgressTasks",
      "submittedTasks",
      "revisionRequiredTasks",
      "taskCompletionPercentage",
      "attendancePercentage",
    ];

    const evaluationKeys = [
      "enrollmentNumber",
      "studentName",
      "mentorNames",
      "totalEvaluations",
      "finalEvaluations",
      "latestOverallRating",
      "recommendation",
      "performanceSummary",
      "technicalProficiency",
    ];

    const getColumns = (keys) =>
      keys.map((key) => columns.find((column) => column.key === key))
        .filter(Boolean);

    const drawHeading = (section) => {
      doc.font("Helvetica-Bold")
        .fontSize(16)
        .fillColor("#1E3A5F")
        .text(title, left, 30);

      doc.font("Helvetica")
        .fontSize(9)
        .fillColor("#64748B")
        .text(section, left, 55);

      doc.text(`Generated on: ${new Date().toLocaleString("en-IN")}`, left, 70);

      return 100;
    };

    const drawTable = (tableColumns, dataRows, startY) => {
      const totalWeight = tableColumns.reduce(
        (sum, column) => sum + (column.width || 10), 0
      );

      const widths = tableColumns.map(
        (column) => availableWidth * ((column.width || 10) / totalWeight)
      );

      let y = startY;
      const headerHeight = 38;
      let x = left;

      tableColumns.forEach((column, index) => {
        doc.rect(x, y, widths[index], headerHeight)
          .fillAndStroke("#E8F0FA", "#CBD5E1");

        doc.font("Helvetica-Bold")
          .fontSize(7)
          .fillColor("#1E293B")
          .text(column.header, x + 3, y + 5, {
            width: widths[index] - 6,
            height: headerHeight - 8,
          });

        x += widths[index];
      });

      y += headerHeight;

      dataRows.forEach((row) => {
        const values = tableColumns.map((column) =>
          formatCellValue(row[column.key])
        );

        const heights = values.map((value, index) => {
          doc.font("Helvetica").fontSize(8);
          return doc.heightOfString(value, {
            width: widths[index] - 8,
            fontSize: 8,
          });
        });

        const rowHeight = Math.max(...heights, 22) + 12;

        if (y + rowHeight > doc.page.height - 35) {
          doc.addPage();
          y = 35;
        }

        x = left;

        values.forEach((value, index) => {
          doc.rect(x, y, widths[index], rowHeight)
            .fillAndStroke("#FFFFFF", "#CBD5E1");

          doc.font("Helvetica")
            .fontSize(8)
            .fillColor("#334155")
            .text(value, x + 4, y + 5, {
              width: widths[index] - 8,
              height: rowHeight - 8,
            });

          x += widths[index];
        });

        y += rowHeight;
      });

      return y;
    };

    try {
      if (!rows.length) {
        drawHeading("Student Progress Report");
        doc.fontSize(10)
          .fillColor("#64748B")
          .text("No records found for this report.", left, 110);
      } else {
        // PAGE 1: Student details and task progress
        let y = drawHeading("Page 1 - Student Details & Task Progress");

        y = drawTable(getColumns(studentKeys), rows, y);

        y += 30;

        if (y > doc.page.height - 100) {
          doc.addPage();
          y = 40;
        }

        doc.font("Helvetica-Bold")
          .fontSize(12)
          .fillColor("#1E3A5F")
          .text("Task Progress", left, y);

        y += 22;

        drawTable(getColumns(taskKeys), rows, y);

        // PAGE 2: Mentor evaluation and feedback
        doc.addPage();

        y = drawHeading("Page 2 - Mentor Evaluation & Feedback");

        drawTable(getColumns(evaluationKeys), rows, y);
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};


export default {
  generateExcelBuffer,
  generatePdfBuffer,
  generateStudentProgressPdfBuffer,
};
