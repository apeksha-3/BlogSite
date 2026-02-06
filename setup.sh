#!/bin/bash

# Fullstack Blog App - Quick Setup Script
# This script helps you set up the development environment quickly

set -e  # Exit on any error

echo "================================"
echo "Blog App - Quick Setup"
echo "================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js v18 or higher.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Node.js found: $(node --version)${NC}"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ npm found: $(npm --version)${NC}"
echo ""

# Setup Backend
echo -e "${YELLOW}📦 Setting up Backend...${NC}"
echo ""

# Install backend dependencies
echo "Installing backend dependencies..."
npm install

# Check if .env exists
if [ ! -f .env ]; then
    echo ""
    echo -e "${YELLOW}⚠️  .env file not found. Creating from .env.example...${NC}"
    cp .env.example .env
    echo -e "${RED}⚠️  IMPORTANT: Edit .env file with your Supabase credentials!${NC}"
    echo ""
    echo "You need to:"
    echo "1. Go to https://supabase.com and create a project"
    echo "2. Get your DATABASE_URL and DIRECT_URL from Project Settings → Database"
    echo "3. Generate a JWT_SECRET using: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
    echo "4. Update the .env file with these values"
    echo ""
    read -p "Press Enter after updating .env file..."
fi

echo ""
echo "Generating Prisma Client..."
npm run prisma:generate

echo ""
echo -e "${YELLOW}Do you want to run database migrations now?${NC}"
echo "(Make sure you've configured your .env with Supabase credentials)"
read -p "Run migrations? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Running migrations..."
    npm run prisma:migrate
    echo -e "${GREEN}✓ Migrations completed${NC}"
else
    echo -e "${YELLOW}⚠️  Skipped migrations. Run 'npm run prisma:migrate' later.${NC}"
fi

echo ""
echo -e "${GREEN}✓ Backend setup complete!${NC}"
echo ""

# Setup Frontend
echo -e "${YELLOW}📦 Setting up Frontend...${NC}"
cd frontend

echo "Installing frontend dependencies..."
npm install

if [ ! -f .env ]; then
    echo "Creating frontend .env file..."
    cp .env.example .env
fi

echo ""
echo -e "${GREEN}✓ Frontend setup complete!${NC}"
echo ""

cd ..

# Summary
echo "================================"
echo -e "${GREEN}✅ Setup Complete!${NC}"
echo "================================"
echo ""
echo "To start the application:"
echo ""
echo "1. Start the backend (in one terminal):"
echo "   cd blog-app"
echo "   npm run dev"
echo ""
echo "2. Start the frontend (in another terminal):"
echo "   cd blog-app/frontend"
echo "   npm run dev"
echo ""
echo "Then open http://localhost:5173 in your browser"
echo ""
echo "📖 For detailed setup instructions, see README.md"
echo ""
