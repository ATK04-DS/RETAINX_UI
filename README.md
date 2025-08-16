# RetainX Dashboard

A comprehensive client and advisor retention analytics dashboard with real-time data visualization and risk assessment.

## 🎯 Overview

RetainX Dashboard is a full-stack web application that provides financial advisors and management teams with powerful insights into client retention patterns, advisor performance, and attrition risk factors. The application features dynamic data visualization, comprehensive API endpoints, and a modern, responsive user interface.

**Original Figma Design**: https://www.figma.com/proto/IJa5ooNdMj3YL309cP29kt/RetainX--Prototype-?page-id=0%3A1&node-id=1-18383&viewport=-4889%2C-3507%2C0.5&t=oo6BymE9IuSoDi44-8&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=1%3A18383&hide-ui=1

## 🚀 Features

### Dashboard Analytics
- **Real-time Metrics**: Total AUM, client counts, advisor performance
- **Risk Assessment**: Attrition scoring for clients and advisors
- **Interactive Charts**: Distribution analysis and performance visualization
- **Data Tables**: Sortable, filterable client and advisor listings

### API Capabilities
- **RESTful Endpoints**: Complete CRUD operations for all entities
- **Advanced Filtering**: Search, sort, and paginate large datasets
- **Performance Data**: Historical account performance tracking
- **Risk Analytics**: Automated attrition score calculations

### Database Features
- **Comprehensive Schema**: Clients, advisors, accounts, and performance data
- **Reference Numbers**: Unique identifiers for all entities
- **Relationship Mapping**: Full relational data model
- **Sample Data Generation**: Automated test data creation

## 🏗 Architecture

### Technology Stack
- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: FastAPI (Python), Pydantic, MySQL Connector
- **Database**: MySQL 8.0 with optimized indexes and views
- **Charts**: Recharts for data visualization
- **Styling**: Tailwind CSS with custom design system

### Project Structure
```
RetainX Analysis/
├── backend/                 # FastAPI backend server
│   ├── main.py             # API routes and business logic
│   └── requirements.txt    # Python dependencies
├── frontend/               # Next.js frontend application
│   ├── app/                # Next.js 14 app directory
│   │   ├── components/     # Reusable UI components
│   │   ├── lib/            # API client and utilities
│   │   └── types/          # TypeScript type definitions
│   ├── package.json        # Node.js dependencies
│   └── tailwind.config.js  # Tailwind configuration
├── database/               # Database setup and management
│   ├── schema.sql          # Complete database schema
│   └── sample_data.py      # Sample data generation
├── docs/                   # Documentation
│   └── SETUP.md           # Complete setup instructions
└── design-analysis/       # Original Figma analysis files
```

## 📊 Data Model

### Core Entities
- **Advisors**: Financial advisors with attrition scores and AUM totals
- **Clients**: Individual/corporate clients with risk assessments
- **Accounts**: Individual accounts with AUM and performance tracking
- **Performance**: Historical performance data and benchmarks

### Key Metrics
- **Attrition Scores**: 0-1 scale risk assessment for clients and advisors
- **AUM Tracking**: Assets Under Management at account, client, and advisor levels
- **Performance Analytics**: Return rates vs. benchmarks over time
- **Risk Categorization**: Low/Medium/High risk classifications

## 🛠 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 18+
- MySQL 8.0+

### 1. Database Setup
```bash
# Create database and user
mysql -u root -p
CREATE DATABASE retainx_dashboard;
CREATE USER 'retainx_user'@'localhost' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON retainx_dashboard.* TO 'retainx_user'@'localhost';

# Import schema
mysql -u retainx_user -p retainx_dashboard < database/schema.sql

# Generate sample data
cd database && python sample_data.py
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

### 3. Frontend Setup
```bash
cd frontend
npm install
echo "NEXT_PUBLIC_API_BASE_URL=http://localhost:8000" > .env.local
npm run dev
```

### 4. Access Dashboard
- **Dashboard**: http://localhost:3000
- **API Documentation**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000

## 📚 Documentation

- **[Complete Setup Guide](docs/SETUP.md)**: Detailed installation instructions
- **[API Documentation](http://localhost:8000/docs)**: Interactive API documentation (when running)
- **[Component Library](design-analysis/component-library.md)**: UI component documentation
- **[Implementation Guide](design-analysis/implementation_guide.md)**: Technical implementation details

## 🎨 Design System

### Color Palette
- **Primary**: Blue (#3b82f6) - Main brand color
- **Success**: Green (#22c55e) - Low risk, positive metrics
- **Warning**: Orange (#f59e0b) - Medium risk alerts
- **Danger**: Red (#ef4444) - High risk, critical alerts

### Components
- **Metric Cards**: Key performance indicators
- **Data Tables**: Sortable, filterable data display
- **Charts**: Interactive visualizations using Recharts
- **Risk Badges**: Color-coded risk level indicators

## 🔌 API Endpoints

### Core Data
- `GET /api/dashboard/metrics` - Overall dashboard metrics
- `GET /api/advisors` - Advisor listings with filtering
- `GET /api/clients` - Client data with risk scores
- `GET /api/accounts` - Account details and AUM data
- `GET /api/high-risk-clients` - High-risk client identification

### Analytics
- `GET /api/attrition/distribution` - Risk distribution analysis
- `GET /api/aum/by-advisor` - Top advisors by AUM
- `GET /api/performance/{account_id}` - Account performance history

## 🔧 Development

### Database Changes
```bash
# Modify schema.sql then re-import
mysql -u retainx_user -p retainx_dashboard < database/schema.sql
python database/sample_data.py  # Regenerate data if needed
```

### Backend Development
```bash
cd backend
# FastAPI auto-reloads on file changes
python main.py
```

### Frontend Development
```bash
cd frontend
# Next.js auto-refreshes on changes
npm run dev
```

## 🚀 Production Deployment

### Recommended Stack
- **Database**: AWS RDS MySQL or Google Cloud SQL
- **Backend**: Docker container with Gunicorn + Nginx
- **Frontend**: Vercel, Netlify, or static hosting with CDN
- **Monitoring**: Application performance monitoring and logging

### Environment Variables
```bash
# Backend (.env)
DB_HOST=your-mysql-host
DB_USER=your-mysql-user  
DB_PASSWORD=your-mysql-password
DB_NAME=retainx_dashboard

# Frontend (.env.local)
NEXT_PUBLIC_API_BASE_URL=https://your-api-domain.com
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Figma design inspiration for dashboard layout and components
- FastAPI for providing excellent API framework with automatic documentation
- Next.js team for the modern React framework
- Recharts for beautiful, customizable data visualization components
