# Software Development Quotation Generator

A React.js application built with Vite that generates professional PDF quotations for software development projects.

## Features

- **Comprehensive Form**: Capture all necessary information for software development quotations
- **Professional PDF Generation**: Create well-formatted PDF quotations using jsPDF
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Modern UI**: Clean, professional interface with smooth animations
- **Form Validation**: Built-in validation for required fields
- **Multiple Currencies**: Support for USD, EUR, GBP, and CAD

## Form Fields

### Company Information

- Company Name (required)
- Company Address
- Phone Number
- Email (required)
- Website

### Client Information

- Client Name (required)
- Client Company
- Client Email (required)
- Client Phone
- Client Address

### Project Information

- Project Title (required)
- Project Description (required)
- Project Scope (required)
- Technologies & Tools
- Deliverables

### Timeline & Pricing

- Estimated Duration
- Start Date
- End Date
- Total Cost (required)
- Currency Selection

### Terms & Conditions

- Payment Terms
- Quotation Validity Period
- Additional Notes

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:

   ```bash
   cd quotation-generator
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Usage

1. **Fill out the form**: Complete all the required fields with your company and client information
2. **Add project details**: Describe the software development project, scope, and deliverables
3. **Set pricing and timeline**: Enter the total cost, currency, and project timeline
4. **Add terms**: Specify payment terms and any additional notes
5. **Generate PDF**: Click "Generate Quotation PDF" to create and download the PDF

## PDF Features

The generated PDF includes:

- Professional header with company information
- Client billing information
- Detailed project description and scope
- Technology stack and deliverables
- Timeline and pricing information
- Terms and conditions
- Professional formatting with proper spacing and typography

## Customization

You can customize the PDF template by modifying the `src/utils/pdfGenerator.js` file:

- Change colors and fonts
- Modify the layout structure
- Add your company logo
- Adjust the styling and formatting

## Technologies Used

- **React.js**: Frontend framework
- **Vite**: Build tool and development server
- **jsPDF**: PDF generation library
- **CSS3**: Styling with modern features
- **JavaScript**: ES6+ features

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## License

This project is open source and available under the MIT License.

## Contributing

Feel free to submit issues and enhancement requests!

## Support

If you encounter any issues or have questions, please create an issue in the repository.




