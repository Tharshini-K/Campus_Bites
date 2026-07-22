# Campus Bites - AWS & MySQL Setup Guide

## 1. MYSQL DATABASE SETUP

### Option A: Local MySQL Installation

1. **Install MySQL** (if not already installed):
   - Windows: Download from https://dev.mysql.com/downloads/mysql/
   - macOS: `brew install mysql`
   - Linux: `sudo apt-get install mysql-server`

2. **Start MySQL Server**:
   ```bash
   # Windows (Command Prompt as Admin)
   net start MySQL80
   
   # macOS
   mysql.server start
   
   # Linux
   sudo systemctl start mysql
   ```

3. **Create Database and Tables**:
   ```bash
   mysql -u root -p < database.sql
   ```
   Enter your MySQL password when prompted.

4. **Verify Database Creation**:
   ```bash
   mysql -u root -p
   USE campus_bites;
   SHOW TABLES;
   ```

### Option B: AWS RDS (Recommended for Production)

1. **Create RDS MySQL Instance**:
   - Go to AWS Console → RDS → Create Database
   - Engine: MySQL 8.0
   - DB Instance Identifier: `campus-bites-db`
   - Master Username: `admin`
   - Master Password: (Create a strong password)
   - Publicly Accessible: Yes
   - Database Name: `campus_bites`

2. **Update .env file with RDS endpoint**:
   ```
   DB_HOST=your-rds-endpoint.rds.amazonaws.com
   DB_USER=admin
   DB_PASSWORD=your-password
   DB_NAME=campus_bites
   ```

3. **Import database schema**:
   ```bash
   mysql -h your-rds-endpoint.rds.amazonaws.com -u admin -p < database.sql
   ```

---

## 2. NODE.JS BACKEND SETUP

### Install Dependencies

```bash
# Navigate to project folder
cd Campus_bites

# Install all dependencies
npm install

# Install additional dev tools (optional)
npm install --save-dev nodemon concurrently
```

### Configure Environment Variables

Create/Update `.env` file:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=campus_bites
JWT_SECRET=your-super-secret-key-change-this
PORT=5000
REACT_APP_API_URL=http://localhost:5000
```

### Run Backend Server

```bash
# Development with auto-reload
npm run server:dev

# Or simple run
npm run server

# Run both frontend and backend simultaneously
npm run dev
```

Server will run on: `http://localhost:5000`

---

## 3. AWS API GATEWAY SETUP

### Step 1: Create API Gateway

1. Go to **AWS Console → API Gateway**
2. Click **"Create API"**
3. Choose **"REST API"** (not HTTP API)
4. Name: `campus-bites-api`
5. Click **"Create API"**

### Step 2: Create Resources and Methods (DETAILED)

Think of it like this:
```
Your API Gateway (root /)
├── /auth
│   ├── POST /auth/register → backend: POST http://your-server/api/auth/register
│   └── POST /auth/login → backend: POST http://your-server/api/auth/login
├── /users
│   └── {id}
│       ├── GET /users/{id} → backend: GET http://your-server/api/users/{id}
│       └── PUT /users/{id} → backend: PUT http://your-server/api/users/{id}
├── /menu
│   ├── GET /menu → backend: GET http://your-server/api/menu
│   └── POST /menu → backend: POST http://your-server/api/menu
├── /orders
│   ├── GET /orders → backend: GET http://your-server/api/orders
│   └── POST /orders → backend: POST http://your-server/api/orders
└── /admin
    └── /users
        ├── GET /admin/users → backend: GET http://your-server/api/admin/users
        └── DELETE /admin/users/{id} → backend: DELETE http://your-server/api/admin/users/{id}
```

---

#### **PART 1: Create /auth Resource**

1. In API Gateway console, look at the left side - you'll see `/` (root)
2. **Right-click on `/`** → Select **"Create Resource"**
3. Fill in the form:
   - **Resource Name**: `auth`
   - **Resource Path**: `/auth` (auto-fills)
   - Click **"Create Resource"**
   
   **Result**: You now have `/auth` under root `/`

---

#### **PART 2: Add POST method to /auth for Registration**

1. Click on the `/auth` resource you just created
2. **Right-click on `/auth`** → Select **"Create Method"** → Choose **"POST"**
3. You'll see a setup page with a dropdown "Integration type"
4. Select **"HTTP"** from dropdown
5. Fill in:
   - **HTTP Method**: `POST`
   - **Endpoint URL**: `http://your-backend-server:5000/api/auth/register`
     - Replace `your-backend-server` with your backend IP or domain
     - Example: `http://192.168.1.100:5000/api/auth/register`
6. Click **"Save"**

**What you created**: When someone calls `POST /auth` on your API Gateway, it forwards to your backend's `/api/auth/register`

---

#### **PART 3: Add POST method to /auth for Login**

1. Click on `/auth` resource again
2. **Right-click on `/auth`** → Select **"Create Method"** → Choose **"POST"**
   - **Note**: This is a DIFFERENT POST method, but under `/auth`
   - AWS will handle routing based on what you send
3. Actually, **BETTER APPROACH**: Create sub-resources instead:
   - Right-click `/auth` → Create Resource
   - **Resource Name**: `register`
   - **Resource Path**: `/auth/register`
   - Create POST method pointing to `http://your-backend:5000/api/auth/register`

4. Repeat for login:
   - Right-click `/auth` → Create Resource
   - **Resource Name**: `login`
   - **Resource Path**: `/auth/login`
   - Create POST method pointing to `http://your-backend:5000/api/auth/login`

**Result**:
```
/auth
├── /auth/register (POST)
└── /auth/login (POST)
```

---

#### **PART 4: Create /users Resource with {id}**

1. Right-click `/` (root) → Create Resource
   - **Resource Name**: `users`
   - **Resource Path**: `/users`
   
2. Under `/users`, right-click → Create Resource
   - **Resource Name**: ` {id}` (type it exactly like this with curly braces)
   - **Resource Path**: `/users/{id}` (auto-fills)

3. On `/users/{id}` resource:
   - **Add GET method**: Points to `http://your-backend:5000/api/users/{id}`
   - **Add PUT method**: Points to `http://your-backend:5000/api/users/{id}`

**Result**: 
```
/users
└── /users/{id}
    ├── GET (view profile)
    └── PUT (update profile)
```

---

#### **PART 5: Create /menu Resource**

1. Right-click `/` (root) → Create Resource
   - **Resource Name**: `menu`
   - **Resource Path**: `/menu`

2. On `/menu` resource:
   - **Add GET method**: Points to `http://your-backend:5000/api/menu`
   - **Add POST method**: Points to `http://your-backend:5000/api/menu`

**Result**:
```
/menu
├── GET (view all items)
└── POST (create item - admin only)
```

---

#### **PART 6: Create /orders Resource**

1. Right-click `/` (root) → Create Resource
   - **Resource Name**: `orders`
   - **Resource Path**: `/orders`

2. On `/orders` resource:
   - **Add GET method**: Points to `http://your-backend:5000/api/orders`
   - **Add POST method**: Points to `http://your-backend:5000/api/orders`

**Result**:
```
/orders
├── GET (view user's orders)
└── POST (create new order)
```

---

#### **PART 7: Create /admin Resource with sub-paths**

1. Right-click `/` (root) → Create Resource
   - **Resource Name**: `admin`
   - **Resource Path**: `/admin`

2. Under `/admin`, right-click → Create Resource
   - **Resource Name**: `users`
   - **Resource Path**: `/admin/users`

3. Under `/admin/users`, right-click → Create Resource
   - **Resource Name**: `{id}`
   - **Resource Path**: `/admin/users/{id}`

4. Methods:
   - On `/admin/users`: Add **GET** → `http://your-backend:5000/api/admin/users`
   - On `/admin/users/{id}`: Add **DELETE** → `http://your-backend:5000/api/admin/users/{id}`

5. Also on `/admin` resource:
   - Add **POST method** → `http://your-backend:5000/api/admin/create-admin`

**Result**:
```
/admin
├── admin/create-admin (POST)
└── /admin/users
    ├── GET (view all users)
    └── /admin/users/{id}
        └── DELETE (delete user)
```

---

#### **Quick Reference: All Endpoints to Create**

Copy this checklist and create each one:

```
☐ POST /auth/register         → http://your-backend:5000/api/auth/register
☐ POST /auth/login            → http://your-backend:5000/api/auth/login
☐ GET /users/{id}             → http://your-backend:5000/api/users/{id}
☐ PUT /users/{id}             → http://your-backend:5000/api/users/{id}
☐ GET /menu                   → http://your-backend:5000/api/menu
☐ POST /menu                  → http://your-backend:5000/api/menu
☐ GET /orders                 → http://your-backend:5000/api/orders
☐ POST /orders                → http://your-backend:5000/api/orders
☐ GET /admin/users            → http://your-backend:5000/api/admin/users
☐ POST /admin/create-admin    → http://your-backend:5000/api/admin/create-admin
☐ DELETE /admin/users/{id}    → http://your-backend:5000/api/admin/users/{id}
```

### Step 3: Enable CORS

1. Select each resource
2. Click **"Actions"** → **"Enable CORS"**
3. Check all methods
4. Accept default CORS headers
5. Click **"Enable CORS and replace existing CORS headers"**

### Step 4: Add Authorization (JWT)

1. **Create Authorizer**:
   - Go to **Authorizers**
   - Click **"Create New Authorizer"**
   - Name: `JWTAuthorizer`
   - Type: **Token**
   - Token Source: `Authorization`
   - Validation Expression: `.*`
   - Lambda Function: Create/Select your JWT validation lambda

2. **Apply to Protected Routes**:
   - Select protected methods (all except login, register, menu GET)
   - Click **"Method Request"**
   - Set Authorization to `JWTAuthorizer`

### Step 5: Deploy API

1. Click **"Actions"** → **"Deploy API"**
2. Deployment Stage: Create new stage - `dev`
3. Click **"Deploy"**
4. Copy the **Invoke URL** (e.g., `https://xxxxx.execute-api.us-east-1.amazonaws.com/dev`)

### Step 6: Update Frontend

Update `.env` file:
```
REACT_APP_API_URL=https://xxxxx.execute-api.us-east-1.amazonaws.com/dev
```

---

## 4. BACKEND DEPLOYMENT OPTIONS

### Option A: AWS EC2 (Using Node.js)

1. **Launch EC2 Instance**:
   - AMI: Amazon Linux 2 or Ubuntu
   - Instance Type: t2.micro (free tier)
   - Security Group: Allow port 5000, 80, 443

2. **Install Node.js**:
   ```bash
   curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
   sudo yum install -y nodejs
   ```

3. **Upload Project**:
   ```bash
   scp -i your-key.pem -r Campus_bites/ ec2-user@your-ec2-ip:/home/ec2-user/
   ```

4. **Install and Run**:
   ```bash
   cd Campus_bites
   npm install
   npm run server
   ```

5. **Use PM2 for Auto-restart**:
   ```bash
   npm install -g pm2
   pm2 start server.js --name "campus-bites"
   pm2 startup
   pm2 save
   ```

### Option B: AWS Lambda + API Gateway

1. **Package Backend as Lambda**:
   ```bash
   npm install -g serverless
   serverless create --template aws-nodejs-express-api
   ```

2. **Deploy**:
   ```bash
   serverless deploy
   ```

### Option C: AWS Elastic Beanstalk

1. **Install EB CLI**:
   ```bash
   pip install awsebcli
   ```

2. **Initialize and Deploy**:
   ```bash
   eb init -p node.js-18
   eb create campus-bites-env
   eb deploy
   ```

---

## 5. FRONTEND INTEGRATION

### Update App.js to use API

```javascript
import apiService from './api';

// Login Example
async function handleLogin(email, password) {
  try {
    const response = await apiService.login(email, password);
    console.log('Login successful:', response);
    // Store user data and token
  } catch (error) {
    console.error('Login failed:', error);
  }
}

// Fetch Menu Example
async function loadMenu() {
  try {
    const menu = await apiService.getMenu();
    console.log('Menu items:', menu);
  } catch (error) {
    console.error('Failed to load menu:', error);
  }
}

// Create Order Example
async function placeOrder(items, total, address) {
  try {
    const order = await apiService.createOrder(items, total, address);
    console.log('Order created:', order);
  } catch (error) {
    console.error('Failed to create order:', error);
  }
}
```

---

## 6. TESTING THE API

### Using curl (Command Line)

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","username":"user1","password":"Pass@1234"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Pass@1234"}'

# Get Menu
curl http://localhost:5000/api/menu
```

### Using Postman

1. Download from https://www.postman.com/downloads/
2. Create new requests for each endpoint
3. Set Authorization: Bearer {token} for protected routes
4. Test all endpoints

---

## 7. SECURITY BEST PRACTICES

1. **Change JWT_SECRET** in production
2. **Use HTTPS** for API Gateway (automatic)
3. **Set strong database passwords**
4. **Enable RDS encryption** at rest
5. **Use AWS Secrets Manager** for sensitive data
6. **Add rate limiting** to prevent abuse
7. **Validate all user inputs** on backend
8. **Use prepared statements** (already done with mysql2)

---

## 8. DATABASE BACKUP

### Local MySQL Backup
```bash
mysqldump -u root -p campus_bites > backup.sql
```

### RDS Automated Backups
- RDS handles this automatically (retention: 7 days default)

### Restore from Backup
```bash
mysql -u root -p campus_bites < backup.sql
```

---

## 9. TROUBLESHOOTING

### Backend won't start
- Check if port 5000 is already in use: `netstat -ano | findstr :5000`
- Kill process: `taskkill /PID <PID> /F`

### Database connection error
- Verify MySQL server is running
- Check DB credentials in .env
- Test with: `mysql -h localhost -u root -p`

### CORS errors
- Ensure API Gateway has CORS enabled
- Check browser console for specific error
- Verify Frontend API_URL is correct

### JWT token issues
- Check that Authorization header is set: `Bearer <token>`
- Verify JWT_SECRET is consistent
- Check token expiration

---

## 10. MONITORING & LOGGING

### Backend Logs
```javascript
// Add logging to server.js
console.log('[' + new Date().toISOString() + '] ' + message);
```

### AWS CloudWatch
- All Lambda functions automatically log to CloudWatch
- API Gateway logs can be enabled in settings
- EC2: Install CloudWatch agent for detailed metrics

---

**Your API is now ready for production!** 🚀
