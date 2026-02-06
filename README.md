# Fullstack Blog Application Setup Guide

A modern blog application built with React (Vite), Tailwind CSS, Express, Prisma ORM, and Supabase PostgreSQL.

## 🏗️ Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL (Supabase)
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **State Management**: React Context API

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Supabase account (free tier works)
- Git (optional)

## 🚀 Step-by-Step Setup

### Step 1: Supabase Database Setup

1. **Create a Supabase Project**
   - Go to https://supabase.com
   - Click "New Project"
   - Choose an organization and set project name
   - Set a strong database password (save it!)
   - Select a region close to you
   - Wait for the project to be created (~2 minutes)

2. **Get Your Database Credentials**
   - Go to Project Settings → Database
   - Find the "Connection string" section
   - You'll need TWO connection strings:
     
     **Direct Connection** (for migrations):
     ```
     postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres
     ```
     
     **Pooled Connection** (for application):
     ```
     postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true
     ```

### Step 2: Backend Setup

1. **Navigate to the backend directory**
   ```bash
   cd blog-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   
   Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your actual values:
   ```env
   # Replace these with your actual Supabase credentials
   DATABASE_URL="postgresql://postgres.YOUR_PROJECT_REF:YOUR_PASSWORD@YOUR_REGION.pooler.supabase.com:6543/postgres?pgbouncer=true"
   DIRECT_URL="postgresql://postgres.YOUR_PROJECT_REF:YOUR_PASSWORD@YOUR_REGION.supabase.com:5432/postgres"
   
   # Generate a secure random string for JWT
   JWT_SECRET="your-super-secret-random-string-here-min-32-chars"
   JWT_EXPIRES_IN="7d"
   
   # Frontend URL
   FRONTEND_URL="http://localhost:5173"
   ```

   **Generate a secure JWT secret:**
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. **Generate Prisma Client**
   ```bash
   npm run prisma:generate
   ```

5. **Run Database Migrations**
   ```bash
   npm run prisma:migrate
   ```
   
   When prompted for a migration name, enter: `init`

6. **Verify Database Setup**
   ```bash
   npm run prisma:studio
   ```
   This opens Prisma Studio at http://localhost:5555 where you can view your database tables.

7. **Start the Backend Server**
   ```bash
   npm run dev
   ```
   
   Server should start at http://localhost:3000
   
   You should see:
   ```
   🚀 Server running on http://localhost:3000
   📝 API available at http://localhost:3000/api
   ```

### Step 3: Frontend Setup

1. **Open a new terminal and navigate to frontend**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   
   Create a `.env` file:
   ```bash
   cp .env.example .env
   ```
   
   The default should work:
   ```env
   VITE_API_URL=http://localhost:3000/api
   ```

4. **Start the Development Server**
   ```bash
   npm run dev
   ```
   
   Frontend should start at http://localhost:5173

### Step 4: Row Level Security (Optional)

⚠️ **Important**: The provided RLS policies are for reference only. Since we're using custom JWT authentication (not Supabase Auth), RLS won't work out of the box.

**Two Options:**

**Option 1: Disable RLS (Recommended for this setup)**

In Supabase SQL Editor, run:
```sql
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE posts DISABLE ROW LEVEL SECURITY;
```

Your backend API handles all authorization logic.

**Option 2: Implement Custom RLS with JWT**

If you want to use RLS with your custom JWT:
1. Create a Supabase Edge Function to validate your JWT
2. Set custom claims using PostgreSQL's `set_config()`
3. Update RLS policies to use those claims

For this guide, we recommend Option 1.

## 🧪 Testing the Application

### 1. Test Backend API

**Health Check:**
```bash
curl http://localhost:3000/api/health
```

**Register a User:**
```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "username": "testuser"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

Save the returned `token` for the next requests.

**Create a Post:**
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "My First Post",
    "content": "This is the content of my first blog post!",
    "published": true
  }'
```

**Get All Posts:**
```bash
curl http://localhost:3000/api/posts
```

### 2. Test Frontend Application

1. Open http://localhost:5173 in your browser
2. Click "Sign Up" and create an account
3. After registration, you'll be logged in automatically
4. Click "Create Post" in the navbar
5. Write a post and publish it
6. View your post on the home page
7. Test logout and login functionality

## 📁 Project Structure

```
blog-app/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── index.ts               # Express server entry point
│   ├── lib/
│   │   ├── prisma.ts         # Prisma client initialization
│   │   └── jwt.ts            # JWT utilities
│   ├── middleware/
│   │   └── auth.ts           # Authentication middleware
│   └── routes/
│       ├── auth.ts           # Authentication routes
│       └── posts.ts          # Post CRUD routes
├── .env.example              # Environment variables template
├── package.json
└── tsconfig.json

frontend/
├── src/
│   ├── components/
│   │   └── Navbar.tsx        # Navigation component
│   ├── contexts/
│   │   └── AuthContext.tsx   # Authentication context
│   ├── lib/
│   │   └── api.ts            # API client
│   ├── pages/
│   │   ├── Home.tsx          # Home/Feed page
│   │   ├── Login.tsx         # Login page
│   │   ├── Register.tsx      # Registration page
│   │   └── CreatePost.tsx    # Create post page
│   ├── App.tsx               # Main app component
│   ├── main.tsx              # Entry point
│   └── index.css             # Global styles
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.ts
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login and get JWT token

### Posts
- `GET /api/posts` - Get all published posts
- `GET /api/posts/:id` - Get a single post
- `POST /api/posts` - Create a new post (requires auth)
- `PUT /api/posts/:id` - Update a post (requires auth & ownership)
- `DELETE /api/posts/:id` - Delete a post (requires auth & ownership)

## 🔐 Authentication Flow

1. User registers or logs in
2. Backend validates credentials and returns JWT token
3. Frontend stores token in localStorage
4. For protected routes, token is sent in Authorization header
5. Backend middleware verifies token and attaches user info to request

## 🐛 Common Issues & Solutions

### Issue: Prisma migration fails

**Solution:**
- Verify your `DIRECT_URL` is correct (should be port 5432, NOT 6543)
- Check your Supabase password is correct
- Ensure your IP is allowed in Supabase (Project Settings → Database → Connection pooler)

### Issue: JWT verification fails

**Solution:**
- Ensure `JWT_SECRET` is the same between restarts
- Token format should be `Bearer <token>` in Authorization header
- Check token hasn't expired (default 7 days)

### Issue: CORS errors

**Solution:**
- Verify `FRONTEND_URL` in backend `.env` matches your frontend URL
- Check both servers are running
- Clear browser cache and cookies

### Issue: "Module not found" errors

**Solution:**
```bash
# Backend
cd blog-app
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## 📝 Database Schema

### Users Table
```typescript
{
  id: string (UUID)
  email: string (unique)
  password_hash: string
  username: string (unique)
  created_at: DateTime
  posts: Post[]
}
```

### Posts Table
```typescript
{
  id: string (UUID)
  title: string
  content: string
  published: boolean
  author_id: string (FK to User)
  author: User
  created_at: DateTime
  updated_at: DateTime
}
```

## 🚢 Production Deployment

### Backend (Recommended: Railway, Render, or Fly.io)

1. Push code to GitHub
2. Connect repository to hosting platform
3. Set environment variables
4. Platform will auto-build and deploy

### Frontend (Recommended: Vercel or Netlify)

1. Push code to GitHub
2. Connect repository to Vercel/Netlify
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Set environment variable: `VITE_API_URL=https://your-backend-url.com/api`

## 🎯 Next Steps & Enhancements

- [ ] Add rich text editor (TipTap, Quill)
- [ ] Implement post comments
- [ ] Add user profiles
- [ ] Image upload for posts
- [ ] Post categories/tags
- [ ] Search functionality
- [ ] Pagination
- [ ] Email verification
- [ ] Password reset flow
- [ ] Social media sharing
- [ ] Dark mode

## 📚 Learn More

- [Prisma Documentation](https://www.prisma.io/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Express.js](https://expressjs.com)

## 🤝 Support

If you encounter issues:
1. Check the Common Issues section above
2. Review Supabase logs (Project → Logs)
3. Check browser console and terminal for errors
4. Verify all environment variables are set correctly

Happy coding! 🎉
