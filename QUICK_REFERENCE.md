# Quick Reference Guide

## 🚀 Quick Start Commands

### Backend
```bash
cd blog-app
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

### Frontend
```bash
cd blog-app/frontend
npm install
npm run dev
```

## 📝 Essential Commands

### Prisma Commands
```bash
# Generate Prisma Client (after schema changes)
npm run prisma:generate

# Create and run migrations
npm run prisma:migrate

# Push schema changes without migrations (development)
npm run prisma:push

# Open Prisma Studio (GUI for database)
npm run prisma:studio
```

### Development
```bash
# Backend (runs on port 3000)
npm run dev

# Frontend (runs on port 5173)
cd frontend && npm run dev

# Build for production
npm run build
```

## 🔑 Environment Variables

### Backend (.env)
```env
_URL=DATABASE"postgresql://..."           # Pooled connection (port 6543)
DIRECT_URL="postgresql://..."             # Direct connection (port 5432)
JWT_SECRET="your-secret-key"              # Minimum 32 characters
JWT_EXPIRES_IN="7d"                       # Token expiration
FRONTEND_URL="http://localhost:5173"      # CORS configuration
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3000/api    # Backend API URL
```

## 📡 API Endpoints Reference

### Authentication
| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/api/auth/signup` | No | Register new user |
| POST | `/api/auth/login` | No | Login user |

**Signup Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "username": "johndoe"
}
```

**Login Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "johndoe",
    "created_at": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Posts
| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | `/api/posts` | No | Get all published posts |
| GET | `/api/posts/:id` | Optional | Get single post |
| POST | `/api/posts` | Yes | Create new post |
| PUT | `/api/posts/:id` | Yes | Update post (owner only) |
| DELETE | `/api/posts/:id` | Yes | Delete post (owner only) |

**Create Post Request:**
```json
{
  "title": "My Blog Post",
  "content": "This is the content...",
  "published": true
}
```

**Headers for authenticated requests:**
```
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

## 🗄️ Database Schema Quick Reference

### User Model
```typescript
id: string           // UUID, Primary Key
email: string        // Unique, required
password_hash: string // Hashed password
username: string     // Unique, required
created_at: DateTime // Auto-generated
posts: Post[]        // Relation to posts
```

### Post Model
```typescript
id: string           // UUID, Primary Key
title: string        // Required
content: string      // Text, required
published: boolean   // Default: false
author_id: string    // Foreign Key to User
author: User         // Relation to user
created_at: DateTime // Auto-generated
updated_at: DateTime // Auto-updated
```

## 🔐 Authentication Flow

1. **User Registration/Login**
   - Frontend sends credentials to `/api/auth/signup` or `/api/auth/login`
   - Backend validates, hashes password (for signup), and returns JWT token
   - Frontend stores token in localStorage

2. **Making Authenticated Requests**
   ```typescript
   fetch('/api/posts', {
     method: 'POST',
     headers: {
       'Authorization': `Bearer ${token}`,
       'Content-Type': 'application/json'
     },
     body: JSON.stringify({ title, content, published })
   })
   ```

3. **Token Verification**
   - Middleware extracts token from Authorization header
   - Verifies signature and expiration
   - Attaches user info to request object
   - Routes can access `req.user`

## 🎨 Frontend Components Structure

```
src/
├── components/
│   └── Navbar.tsx              # Navigation with auth state
├── contexts/
│   └── AuthContext.tsx         # Global auth state
├── lib/
│   └── api.ts                  # Centralized API calls
├── pages/
│   ├── Home.tsx                # Feed/listing of posts
│   ├── Login.tsx               # Login form
│   ├── Register.tsx            # Registration form
│   └── CreatePost.tsx          # Post creation form
└── App.tsx                     # Routing and layout
```

## 🛠️ Useful Snippets

### Add New Prisma Model
```prisma
model Comment {
  id         String   @id @default(uuid())
  content    String
  post_id    String
  author_id  String
  post       Post     @relation(fields: [post_id], references: [id])
  author     User     @relation(fields: [author_id], references: [id])
  created_at DateTime @default(now())
  
  @@map("comments")
}
```

Then run:
```bash
npm run prisma:migrate
npm run prisma:generate
```

### Add New API Route
```typescript
// src/routes/comments.ts
import express from 'express';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.post('/', authenticate, async (req, res) => {
  // Your logic here
});

export default router;
```

Register in `src/index.ts`:
```typescript
import commentsRoutes from './routes/comments';
app.use('/api/comments', commentsRoutes);
```

### Protected Frontend Route
```typescript
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function ProtectedPage() {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  return <div>Protected Content</div>;
}
```

## 🐛 Debugging Tips

### Check Backend Logs
```bash
# Backend console will show:
# - API requests
# - Prisma queries (in development)
# - Errors with stack traces
```

### Check Database Content
```bash
npm run prisma:studio
# Opens GUI at http://localhost:5555
```

### Test API with curl
```bash
# Health check
curl http://localhost:3000/api/health

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get posts
curl http://localhost:3000/api/posts
```

### Common Error Solutions

**"PrismaClient is not configured"**
→ Run `npm run prisma:generate`

**"Can't reach database server"**
→ Check DATABASE_URL in .env
→ Verify Supabase project is running
→ Check your IP is allowed in Supabase

**"Invalid token"**
→ Token expired (default 7 days)
→ JWT_SECRET changed
→ Check Authorization header format: `Bearer <token>`

**CORS errors**
→ Verify FRONTEND_URL in backend .env
→ Check both servers are running

## 📚 Resources

- [Prisma Docs](https://www.prisma.io/docs)
- [Supabase Docs](https://supabase.com/docs)
- [React Router](https://reactrouter.com)
- [Tailwind CSS](https://tailwindcss.com)
- [JWT.io](https://jwt.io) - Decode/verify tokens

## 🎯 Testing Checklist

- [ ] Backend server runs without errors
- [ ] Frontend dev server starts
- [ ] Can register a new user
- [ ] Can login with credentials
- [ ] Can create a post
- [ ] Posts appear on home page
- [ ] Can logout
- [ ] Protected routes redirect to login
- [ ] Database visible in Prisma Studio
