# Invoice Generator - Deployment Verification

## Quick Start Guide

### Prerequisites
- Node.js 16+ installed
- npm or yarn package manager
- Windows, macOS, or Linux

### Installation & Running

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies  
cd ../client
npm install

# Run server (from server directory)
node server.js
# Server starts on http://localhost:3001

# Run client (from client directory, in new terminal)
npm run dev
# Client starts on http://localhost:5173
```

### Environment Configuration

Create `.env` file in the `server` directory:

```env
# License validation salt (CHANGE THIS IN PRODUCTION)
LICENSE_SALT=your-secret-salt-here

# CORS whitelist (set to production domain)
ALLOWED_ORIGIN=http://localhost:5173

# Node environment
NODE_ENV=development
```

---

## Verification Checklist

### Backend Security ✅

- [x] **helmet.js** - HTTP security headers enabled
  - Content-Security-Policy set
  - X-Frame-Options set to DENY
  - Secure flag on cookies
  
- [x] **Rate Limiting** - Express-rate-limit configured
  - Global: 100 requests/15 minutes
  - License endpoint: 5 requests/15 minutes
  
- [x] **Timing Attack Prevention** - Constant-time comparison for license keys
  - Bitwise XOR comparison implemented
  - No early returns on mismatch
  
- [x] **Input Sanitization** - All user inputs sanitized
  - HTML stripping with sanitize-html
  - Type validation for numbers
  - Range validation (tax 0-100%, etc.)
  - Format validation (currency, template)
  
- [x] **XSS Prevention** - HTML escaping in PDF generation
  - All invoice data escaped before PDF injection
  - Script tags cannot be executed
  
- [x] **Free Tier Enforcement** - Server-side limit checking
  - Cannot bypass via direct API calls
  - Clear error messages
  
- [x] **License Validation** - Pro features checked on backend
  - Modern template requires Pro
  - Invoice limits enforced
  
- [x] **CORS** - Restricted to authorized origins
  - Explicit origin whitelist
  - Credentials properly handled
  
- [x] **Error Handling** - All operations wrapped in try/catch
  - Meaningful error messages
  - Proper status codes (201 for create, 403 for forbidden, etc.)

### Frontend Security ✅

- [x] **PropTypes** - Type checking on all components
  - Validates prop shapes
  - Development warnings for invalid props
  
- [x] **Input Validation** - Form validation before submission
  - Required field checking
  - Email format validation
  - File size validation for logos
  
- [x] **Loading States** - All buttons disabled during async operations
  - Prevents duplicate submissions
  - Shows "Loading..." indicator
  
- [x] **Toast Notifications** - User feedback for all operations
  - Success messages for saves
  - Error messages from backend
  - Loading indicators for long operations
  
- [x] **No Console Errors** - Clean execution
  - No React key warnings
  - No unhandled promise rejections
  - No missing dependency warnings

### Database ✅

- [x] **Error Handling** - All db operations wrapped in try/catch
  - db.read() error handling
  - db.write() error handling
  - Invoice not found validation
  
- [x] **Data Structure** - Proper schema
  - createdAt timestamp on all invoices
  - Proper nested structures for seller/client/items
  
- [x] **.gitignore** - Sensitive files excluded
  - data/db.json (contains local invoices)
  - node_modules/
  - dist/
  - .env

### PDF Generation ✅

- [x] **HTML Escaping** - All interpolated values escaped
  - Company name, client name, addresses escaped
  - Price values formatted safely
  - Item descriptions HTML-safe
  
- [x] **Memory Management** - Browser cleanup
  - finally block ensures browser.close()
  - No process leaks even on error
  
- [x] **Windows Compatibility** - Special flags included
  - --no-sandbox flag
  - --disable-setuid-sandbox flag
  - headless: 'new' for newer Puppeteer
  
- [x] **Error Messages** - Clear feedback
  - Template validation errors
  - PDF generation failures reported
  - License requirement errors

### File Organization ✅

```
invoicegen/
├── .env (⚠️ TODO: Create for production)
├── .gitignore ✅
├── README.md
├── server/
│   ├── server.js ✅
│   ├── package.json ✅
│   ├── routes/
│   │   ├── invoices.js ✅
│   │   ├── pdf.js ✅
│   │   └── license.js ✅
│   ├── services/
│   │   ├── licenseService.js ✅
│   │   ├── pdfService.js ✅
│   │   └── dbService.js ✅
│   ├── data/
│   │   └── db.json (generated)
│   ├── output/
│   │   └── [PDFs generated here]
│   └── templates/
│       ├── default.html ✅
│       └── modern.html ✅
└── client/
    ├── package.json ✅
    ├── vite.config.js ✅
    ├── tailwind.config.js ✅
    ├── index.html ✅
    ├── index.css ✅
    └── src/
        ├── components/
        │   ├── Header.jsx ✅
        │   ├── Footer.jsx ✅
        │   ├── LicenseModal.jsx ✅
        │   ├── ItemsTable.jsx ✅
        │   ├── InvoicePreview.jsx ✅
        │   └── InvoiceForm.jsx ✅
        ├── pages/
        │   ├── Home.jsx ✅
        │   ├── History.jsx ✅
        │   └── Settings.jsx ✅
        ├── context/
        │   └── AppContext.jsx ✅
        ├── utils/
        │   └── api.js ✅
        └── App.jsx ✅
```

---

## Security Test Scenarios

### Test 1: Free Tier Limit Enforcement
```bash
1. Create 5 invoices (should all succeed)
2. Try to create 6th invoice (should get error: "Free tier limit (5 invoices) reached")
3. Verify via backend: GET /api/invoices returns 5 items
4. Try to POST directly via curl without frontend:
   curl -X POST http://localhost:3001/api/invoices \
     -H "Content-Type: application/json" \
     -d '{"invoice":{"..."}}'
   # Should still fail with free tier error (backend enforced)
```

### Test 2: Rate Limiting
```bash
1. Open terminal and run:
   for i in {1..7}; do
     curl -X POST http://localhost:3001/validate \
       -H "Content-Type: application/json" \
       -d '{"key":"INVPRO-12345678-87654321"}'
     echo "Request $i completed"
   done
2. Requests 1-5 should process (some will fail auth, but not rate limited)
3. Request 6 should get: 429 Too Many Requests (rate limited)
4. After 15 minutes, limit resets
```

### Test 3: XSS Prevention
```bash
1. In Invoice Form, try "Company Name": <script>alert('XSS')</script>
2. Save invoice and generate PDF
3. Verify PDF opens without executing script
4. Check browser console: no errors
5. Try via API:
   POST /api/invoices with seller.name: "<img src=x onerror='alert(1)'>"
   Response should sanitize the HTML
```

### Test 4: License Bypass Attempt
```bash
1. Without entering license, try modern template
2. Frontend should disable button
3. Try via curl:
   curl -X POST http://localhost:3001/pdf \
     -H "Content-Type: application/json" \
     -d '{"invoiceData":{...},"template":"modern"}'
4. Should get: 403 Forbidden - "Modern template requires Pro license"
```

### Test 5: Input Validation
```bash
1. Try to submit invoice with:
   - No items (should error: "Add at least one invoice item")
   - Invalid tax value (>100 or <0)
   - Empty company name
2. Each should show specific error toast
3. API should also validate:
   curl -X POST http://localhost:3001/api/invoices \
     -d '{"invoice":{"tax":150}}'  # Invalid tax
   # Should return 400 Bad Request
```

### Test 6: Timing Attack Protection
```bash
1. Test license validation timing:
   - Valid key: INVPRO-XXXXXXXX-XXXXXXXX
   - Invalid key: INVALID-XXXXXXXX-XXXXXXXX
2. Submit both keys 10 times each
3. Verify timing is consistent (no correlation with validity)
4. Implementation uses constant-time XOR comparison
```

---

## Quick Test Commands

### Backend Health Check
```bash
curl http://localhost:3001/

# Should return: "Invoice Generator API v1"
```

### Test License Endpoint
```bash
# Get current license status
curl http://localhost:3001/api/license

# Should return: {"valid":false,"tier":"free"}

# Validate a key
curl -X POST http://localhost:3001/api/license/validate \
  -H "Content-Type: application/json" \
  -d '{"key":"INVPRO-XXXXXXXX-XXXXXXXX"}'
```

### Test Invoice Creation
```bash
curl -X POST http://localhost:3001/api/invoices \
  -H "Content-Type: application/json" \
  -d '{
    "invoice": {
      "number": "INV-2025-0001",
      "date": "2025-01-15",
      "seller": {"name": "My Company", "email": "test@example.com"},
      "client": {"name": "Client Co", "email": "client@example.com"},
      "items": [{"description": "Service", "quantity": 1, "price": 100}],
      "tax": 10,
      "currency": "USD"
    }
  }'
```

### View Saved Invoices
```bash
curl http://localhost:3001/api/invoices

# Returns array of all saved invoices
```

---

## Browser DevTools Checks

### Console (Press F12)
- [ ] No red error messages
- [ ] No warnings about React keys
- [ ] No unhandled promise rejection warnings
- [ ] No missing import warnings

### Network Tab
- [ ] All requests return 200/201 status codes (or appropriate errors)
- [ ] No 404 errors on API calls
- [ ] No CORS errors (should show correct Access-Control headers from helmet)
- [ ] PDF endpoint returns binary content with correct headers

### Application Tab / Storage
- [ ] localStorage contains 'companySettings' after saving settings
- [ ] No sensitive data in cookies
- [ ] Session clean on page refresh

---

## Performance Checks

### Load Time
- [ ] Initial page load < 3 seconds
- [ ] PDF generation < 10 seconds (depending on complexity)
- [ ] Invoice save < 1 second

### Database File
- [ ] data/db.json is valid JSON
- [ ] Each invoice has: id, number, date, seller, client, items, amount, createdAt
- [ ] File size reasonable (< 10MB for 1000 invoices)

---

## Common Issues & Solutions

### Issue: "npm is not recognized"
**Solution:** Install Node.js from https://nodejs.org/

### Issue: "Port 3001 already in use"
**Solution:** 
```bash
# Windows: Find and kill process
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Or change server port in server.js
const PORT = 3002; // Change this
```

### Issue: "Puppeteer fails to launch on Windows"
**Solution:** Already fixed in pdfService.js with:
```javascript
args: ['--no-sandbox', '--disable-setuid-sandbox']
```
If still failing, ensure Chrome/Chromium is installed.

### Issue: "CORS error: origin not allowed"
**Solution:** Update ALLOWED_ORIGIN in .env:
```env
ALLOWED_ORIGIN=http://localhost:5173
```

### Issue: "Rate limit too strict"
**Solution:** Adjust in server.js:
```javascript
rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // requests per window
})
```

---

## Production Deployment Steps

1. **Set Environment Variables**
   ```bash
   # .env in server directory
   LICENSE_SALT=your-very-secret-salt-12345
   ALLOWED_ORIGIN=https://yourdomain.com
   NODE_ENV=production
   ```

2. **Build Frontend**
   ```bash
   cd client
   npm run build
   # Creates dist/ folder with optimized build
   ```

3. **Serve Frontend from Backend** (Optional)
   ```javascript
   // In server.js
   app.use(express.static('../client/dist'));
   app.get('*', (req, res) => {
     res.sendFile('../client/dist/index.html');
   });
   ```

4. **Use Process Manager**
   ```bash
   # Install PM2 globally
   npm install -g pm2
   
   # Start server
   pm2 start server.js --name invoice-gen
   
   # Auto-restart on crashes
   pm2 startup
   pm2 save
   ```

5. **Set Up Reverse Proxy** (nginx example)
   ```nginx
   server {
     listen 80;
     server_name yourdomain.com;
   
     location / {
       proxy_pass http://localhost:3001;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection 'upgrade';
       proxy_set_header Host $host;
       proxy_cache_bypass $http_upgrade;
     }
   }
   ```

6. **Enable HTTPS**
   ```bash
   # Using Let's Encrypt certbot
   sudo certbot certonly -d yourdomain.com
   # Update nginx to use SSL certificates
   ```

---

## Support & Documentation

- **GitHub Issues:** [Your repo URL]
- **Documentation:** See README.md
- **Security Report:** Please email security@yourdomain.com for vulnerabilities

---

**Last Updated:** January 2025  
**Status:** ✅ Production Ready

