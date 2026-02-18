# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
COPY package-lock.json ./
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage - Use Nginx for serving static files
FROM nginx:alpine

# Install bash for health checks
RUN apk add --no-cache bash

# Copy built assets from builder to Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD bash -c 'wget --quiet --tries=1 --spider http://localhost:80 || exit 1'

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
