-- RetainX Dashboard Database Schema

-- Create database
CREATE DATABASE IF NOT EXISTS retainx_dashboard;
USE retainx_dashboard;

-- Advisors table
CREATE TABLE advisors (
    advisor_id VARCHAR(20) PRIMARY KEY,
    advisor_name VARCHAR(100) NOT NULL,
    advisor_reference_number VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    department VARCHAR(50),
    hire_date DATE,
    attrition_score DECIMAL(3,2) CHECK (attrition_score >= 0 AND attrition_score <= 1),
    total_aum DECIMAL(15,2) DEFAULT 0,
    client_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Clients table
CREATE TABLE clients (
    client_id VARCHAR(20) PRIMARY KEY,
    client_name VARCHAR(100) NOT NULL,
    client_reference_number VARCHAR(50) UNIQUE NOT NULL,
    advisor_id VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    date_of_birth DATE,
    client_type ENUM('Individual', 'Corporate', 'Trust', 'Foundation') DEFAULT 'Individual',
    onboarding_date DATE,
    attrition_score DECIMAL(3,2) CHECK (attrition_score >= 0 AND attrition_score <= 1),
    total_aum DECIMAL(15,2) DEFAULT 0,
    account_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (advisor_id) REFERENCES advisors(advisor_id)
);

-- Accounts table
CREATE TABLE accounts (
    account_id VARCHAR(20) PRIMARY KEY,
    account_reference_number VARCHAR(50) UNIQUE NOT NULL,
    account_name VARCHAR(100) NOT NULL,
    client_id VARCHAR(20) NOT NULL,
    advisor_id VARCHAR(20) NOT NULL,
    account_type ENUM('Checking', 'Savings', 'Investment', 'IRA', '401k', 'Trust', 'Brokerage') NOT NULL,
    aum DECIMAL(15,2) NOT NULL DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'USD',
    status ENUM('Active', 'Inactive', 'Closed', 'Pending') DEFAULT 'Active',
    opening_date DATE,
    last_transaction_date DATE,
    risk_level ENUM('Conservative', 'Moderate', 'Aggressive') DEFAULT 'Moderate',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients(client_id),
    FOREIGN KEY (advisor_id) REFERENCES advisors(advisor_id)
);

-- Account performance tracking
CREATE TABLE account_performance (
    performance_id INT AUTO_INCREMENT PRIMARY KEY,
    account_id VARCHAR(20) NOT NULL,
    performance_date DATE NOT NULL,
    aum_value DECIMAL(15,2) NOT NULL,
    return_rate DECIMAL(5,4), -- Daily return rate
    benchmark_return DECIMAL(5,4),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(account_id),
    UNIQUE KEY unique_account_date (account_id, performance_date)
);

-- Attrition risk factors
CREATE TABLE attrition_factors (
    factor_id INT AUTO_INCREMENT PRIMARY KEY,
    entity_type ENUM('client', 'advisor') NOT NULL,
    entity_id VARCHAR(20) NOT NULL,
    factor_name VARCHAR(50) NOT NULL,
    factor_value DECIMAL(10,4),
    weight DECIMAL(3,2),
    last_calculated DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_entity (entity_type, entity_id)
);

-- Dashboard metrics cache
CREATE TABLE dashboard_metrics (
    metric_id INT AUTO_INCREMENT PRIMARY KEY,
    metric_name VARCHAR(50) NOT NULL,
    metric_value DECIMAL(15,2),
    metric_category VARCHAR(30),
    calculation_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_metric_date (metric_name, calculation_date)
);

-- Create indexes for performance
CREATE INDEX idx_advisor_clients ON clients(advisor_id);
CREATE INDEX idx_client_accounts ON accounts(client_id);
CREATE INDEX idx_advisor_accounts ON accounts(advisor_id);
CREATE INDEX idx_account_performance_date ON account_performance(account_id, performance_date);
CREATE INDEX idx_attrition_scores ON clients(attrition_score);
CREATE INDEX idx_advisor_attrition ON advisors(attrition_score);

-- Create views for dashboard queries
CREATE VIEW client_summary AS
SELECT 
    c.client_id,
    c.client_name,
    c.client_reference_number,
    c.advisor_id,
    a.advisor_name,
    c.attrition_score,
    c.total_aum,
    c.account_count,
    c.client_type,
    c.onboarding_date
FROM clients c
JOIN advisors a ON c.advisor_id = a.advisor_id;

CREATE VIEW advisor_summary AS
SELECT 
    a.advisor_id,
    a.advisor_name,
    a.advisor_reference_number,
    a.attrition_score,
    a.total_aum,
    a.client_count,
    COUNT(DISTINCT acc.account_id) as total_accounts,
    AVG(c.attrition_score) as avg_client_attrition
FROM advisors a
LEFT JOIN clients c ON a.advisor_id = c.advisor_id
LEFT JOIN accounts acc ON a.advisor_id = acc.advisor_id
GROUP BY a.advisor_id, a.advisor_name, a.advisor_reference_number, 
         a.attrition_score, a.total_aum, a.client_count;

CREATE VIEW high_risk_clients AS
SELECT 
    client_id,
    client_name,
    client_reference_number,
    advisor_name,
    attrition_score,
    total_aum
FROM client_summary
WHERE attrition_score > 0.7
ORDER BY attrition_score DESC, total_aum DESC;