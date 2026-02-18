# 🚀 Deployment Guide

## Table of Contents
- [Prerequisites](#prerequisites)
- [Quick Deployment](#quick-deployment)
- [Production Deployment](#production-deployment)
- [Tailscale Integration](#tailscale-integration)
- [Monitoring & Logging](#monitoring--logging)
- [Backup & Restore](#backup--restore)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
- Docker Engine 20.10+
- Docker Compose 2.0+
- 2GB RAM minimum
- 20GB disk space minimum
- Git (for cloning repository)

### Required Knowledge
- Basic Docker usage
- Basic PostgreSQL commands
- Basic networking concepts

---

## Quick Deployment

### 1. Clone Repository

```bash
git clone <repository-url>
cd grocery-store
```

### 2. Configure Environment

```bash
# Copy environment template
cp .env.example .env.production

# Edit with your values
nano .env.production
```

**Required Changes:**
- `POSTGRES_PASSWORD` - Set strong password
- `JWT_SECRET` - Set secret key (min 32 characters)
- `POSTGRES_USER` - Set database user (optional)

### 3. Start Application

```bash
# Run deployment script
./scripts/start.sh
```

This will:
- Build Docker images
- Start PostgreSQL database
- Run database initialization scripts
- Start backend API
- Start frontend with Nginx

### 4. Access Application

Once deployment completes:
- **Frontend:** `http://localhost`
- **Backend API:** `http://localhost:5000`

### 5. Verify Deployment

```bash
# Run health check
./scripts/health-check.sh
```

Expected output:
```
PostgreSQL: ✅ Healthy
Backend API: ✅ Healthy
Frontend: ✅ Healthy
```

---

## Production Deployment

### Step 1: Server Setup

#### Hardware Requirements
- CPU: 2+ cores
- RAM: 4GB+ recommended
- Storage: 20GB+ with backups
- Network: 1Gbps+

#### Software Setup

```bash
# Install Docker (Ubuntu/Debian)
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Git
sudo apt-get update
sudo apt-get install -y git
```

### Step 2: Clone & Configure

```bash
# Clone repository
git clone <repository-url>
cd grocery-store

# Configure production environment
cp .env.example .env.production
nano .env.production
```

**Production Configuration:**

```bash
# .env.production
POSTGRES_USER=admin_user
POSTGRES_PASSWORD=<STRONG_RANDOM_PASSWORD>
POSTGRES_DB=grocery_store

BACKEND_PORT=5000
FRONTEND_PORT=80
NODE_ENV=production

JWT_SECRET=<SUPER_SECRET_MIN_32_CHARS>

# Tailscale (Optional)
TS_TAILSCALE_NAME=grocery-prod
```

### Step 3: Deploy Application

```bash
# Run deployment
./scripts/start.sh
```

### Step 4: Configure Firewall

```bash
# Allow HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 8080/tcp
sudo ufw allow 443/tcp

# Allow Tailscale (if using)
sudo ufw allow 41641/udp

# Enable UFW
sudo ufw enable
```

### Step 5: SSL/HTTPS (Recommended)

#### Option 1: Use Tailscale (Recommended)

Tailscale provides encrypted tunnels without SSL setup:
```bash
# Install Tailscale
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

Access via Tailscale: `https://<tsdproxy.name>.tailscale.net`

#### Option 2: Use Nginx Reverse Proxy

```bash
# Install Certbot for Let's Encrypt
sudo apt-get install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com
```

---

## Tailscale Integration

### What is Tailscale?

Tailscale is a zero-config VPN that provides secure, encrypted tunnels to your devices.

### Configuration

The frontend container is pre-configured with Tailscale proxy:

```yaml
frontend:
  labels:
    - tsdproxy.enable=true
    - tsdproxy.name=grocery-pos-prod
    - tsdproxy.container_port=80
    - tsdproxy.funnel=true
```

### Setup Steps

#### 1. Install Tailscale on Server

```bash
# Add Tailscale and authenticate
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

#### 2. Start Application

```bash
./scripts/start.sh
```

#### 3. Access Application

Go to your [Tailscale Dashboard](https://login.tailscale.com/admin/machines):
- Find the machine named `grocery-pos-prod`
- Click the Tailscale icon to access
- Alternatively, use: `https://grocery-pos-prod.tailscale.net`

### Benefits

- ✅ Secure HTTPS without SSL setup
- ✅ Remote access from anywhere
- ✅ Encrypted end-to-end
- ✅ No firewall configuration needed
- ✅ Zero-config setup

---

## Monitoring & Logging

### View Logs

```bash
# View all logs
./scripts/logs.sh

# View specific service logs
./scripts/logs.sh frontend
./scripts/logs.sh backend
./scripts/logs.sh postgres
```

### Health Monitoring

```bash
# Run health check
./scripts/health-check.sh
```

### Metrics Collection (Optional)

For advanced monitoring, integrate with:
- **Prometheus + Grafana** (metrics collection)
- **ELK Stack** (log aggregation)
- **Uptime Robot** (external monitoring)

---

## Backup & Restore

### Automated Backups

Setup cron job for daily backups:

```bash
# Add to crontab
crontab -e

# Daily backup at 2 AM
0 2 * * * /path/to/grocery-store/scripts/backup.sh
```

### Manual Backup

```bash
# Create backup
./scripts/backup.sh
```

Backups are stored in `./backups/` with timestamp.

### Restore Database

```bash
# Restore from backup
./scripts/restore.sh backups/grocery_backup_YYYYMMDD_HHMMSS.sql.gz
```

### Backup Strategy

- **Daily backups** kept for 30 days
- **Backups stored locally** in `./backups/`
- **Backups compressed** with gzip
- **Old backupsautomatically deleted**

---

## Troubleshooting

### Common Issues

#### 1. Container fails to start

```bash
# View logs
docker-compose logs <service-name>

# Common solutions:
# - Check environment variables in .env.production
# - Verify Docker is running: systemctl status docker
# - Check disk space: df -h
```

#### 2. Database connection failed

```bash
# Check if PostgreSQL is running
docker-compose logs postgres

# Restart database
docker-compose restart postgres

# Check database
docker-compose exec -it postgres psql -U postgres
```

#### 3. Frontend can't reach Backend

```bash
# Check backend health
curl http://localhost:5000/health

# Check network
docker-compose ps

# Restart services
./scripts/restart.sh
```

#### 4. Tailscale not working

```bash
# Check Tailscale status
sudo tailscale status

# Restart Tailscale
sudo systemctl restart tailscaled

# Verify tsdproxy labels
docker-compose logs frontend
```

### Reset Entire System

```bash
# Stop and remove all containers
docker-compose down -v

# Remove Docker images
docker rmi grocery-store-frontend grocery-store-backend

# Start fresh
./scripts/start.sh
```

---

## Performance Optimization

### Database Optimization

```sql
-- Run OPTIMIZE on PostgreSQL database
VACUUM ANALYZE products;

-- Update statistics for query planner
ANALYZE;
```

### Caching Strategy

- Frontend: React Query with 5-minute stale time
- Static assets: Cached for 1 year
- API responses: Can add Redis for future caching

### Resource Limits

Adjust in `docker-compose.prod.yml`:

```yaml
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M
```

---

## Scaling Options

### Vertical Scaling

- Increase server resources (CPU, RAM)
- Adjust Docker resource limits

### Horizontal Scaling

- Use multiple instances with load balancer
- Use Docker Swarm or Kubernetes for orchestration
- Use external database cluster

### Database Scaling

- Add read replicas
- Use connection pooling
- Partitioning for large datasets

---

## Security Best Practices

1. **Never commit** `.env.production` to version control
2. **Use strong passwords** for database and JWT
3. **Keep Docker updated** to latest version
4. **Use HTTPS/Tailscale** for all traffic
5. **Regular backups** and test restore process
6. **Monitor logs** for suspicious activity
7. **Update dependencies** regularly

---

## Support & Maintenance

### Maintenance Tasks

- **Daily:** Monitor health and logs
- **Weekly:** Review backup status
- **Monthly:** Review storage usage
- **Quarterly:** Update dependencies
- **Annually:** Review security measures

### Rolling Updates

```bash
# Update application without downtime
./scripts/update.sh
```

---

## Disaster Recovery

### Recovery Plan

1. **Identify the issue** - Check logs and health status
2. **Assess damage** - Database corruption? Data loss?
3. **Restore from backup** - Use most recent backup
4. **Verify data integrity** - Check critical data
5. **Resume operations** - Restart services
6. **Investigate root cause** - Prevent recurrence

### Emergency Contacts

- Tech Support: support@grocery-store.ai
- Emergency: emergency@grocery-store.ai

---

## Next Steps

1. Complete initial deployment
2. Configure SSL or Tailscale
3. Set up automated backups
4. Configure monitoring
5. Test disaster recovery

---

**Happy Deployment! 🚀**
