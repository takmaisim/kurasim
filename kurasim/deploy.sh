#!/bin/bash

# KuraSim Deployment Script for Linux VPS
# Usage: ./deploy.sh [environment]

set -e

ENVIRONMENT=${1:-production}
PROJECT_NAME="kurasim"
COMPOSE_FILE="docker-compose.yml"
BACKUP_DIR="/backup/kurasim"

echo "🚀 Starting KuraSim deployment for $ENVIRONMENT environment..."

# Load environment variables
if [ -f .env ]; then
    echo "📁 Loading environment variables from .env file..."
    export $(cat .env | grep -v '^#' | xargs)
else
    echo "❌ .env file not found. Please create one from .env.example"
    exit 1
fi

# Create backup directory
echo "📦 Creating backup directory..."
sudo mkdir -p $BACKUP_DIR

# Backup MongoDB data
echo "💾 Backing up MongoDB data..."
sudo docker exec ${PROJECT_NAME}_mongodb mongodump --uri="mongodb://admin:${MONGO_INITDB_ROOT_PASSWORD}@localhost:27017/kurasim?authSource=admin" --out=/tmp/backup
sudo docker cp ${PROJECT_NAME}_mongodb:/tmp/backup $BACKUP_DIR/backup_$(date +%Y%m%d_%H%M%S)

# Pull latest changes
echo "⬇️ Pulling latest code changes..."
git pull origin main

# Stop existing services
echo "🛑 Stopping existing services..."
sudo docker-compose -f $COMPOSE_FILE down

# Clean up unused images and containers
echo "🧹 Cleaning up unused Docker resources..."
sudo docker system prune -f

# Build and start services
echo "🔨 Building and starting services..."
sudo docker-compose -f $COMPOSE_FILE up -d --build

# Wait for services to be healthy
echo "⏳ Waiting for services to be healthy..."
sleep 30

# Run database migrations and seed admin user
echo "🗃️ Setting up database..."
sudo docker exec ${PROJECT_NAME}_backend npm run seed:admin

# Run tests
echo "🧪 Running tests..."
sudo docker exec ${PROJECT_NAME}_backend npm test

# Check service status
echo "🔍 Checking service status..."
sudo docker-compose -f $COMPOSE_FILE ps

# Print deployment information
echo "✅ Deployment completed successfully!"
echo ""
echo "📊 Service Status:"
echo "   Backend API: http://localhost:5000"
echo "   Web Frontend: http://localhost:3000"
echo "   MongoDB: localhost:27017"
echo ""
echo "🔧 Useful Commands:"
echo "   View logs: sudo docker-compose logs -f"
echo "   Stop services: sudo docker-compose down"
echo "   Update deployment: ./deploy.sh"
echo ""
echo "📝 Next steps:"
echo "   1. Configure your domain and SSL certificates"
echo "   2. Set up monitoring and logging"
echo "   3. Configure backup automation"

# Health check
echo "🏥 Performing health check..."
curl -f http://localhost:5000/health || echo "❌ Backend health check failed"
curl -f http://localhost:3000 || echo "❌ Frontend health check failed"

echo "🎉 KuraSim deployment completed!"