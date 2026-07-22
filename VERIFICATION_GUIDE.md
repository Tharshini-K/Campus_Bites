# Verification & Testing Guide

## ✅ Step-by-Step Verification

### 1. Verify MySQL Installation

```bash
# Check if MySQL is running (Windows)
mysql -u root -p
# If it asks for password, MySQL is running ✅

# Check MySQL version
mysql -u root -p --version

# Connect without password (if you left it empty)
mysql -u root
```

**Expect**: MySQL command prompt `mysql>`

---

### 2. Verify Database Created

```bash
# Login to MySQL
mysql -u root -p

# List databases
SHOW DATABASES;

# You should see:
# - information_schema
# - mysql
# - performance_schema
# - campus_bites  ✅

# Switch to your database
USE campus_bites;

# List tables
SHOW TABLES;

# You should see:
# - users
# - admin
# - menu_items
# - orders
# - order_items

# Verify table structure
DESCRIBE users;

# Exit MySQL
EXIT;
```

---

### 3. Verify Node.js Installation

```bash
# Check Node version (should be 14+)
node --version

# Check npm version
npm --version

# Example output:
# v18.16.0
# 9.5.0
```

---

### 4. Verify Dependencies Installed

```bash
# Navigate to project
cd C:\Users\coimb\OneDrive\Desktop\Campus_bites

# Check if node_modules exists
dir node_modules
# or
ls node_modules

# Should show many folders including:
# - express
# - mysql2
# - bcryptjs
# - jsonwebtoken
# - cors
# - dotenv

# Verify specific packages
npm list express
npm list mysql2
npm list bcryptjs
```

---

### 5. Verify .env File

```bash
# Check .env exists in project root
dir .env
# or
ls .env

# Check contents
type .env
# or
cat .env

# Should show:
# - DB_HOST=localhost
# - DB_USER=root
# - DB_PASSWORD=your_password
# - DB_NAME=campus_bites
# - JWT_SECRET=your-secret-key
# - PORT=5000
# - REACT_APP_API_URL=http://localhost:5000
```

---

### 6. Start Backend & Verify

**Terminal 1:**
```bash
cd C:\Users\coimb\OneDrive\Desktop\Campus_bites
npm run server
```

**Expected Output:**
```
Server running on port 5000
```

**Verify with curl:**
```bash
# Another terminal
curl http://localhost:5000/health

# Expected: {"status":"API is running"}
```

---

### 7. Test API Endpoints (Postman)

#### Test 1: Health Check
```
GET http://localhost:5000/health
Response: {"status":"API is running"}
```

#### Test 2: Register User
```
POST http://localhost:5000/api/auth/register
Body: {
  "email": "testuser@example.com",
  "username": "testuser123",
  "password": "TestPass@1234",
  "full_name": "Test User",
  "phone": "9999999999"
}
Response: {"message":"User registered successfully","userId":1}
```

#### Test 3: Login User
```
POST http://localhost:5000/api/auth/login
Body: {
  "email": "testuser@example.com",
  "password": "TestPass@1234"
}
Response: {
  "message":"Login successful",
  "token":"eyJhbGc...",
  "user":{"id":1,"email":"testuser@example.com",...}
}
```

**Save this token for next tests!**

#### Test 4: Get Menu (No auth needed)
```
GET http://localhost:5000/api/menu
Response: [] (empty array - no items yet)
```

#### Test 5: Get User Profile (Requires token)
```
GET http://localhost:5000/api/users/1
Headers: Authorization: Bearer {YOUR_TOKEN_HERE}
Response: {"id":1,"email":"testuser@example.com",...}
```

#### Test 6: Get All Users (Admin only)
```
GET http://localhost:5000/api/admin/users
Headers: Authorization: Bearer {YOUR_ADMIN_TOKEN_HERE}
Response: [{"id":1,"email":"testuser@example.com",...}]
```

---

### 8. Verify Database Contents

```bash
# Login to MySQL
mysql -u root -p
USE campus_bites;

# Check users created
SELECT * FROM users;

# Check if admin table has entries
SELECT * FROM admin;

# Check user count
SELECT COUNT(*) FROM users;

# Check specific user
SELECT * FROM users WHERE email = 'testuser@example.com';
```

---

### 9. Start Frontend & Verify

**Terminal 2 (keep backend running):**
```bash
cd C:\Users\coimb\OneDrive\Desktop\Campus_bites
npm start
```

**Expected Output:**
```
Compiled successfully!
Webpack compiled with X warning/s
```

**Browser Opens** at `http://localhost:3000`

---

### 10. Test Frontend ↔ Backend Connection

In browser console (F12 → Console):
```javascript
// Test API connection
import apiService from './api.js'

// Login
apiService.login('testuser@example.com', 'TestPass@1234')
  .then(result => console.log('Success:', result))
  .catch(error => console.error('Error:', error))

// Get menu
apiService.getMenu()
  .then(menu => console.log('Menu:', menu))
  .catch(error => console.error('Error:', error))
```

**Expect**: No errors in console, API responses logged

---

## 🧪 Complete Test Suite (Bash Script)

Save as `test.sh` and run with `bash test.sh`:

```bash
#!/bin/bash

API_URL="http://localhost:5000"
TOKEN=""

echo "=== Campus Bites API Test Suite ==="
echo ""

# Test 1: Health Check
echo "1. Testing Health Check..."
curl -X GET $API_URL/health
echo ""
echo ""

# Test 2: Register User
echo "2. Testing User Registration..."
REGISTER_RESPONSE=$(curl -s -X POST $API_URL/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test'$(date +%s)'@example.com",
    "username": "testuser'$(date +%s)'",
    "password": "TestPass@1234",
    "full_name": "Test User",
    "phone": "9999999999"
  }')
echo $REGISTER_RESPONSE
echo ""
echo ""

# Test 3: Login
echo "3. Testing Login..."
LOGIN_RESPONSE=$(curl -s -X POST $API_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test'$(date +%s)'@example.com",
    "password": "TestPass@1234"
  }')
echo $LOGIN_RESPONSE
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Extracted Token: $TOKEN"
echo ""
echo ""

# Test 4: Get Menu
echo "4. Testing Get Menu..."
curl -X GET $API_URL/api/menu
echo ""
echo ""

# Test 5: Get User Profile
echo "5. Testing Get User Profile..."
curl -X GET $API_URL/api/users/1 \
  -H "Authorization: Bearer $TOKEN"
echo ""
echo ""

echo "=== All Tests Completed ==="
```

---

## 📊 Verification Checklist

Create a file `VERIFICATION_CHECKLIST.txt`:

```
✅ MySQL Installed
✅ MySQL Running
✅ Database 'campus_bites' Created
✅ All 5 Tables Created
  ✅ users
  ✅ admin
  ✅ menu_items
  ✅ orders
  ✅ order_items
✅ Node.js Installed (v14+)
✅ npm Installed
✅ node_modules Exists
✅ .env File Created with Correct Credentials
✅ Backend Starts Without Errors
✅ Backend Listening on Port 5000
✅ Health Check Returns 200 OK
✅ User Registration Works
✅ User Login Returns JWT Token
✅ Get Menu Returns Array
✅ Protected Routes Require Token
✅ Frontend Starts Without Errors
✅ Frontend Listening on Port 3000
✅ Frontend Can Call Backend API
✅ All Error Messages Display Correctly
```

---

## 🔍 Debugging Output Examples

### If Everything Works:
```
✅ Backend starts
✅ Health check responds
✅ Registration succeeds
✅ Login returns token
✅ API calls return data
✅ No CORS errors
✅ No database errors
```

### If You Get MySQL Error:
```
Error: connect ECONNREFUSED 127.0.0.1:3306

Solution:
1. Start MySQL: net start MySQL80
2. Verify credentials in .env
3. Test: mysql -u root -p
4. Restart backend
```

### If You Get Port Already in Use:
```
Error: listen EADDRINUSE: address already in use :::5000

Solution:
1. Kill process: taskkill /PID 12345 /F
2. Or change PORT in .env and server.js
3. Restart backend
```

### If You Get CORS Error:
```
Error: Access to XMLHttpRequest blocked by CORS

Solution:
✅ Already configured in server.js
✅ Make sure REACT_APP_API_URL is correct
✅ Check browser console for full error
```

---

## 📈 Performance Checks

```bash
# Check backend response time
curl -w "\nTime: %{time_total}s\n" http://localhost:5000/health

# List processes using ports
netstat -ano | findstr :5000
netstat -ano | findstr :3000
netstat -ano | findstr :3306

# Check database size
mysql -u root -p -e "SELECT table_schema, SUM(data_length) FROM information_schema.tables GROUP BY table_schema;"

# Check query performance
mysql -u root -p -e "SELECT COUNT(*) FROM campus_bites.users;"
```

---

## 🎯 Success Criteria

Your setup is **complete & working** when:

✅ MySQL running and accessible
✅ Database with all tables created
✅ Backend starts on port 5000
✅ Health check returns status
✅ Can register & login users
✅ Can fetch menu items
✅ Can create orders
✅ Frontend connects to backend
✅ All API calls work without errors
✅ JWT tokens validate correctly
✅ Admin functions work
✅ No database connection errors
✅ No CORS errors
✅ No network errors

---

## 🚀 Ready for Deployment!

Once all checks pass, you're ready to:
1. Integrate API calls into your React UI
2. Deploy to AWS (follow AWS_SETUP_GUIDE.md)
3. Set up production database (AWS RDS)
4. Configure API Gateway
5. Go live!

---

## 💡 Quick Reference

| Component | Running On | URL |
|-----------|-----------|-----|
| Frontend | Port 3000 | http://localhost:3000 |
| Backend | Port 5000 | http://localhost:5000 |
| Database | Port 3306 | localhost:3306 |
| Health Check | Backend | http://localhost:5000/health |

---

**All set? You can now proceed with development! 🎉**
