import React, { useState } from "react";
import { generatePDF } from "../utils/pdfGenerator";
import { getTranslation } from "../utils/translations";
import "./QuotationForm.css";

const QuotationForm = () => {
  const [formData, setFormData] = useState({
    // Language Selection
    language: "en", // "en" for English, "ar" for Arabic

    // Company Information
    companyName: "",
    companyAddress: "",
    companyPhone: "",
    companyEmail: "",
    companyWebsite: "",

    // Client Information
    clientName: "",
    clientCompany: "",
    clientEmail: "",
    clientPhone: "",
    clientAddress: "",

    // Project Information
    projectTitle: "",
    projectDescription: "",
    projectScope: "",
    technologies: "",

    // Timeline and Pricing
    estimatedDuration: "",
    startDate: "",
    endDate: "",
    totalCost: "",
    currency: "QAR",

    // Additional Terms
    paymentTerms: "50% upfront, 50% on completion",
    validityPeriod: "30 days",
    notes: "",

    // Professional Proposal Fields
    proposalType: "Mixed Services Proposal",
    supportPeriod: "3 months",
    warrantyPeriod: "1 year",
    additionalServices: "",

    // Custom What's Included Items
    customIncludedItems: [],

    // Service-specific fields
    serviceDetails: "",
    deliverables: "",
    timeline: "",
    milestones: "",
    requirements: "",

    // Business terms
    contractTerms: "",
    cancellationPolicy: "",
    intellectualProperty: "",
    confidentiality: "",

    // Service Breakdown
    serviceBreakdown: [
      {
        id: 1,
        serviceCategory: "",
        serviceName: "",
        description: "",
        quantity: 1,
        unitPrice: "",
        total: "",
      },
    ],

    // Discount Information
    discountType: "percentage", // "percentage" or "amount"
    discountPercentage: "",
    discountAmount: "",
    discountReason: "",
  });

  const [isGenerating, setIsGenerating] = useState(false);

  // Calculate total with discount
  const calculateTotalWithDiscount = (
    subtotal,
    discountType,
    discountValue
  ) => {
    const subtotalNum = parseFloat(subtotal) || 0;
    let discountAmount = 0;

    if (discountType === "percentage" && discountValue) {
      discountAmount = (subtotalNum * parseFloat(discountValue)) / 100;
    } else if (discountType === "amount" && discountValue) {
      discountAmount = parseFloat(discountValue);
    }

    return Math.max(0, subtotalNum - discountAmount);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newData = {
        ...prev,
        [name]: value,
      };

      // Auto-calculate total cost when discount changes
      if (
        name === "discountType" ||
        name === "discountPercentage" ||
        name === "discountAmount"
      ) {
        const subtotal = prev.serviceBreakdown.reduce((sum, item) => {
          return sum + (parseFloat(item.total) || 0);
        }, 0);

        const discountType =
          name === "discountType" ? value : prev.discountType;
        const discountValue =
          name === "discountPercentage"
            ? value
            : name === "discountAmount"
            ? value
            : name === "discountType"
            ? prev.discountType === "percentage"
              ? prev.discountPercentage
              : prev.discountAmount
            : prev.discountType === "percentage"
            ? prev.discountPercentage
            : prev.discountAmount;

        newData.totalCost = calculateTotalWithDiscount(
          subtotal,
          discountType,
          discountValue
        ).toFixed(2);
      }

      return newData;
    });
  };

  // Service breakdown handlers
  const addServiceItem = () => {
    const newId =
      Math.max(...formData.serviceBreakdown.map((item) => item.id)) + 1;
    setFormData((prev) => ({
      ...prev,
      serviceBreakdown: [
        ...prev.serviceBreakdown,
        {
          id: newId,
          serviceCategory: "",
          serviceName: "",
          description: "",
          quantity: 1,
          unitPrice: "",
          total: "",
        },
      ],
    }));
  };

  const removeServiceItem = (id) => {
    if (formData.serviceBreakdown.length > 1) {
      setFormData((prev) => ({
        ...prev,
        serviceBreakdown: prev.serviceBreakdown.filter(
          (item) => item.id !== id
        ),
      }));
    }
  };

  const updateServiceItem = (id, field, value) => {
    setFormData((prev) => {
      const updatedBreakdown = prev.serviceBreakdown.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };
          // Calculate total if quantity or unitPrice changes
          if (field === "quantity" || field === "unitPrice") {
            const quantity =
              field === "quantity" ? parseFloat(value) : item.quantity;
            const unitPrice =
              field === "unitPrice" ? parseFloat(value) : item.unitPrice;
            updatedItem.total = (quantity * unitPrice).toFixed(2);
          }
          return updatedItem;
        }
        return item;
      });

      // Recalculate total cost with discount when service items change
      const subtotal = updatedBreakdown.reduce((sum, item) => {
        return sum + (parseFloat(item.total) || 0);
      }, 0);

      const totalCost = calculateTotalWithDiscount(
        subtotal,
        prev.discountType,
        prev.discountType === "percentage"
          ? prev.discountPercentage
          : prev.discountAmount
      ).toFixed(2);

      return {
        ...prev,
        serviceBreakdown: updatedBreakdown,
        totalCost: totalCost,
      };
    });
  };

  // Included items handlers
  const addIncludedItem = () => {
    setFormData((prev) => ({
      ...prev,
      customIncludedItems: [...prev.customIncludedItems, ""],
    }));
  };

  const removeIncludedItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      customIncludedItems: prev.customIncludedItems.filter(
        (_, i) => i !== index
      ),
    }));
  };

  const updateIncludedItem = (index, value) => {
    setFormData((prev) => {
      const updatedItems = [...prev.customIncludedItems];
      updatedItems[index] = value;
      return {
        ...prev,
        customIncludedItems: updatedItems,
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsGenerating(true);

    try {
      await generatePDF(formData);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Error generating PDF. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setFormData({
      language: "en",
      companyName: "",
      companyAddress: "",
      companyPhone: "",
      companyEmail: "",
      companyWebsite: "",
      clientName: "",
      clientCompany: "",
      clientEmail: "",
      clientPhone: "",
      clientAddress: "",
      projectTitle: "",
      projectDescription: "",
      projectScope: "",
      technologies: "",
      deliverables: "",
      estimatedDuration: "",
      startDate: "",
      endDate: "",
      totalCost: "",
      currency: "QAR",
      paymentTerms: "50% upfront, 50% on completion",
      validityPeriod: "30 days",
      notes: "",
      proposalType: "Mixed Services Proposal",
      supportPeriod: "3 months",
      warrantyPeriod: "1 year",
      additionalServices: "",
      customIncludedItems: [],
      serviceDetails: "",
      requirements: "",
      contractTerms: "",
      cancellationPolicy: "",
      intellectualProperty: "",
      confidentiality: "",
      serviceBreakdown: [
        {
          id: 1,
          serviceCategory: "",
          serviceName: "",
          description: "",
          quantity: 1,
          unitPrice: "",
          total: "",
        },
      ],
      discountType: "percentage",
      discountPercentage: "",
      discountAmount: "",
      discountReason: "",
    });
  };

  const language = formData.language || "en";
  const isArabic = language === "ar";

  return (
    <div className={`quotation-form-container ${isArabic ? "rtl" : "ltr"}`}>
      <form onSubmit={handleSubmit} className="quotation-form">
        <div className="form-section">
          <h2>{getTranslation(language, "languageSelection", "formLabels")}</h2>
          <div className="form-group">
            <label htmlFor="language">
              {getTranslation(language, "language", "formLabels")} *
            </label>
            <select
              id="language"
              name="language"
              value={formData.language}
              onChange={handleInputChange}
              required
            >
              <option value="en">English</option>
              <option value="ar">العربية (Arabic)</option>
            </select>
          </div>
        </div>

        <div className="form-section">
          <h2>
            {getTranslation(language, "companyInformation", "formLabels")}
          </h2>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="companyName">
                {getTranslation(language, "companyName", "formLabels")} *
              </label>
              <input
                type="text"
                id="companyName"
                name="companyName"
                value={formData.companyName}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="companyEmail">
                {getTranslation(language, "companyEmail", "formLabels")} *
              </label>
              <input
                type="email"
                id="companyEmail"
                name="companyEmail"
                value={formData.companyEmail}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="companyPhone">
                {getTranslation(language, "companyPhone", "formLabels")}
              </label>
              <input
                type="tel"
                id="companyPhone"
                name="companyPhone"
                value={formData.companyPhone}
                onChange={handleInputChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="companyWebsite">Website</label>
              <input
                type="url"
                id="companyWebsite"
                name="companyWebsite"
                value={formData.companyWebsite}
                onChange={handleInputChange}
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="companyAddress">Company Address</label>
            <textarea
              id="companyAddress"
              name="companyAddress"
              value={formData.companyAddress}
              onChange={handleInputChange}
              rows="3"
            />
          </div>
        </div>

        <div className="form-section">
          <h2>{getTranslation(language, "clientInformation", "formLabels")}</h2>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="clientName">Client Name *</label>
              <input
                type="text"
                id="clientName"
                name="clientName"
                value={formData.clientName}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="clientCompany">Client Company</label>
              <input
                type="text"
                id="clientCompany"
                name="clientCompany"
                value={formData.clientCompany}
                onChange={handleInputChange}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="clientEmail">Client Email *</label>
              <input
                type="email"
                id="clientEmail"
                name="clientEmail"
                value={formData.clientEmail}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="clientPhone">Client Phone</label>
              <input
                type="tel"
                id="clientPhone"
                name="clientPhone"
                value={formData.clientPhone}
                onChange={handleInputChange}
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="clientAddress">Client Address</label>
            <textarea
              id="clientAddress"
              name="clientAddress"
              value={formData.clientAddress}
              onChange={handleInputChange}
              rows="3"
            />
          </div>
        </div>

        <div className="form-section">
          <h2>
            {getTranslation(language, "serviceInformation", "formLabels")}
          </h2>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="proposalType">Service Type *</label>
              <input
                type="text"
                id="proposalType"
                name="proposalType"
                value={formData.proposalType}
                onChange={handleInputChange}
                placeholder="e.g., Complete Business Setup, E-commerce Development, Mixed Services Proposal"
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="projectTitle">Project/Service Title *</label>
            <input
              type="text"
              id="projectTitle"
              name="projectTitle"
              value={formData.projectTitle}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="projectDescription">Project Description *</label>
            <textarea
              id="projectDescription"
              name="projectDescription"
              value={formData.projectDescription}
              onChange={handleInputChange}
              rows="4"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="projectScope">Project Scope *</label>
            <textarea
              id="projectScope"
              name="projectScope"
              value={formData.projectScope}
              onChange={handleInputChange}
              rows="4"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="technologies">Technologies & Tools</label>
            <input
              type="text"
              id="technologies"
              name="technologies"
              value={formData.technologies}
              onChange={handleInputChange}
              placeholder="e.g., React, Node.js, MongoDB, AWS"
            />
          </div>
          <div className="form-group">
            <label htmlFor="serviceDetails">Service Details</label>
            <textarea
              id="serviceDetails"
              name="serviceDetails"
              value={formData.serviceDetails}
              onChange={handleInputChange}
              rows="3"
              placeholder="Detailed description of the services to be provided"
            />
          </div>
          <div className="form-group">
            <label htmlFor="deliverables">Deliverables</label>
            <textarea
              id="deliverables"
              name="deliverables"
              value={formData.deliverables}
              onChange={handleInputChange}
              rows="3"
              placeholder="List all deliverables (e.g., Documents, Reports, Software, Training, etc.)"
            />
          </div>
          <div className="form-group">
            <label htmlFor="requirements">Client Requirements</label>
            <textarea
              id="requirements"
              name="requirements"
              value={formData.requirements}
              onChange={handleInputChange}
              rows="3"
              placeholder="Any specific requirements or prerequisites from the client"
            />
          </div>
        </div>

        <div className="form-section">
          <h2>{getTranslation(language, "whatsIncluded", "formLabels")}</h2>
          <p className="section-description">
            {getTranslation(language, "whatsIncludedDescription", "formLabels") ||
              "Customize the items included in this quotation. If left empty, default items will be used based on the service category."}
          </p>

          {formData.customIncludedItems.length === 0 ? (
            <div className="empty-state">
              <p>
                {getTranslation(language, "noCustomItems", "formLabels") ||
                  "No custom items added. Click 'Add Item' to customize or leave empty to use default items."}
              </p>
              <button
                type="button"
                onClick={addIncludedItem}
                className="btn-add-service"
              >
                + {getTranslation(language, "addItem", "formLabels") || "Add Item"}
              </button>
            </div>
          ) : (
            <>
              {formData.customIncludedItems.map((item, index) => (
                <div key={index} className="service-item">
                  <div className="service-item-header">
                    <h4>
                      {getTranslation(language, "item", "formLabels") || "Item"}{" "}
                      {index + 1}
                    </h4>
                    <button
                      type="button"
                      onClick={() => removeIncludedItem(index)}
                      className="btn-remove"
                    >
                      {getTranslation(language, "remove", "formLabels")}
                    </button>
                  </div>
                  <div className="form-group">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => updateIncludedItem(index, e.target.value)}
                      placeholder={getTranslation(
                        language,
                        "includedItemPlaceholder",
                        "formLabels"
                      ) || "e.g., Complete source code, Full documentation"}
                    />
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={addIncludedItem}
                className="btn-add-service"
              >
                + {getTranslation(language, "addItem", "formLabels") || "Add Item"}
              </button>
            </>
          )}
        </div>

        <div className="form-section">
          <h2>{getTranslation(language, "serviceBreakdown", "formLabels")}</h2>
          <p className="section-description">
            {getTranslation(
              language,
              "serviceBreakdownDescription",
              "formLabels"
            )}
          </p>

          {formData.serviceBreakdown.map((item, index) => (
            <div key={item.id} className="service-item">
              <div className="service-item-header">
                <h4>
                  {getTranslation(language, "serviceItem", "formLabels")}{" "}
                  {index + 1}
                </h4>
                {formData.serviceBreakdown.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeServiceItem(item.id)}
                    className="btn-remove"
                  >
                    {getTranslation(language, "remove", "formLabels")}
                  </button>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>
                    {getTranslation(language, "serviceCategory", "formLabels")}
                  </label>
                  <select
                    value={item.serviceCategory}
                    onChange={(e) =>
                      updateServiceItem(
                        item.id,
                        "serviceCategory",
                        e.target.value
                      )
                    }
                  >
                    <option value="">Select Category</option>
                    <option value="Company Formation">Company Formation</option>
                    <option value="Technology Services">
                      Technology Services
                    </option>
                    <option value="Banking & Financial Services">
                      Banking & Financial Services
                    </option>
                    <option value="Marketing & Advertising">
                      Marketing & Advertising
                    </option>
                    <option value="Consulting Services">
                      Consulting Services
                    </option>
                    <option value="Legal Services">Legal Services</option>
                    <option value="Real Estate Services">
                      Real Estate Services
                    </option>
                    <option value="Healthcare Services">
                      Healthcare Services
                    </option>
                    <option value="Education & Training">
                      Education & Training
                    </option>
                    <option value="Other Professional Services">
                      Other Professional Services
                    </option>
                  </select>
                </div>
                <div className="form-group">
                  <label>
                    {getTranslation(language, "serviceName", "formLabels")} *
                  </label>
                  <input
                    type="text"
                    value={item.serviceName}
                    onChange={(e) =>
                      updateServiceItem(item.id, "serviceName", e.target.value)
                    }
                    placeholder={getTranslation(
                      language,
                      "serviceNamePlaceholder",
                      "formLabels"
                    )}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>
                    {getTranslation(language, "quantity", "formLabels")}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      updateServiceItem(item.id, "quantity", e.target.value)
                    }
                  />
                </div>
                <div className="form-group">
                  <label>
                    {getTranslation(language, "unitPrice", "formLabels")} *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) =>
                      updateServiceItem(item.id, "unitPrice", e.target.value)
                    }
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>
                  {getTranslation(language, "description", "formLabels")}
                </label>
                <textarea
                  value={item.description}
                  onChange={(e) =>
                    updateServiceItem(item.id, "description", e.target.value)
                  }
                  rows="2"
                  placeholder={getTranslation(
                    language,
                    "descriptionPlaceholder",
                    "formLabels"
                  )}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>
                    {getTranslation(language, "total", "formLabels")}
                  </label>
                  <input
                    type="text"
                    value={`${formData.currency} ${item.total}`}
                    readOnly
                    className="total-field"
                  />
                </div>
                <div className="form-group">{/* Empty space for layout */}</div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addServiceItem}
            className="btn-add-service"
          >
            + {getTranslation(language, "addService", "formLabels")}
          </button>
        </div>

        <div className="form-section">
          <h2>{getTranslation(language, "discount", "formLabels")}</h2>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="discountType">
                {getTranslation(language, "discountType", "formLabels")}
              </label>
              <select
                id="discountType"
                name="discountType"
                value={formData.discountType}
                onChange={handleInputChange}
              >
                <option value="percentage">
                  {getTranslation(language, "percentage", "formLabels")}
                </option>
                <option value="amount">
                  {getTranslation(language, "amount", "formLabels")}
                </option>
              </select>
            </div>
            <div className="form-group">
              <label
                htmlFor={
                  formData.discountType === "percentage"
                    ? "discountPercentage"
                    : "discountAmount"
                }
              >
                {formData.discountType === "percentage"
                  ? getTranslation(language, "discountPercentage", "formLabels")
                  : getTranslation(language, "discountAmount", "formLabels")}
              </label>
              <div className="discount-input">
                <input
                  type="number"
                  id={
                    formData.discountType === "percentage"
                      ? "discountPercentage"
                      : "discountAmount"
                  }
                  name={
                    formData.discountType === "percentage"
                      ? "discountPercentage"
                      : "discountAmount"
                  }
                  value={
                    formData.discountType === "percentage"
                      ? formData.discountPercentage
                      : formData.discountAmount
                  }
                  onChange={handleInputChange}
                  min="0"
                  step={
                    formData.discountType === "percentage" ? "0.01" : "0.01"
                  }
                  placeholder={
                    formData.discountType === "percentage" ? "0.00" : "0.00"
                  }
                />
                {formData.discountType === "percentage" && <span>%</span>}
                {formData.discountType === "amount" && (
                  <span>{formData.currency}</span>
                )}
              </div>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="discountReason">
              {getTranslation(language, "discountReason", "formLabels")}
            </label>
            <input
              type="text"
              id="discountReason"
              name="discountReason"
              value={formData.discountReason}
              onChange={handleInputChange}
              placeholder="e.g., Loyal customer discount, Early payment discount, Volume discount"
            />
          </div>

          {/* Display calculated totals */}
          <div className="totals-display">
            <div className="total-row">
              <span>{getTranslation(language, "subtotal", "formLabels")}:</span>
              <span>
                {formData.currency}{" "}
                {formData.serviceBreakdown
                  .reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0)
                  .toFixed(2)}
              </span>
            </div>
            {(formData.discountPercentage || formData.discountAmount) && (
              <div className="total-row discount-row">
                <span>
                  {getTranslation(language, "discountApplied", "formLabels")}:
                </span>
                <span>
                  -{formData.currency}{" "}
                  {calculateTotalWithDiscount(
                    formData.serviceBreakdown.reduce(
                      (sum, item) => sum + (parseFloat(item.total) || 0),
                      0
                    ),
                    formData.discountType,
                    formData.discountType === "percentage"
                      ? formData.discountPercentage
                      : formData.discountAmount
                  ) -
                    formData.serviceBreakdown.reduce(
                      (sum, item) => sum + (parseFloat(item.total) || 0),
                      0
                    )}
                </span>
              </div>
            )}
            <div className="total-row final-total">
              <span>
                {getTranslation(language, "finalTotal", "formLabels")}:
              </span>
              <span>
                {formData.currency} {formData.totalCost}
              </span>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>
            {getTranslation(language, "timelineAndPricing", "formLabels")}
          </h2>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="estimatedDuration">Estimated Duration</label>
              <input
                type="text"
                id="estimatedDuration"
                name="estimatedDuration"
                value={formData.estimatedDuration}
                onChange={handleInputChange}
                placeholder="e.g., 8 weeks, 3 months"
              />
            </div>
            <div className="form-group">
              <label htmlFor="totalCost">Total Cost *</label>
              <div className="cost-input">
                <input
                  type="number"
                  id="totalCost"
                  name="totalCost"
                  value={formData.totalCost}
                  onChange={handleInputChange}
                  required
                  min="0"
                  step="0.01"
                />
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                >
                  <option value="QAR">QAR</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="CAD">CAD</option>
                </select>
              </div>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="startDate">Start Date</label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={formData.startDate}
                onChange={handleInputChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="endDate">End Date</label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={formData.endDate}
                onChange={handleInputChange}
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Business Terms & Conditions</h2>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="paymentTerms">Payment Terms</label>
              <input
                type="text"
                id="paymentTerms"
                name="paymentTerms"
                value={formData.paymentTerms}
                onChange={handleInputChange}
                placeholder="e.g., 50% upfront, 50% on completion"
              />
            </div>
            <div className="form-group">
              <label htmlFor="validityPeriod">Quotation Validity</label>
              <input
                type="text"
                id="validityPeriod"
                name="validityPeriod"
                value={formData.validityPeriod}
                onChange={handleInputChange}
                placeholder="e.g., 30 days, 60 days"
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="supportPeriod">Support Period</label>
              <input
                type="text"
                id="supportPeriod"
                name="supportPeriod"
                value={formData.supportPeriod}
                onChange={handleInputChange}
                placeholder="e.g., 3 months, 6 months"
              />
            </div>
            <div className="form-group">
              <label htmlFor="warrantyPeriod">Warranty Period</label>
              <input
                type="text"
                id="warrantyPeriod"
                name="warrantyPeriod"
                value={formData.warrantyPeriod}
                onChange={handleInputChange}
                placeholder="e.g., 1 year, 2 years"
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="contractTerms">Contract Terms</label>
            <textarea
              id="contractTerms"
              name="contractTerms"
              value={formData.contractTerms}
              onChange={handleInputChange}
              rows="2"
              placeholder="Specific contract terms and conditions"
            />
          </div>
          <div className="form-group">
            <label htmlFor="cancellationPolicy">Cancellation Policy</label>
            <textarea
              id="cancellationPolicy"
              name="cancellationPolicy"
              value={formData.cancellationPolicy}
              onChange={handleInputChange}
              rows="2"
              placeholder="Cancellation terms and refund policy"
            />
          </div>
          <div className="form-group">
            <label htmlFor="intellectualProperty">Intellectual Property</label>
            <textarea
              id="intellectualProperty"
              name="intellectualProperty"
              value={formData.intellectualProperty}
              onChange={handleInputChange}
              rows="2"
              placeholder="IP ownership and usage rights"
            />
          </div>
          <div className="form-group">
            <label htmlFor="confidentiality">Confidentiality</label>
            <textarea
              id="confidentiality"
              name="confidentiality"
              value={formData.confidentiality}
              onChange={handleInputChange}
              rows="2"
              placeholder="Confidentiality and non-disclosure terms"
            />
          </div>
          <div className="form-group">
            <label htmlFor="additionalServices">Additional Services</label>
            <textarea
              id="additionalServices"
              name="additionalServices"
              value={formData.additionalServices}
              onChange={handleInputChange}
              rows="2"
              placeholder="Any additional services included (e.g., training, documentation, maintenance)"
            />
          </div>
          <div className="form-group">
            <label htmlFor="notes">Additional Notes</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows="3"
              placeholder="Any additional terms, conditions, or notes"
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={handleReset}
            className="btn btn-secondary"
          >
            {getTranslation(language, "resetForm", "formLabels")}
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isGenerating}
          >
            {isGenerating
              ? "Generating PDF..."
              : getTranslation(language, "generatePDF", "formLabels")}
          </button>
        </div>
      </form>
    </div>
  );
};

export default QuotationForm;
