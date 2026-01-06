## Sales Predictor ML Dashboard

This full-stack application provides real-time insights, predictive analytics, and interactive visualizations for retail sales data. Built with modern technologies and best practices for scalability and maintainability.

## Technology Stack

- **Backend**: Node.js/Express
- **Database**: MySQL 8.0
- **ML Service**: TBD
- **Frontend**: TBD
- **Deployment**: Docker + Docker Compose

## Project Structure

```
sales-predictor/
├── database/             # Database schema and seeding scripts
│   ├── schema.sql       # MySQL database schema
│   ├── seed.js          # Data import script
│   └── package.json     # Database dependencies
├── backend/             # Node.js REST API
├── ml-service/          # Python ML microservice
├── frontend/            # React dashboard 
├── docker-compose.yml   # Docker orchestration
├── .env.example         # Environment variables template
└── README.md           # This file
```

## Setup Database
```
# start database container
cd ../sales-predictor/
docker-compose up -d

# seed database
cd database
npm install
npm run seed

# view database
http://localhost:8081 or http://localhost:8080

# sql queries
refer to database/query_testing.txt
```

docker-compose up -d (database)
cd backend && npm run dev (API on port 5000)
cd frontend && npm run dev