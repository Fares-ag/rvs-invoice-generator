import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { getTranslation } from "./translations";

export const generatePDF = (formData) => {
  const doc = new jsPDF();

  // Get language from form data
  const language = formData.language || "en";
  const isArabic = language === "ar";

  // Set default font to Helvetica (closest to Helvetica Neue in jsPDF)
  // Note: For Arabic text, jsPDF has limited RTL support
  // Arabic text will display but may not be perfectly aligned
  doc.setFont("helvetica");

  // Set up colors to match ROYA brand guidelines
  const primaryColor = "#000000"; // Black - primary brand color
  const secondaryColor = "#002664"; // Deep Blue
  const accentColor = "#D7153A"; // Crimson - for highlights
  const textColor = "#22272B"; // Dark Gunmetal
  const headerColor = "#000000"; // Black for headers
  const lightGray = "#EBEBEB"; // Light Gray from brand
  const darkGray = "#495054"; // Dark Liver
  const whiteColor = "#FFFFFF"; // White

  // Helper function to add text with styling
  // Note: Using Helvetica (closest to Helvetica Neue in jsPDF)
  const addText = (text, x, y, options = {}) => {
    const {
      fontSize = 10,
      color = textColor,
      font = "helvetica",
      align = "left",
    } = options;
    doc.setFont(font);
    doc.setFontSize(fontSize);
    doc.setTextColor(color);
    doc.text(text, x, y, { align });
  };

  // Helper function to add line
  const addLine = (x1, y1, x2, y2, color = primaryColor, width = 0.5) => {
    doc.setDrawColor(color);
    doc.setLineWidth(width);
    doc.line(x1, y1, x2, y2);
  };

  // Helper function to wrap text
  const wrapText = (text, maxWidth, x, y, options = {}) => {
    const { fontSize = 10, lineHeight = 5 } = options;
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text, maxWidth);
    let currentY = y;

    lines.forEach((line) => {
      doc.text(line, x, currentY);
      currentY += lineHeight;
    });

    return currentY;
  };

  // Helper function to add rectangle
  const addRect = (
    x,
    y,
    width,
    height,
    fillColor = null,
    strokeColor = null
  ) => {
    if (fillColor) {
      doc.setFillColor(fillColor);
      doc.rect(x, y, width, height, "F");
    }
    if (strokeColor) {
      doc.setDrawColor(strokeColor);
      doc.rect(x, y, width, height);
    }
  };

  // Helper function to add gradient-like effect
  const addGradientRect = (x, y, width, height) => {
    // Create a gradient effect by drawing multiple rectangles
    for (let i = 0; i < height; i += 2) {
      const alpha = 1 - (i / height) * 0.3;
      const color = `rgba(255, 107, 53, ${alpha})`;
      doc.setFillColor(255, 107, 53);
      doc.rect(x, y + i, width, 2, "F");
    }
  };

  // Helper function to add logo placeholder
  const addLogo = (x, y, size = 20) => {
    // Create a simple geometric logo
    doc.setFillColor(255, 255, 255);
    doc.circle(x + size / 2, y + size / 2, size / 2, "F");
    doc.setFillColor(primaryColor);
    doc.circle(x + size / 2, y + size / 2, size / 3, "F");
  };

  // Helper function to add decorative elements
  const addDecorativeLine = (x, y, width, color = primaryColor) => {
    doc.setDrawColor(color);
    doc.setLineWidth(3);
    doc.line(x, y, x + width, y);
    // Add small circles at ends
    doc.setFillColor(color);
    doc.circle(x, y, 2, "F");
    doc.circle(x + width, y, 2, "F");
  };

  // Helper function to add section divider
  const addSectionDivider = (x, y, width) => {
    doc.setDrawColor(primaryColor);
    doc.setLineWidth(1);
    doc.line(x, y, x + width, y);
    // Add decorative dots
    for (let i = 0; i < width; i += 20) {
      doc.setFillColor(primaryColor);
      doc.circle(x + i, y, 1, "F");
    }
  };

  // ===== COVER PAGE =====

  // Clean black and white design matching ROYA brand
  addRect(0, 0, 210, 297, whiteColor);

  // Add subtle accent line
  addRect(0, 0, 210, 4, primaryColor);

  // Company logo area (top left) - ROYA style
  if (formData.companyName) {
    addText(formData.companyName.toUpperCase(), 20, 50, {
      fontSize: 28,
      font: "helvetica",
      color: primaryColor,
    });
    addText("TECHNOLOGIES", 20, 65, {
      fontSize: 18,
      color: secondaryColor,
    });
  }

  // Main title (center) - Professional Commercial Proposal
  addText(getTranslation(language, "commercialProposal"), 105, 120, {
    fontSize: 28,
    font: "helvetica",
    color: primaryColor,
    align: "center",
  });

  // Client and project info (center)
  if (formData.clientCompany && formData.projectTitle) {
    addText(`${formData.clientCompany} - ${formData.projectTitle}`, 105, 140, {
      fontSize: 18,
      font: "helvetica",
      color: textColor,
      align: "center",
    });
  } else if (formData.projectTitle) {
    addText(formData.projectTitle, 105, 140, {
      fontSize: 18,
      font: "helvetica",
      color: textColor,
      align: "center",
    });
  }

  // Service type (center)
  if (formData.proposalType) {
    addText(formData.proposalType, 105, 155, {
      fontSize: 14,
      color: textColor,
      align: "center",
    });
  }

  // Proposal number and date (top right)
  const proposalNumber = `No. ${Math.floor(Math.random() * 90000) + 10000}`;
  const currentDate = new Date().toLocaleDateString("en-US");
  addText(`${proposalNumber} | Date: ${currentDate}`, 190, 30, {
    fontSize: 12,
    color: "white",
    align: "right",
  });

  // Footer contact info (bottom)
  let footerY = 250;

  // Company contact info (left)
  if (formData.companyName) {
    addText(formData.companyName, 20, footerY, {
      fontSize: 12,
      font: "helvetica",
      color: textColor,
    });
    footerY += 8;
  }

  if (formData.companyAddress) {
    footerY = wrapText(formData.companyAddress, 80, 20, footerY, {
      fontSize: 10,
      color: textColor,
    });
    footerY += 5;
  }

  // Contact details (right)
  const contactY = footerY - (formData.companyAddress ? 15 : 5);
  if (formData.companyWebsite) {
    addText(formData.companyWebsite, 190, contactY, {
      fontSize: 10,
      color: textColor,
      align: "right",
    });
  }
  if (formData.companyEmail) {
    addText(formData.companyEmail, 190, contactY + 8, {
      fontSize: 10,
      color: textColor,
      align: "right",
    });
  }
  if (formData.companyPhone) {
    addText(formData.companyPhone, 190, contactY + 16, {
      fontSize: 10,
      color: textColor,
      align: "right",
    });
  }

  // ===== DETAILED PROPOSAL PAGES =====
  doc.addPage();

  let yPosition = 20;

  // Disclaimer Section
  addText(getTranslation(language, "disclaimer"), 20, yPosition, {
    fontSize: 12,
    font: "helvetica",
    color: headerColor,
  });
  yPosition += 8;

  const disclaimerText = `This proposal is provided by ${
    formData.companyName || "Our Company"
  } to ${formData.clientName || "the Client"} for ${
    formData.projectTitle || "software development services"
  }. The information contained herein is confidential and intended solely for the recipient. By accepting this proposal, the recipient agrees not to disclose it to any third party without prior written consent.`;

  yPosition = wrapText(disclaimerText, 170, 20, yPosition, { fontSize: 9 });
  yPosition += 10;

  // Accuracy of Information
  addText(getTranslation(language, "accuracyOfInformation"), 20, yPosition, {
    fontSize: 12,
    font: "helvetica",
    color: headerColor,
  });
  yPosition += 8;

  const accuracyText = `Cost estimates, timelines, and scope of work are based on information available at the time of preparation for the ${
    formData.projectTitle || "project"
  }. While we make every effort to ensure accuracy, actual results may vary due to unforeseen circumstances, changes in requirements, or other factors. We reserve the right to adjust proposal terms, including costs and timelines, following further discussions and mutual agreement.`;

  yPosition = wrapText(accuracyText, 170, 20, yPosition, { fontSize: 9 });
  yPosition += 15;

  // Service Overview Section
  addText(getTranslation(language, "serviceOverview"), 20, yPosition, {
    fontSize: 14,
    font: "helvetica",
    color: headerColor,
  });
  yPosition += 15;

  // Professional Table Layout
  const projectName = formData.projectTitle || "Software Development";

  // Service Type - Use the proposal type directly
  const serviceSubtitle = formData.proposalType || "Mixed Services Proposal";

  // Service Description
  const serviceDescription =
    formData.serviceDetails ||
    formData.projectDescription ||
    "This service includes comprehensive development and setup, understanding business goals, gathering requirements, and configuring the system to meet your needs.";

  // Dynamic included items based on custom items or service category
  let includedItems = [];
  
  // Check if custom included items are provided
  if (
    formData.customIncludedItems &&
    formData.customIncludedItems.length > 0 &&
    formData.customIncludedItems.some((item) => item.trim() !== "")
  ) {
    // Use custom included items (filter out empty items)
    includedItems = formData.customIncludedItems.filter(
      (item) => item.trim() !== ""
    );
  } else {
    // Fall back to default items based on service category
    // Try to get service category from top-level formData or first service breakdown item
    const serviceCategory =
      formData.serviceCategory ||
      (formData.serviceBreakdown &&
      formData.serviceBreakdown.length > 0 &&
      formData.serviceBreakdown[0].serviceCategory
        ? formData.serviceBreakdown[0].serviceCategory
        : "");

    if (serviceCategory === "Technology Services") {
      includedItems = getTranslation(language, "technology", "includedItems");
    } else if (serviceCategory === "Banking & Financial Services") {
      includedItems = getTranslation(language, "banking", "includedItems");
    } else if (serviceCategory === "Company Formation") {
      includedItems = getTranslation(language, "company", "includedItems");
    } else if (serviceCategory === "Marketing & Advertising") {
      includedItems = getTranslation(language, "marketing", "includedItems");
    } else {
      includedItems = getTranslation(language, "default", "includedItems");
    }
  }

  // Add support period if specified
  const supportText = getTranslation(language, "support");
  if (formData.supportPeriod) {
    includedItems.push(`${formData.supportPeriod || "3 months"} ${supportText}`);
  }

  // Add warranty if specified
  if (formData.warrantyPeriod) {
    const warrantyText = getTranslation(language, "warranty");
    includedItems.push(`${formData.warrantyPeriod} ${warrantyText}`);
  }

  // Create table data
  const tableData = [
    [
      {
        content: getTranslation(language, "serviceDetails"),
        styles: {
          fontStyle: "bold",
          fontSize: 12,
          fillColor: primaryColor,
          textColor: whiteColor,
          halign: "center",
        },
      },
      {
        content: getTranslation(language, "description"),
        styles: {
          fontStyle: "bold",
          fontSize: 12,
          fillColor: primaryColor,
          textColor: whiteColor,
          halign: "center",
        },
      },
    ],
    [getTranslation(language, "projectTitle"), projectName],
    [getTranslation(language, "serviceType"), serviceSubtitle],
    [getTranslation(language, "description"), serviceDescription],
    [
      getTranslation(language, "investment"),
      formData.totalCost
        ? `${formData.currency} ${parseFloat(
            formData.totalCost
          ).toLocaleString()}`
        : "TBD",
    ],
    [getTranslation(language, "whatsIncluded"), includedItems.join(", ")],
  ];

  // Add the table
  autoTable(doc, {
    startY: yPosition,
    head: [tableData[0]],
    body: tableData.slice(1),
    theme: "grid",
    styles: {
      fontSize: 10,
      cellPadding: 4,
      lineColor: primaryColor,
      lineWidth: 0.5,
      font: "helvetica",
      fontStyle: "normal",
    },
    headStyles: {
      fillColor: primaryColor,
      textColor: whiteColor,
      fontStyle: "bold",
      halign: "center",
    },
    bodyStyles: {
      fillColor: false,
      textColor: textColor,
      halign: "left",
    },
    alternateRowStyles: {
      fillColor: lightGray,
    },
    columnStyles: {
      0: {
        cellWidth: 40,
        fontStyle: "bold",
        fillColor: [245, 245, 245],
      },
      1: {
        cellWidth: 130,
      },
    },
    margin: { left: 20, right: 20 },
  });

  // Get the final Y position after the table
  const finalY = doc.lastAutoTable.finalY || yPosition + 100;
  yPosition = finalY + 10;

  // Add Service Breakdown Table if services exist
  if (formData.serviceBreakdown && formData.serviceBreakdown.length > 0) {
    yPosition += 10;

    // Service Breakdown Header
    addText(getTranslation(language, "serviceBreakdown"), 20, yPosition, {
      fontSize: 14,
      font: "helvetica",
      color: headerColor,
    });
    yPosition += 15;

    // Create service breakdown table data
    const breakdownData = [
      [
        {
          content: getTranslation(language, "serviceCategory", "formLabels"),
          styles: {
            fontStyle: "bold",
            fontSize: 10,
            fillColor: primaryColor,
            textColor: whiteColor,
            halign: "center",
          },
        },
        {
          content: getTranslation(language, "serviceName", "formLabels"),
          styles: {
            fontStyle: "bold",
            fontSize: 10,
            fillColor: primaryColor,
            textColor: whiteColor,
            halign: "center",
          },
        },
        {
          content: getTranslation(language, "description", "formLabels"),
          styles: {
            fontStyle: "bold",
            fontSize: 10,
            fillColor: primaryColor,
            textColor: whiteColor,
            halign: "center",
          },
        },
        {
          content: getTranslation(language, "quantity", "formLabels"),
          styles: {
            fontStyle: "bold",
            fontSize: 10,
            fillColor: primaryColor,
            textColor: whiteColor,
            halign: "center",
          },
        },
        {
          content: getTranslation(language, "unitPrice", "formLabels"),
          styles: {
            fontStyle: "bold",
            fontSize: 10,
            fillColor: primaryColor,
            textColor: whiteColor,
            halign: "center",
          },
        },
        {
          content: getTranslation(language, "total", "formLabels"),
          styles: {
            fontStyle: "bold",
            fontSize: 10,
            fillColor: primaryColor,
            textColor: whiteColor,
            halign: "center",
          },
        },
      ],
    ];

    // Add service items to table
    formData.serviceBreakdown.forEach((item) => {
      if (item.serviceName) {
        const categoryTranslation =
          getTranslation(language, item.serviceCategory, "serviceCategories") ||
          item.serviceCategory;
        breakdownData.push([
          categoryTranslation,
          item.serviceName,
          item.description || "",
          item.quantity.toString(),
          `${formData.currency} ${parseFloat(item.unitPrice || 0).toFixed(2)}`,
          `${formData.currency} ${parseFloat(item.total || 0).toFixed(2)}`,
        ]);
      }
    });

    // Calculate totals
    const subtotal = formData.serviceBreakdown.reduce((sum, item) => {
      return sum + parseFloat(item.total || 0);
    }, 0);

    // Add subtotal row
    breakdownData.push([
      {
        content: getTranslation(language, "subtotal", "formLabels"),
        styles: { fontStyle: "bold", fillColor: [248, 250, 252] },
      },
      "",
      "",
      "",
      "",
      {
        content: `${formData.currency} ${subtotal.toFixed(2)}`,
        styles: { fontStyle: "bold", fillColor: [248, 250, 252] },
      },
    ]);

    // Add discount row if discount is applied
    if (formData.discountPercentage || formData.discountAmount) {
      const discountValue =
        formData.discountType === "percentage"
          ? formData.discountPercentage
          : formData.discountAmount;

      let discountAmount = 0;
      if (formData.discountType === "percentage" && discountValue) {
        discountAmount = (subtotal * parseFloat(discountValue)) / 100;
      } else if (formData.discountType === "amount" && discountValue) {
        discountAmount = parseFloat(discountValue);
      }

      breakdownData.push([
        {
          content: `${getTranslation(
            language,
            "discountApplied",
            "formLabels"
          )}${formData.discountReason ? ` (${formData.discountReason})` : ""}`,
          styles: { fontStyle: "bold", fillColor: [254, 242, 242] },
        },
        "",
        "",
        "",
        "",
        {
          content: `-${formData.currency} ${discountAmount.toFixed(2)}`,
          styles: {
            fontStyle: "bold",
            fillColor: [254, 242, 242],
            textColor: [220, 38, 38],
          },
        },
      ]);
    }

    // Add final total row
    const finalTotal = formData.totalCost || subtotal;
    breakdownData.push([
      {
        content: getTranslation(language, "finalTotal", "formLabels"),
        styles: { fontStyle: "bold", fillColor: [239, 246, 255] },
      },
      "",
      "",
      "",
      "",
      {
        content: `${formData.currency} ${parseFloat(finalTotal).toFixed(2)}`,
        styles: { fontStyle: "bold", fillColor: [239, 246, 255] },
      },
    ]);

    // Add the service breakdown table
    autoTable(doc, {
      startY: yPosition,
      head: [breakdownData[0]],
      body: breakdownData.slice(1),
      theme: "grid",
      styles: {
        fontSize: 9,
        cellPadding: 3,
        lineColor: primaryColor,
        lineWidth: 0.5,
        font: "helvetica",
        fontStyle: "normal",
      },
      headStyles: {
        fillColor: primaryColor,
        textColor: whiteColor,
        fontStyle: "bold",
        halign: "center",
      },
      bodyStyles: {
        fillColor: false,
        textColor: textColor,
        halign: "left",
      },
      alternateRowStyles: {
        fillColor: lightGray,
      },
      columnStyles: {
        0: { cellWidth: 30 }, // Service Category
        1: { cellWidth: 35 }, // Service Name
        2: { cellWidth: 45 }, // Description
        3: { cellWidth: 15, halign: "center" }, // Quantity
        4: { cellWidth: 20, halign: "right" }, // Unit Price
        5: { cellWidth: 20, halign: "right" }, // Total
      },
      margin: { left: 20, right: 20 },
    });

    // Get the final Y position after the breakdown table
    const breakdownFinalY = doc.lastAutoTable.finalY || yPosition + 100;
    yPosition = breakdownFinalY + 10;
  }

  yPosition += 15;

  // ===== CONCLUSION PAGE =====
  doc.addPage();
  yPosition = 20;

  // Header with company name
  if (formData.companyName) {
    addText(formData.companyName.toUpperCase(), 20, yPosition, {
      fontSize: 18,
      font: "helvetica",
      color: headerColor,
    });
    addText("Technologies", 20, yPosition + 8, {
      fontSize: 12,
      color: headerColor,
    });
  }

  yPosition += 30;

  // Conclusion Section
  addText(getTranslation(language, "conclusion"), 20, yPosition, {
    fontSize: 14,
    font: "helvetica",
    color: headerColor,
  });
  yPosition += 8;

  let conclusionText = `Thank you for considering ${
    formData.companyName || "our company"
  } as your partner for ${
    formData.projectTitle || "this project"
  }. This proposal outlines a comprehensive approach designed to deliver exceptional ${
    formData.serviceCategory || "services"
  } through our professional expertise.

We look forward to the opportunity to work together on this exciting journey. Should you have any questions or require further clarification on any aspect of this proposal, please do not hesitate to contact us.

We are confident that we can effectively deliver the solution, ensuring comprehensive implementation that will meet your business objectives and exceed your expectations.`;

  // Add business terms if specified
  if (formData.contractTerms) {
    conclusionText += `\n\nContract Terms: ${formData.contractTerms}`;
  }
  if (formData.cancellationPolicy) {
    conclusionText += `\n\nCancellation Policy: ${formData.cancellationPolicy}`;
  }
  if (formData.intellectualProperty) {
    conclusionText += `\n\nIntellectual Property: ${formData.intellectualProperty}`;
  }
  if (formData.confidentiality) {
    conclusionText += `\n\nConfidentiality: ${formData.confidentiality}`;
  }

  conclusionText += `\n\nThank you for your trust in us.\n\nSincerely,\n${
    formData.companyName || "Our Company"
  }`;

  yPosition = wrapText(conclusionText, 170, 20, yPosition, {
    fontSize: 10,
    lineHeight: 5,
  });
  yPosition += 20;

  // Footer
  addLine(20, yPosition, 190, yPosition, secondaryColor, 1);
  yPosition += 10;

  // Company contact info (left)
  if (formData.companyName) {
    addText(formData.companyName, 20, yPosition, {
      fontSize: 12,
      font: "helvetica",
    });
    yPosition += 8;
  }

  if (formData.companyAddress) {
    yPosition = wrapText(formData.companyAddress, 80, 20, yPosition, {
      fontSize: 10,
    });
    yPosition += 5;
  }

  // Contact details (right)
  const contactYFooter = yPosition - (formData.companyAddress ? 20 : 8);
  if (formData.companyWebsite) {
    addText(formData.companyWebsite, 190, contactYFooter, {
      fontSize: 10,
      align: "right",
    });
  }
  if (formData.companyEmail) {
    addText(formData.companyEmail, 190, contactYFooter + 8, {
      fontSize: 10,
      align: "right",
    });
  }
  if (formData.companyPhone) {
    addText(formData.companyPhone, 190, contactYFooter + 16, {
      fontSize: 10,
      align: "right",
    });
  }

  // Add page number
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    addText(`Page ${i} of ${pageCount}`, 190, 290, {
      fontSize: 8,
      color: secondaryColor,
      align: "right",
    });
  }

  // Generate filename
  const date = new Date().toISOString().split("T")[0];
  const clientName = formData.clientName
    ? formData.clientName.replace(/\s+/g, "_")
    : "Client";
  const projectTitle = formData.projectTitle
    ? formData.projectTitle.replace(/\s+/g, "_")
    : "Project";
  const filename = `Commercial_Proposal_${clientName}_${projectTitle}_${date}.pdf`;

  // Save the PDF
  doc.save(filename);
};
