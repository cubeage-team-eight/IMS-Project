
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

  if (columns.length > 1) {
    worksheet["!merges"] = [
      {
        s: { r: 0, c: 0 },
        e: { r: 0, c: columns.length - 1 },
      },
    ];
  }

  worksheet["!cols"] = columns.map((column) => ({
    wch: column.width || 20,
  }));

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

// Generate Student Progress PDF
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
      if (!tableColumns.length) return startY;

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

// Generate dedicated Student Feedback PDF reports
const generateFeedbackPdfBuffer = ({ title, type, rows = [] }) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margins: { top: 35, bottom: 35, left: 35, right: 35 },
      bufferPages: true,
    });

    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const left = 35;
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const availableWidth = pageWidth - 70;
    const bottomLimit = pageHeight - 40;

    let y = 35;

    const drawHeading = () => {
      doc.font("Helvetica-Bold")
        .fontSize(16)
        .fillColor("#1E3A5F")
        .text(title, left, y, { width: availableWidth });

      y += 25;

      doc.font("Helvetica")
        .fontSize(8)
        .fillColor("#64748B")
        .text(`Generated on: ${new Date().toLocaleString("en-IN")}`, left, y);

      y += 25;
    };

    const addPage = () => {
      doc.addPage();
      y = 35;
      drawHeading();
    };

    const ensureSpace = (height) => {
      if (y + height > bottomLimit) {
        addPage();
      }
    };

    const drawSectionTitle = (text) => {
      ensureSpace(35);

      doc.rect(left, y, availableWidth, 25)
        .fill("#E8F0FA");

      doc.font("Helvetica-Bold")
        .fontSize(10)
        .fillColor("#1E3A5F")
        .text(text, left + 8, y + 7, {
          width: availableWidth - 16,
        });

      y += 32;
    };

    const drawStudentDetails = (row) => {
      const details = [
        ["Student Name", row.studentName],
        ["Enrollment No.", row.enrollmentNumber],
        ["Email", row.studentEmail],
        ["Batch", row.batchName],
        ["Submitted At", row.submittedAt],
      ];

      const columnWidth = availableWidth / details.length;
      const height = 48;

      ensureSpace(height + 5);

      details.forEach(([label, value], index) => {
        const x = left + index * columnWidth;

        doc.rect(x, y, columnWidth, height)
          .fillAndStroke("#FFFFFF", "#CBD5E1");

        doc.font("Helvetica-Bold")
          .fontSize(7)
          .fillColor("#64748B")
          .text(label, x + 5, y + 7, {
            width: columnWidth - 10,
          });

        doc.font("Helvetica")
          .fontSize(8)
          .fillColor("#334155")
          .text(formatCellValue(value), x + 5, y + 21, {
            width: columnWidth - 10,
            height: height - 24,
          });
      });

      y += height + 8;
    };

    const drawRatingsTable = (ratings) => {
      const columnWidth = availableWidth / ratings.length;
      const height = 42;

      ensureSpace(height + 5);

      ratings.forEach(([label, value], index) => {
        const x = left + index * columnWidth;

        doc.rect(x, y, columnWidth, height)
          .fillAndStroke("#F8FAFC", "#CBD5E1");

        doc.font("Helvetica-Bold")
          .fontSize(7)
          .fillColor("#475569")
          .text(label, x + 5, y + 7, {
            width: columnWidth - 10,
          });

        doc.font("Helvetica-Bold")
          .fontSize(10)
          .fillColor("#1E3A5F")
          .text(formatCellValue(value), x + 5, y + 21, {
            width: columnWidth - 10,
          });
      });

      y += height + 8;
    };

    const drawComment = (label, value) => {
      const content = formatCellValue(value);
      const textWidth = availableWidth - 20;

      doc.font("Helvetica").fontSize(8);

      const contentHeight = doc.heightOfString(content, {
        width: textWidth,
        fontSize: 8,
        lineGap: 2,
      });

      const sectionHeight = contentHeight + 30;

      ensureSpace(sectionHeight);

      doc.rect(left, y, availableWidth, sectionHeight)
        .fillAndStroke("#FFFFFF", "#CBD5E1");

      doc.font("Helvetica-Bold")
        .fontSize(8)
        .fillColor("#1E3A5F")
        .text(label, left + 10, y + 8);

      doc.font("Helvetica")
        .fontSize(8)
        .fillColor("#334155")
        .text(content, left + 10, y + 21, {
          width: textWidth,
          lineGap: 2,
        });

      y += sectionHeight + 8;
    };

    const drawFeedbackRecord = (
      row,
      ratings,
      experienceKey,
      suggestionsKey
    ) => {
      drawStudentDetails(row);

      drawRatingsTable(
        ratings.map(([label, key]) => [label, row[key]])
      );

      drawComment("Overall Experience", row[experienceKey]);
      drawComment("Suggestions", row[suggestionsKey]);

      y += 12;
    };

    // Mentor Feedback: mentor heading followed by a student-wise table
    const drawMentorFeedbackTable = (mentorName, mentorRows) => {
      const columns = [
        { header: "Student Name", key: "studentName", weight: 1.25 },
        { header: "Enrollment No.", key: "enrollmentNumber", weight: 1 },
        { header: "Email", key: "studentEmail", weight: 1.4 },
        { header: "Batch", key: "batchName", weight: 1.1 },
        { header: "Submitted At", key: "submittedAt", weight: 0.9 },
        { header: "Communication", key: "mentorCommunication", weight: 0.85 },
        { header: "Guidance", key: "mentorGuidance", weight: 0.75 },
        { header: "Availability", key: "mentorAvailability", weight: 0.8 },
        { header: "Technical Support", key: "mentorTechnicalSupport", weight: 0.9 },
        { header: "Overall Experience", key: "mentorExperience", weight: 1.5 },
        { header: "Suggestions", key: "mentorSuggestions", weight: 1.5 },
      ];

      const totalWeight = columns.reduce(
        (sum, column) => sum + column.weight,
        0
      );

      const widths = columns.map(
        (column) => (availableWidth * column.weight) / totalWeight
      );

      const headerHeight = 42;

      const drawMentorHeading = () => {
        ensureSpace(38);

        doc.rect(left, y, availableWidth, 25)
          .fill("#E8F0FA");

        doc.font("Helvetica-Bold")
          .fontSize(10)
          .fillColor("#1E3A5F")
          .text(`Mentor: ${mentorName}`, left + 8, y + 7, {
            width: availableWidth - 16,
          });

        y += 32;
      };

      const drawTableHeader = () => {
        let x = left;

        columns.forEach((column, index) => {
          doc.rect(x, y, widths[index], headerHeight)
            .fillAndStroke("#E8F0FA", "#CBD5E1");

          doc.font("Helvetica-Bold")
            .fontSize(6.5)
            .fillColor("#1E293B")
            .text(column.header, x + 3, y + 6, {
              width: widths[index] - 6,
              height: headerHeight - 10,
            });

          x += widths[index];
        });

        y += headerHeight;
      };

      const drawStudentRow = (row) => {
        const values = columns.map((column) =>
          formatCellValue(row[column.key])
        );

        const fontSize = 6.5;
        const padding = 5;

        const heights = values.map((value, index) => {
          doc.font("Helvetica").fontSize(fontSize);

          return doc.heightOfString(value, {
            width: widths[index] - padding * 2,
            fontSize,
            lineGap: 1,
          });
        });

        const rowHeight = Math.max(...heights, 18) + padding * 2;

        if (y + rowHeight > bottomLimit) {
          addPage();
          drawMentorHeading();
          drawTableHeader();
        }

        let x = left;

        values.forEach((value, index) => {
          doc.rect(x, y, widths[index], rowHeight)
            .fillAndStroke("#FFFFFF", "#CBD5E1");

          doc.font("Helvetica")
            .fontSize(fontSize)
            .fillColor("#334155")
            .text(value, x + padding, y + padding, {
              width: widths[index] - padding * 2,
              height: rowHeight - padding * 2,
              lineGap: 1,
            });

          x += widths[index];
        });

        y += rowHeight;
      };

      drawMentorHeading();
      drawTableHeader();

      mentorRows.forEach(drawStudentRow);

      y += 18;
    };

    try {
      drawHeading();

      if (!rows.length) {
        doc.font("Helvetica")
          .fontSize(10)
          .fillColor("#64748B")
          .text("No records found for this report.", left, y + 10);

        doc.end();
        return;
      }

      // No Feedback Yet report
      if (type === "no-feedback") {
        drawSectionTitle("Mentors With No Submitted Feedback");

        const columns = [
          ["Mentor Name", "mentorName", 2],
          ["Employee ID", "employeeId", 1],
          ["Email", "email", 2],
          ["Feedback Count", "feedbackCount", 1],
        ];

        const widths = columns.map(
          (item) => (availableWidth * item[2]) / 6
        );

        const headerHeight = 30;

        const drawHeader = () => {
          let x = left;

          columns.forEach((column, index) => {
            doc.rect(x, y, widths[index], headerHeight)
              .fillAndStroke("#E8F0FA", "#CBD5E1");

            doc.font("Helvetica-Bold")
              .fontSize(8)
              .fillColor("#1E293B")
              .text(column[0], x + 5, y + 9, {
                width: widths[index] - 10,
              });

            x += widths[index];
          });

          y += headerHeight;
        };

        drawHeader();

        rows.forEach((row) => {
          if (y + 28 > bottomLimit) {
            addPage();
            drawHeader();
          }

          let x = left;

          columns.forEach((column, index) => {
            doc.rect(x, y, widths[index], 28)
              .fillAndStroke("#FFFFFF", "#CBD5E1");

            doc.font("Helvetica")
              .fontSize(8)
              .fillColor("#334155")
              .text(formatCellValue(row[column[1]]), x + 5, y + 8, {
                width: widths[index] - 10,
              });

            x += widths[index];
          });

          y += 28;
        });
      }

      // Company Feedback report - student-wise tabular format
      else if (type === "company") {
        const columns = [
          { header: "Student Name", key: "studentName", weight: 1.25 },
          { header: "Enrollment No.", key: "enrollmentNumber", weight: 1 },
          { header: "Email", key: "studentEmail", weight: 1.4 },
          { header: "Batch", key: "batchName", weight: 1.1 },
          { header: "Submitted At", key: "submittedAt", weight: 0.9 },
          { header: "Work Environment", key: "companyEnvironment", weight: 0.85 },
          { header: "Learning Opportunities", key: "companyLearning", weight: 0.95 },
          { header: "Task Allocation", key: "companyTaskAllocation", weight: 0.85 },
          { header: "Team Collaboration", key: "companyCollaboration", weight: 0.9 },
          { header: "Overall Experience", key: "companyExperience", weight: 1.5 },
          { header: "Suggestions", key: "companySuggestions", weight: 1.5 },
        ];

        const totalWeight = columns.reduce(
          (sum, column) => sum + column.weight,
          0
        );

        const widths = columns.map(
          (column) => (availableWidth * column.weight) / totalWeight
        );

        const headerHeight = 42;

        const drawCompanyTableHeader = () => {
          let x = left;

          columns.forEach((column, index) => {
            doc.rect(x, y, widths[index], headerHeight)
              .fillAndStroke("#E8F0FA", "#CBD5E1");

            doc.font("Helvetica-Bold")
              .fontSize(6.5)
              .fillColor("#1E293B")
              .text(column.header, x + 3, y + 6, {
                width: widths[index] - 6,
                height: headerHeight - 10,
              });

            x += widths[index];
          });

          y += headerHeight;
        };

        drawSectionTitle("Company Feedback - All Students");
        drawCompanyTableHeader();

        rows.forEach((row) => {
          const values = columns.map((column) =>
            formatCellValue(row[column.key])
          );

          const fontSize = 6.5;
          const padding = 5;

          const heights = values.map((value, index) => {
            doc.font("Helvetica").fontSize(fontSize);

            return doc.heightOfString(value, {
              width: widths[index] - padding * 2,
              fontSize,
              lineGap: 1,
            });
          });

          const rowHeight = Math.max(...heights, 18) + padding * 2;

          if (y + rowHeight > bottomLimit) {
            addPage();
            drawSectionTitle("Company Feedback - Continued");
            drawCompanyTableHeader();
          }

          let x = left;

          values.forEach((value, index) => {
            doc.rect(x, y, widths[index], rowHeight)
              .fillAndStroke("#FFFFFF", "#CBD5E1");

            doc.font("Helvetica")
              .fontSize(fontSize)
              .fillColor("#334155")
              .text(value, x + padding, y + padding, {
                width: widths[index] - padding * 2,
                height: rowHeight - padding * 2,
                lineGap: 1,
              });

            x += widths[index];
          });

          y += rowHeight;
        });
      }

      // Individual Mentor and All Mentors reports
      else {
        const mentorGroups = new Map();

        rows.forEach((row) => {
          const key = row.mentorId || row.mentorName || "Unknown Mentor";

          if (!mentorGroups.has(key)) {
            mentorGroups.set(key, {
              mentorName: row.mentorName || "Unknown Mentor",
              rows: [],
            });
          }

          mentorGroups.get(key).rows.push(row);
        });

        for (const group of mentorGroups.values()) {
          drawMentorFeedbackTable(group.mentorName, group.rows);
        }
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
  generateFeedbackPdfBuffer,
};
