# Paint by Numbers - Full Stack Application

A comprehensive web application for managing paint-by-numbers hobby with digital color codes and user-friendly features.

## 🎨 Features

### 1. **Authentication**
- User registration and login
- JWT access + refresh tokens
- Token rotation for security
- Protected routes
- User profile management

### 2. **Painting Management**
- Create, read, update, delete paintings
- Upload cover images
- Track completion progress
- Add paintings to favorites
- Organize paintings into pages

### 3. **Digital Color Codes**
- Assign color codes to pages
- Edit marker numbers (Touch, Copic, Ohuhu, etc.)
- Save and manage color codes
- Print color codes
- Export to PDF/PNG

### 4. **Favorites System**
- Add paintings to favorites
- Quick access to favorite paintings
- Manage favorite collections

## 📦 Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File uploading
- **Sharp** - Image optimization
- **Express Validator** - Input validation

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Redux Toolkit** - State management
- **Material UI (MUI)** - Component library
- **React Router** - Navigation
- **Axios** - HTTP client

## 🚀 Getting Started

### Backend Setup

1. **Install dependencies**
```bash
cd backend
npm install
```

2. **Create .env file**
```bash
cp .env.example .env
```

3. **Configure environment variables**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/paint-by-numbers
JWT_SECRET=your_jwt_secret_key_here
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key_here
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
NODE_ENV=development
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
```

4. **Start MongoDB** (ensure it's running)
```bash
mongod
```

5. **Start the backend server**
```bash
npm run dev
```

Server will run on `http://localhost:5000`

### Frontend Setup

1. **Install dependencies**
```bash
cd frontend
npm install
```

2. **Create .env file**
```bash
cp .env.example .env
```

3. **Configure environment variables**
```env
REACT_APP_API_URL=http://localhost:5000/api
```

4. **Start the development server**
```bash
npm start
```

Application will run on `http://localhost:3000`

## 📁 Project Structure

### Backend
```
b
### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/:id` - Get user by ID

### Paintings
- `GET /api/paintings` - Get all paintings
- `POST /api/paintings` - Create painting
- `GET /api/paintings/:id` - Get painting by ID
- `PUT /api/paintings/:id` - Update painting
- `DELETE /api/paintings/:id` - Delete painting

### Pages
- `GET /api/pages/painting/:paintingId` - Get pages for painting
- `POST /api/pages` - Create page
- `GET /api/pages/:id` - Get page by ID
- `PUT /api/pages/:id` - Update page
- `DELETE /api/pages/:id` - Delete page

### Color Codes
- `GET /api/color-codes/page/:pageId` - Get color codes for page
- `POST /api/color-codes` - Create color code
- `PUT /api/color-codes/:id` - Update color code
- `DELETE /api/color-codes/:id` - Delete color code

### Favorites
- `GET /api/favorites` - Get favorite paintings
- `POST /api/favorites/:paintingId` - Add to favorites
- `DELETE /api/favorites/:paintingId` - Remove from favorites

## 🎯 Redux State Structure

```typescript
{
  auth: {
    token: string | null
    refreshToken: string | null
    user: User | null
    isAuthenticated: boolean
    isLoading: boolean
    error: string | null
  }
  user: {
    user: User | null
    isLoading: boolean
    error: string | null
  }
  paintings: {
    paintings: Painting[]
    currentPainting: Painting | null
    isLoading: boolean
    error: string | null
  }
  pages: {
    pages: Page[]
    currentPage: Page | null
    isLoading: boolean
    error: string | null
  }
  colorCodes: {
    colorCodes: ColorCode[]
    currentColorCode: ColorCode | null
    isLoading: boolean
    error: string | null
  }
  favorites: {
    favorites: Painting[]
    isLoading: boolean
    error: string | null
  }
}
```

## 📝 Usage Examples

### 1. User Registration
```typescript
const signup = async () => {
  const result = await dispatch(register({
    username: 'user123',
    email: 'user@example.com',
    password: 'password123'
  }));
};
```

### 2. Create Painting
```typescript
const createNewPainting = async () => {
  const formData = new FormData();
  formData.append('title', 'My Painting');
  formData.append('description', 'Beautiful painting');
  formData.append('coverImage', file);

  await dispatch(createPainting(formData));
};
```

### 3. Fetch Paintings
```typescript
useEffect(() => {
  dispatch(fetchPaintings());
}, [dispatch]);
```

## 🚀 Building for Production

### Backend
```bash
cd backend
npm install --production
NODE_ENV=production npm start
```

### Frontend
```bash
cd frontend
npm run build
```

Build files will be in `frontend/build/` directory.

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod`
- Check connection string in `.env`

### API Connection Errors
- Verify backend is running on port 5000
- Check `REACT_APP_API_URL` in frontend `.env`

### Token Expiration
- Refresh tokens are automatically handled by axios interceptor
- Check refresh token expiration settings

## 📄 License

MIT

## 👤 Author

Created for paint-by-numbers hobby enthusiasts

---

**Happy painting! 🎨**
