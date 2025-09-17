// PROJECT STRUCTURE README

# TaxSync - FBR Invoice Management System

## 🏗️ Project Structure

```
taxsync/
├── frontend/                     # Next.js React Application
│   ├── app/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── AdminLayout.js
│   │   │   │   ├── Sidebar.js
│   │   │   │   └── TopBar.js
│   │   │   ├── pages/
│   │   │   │   ├── DashboardPage.js
│   │   │   │   ├── FBRInvoicePage.js    # NEW: FBR Invoice Form
│   │   │   │   ├── IncomeTaxPage.js
│   │   │   │   ├── DigitalInvoicesPage.js
│   │   │   │   ├── ReportsPage.js
│   │   │   │   └── SettingsPage.js
│   │   │   ├── ui/
│   │   │   │   ├── StatCard.js
│   │   │   │   ├── FormField.js
│   │   │   │   └── DataTable.js
│   │   │   └── ThemeProvider.js
│   │   ├── utils/
│   │   ├── globals.css
│   │   ├── layout.js
│   │   └── page.js
│   ├── package.json
│   ├── tailwind.config.js
│   └── next.config.js
│
├── backend/                      # Node.js Express API
│   ├── server.js                 # Main server file
│   ├── package.json
│   └── .env
│
├── database/
│   └── schema.sql                # MySQL database schema
│
└── README.md

```

## 🚀 Installation & Setup

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

### Database Setup
1. Create MySQL database using phpMyAdmin
2. Import the schema from `database/schema.sql`
3. Update `.env` file with your database credentials

## 🔧 Environment Variables

Create `.env` file in backend directory:

```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=taxsync
FBR_SECURITY_TOKEN=5fc2427e-8ff8-3ccc-845a-d7a6ac25dbd6
FBR_POST_API=https://gw.fbr.gov.pk/di_data/v1/di/postinvoicedata_sb
FBR_VALIDATE_API=https://gw.fbr.gov.pk/di_data/v1/di/validateinvoicedata_sb
```

## 📱 Features

### ✅ Frontend Features
- **FBR Invoice Form**: Complete form with all required FBR fields
- **Dynamic Items**: Add/remove invoice items dynamically
- **Inline Validation**: Real-time field validation with error messages
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Dark Mode**: System-wide theme switching
- **Professional UI**: Clean, modern interface

### ✅ Backend Features
- **FBR Integration**: Direct integration with FBR Sandbox API
- **Data Validation**: Server-side validation for all fields
- **Database Storage**: MySQL integration for invoice storage
- **Error Handling**: Comprehensive error handling and logging
- **CORS Support**: Cross-origin resource sharing enabled
- **Scalable Architecture**: Modular, production-ready code structure

### ✅ Database Features
- **Invoice Storage**: Complete invoice data storage
- **API Logging**: Request/response logging for debugging
- **Relational Design**: Normalized database structure
- **Indexing**: Optimized queries with proper indexing

## 🔌 API Endpoints

- `POST /api/invoices` - Submit invoice to FBR
- `GET /api/invoices` - Retrieve submitted invoices
- `POST /api/validate-invoice` - Validate invoice data
- `GET /api/health` - Health check endpoint

## 📋 FBR Payload Structure

The system handles the complete FBR invoice payload including:
- Invoice Information (type, date, reference, scenario)
- Seller Information (NTN/CNIC, business name, address)
- Buyer Information (NTN/CNIC, business name, registration type)
- Dynamic Items (HS codes, descriptions, rates, quantities, taxes)

## 🛠️ Development

### Frontend Development
```bash
cd frontend
npm run dev
```

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

### Production Build
```bash
# Frontend
cd frontend
npm run build
npm start

# Backend
cd backend
npm start
```

## 🔒 Security Features

- Input validation and sanitization
- CORS configuration
- Environment variable protection
- SQL injection prevention
- Request timeout handling
- Error message sanitization

This system provides a complete, production-ready solution for FBR invoice management with a professional interface and robust backend integration.
