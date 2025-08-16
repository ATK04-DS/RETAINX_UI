#!/usr/bin/env python3
"""
RetainX Dashboard API
FastAPI backend for the RetainX dashboard application
"""

from fastapi import FastAPI, HTTPException, Query, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import List, Optional, Dict, Any
import mysql.connector
from mysql.connector import Error
import json
from datetime import datetime, date, timedelta
from pydantic import BaseModel
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="RetainX Dashboard API",
    description="API for RetainX client and advisor retention dashboard",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:8080", "http://127.0.0.1:3000", "http://127.0.0.1:8080"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Database configuration
DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', 'password'),
    'database': os.getenv('DB_NAME', 'retainx_dashboard'),
    'autocommit': True
}

# Pydantic models for API responses
class AdvisorSummary(BaseModel):
    advisor_id: str
    advisor_name: str
    advisor_reference_number: str
    attrition_score: float
    total_aum: float
    client_count: int
    total_accounts: int
    avg_client_attrition: float

class ClientSummary(BaseModel):
    client_id: str
    client_name: str
    client_reference_number: str
    advisor_id: str
    advisor_name: str
    attrition_score: float
    total_aum: float
    account_count: int
    client_type: str
    onboarding_date: date

class AccountDetail(BaseModel):
    account_id: str
    account_reference_number: str
    account_name: str
    client_id: str
    advisor_id: str
    account_type: str
    aum: float
    currency: str
    status: str
    opening_date: date
    risk_level: str

class DashboardMetrics(BaseModel):
    total_aum: float
    total_clients: int
    total_advisors: int
    total_accounts: int
    high_risk_clients: int
    high_risk_advisors: int
    avg_client_attrition: float
    avg_advisor_attrition: float

class PerformanceData(BaseModel):
    account_id: str
    performance_date: date
    aum_value: float
    return_rate: float
    benchmark_return: float

# Database connection dependency
def get_db_connection():
    """Get database connection"""
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Database connection failed: {str(e)}")

def close_db_connection(connection):
    """Close database connection"""
    if connection and connection.is_connected():
        connection.close()

# Custom JSON encoder for date serialization
def json_serial(obj):
    """JSON serializer for objects not serializable by default json code"""
    if isinstance(obj, (datetime, date)):
        return obj.isoformat()
    raise TypeError(f"Type {type(obj)} not serializable")

# API Routes

@app.get("/")
async def root():
    """Health check endpoint"""
    return {"message": "RetainX Dashboard API", "status": "healthy", "timestamp": datetime.now()}

@app.get("/api/dashboard/metrics", response_model=DashboardMetrics)
async def get_dashboard_metrics():
    """Get overall dashboard metrics"""
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    
    try:
        # Get aggregated metrics
        metrics_query = """
        SELECT 
            (SELECT COALESCE(SUM(total_aum), 0) FROM advisors) as total_aum,
            (SELECT COUNT(*) FROM clients) as total_clients,
            (SELECT COUNT(*) FROM advisors) as total_advisors,
            (SELECT COUNT(*) FROM accounts WHERE status = 'Active') as total_accounts,
            (SELECT COUNT(*) FROM clients WHERE attrition_score > 0.7) as high_risk_clients,
            (SELECT COUNT(*) FROM advisors WHERE attrition_score > 0.7) as high_risk_advisors,
            (SELECT AVG(attrition_score) FROM clients) as avg_client_attrition,
            (SELECT AVG(attrition_score) FROM advisors) as avg_advisor_attrition
        """
        
        cursor.execute(metrics_query)
        result = cursor.fetchone()
        
        return DashboardMetrics(**result)
        
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Database query failed: {str(e)}")
    finally:
        cursor.close()
        close_db_connection(connection)

@app.get("/api/advisors", response_model=List[AdvisorSummary])
async def get_advisors(
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    sort_by: str = Query("total_aum", regex="^(total_aum|attrition_score|client_count|advisor_name)$"),
    sort_order: str = Query("desc", regex="^(asc|desc)$"),
    min_attrition: Optional[float] = Query(None, ge=0, le=1),
    max_attrition: Optional[float] = Query(None, ge=0, le=1)
):
    """Get advisor summaries with filtering and pagination"""
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    
    try:
        # Build query with filters
        where_conditions = []
        params = []
        
        if min_attrition is not None:
            where_conditions.append("attrition_score >= %s")
            params.append(min_attrition)
        
        if max_attrition is not None:
            where_conditions.append("attrition_score <= %s")
            params.append(max_attrition)
        
        where_clause = "WHERE " + " AND ".join(where_conditions) if where_conditions else ""
        
        query = f"""
        SELECT * FROM advisor_summary
        {where_clause}
        ORDER BY {sort_by} {sort_order.upper()}
        LIMIT %s OFFSET %s
        """
        
        params.extend([limit, offset])
        cursor.execute(query, params)
        results = cursor.fetchall()
        
        # Convert to Pydantic models
        advisors = []
        for row in results:
            # Handle None values
            for key, value in row.items():
                if value is None:
                    row[key] = 0.0 if key in ['attrition_score', 'total_aum', 'avg_client_attrition'] else 0
            advisors.append(AdvisorSummary(**row))
        
        return advisors
        
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Database query failed: {str(e)}")
    finally:
        cursor.close()
        close_db_connection(connection)

@app.get("/api/clients", response_model=List[ClientSummary])
async def get_clients(
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    advisor_id: Optional[str] = Query(None),
    sort_by: str = Query("total_aum", regex="^(total_aum|attrition_score|client_name|onboarding_date)$"),
    sort_order: str = Query("desc", regex="^(asc|desc)$"),
    min_attrition: Optional[float] = Query(None, ge=0, le=1),
    max_attrition: Optional[float] = Query(None, ge=0, le=1)
):
    """Get client summaries with filtering and pagination"""
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    
    try:
        # Build query with filters
        where_conditions = []
        params = []
        
        if advisor_id:
            where_conditions.append("advisor_id = %s")
            params.append(advisor_id)
        
        if min_attrition is not None:
            where_conditions.append("attrition_score >= %s")
            params.append(min_attrition)
        
        if max_attrition is not None:
            where_conditions.append("attrition_score <= %s")
            params.append(max_attrition)
        
        where_clause = "WHERE " + " AND ".join(where_conditions) if where_conditions else ""
        
        query = f"""
        SELECT * FROM client_summary
        {where_clause}
        ORDER BY {sort_by} {sort_order.upper()}
        LIMIT %s OFFSET %s
        """
        
        params.extend([limit, offset])
        cursor.execute(query, params)
        results = cursor.fetchall()
        
        return [ClientSummary(**row) for row in results]
        
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Database query failed: {str(e)}")
    finally:
        cursor.close()
        close_db_connection(connection)

@app.get("/api/accounts", response_model=List[AccountDetail])
async def get_accounts(
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    client_id: Optional[str] = Query(None),
    advisor_id: Optional[str] = Query(None),
    account_type: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    sort_by: str = Query("aum", regex="^(aum|opening_date|account_name)$"),
    sort_order: str = Query("desc", regex="^(asc|desc)$")
):
    """Get account details with filtering and pagination"""
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    
    try:
        # Build query with filters
        where_conditions = []
        params = []
        
        if client_id:
            where_conditions.append("client_id = %s")
            params.append(client_id)
        
        if advisor_id:
            where_conditions.append("advisor_id = %s")
            params.append(advisor_id)
        
        if account_type:
            where_conditions.append("account_type = %s")
            params.append(account_type)
        
        if status:
            where_conditions.append("status = %s")
            params.append(status)
        
        where_clause = "WHERE " + " AND ".join(where_conditions) if where_conditions else ""
        
        query = f"""
        SELECT * FROM accounts
        {where_clause}
        ORDER BY {sort_by} {sort_order.upper()}
        LIMIT %s OFFSET %s
        """
        
        params.extend([limit, offset])
        cursor.execute(query, params)
        results = cursor.fetchall()
        
        return [AccountDetail(**row) for row in results]
        
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Database query failed: {str(e)}")
    finally:
        cursor.close()
        close_db_connection(connection)

@app.get("/api/high-risk-clients", response_model=List[ClientSummary])
async def get_high_risk_clients(limit: int = Query(50, ge=1, le=200)):
    """Get high-risk clients (attrition score > 0.7)"""
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    
    try:
        query = """
        SELECT * FROM high_risk_clients
        LIMIT %s
        """
        
        cursor.execute(query, (limit,))
        results = cursor.fetchall()
        
        return [ClientSummary(**row) for row in results]
        
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Database query failed: {str(e)}")
    finally:
        cursor.close()
        close_db_connection(connection)

@app.get("/api/performance/{account_id}", response_model=List[PerformanceData])
async def get_account_performance(
    account_id: str,
    days: int = Query(90, ge=1, le=365)
):
    """Get performance data for a specific account"""
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    
    try:
        query = """
        SELECT account_id, performance_date, aum_value, return_rate, benchmark_return
        FROM account_performance
        WHERE account_id = %s
        AND performance_date >= DATE_SUB(CURDATE(), INTERVAL %s DAY)
        ORDER BY performance_date ASC
        """
        
        cursor.execute(query, (account_id, days))
        results = cursor.fetchall()
        
        return [PerformanceData(**row) for row in results]
        
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Database query failed: {str(e)}")
    finally:
        cursor.close()
        close_db_connection(connection)

@app.get("/api/attrition/distribution")
async def get_attrition_distribution():
    """Get attrition score distribution for visualization"""
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    
    try:
        query = """
        SELECT 
            'Clients' as entity_type,
            SUM(CASE WHEN attrition_score <= 0.3 THEN 1 ELSE 0 END) as low_risk,
            SUM(CASE WHEN attrition_score > 0.3 AND attrition_score <= 0.7 THEN 1 ELSE 0 END) as medium_risk,
            SUM(CASE WHEN attrition_score > 0.7 THEN 1 ELSE 0 END) as high_risk
        FROM clients
        
        UNION ALL
        
        SELECT 
            'Advisors' as entity_type,
            SUM(CASE WHEN attrition_score <= 0.3 THEN 1 ELSE 0 END) as low_risk,
            SUM(CASE WHEN attrition_score > 0.3 AND attrition_score <= 0.7 THEN 1 ELSE 0 END) as medium_risk,
            SUM(CASE WHEN attrition_score > 0.7 THEN 1 ELSE 0 END) as high_risk
        FROM advisors
        """
        
        cursor.execute(query)
        results = cursor.fetchall()
        
        return {"attrition_distribution": results}
        
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Database query failed: {str(e)}")
    finally:
        cursor.close()
        close_db_connection(connection)

@app.get("/api/aum/by-advisor")
async def get_aum_by_advisor(limit: int = Query(10, ge=5, le=50)):
    """Get top advisors by AUM for visualization"""
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    
    try:
        query = """
        SELECT advisor_name, total_aum, attrition_score, client_count
        FROM advisor_summary
        ORDER BY total_aum DESC
        LIMIT %s
        """
        
        cursor.execute(query, (limit,))
        results = cursor.fetchall()
        
        return {"top_advisors_by_aum": results}
        
    except Error as e:
        raise HTTPException(status_code=500, detail=f"Database query failed: {str(e)}")
    finally:
        cursor.close()
        close_db_connection(connection)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)