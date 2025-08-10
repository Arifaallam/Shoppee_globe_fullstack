# 🛒 Shoppe Globe

Hey there! 👋 This is my e-commerce project that I built while learning full-stack development. It's a complete online store with user accounts, product listings, shopping cart, and order management.

## What I Built

I wanted to create something practical, so I built a full e-commerce platform from scratch. Here's what it includes:

- **User accounts** - People can sign up, log in, and manage their profiles
- **Product catalog** - Browse and search through products
- **Shopping cart** - Add items, change quantities, remove stuff
- **Order system** - Complete checkout process with shipping details
- **Admin features** - Manage products, view orders, update inventory

## Tech I Used

### Backend Stuff
- **Node.js & Express** - For the server and API
- **MongoDB** - To store all the data (users, products, orders)
- **JWT** - To keep users logged in securely
- **bcrypt** - To hash passwords safely

### Frontend Stuff  
- **React** - For the user interface
- **Redux** - To manage state across the app
- **Material-UI** - For nice-looking components
- **Vite** - For fast development and building

## How It's Organized

Here's how I structured the project - I kept it simple and organized:

```
Shoppe_globe_/
├── server.js                 # Main server file
├── middleware/
│   └── auth.js              # Handles user authentication
├── models/
│   ├── User.js              # User data structure
│   ├── Product.js           # Product data structure  
│   ├── Cart.js              # Cart data structure
│   └── Order.js             # Order data structure
├── routes/
│   ├── auth.js              # Login/register endpoints
│   ├── users.js             # User management
│   ├── products.js          # Product CRUD operations
│   ├── cart.js              # Shopping cart stuff
│   └── orders.js            # Order management
└── shoppee_globe/           # The React frontend
    ├── src/
    │   ├── components/      # Reusable UI components
    │   ├── pages/           # Main page components
    │   ├── redux/           # State management
    │   └── hooks/           # Custom React hooks
    └── package.json
```

## Getting Started

Want to run this locally? Here's how I set it up:

### What You'll Need
- Node.js (version 14 or newer)
- MongoDB (you can use local or cloud)
- Git

### Setup Steps

1. **Get the code**
   ```bash
   git clone https://github.com/yourusername/shoppe-globe.git
   cd shoppe-globe
   ```

2. **Install the backend stuff**
   ```bash
   npm install
   ```

3. **Install the frontend stuff**
   ```bash
   cd shoppee_globe
   npm install
   ```

4. **Set up environment variables**
   Create a file called `.env` in the main folder:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/shoppeglobe
   JWT_SECRET=your_secret_key_here
   NODE_ENV=development
   ```

5. **Start both servers**

   **Backend (in one terminal):**
   ```bash
   npm start
   # or for auto-restart during development
   npm run dev
   ```

   **Frontend (in another terminal):**
   ```bash
   cd shoppee_globe
   npm run dev
   ```

6. **Open in browser**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## API Endpoints

Here are the main API endpoints I built. You can test them with Postman or any API client:

### User Stuff

**Create an account:**
```http
POST /api/users/register
Content-Type: application/json

{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
```

**Log in:**
```http
POST /api/users/login
Content-Type: application/json

{
  "username": "testuser",
  "password": "password123"
}
```

### Products

**Get all products:**
```http
GET /api/products
```

**Add a new product:**
```http
POST /api/products
Content-Type: application/json

{
  "title": "iPhone 15 Pro",
  "price": 999.99,
  "description": "Latest iPhone with advanced camera system",
  "category": "electronics",
  "image": "https://example.com/iphone15.jpg",
  "rating": {
    "rate": 4.8,
    "count": 1250
  },
  "stock": 50,
  "brand": "Apple",
  "tags": ["smartphone", "camera", "5G"]
}
```

### Shopping Cart (needs login)

**See your cart:**
```http
GET /api/cart
Authorization: Bearer <your_jwt_token>
```

**Add something to cart:**
```http
POST /api/cart
Authorization: Bearer <your_jwt_token>
Content-Type: application/json

{
  "productId": "64f8a1b2c3d4e5f6a7b8c9d0",
  "quantity": 2
}
```

### Orders

**Create an order:**
```http
POST /api/orders
Content-Type: application/json

{
  "userId": "64f8a1b2c3d4e5f6a7b8c9d0",
  "username": "testuser",
  "items": [
    {
      "title": "iPhone 15 Pro",
      "price": 999.99,
      "quantity": 1,
      "image": "https://example.com/iphone15.jpg",
      "product": "64f8a1b2c3d4e5f6a7b8c9d0"
    }
  ],
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "paymentMethod": "credit_card"
}
```

## How Authentication Works

I used JWT tokens to handle user login. Here's how it works:

1. **Sign up or log in** - you get a special token
2. **Use that token** in the Authorization header for protected routes
3. **Format**: `Authorization: Bearer <your_token>`
4. **Tokens expire** after 24 hours for security

## Security Stuff I Added

- **Password hashing** - passwords are encrypted before storing
- **JWT tokens** - secure way to keep users logged in
- **Input validation** - checks that data is correct before processing
- **Error handling** - gives helpful error messages
- **CORS** - allows the frontend to talk to the backend

## Testing the API

You can test these endpoints with:
- **Postman** - popular API testing tool
- **Thunder Client** - VS Code extension
- **cURL** - command line tool
- **Browser** - for simple GET requests

## Environment Variables

Here are the settings you need to configure:

| Variable | What it does | Default |
|----------|-------------|---------|
| `PORT` | Which port the server runs on | 5000 |
| `MONGO_URI` | Where to connect to MongoDB | `mongodb://localhost:27017/shoppeglobe` |
| `JWT_SECRET` | Secret key for tokens (required) | - |
| `NODE_ENV` | Development or production mode | development |

## Want to Contribute?

If you want to help improve this project:

1. Fork the repository
2. Create a new branch for your feature
3. Make your changes
4. Submit a pull request

## License

This project uses the MIT License - feel free to use it however you want!

## About Me

I'm a developer learning full-stack development. This project helped me understand how to build a complete web application from frontend to backend.

## Thanks

Big thanks to:
- Material-UI for the nice-looking components
- MongoDB for the database
- Express.js community for the great framework
- React team for the amazing frontend library

---

⭐ **If you found this helpful, consider giving it a star!**
