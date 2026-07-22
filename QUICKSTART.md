# Quick Start Guide - Campus Bites API Setup

## 📋 Prerequisites

- **Node.js** (v14+) - [Download](https://nodejs.org/)
- **MySQL** (v5.7+) - [Download](https://dev.mysql.com/downloads/mysql/)
- **Git** (optional) - [Download](https://git-scm.com/)
- **Visual Studio Code** (optional) - [Download](https://code.visualstudio.com/)

---

## 🚀 Step-by-Step Setup

### Step 1: Install MySQL and Create Database

#### Windows:
```bash
# Download and install from https://dev.mysql.com/downloads/mysql/
# During installation, remember the password you set

# Open Command Prompt and start MySQL
net start MySQL80

# Login to MySQL (replace 'root' if you used different username)
mysql -u root -p
# Enter your password

# In MySQL prompt, run:
EXIT;
```

#### macOS:
```bash
brew install mysql
mysql.server start
mysql -u root
```

#### Linux (Ubuntu):
```bash
sudo apt-get update
sudo apt-get install mysql-server
sudo mysql -u root
```

### Step 2: Create Database and Tables

```bash
# In your Campus_bites folder, run:
cd C:\Users\coimb\OneDrive\Desktop\Campus_bites

# Import the database schema
mysql -u root -p campus_bites < database.sql
# Enter your MySQL password

# Verify (optional)
mysql -u root -p
USE campus_bites;
SHOW TABLES;
# You should see: users, admin, menu_items, orders, order_items
EXIT;
```

### Step 3: Update .env File

Edit `.env` file in your project:

```
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=campus_bites

# JWT Secret (change this to something random for production)
JWT_SECRET=your-super-secret-jwt-key-12345

# Server Configuration
PORT=5000

# Frontend API URL
REACT_APP_API_URL=http://localhost:5000
```

**⚠️ Important**: Replace `your_mysql_password_here` with the password you set during MySQL installation

### Step 4: Install Node Dependencies

```bash
# Navigate to project
cd C:\Users\coimb\OneDrive\Desktop\Campus_bites

# Install dependencies
npm install

# Install dev tools (optional but recommended)
npm install --save-dev nodemon concurrently
```

### Step 5: Start the Backend Server

#### Option A: Simple Start
```bash
npm run server
```

#### Option B: With Auto-Reload (For Development)
```bash
npm run server:dev
```

You should see:
```
Server running on port 5000
```

**Keep this terminal open!**

### Step 6: Start Frontend (In New Terminal)

```bash
# Open new terminal/command prompt
cd C:\Users\coimb\OneDrive\Desktop\Campus_bites

# Start React frontend
npm start
```

The app will open at `http://localhost:3000`

---

## ✅ Test the API Endpoints

### Using Postman (Recommended)

1. Download [Postman](https://www.postman.com/downloads/)
2. Create new requests:

**Test 1: Register User**
- Method: POST
- URL: `http://localhost:5000/api/auth/register`
- Body (JSON):
```json
{
  "email": "test@example.com",
  "username": "testuser",
  "password": "TestPass@123",
  "full_name": "Test User",
  "phone": "9999999999"
}
```
- Click Send
- You should get `{ "message": "User registered successfully", "userId": 1 }`

**Test 2: Login User**
- Method: POST
- URL: `http://localhost:5000/api/auth/login`
- Body (JSON):
```json
{
  "email": "test@example.com",
  "password": "TestPass@123"
}
```
- Click Send
- You should get a token in the response
- Copy this token for other tests

**Test 3: Get Menu**
- Method: GET
- URL: `http://localhost:5000/api/menu`
- Click Send
- You should get an empty array `[]` (no menu items yet)

**Test 4: Create Menu Item (Requires Admin)**
- Method: POST
- URL: `http://localhost:5000/api/menu`
- Headers: `Authorization: Bearer YOUR_TOKEN_HERE`
- Body (JSON):
```json
{
  "name": "Biryani Plate",
  "description": "Delicious biryani with rice",
  "price": 150.00,
  "category": "Main Course",
  "image_url": "https://example.com/biryani.jpg"
}
```

**Test 5: Get All Users (Admin Only)**
- Method: GET
- URL: `http://localhost:5000/api/admin/users`
- Headers: `Authorization: Bearer YOUR_ADMIN_TOKEN_HERE`

### Using curl (Command Line)

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" -d "{\"email\":\"test@example.com\",\"username\":\"testuser\",\"password\":\"TestPass@123\",\"full_name\":\"Test User\",\"phone\":\"9999999999\"}"

# Login
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"test@example.com\",\"password\":\"TestPass@123\"}"

# Get Menu
curl http://localhost:5000/api/menu

# Health Check
curl http://localhost:5000/health
```

---

## 🔗 Connecting Frontend to Backend

The `api.js` file handles all API calls. Use it like this:

```javascript
import apiService from './api';

// Login example
const loginResult = await apiService.login('test@example.com', 'TestPass@123');
console.log('Token:', loginResult.token);

// Get menu
const menu = await apiService.getMenu();
console.log('Menu:', menu);

// Create order
const order = await apiService.createOrder(
  [{ menu_item_id: 1, quantity: 2, price: 150.00 }],
  300.00,
  '123 Main Street'
);
console.log('Order created:', order);
```

See `API_INTEGRATION_EXAMPLES.js` for more examples!

---

## 📊 Database Schema

### Users Table
```sql
- id (Primary Key)
- email (Unique)
- username (Unique)
- password (Hashed)
- phone
- full_name
- profile_picture
- address
- balance
- verified
- created_at
- updated_at
- role (user/admin)
```

### Admin Table
```sql
- id (Primary Key)
- user_id (Foreign Key → users)
- department
- permissions (JSON)
- created_at
- updated_at
```

### Menu Items Table
```sql
- id (Primary Key)
- name
- description
- price
- category
- image_url
- available
- created_at
- updated_at
```

### Orders Table
```sql
- id (Primary Key)
- user_id (Foreign Key → users)
- total_price
- status (pending/completed/cancelled)
- delivery_address
- notes
- created_at
- updated_at
```

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check if port 5000 is in use
netstat -ano | findstr :5000

# Kill the process (replace PID with the number shown)
taskkill /PID 12345 /F

# Try starting again
npm run server
```

### MySQL connection error
```
Error: connect ECONNREFUSED 127.0.0.1:3306

# Solution:
# 1. Verify MySQL is running
net start MySQL80  # Windows
# or
mysql.server start  # macOS

# 2. Check .env file has correct DB credentials
# 3. Verify database exists
mysql -u root -p
SHOW DATABASES;
USE campus_bites;
SHOW TABLES;
```

### "Module not found" errors
```bash
# Delete node_modules and reinstall
rm -r node_modules  # macOS/Linux
rmdir /s node_modules  # Windows

npm install
```

### CORS errors
```
Access to XMLHttpRequest at 'http://localhost:5000/api/...' from 'http://localhost:3000' blocked by CORS

# Solution:
# Already configured in server.js
# Make sure frontend uses correct API URL in .env
REACT_APP_API_URL=http://localhost:5000
```

---

## 🔐 Make User Admin (in MySQL)

```sql
-- Login to MySQL
mysql -u root -p
USE campus_bites;

-- Update user role to admin
UPDATE users SET role = 'admin' WHERE id = 1;

-- Add admin record
INSERT INTO admin (user_id, department, permissions) 
VALUES (1, 'Management', '[\"manage_users\", \"manage_orders\", \"manage_menu\"]');

-- Verify
SELECT * FROM users WHERE id = 1;
SELECT * FROM admin WHERE user_id = 1;
```

---

## 📝 Next Steps

1. ✅ **Setup Local Development**
   - MySQL database created
   - Backend running on port 5000
   - Frontend running on port 3000

2. 🔗 **Connect Frontend to Backend**
   - Use `apiService` in your React components
   - Test all endpoints with Postman

3. ☁️ **Deploy to AWS**
   - Create AWS RDS instance for MySQL
   - Deploy Node.js backend to EC2 or Lambda
   - Create API Gateway endpoints
   - Follow `AWS_SETUP_GUIDE.md` for detailed steps

4. 🚀 **Production Ready**
   - Add HTTPS/SSL
   - Set environment variables in production
   - Enable database backups
   - Monitor with CloudWatch
   - Set up CI/CD pipeline

---

## 📚 Files Created

- `database.sql` - MySQL schema
- `server.js` - Express backend
- `src/api.js` - Frontend API service
- `.env` - Environment variables
- `package.json` - Updated with dependencies
- `AWS_SETUP_GUIDE.md` - Complete AWS guide
- `API_INTEGRATION_EXAMPLES.js` - Usage examples
- `QUICKSTART.md` - This file

---

## 💬 Common Questions

**Q: How do I reset the database?**
```bash
mysql -u root -p
DROP DATABASE campus_bites;
EXIT;
mysql -u root -p < database.sql
```

**Q: How do I backup my database?**
```bash
mysqldump -u root -p campus_bites > backup_$(date +%Y%m%d).sql
```

**Q: How do I see what's in the database?**
```bash
mysql -u root -p
USE campus_bites;
SELECT * FROM users;
SELECT * FROM orders;
# etc.
```

**Q: Can I use SQLite instead of MySQL?**
Yes, but you'll need to update `server.js` to use better-sqlite3 package.

**Q: How do I add a new table?**
Edit `database.sql`, then:
```bash
mysql -u root -p campus_bites < database.sql
```

---

## ✨ You're All Set!

Your Campus Bites API is ready to use! 🎉

- Backend: http://localhost:5000
- Frontend: http://localhost:3000
- API Docs: See `API_INTEGRATION_EXAMPLES.js`

Need help? Check the error messages in terminal or browser console!
