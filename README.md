# 🛒 Grocery Store Management System

## 📊 Project Overview

Full-stack Point of Sale (POS) and inventory management system for grocery stores, complete with an AI-powered development team.

### 🎯 Features

- **Point of Sale (POS)** - Complete sales system with cart management and receipt printing
- **Product Management** - Full CRUD operations for products with barcode support
- **Inventory Tracking** - Real-time stock monitoring with low stock alerts
- **Sales Reports** - Daily, weekly, and monthly sales analytics with charts
- **Tailscale Integration** - Secure remote access via Tailscale proxy
- **AI-Powered Development** - Built by an AI team of 10 specialized agents

---

## 🚀 Quick Start with Docker

### Prerequisites
- Docker and Docker Compose installed
- Git (for cloning the repository)
- 2GB minimum RAM
- 20GB minimum disk space

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd grocery-store

# Configure environment variables
cp .env.example .env.production
# Edit .env.production with your values

# Start the application
./scripts/start.sh

# Access the application
# Frontend: http://localhost
# Backend:  http://localhost:5000
```

### With Tailscale

The frontend is configured with Tailscale proxy for secure remote access:

```bash
# Ensure Tailscale is running
tailscale up

# Start the application
./scripts/start.sh

# Access via Tailscale
# URL will be available in your Tailscale dashboard
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│         Frontend (Nginx + React)            │
│         Port: 80 + Tailscale Proxy         │
├─────────────────────────────────────────────┤
│         Backend API (Express + Node.js)     │
│         Port: 5000                          │
├─────────────────────────────────────────────┤
│         PostgreSQL Database                 │
│         Port: 5432                          │
└─────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Backend
- **Node.js 18** + Express
- **PostgreSQL 15** - Database
- **JWT** - Authentication
- **Helmet** - Security Headers
- **Rate Limiting** - DDoS Protection

### Frontend
- **React 18** + Vite
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI Components
- **React Query** - Data Fetching
- **Zustand** - State Management
- **Recharts** - Charts & Analytics
- **Nginx** - Web Server

---

## 📂 Project Structure

```
grocery-store/
├── backend/              # Express API
│   ├── src/
│   │   ├── app.js       # Application entry point
│   │   ├── config/      # Database configuration
│   │   ├── controllers/  # Request handlers
│   │   ├── routes/      # API routes
│   │   └── ...
│   ├── package.json
│   ├── Dockerfile
│   └── .env
│
├── frontend/             # React Application
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Route pages
│   │   ├── services/    # API services
│   │   └── ...
│   ├── package.json
│   ├── Dockerfile
│   └── nginx.conf
│
├── database/            # Database scripts
│   └── 001_init.sql
│
├── scripts/             # Deployment scripts
│   ├── start.sh        # Start all services
│   ├── stop.sh         # Stop all services
│   ├── restart.sh      # Restart services
│   ├── backup.sh       # Database backup
│   ├── restore.sh      # Database restore
│   ├── health-check.sh # Service health check
│   ├── logs.sh         # View logs
│   └── update.sh       # Update and rebuild
│
├── docker-compose.yml           # Basic configuration
├── docker-compose.prod.yml     # Production configuration
├── docker-compose.dev.yml      # Development configuration
├── .env.production             # Production environment variables
└── .env.example                # Environment template
```

---

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm run test
```

### Frontend Tests

```bash
cd frontend
npm run test
```

### E2E Tests

```bash
npm run test:e2e
```

---

## 🔧 Development

### Start Development Environment

```bash
# Start development services (hot reload)
docker-compose -f docker-compose.dev.yml up -d

# Access development environment
# Frontend: http://localhost:3000
# Backend:  http://localhost:5001
```

### Access Database

```bash
# Connect to PostgreSQL
docker-compose exec -it postgres psql -U postgres grocery

# Or using PostgreSQL client
psql -h localhost -U postgres -d grocery
```

---

## 📊 Monitoring

### View Logs

```bash
# View all logs
./scripts/logs.sh

# View specific service logs
./scripts/logs.sh frontend
./scripts/logs.sh backend
./scripts/logs.sh postgres
```

### Health Check

```bash
# Check all services health
./scripts/health-check.sh
```

---

## 🗄️ Database Management

### Backup Database

```bash
# Create backup
./scripts/backup.sh
```

Backups are stored in `./backups/` directory with timestamp.

### Restore Database

```bash
# Restore from backup
./scripts/restore.sh backups/grocery_backup_YYYYMMDD_HHMMSS.sql.gz
```

---

## 🚀 Deployment

### Production Deployment

```bash
# Update .env.production
cp .env.example .env.production
# Edit values

# Start production services
./scripts/start.sh
```

### Update Application

```bash
# Update and rebuild
./scripts/update.sh
```

### Production URL

The application is accessible at:
- **Frontend:** `http://<your-server>` or via Tailscale
- **Backend API:** `http://<your-server>/api`

### Tailscale Integration

The frontend container is configured with Tailscale proxy for secure remote access:

```yaml
labels:
  - tsdproxy.enable=true
  - tsdproxy.name=grocery-pos
  - tsdproxy.container_port=80
  - tsdproxy.funnel=true
```

After starting the application:
1. Go to your Tailscale dashboard
2. Access the application via `grocery-pos` service

---

## 🔒 Security Features

- ✅ SQL Injection Prevention (Prepared Statements)
- ✅ XSS Protection (Input Validation)
- ✅ CORS Configuration
- ✅ Rate Limiting (100 req/15min)
- ✅ Security Headers (Helmet.js)
- ✅ JWT Authentication (Ready for multi-user)
- ✅ Tailscale Secure Tunneling

---

## 📈 API Endpoints

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get single order
- `POST /api/orders` - Create order (complete sale)

### Inventory
- `GET /api/inventory` - Get inventory status
- `GET /api/inventory/low-stock` - Get low stock products
- `GET /api/inventory/expiring` - Get expiring products
- `PUT /api/inventory/:id` - Update stock

### Reports
- `GET /api/reports/daily` - Daily sales report
- `GET /api/reports/range` - Date range report

---

## 🤝 AI-Powered Development

This system was built by an AI team of 10 specialized agents:

| Agent | Role | Contribution |
|-------|------|--------------|
| 🎯 منسق (coordinateur) | Team Coordinator | Planning & Coordination |
| 🏗️ مصمم-معماري (concepteur) | Architect | System Design & Architecture |
| 🎨 مصمم-UX (designer) | UX Designer | Wireframes & UI Design |
| ⚙️ مطور-واجهة-خلفية | Backend Developer | API & Business Logic |
| 💻 مطور-واجهات | Frontend Developer | React UI & Components |
| 🗃️ مطور-قاعدة-بيانات | Database Developer | PostgreSQL Schema |
| 🔒 أمن-شبكات | Security Agent | OWASP Review & Hardening |
| ✅ اختبار-جودة | QA | Testing & Quality Assurance |
| ✓ مدقق-المخرجات | Validator | Requirements Verification |
| 🚀 نشر-وتشغيل | DevOps | Docker & Deployment |

Read more about the AI team in `/workspace/agents/فريق-البرمجيات/`

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🧩 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📞 Support

For support and questions:
- Email: support@grocery-store.ai
- Issues: GitHub Issues
- Documentation: `/workspace/grocery-store/docs/`

---

**Built with ❤️ by AI Team "فريق البرمجيات"**
