#!/usr/bin/env python3
"""
Generate sample data for RetainX Dashboard
"""

import mysql.connector
import random
from datetime import datetime, timedelta, date
from faker import Faker
import uuid
import json

fake = Faker()

class DataGenerator:
    def __init__(self, db_config):
        self.db_config = db_config
        self.connection = None
        
    def connect(self):
        """Connect to MySQL database"""
        try:
            self.connection = mysql.connector.connect(**self.db_config)
            print("Connected to MySQL database")
        except mysql.connector.Error as err:
            print(f"Error connecting to database: {err}")
            return False
        return True
        
    def close(self):
        """Close database connection"""
        if self.connection:
            self.connection.close()
            print("Database connection closed")
    
    def generate_reference_number(self, prefix="REF"):
        """Generate a unique reference number"""
        import time
        return f"{prefix}{random.randint(100000, 999999)}{int(time.time() * 1000) % 10000}"
    
    def generate_attrition_score(self, risk_category=None):
        """Generate attrition score based on risk category"""
        if risk_category == "high":
            return round(random.uniform(0.7, 1.0), 3)
        elif risk_category == "medium":
            return round(random.uniform(0.3, 0.7), 3)
        elif risk_category == "low":
            return round(random.uniform(0.0, 0.3), 3)
        else:
            return round(random.uniform(0.0, 1.0), 3)
    
    def generate_advisors(self, count=25):
        """Generate sample advisor data"""
        advisors = []
        departments = ['Investment Management', 'Wealth Planning', 'Private Banking', 
                      'Corporate Services', 'Trust Services']
        
        for i in range(count):
            advisor_id = f"ADV{str(i+1).zfill(4)}"
            
            # Distribute risk levels
            if i < count * 0.1:  # 10% high risk
                risk_category = "high"
            elif i < count * 0.3:  # 20% medium risk
                risk_category = "medium"
            else:  # 70% low risk
                risk_category = "low"
            
            advisor = {
                'advisor_id': advisor_id,
                'advisor_name': fake.name(),
                'advisor_reference_number': self.generate_reference_number("ADV"),
                'email': fake.email(),
                'phone': fake.phone_number()[:20],
                'department': random.choice(departments),
                'hire_date': fake.date_between(start_date='-10y', end_date='today'),
                'attrition_score': self.generate_attrition_score(risk_category)
            }
            advisors.append(advisor)
        
        return advisors
    
    def generate_clients(self, advisors, clients_per_advisor_range=(5, 25)):
        """Generate sample client data"""
        clients = []
        client_types = ['Individual', 'Corporate', 'Trust', 'Foundation']
        client_id_counter = 1
        
        for advisor in advisors:
            num_clients = random.randint(*clients_per_advisor_range)
            
            for _ in range(num_clients):
                client_id = f"CLI{str(client_id_counter).zfill(6)}"
                client_id_counter += 1
                
                # Client attrition often correlates with advisor attrition
                advisor_attrition = advisor['attrition_score']
                if advisor_attrition > 0.7:
                    client_risk_category = random.choice(["high", "medium", "medium"])
                elif advisor_attrition > 0.3:
                    client_risk_category = random.choice(["medium", "low", "low"])
                else:
                    client_risk_category = "low"
                
                client = {
                    'client_id': client_id,
                    'client_name': fake.company() if random.random() < 0.2 else fake.name(),
                    'client_reference_number': self.generate_reference_number("CLI"),
                    'advisor_id': advisor['advisor_id'],
                    'email': fake.email(),
                    'phone': fake.phone_number()[:20],
                    'address': fake.address().replace('\n', ', '),
                    'date_of_birth': fake.date_of_birth(minimum_age=18, maximum_age=85),
                    'client_type': random.choice(client_types),
                    'onboarding_date': fake.date_between(start_date='-5y', end_date='today'),
                    'attrition_score': self.generate_attrition_score(client_risk_category)
                }
                clients.append(client)
        
        return clients
    
    def generate_accounts(self, clients, accounts_per_client_range=(1, 5)):
        """Generate sample account data"""
        accounts = []
        account_types = ['Checking', 'Savings', 'Investment', 'IRA', '401k', 'Trust', 'Brokerage']
        risk_levels = ['Conservative', 'Moderate', 'Aggressive']
        statuses = ['Active', 'Inactive', 'Closed', 'Pending']
        account_id_counter = 1
        
        for client in clients:
            num_accounts = random.randint(*accounts_per_client_range)
            
            for _ in range(num_accounts):
                account_id = f"ACC{str(account_id_counter).zfill(8)}"
                account_id_counter += 1
                
                # Generate AUM based on account type and client risk
                account_type = random.choice(account_types)
                if account_type in ['Investment', 'Brokerage', 'Trust']:
                    base_aum = random.uniform(50000, 5000000)
                elif account_type in ['IRA', '401k']:
                    base_aum = random.uniform(25000, 1000000)
                else:
                    base_aum = random.uniform(5000, 500000)
                
                # High-risk clients might have lower AUM due to withdrawals
                if client['attrition_score'] > 0.7:
                    base_aum *= random.uniform(0.5, 0.8)
                
                account = {
                    'account_id': account_id,
                    'account_reference_number': self.generate_reference_number("ACC"),
                    'account_name': f"{client['client_name']} - {account_type}",
                    'client_id': client['client_id'],
                    'advisor_id': client['advisor_id'],
                    'account_type': account_type,
                    'aum': round(base_aum, 2),
                    'currency': 'USD',
                    'status': random.choices(statuses, weights=[85, 10, 3, 2])[0],
                    'opening_date': fake.date_between(
                        start_date=client['onboarding_date'], 
                        end_date='today'
                    ),
                    'last_transaction_date': fake.date_between(start_date='-6m', end_date='today'),
                    'risk_level': random.choice(risk_levels)
                }
                accounts.append(account)
        
        return accounts
    
    def generate_performance_data(self, accounts, days_back=365):
        """Generate sample performance data"""
        performance_data = []
        
        for account in accounts[:50]:  # Limit to first 50 accounts for demo
            start_date = datetime.now().date() - timedelta(days=days_back)
            current_aum = account['aum']
            
            for day in range(0, days_back, 7):  # Weekly data points
                performance_date = start_date + timedelta(days=day)
                
                # Generate realistic daily return (-2% to +2%)
                daily_return = random.uniform(-0.02, 0.02)
                benchmark_return = random.uniform(-0.015, 0.015)
                
                # Apply return to AUM
                current_aum *= (1 + daily_return)
                
                performance_record = {
                    'account_id': account['account_id'],
                    'performance_date': performance_date,
                    'aum_value': round(current_aum, 2),
                    'return_rate': round(daily_return, 6),
                    'benchmark_return': round(benchmark_return, 6)
                }
                performance_data.append(performance_record)
        
        return performance_data
    
    def insert_data(self, table_name, data):
        """Insert data into database table"""
        if not data:
            return
        
        cursor = self.connection.cursor()
        
        # Get column names from first record
        columns = list(data[0].keys())
        placeholders = ', '.join(['%s'] * len(columns))
        column_names = ', '.join(columns)
        
        query = f"INSERT INTO {table_name} ({column_names}) VALUES ({placeholders})"
        
        # Prepare data for insertion
        values = []
        for record in data:
            values.append(tuple(record.values()))
        
        try:
            cursor.executemany(query, values)
            self.connection.commit()
            print(f"Inserted {len(data)} records into {table_name}")
        except mysql.connector.Error as err:
            print(f"Error inserting data into {table_name}: {err}")
            self.connection.rollback()
        finally:
            cursor.close()
    
    def update_summary_totals(self):
        """Update total AUM and client counts"""
        cursor = self.connection.cursor()
        
        # Update client totals
        update_clients_query = """
        UPDATE clients c SET 
            total_aum = (
                SELECT COALESCE(SUM(a.aum), 0) 
                FROM accounts a 
                WHERE a.client_id = c.client_id AND a.status = 'Active'
            ),
            account_count = (
                SELECT COUNT(*) 
                FROM accounts a 
                WHERE a.client_id = c.client_id AND a.status = 'Active'
            )
        """
        
        # Update advisor totals
        update_advisors_query = """
        UPDATE advisors ad SET 
            total_aum = (
                SELECT COALESCE(SUM(c.total_aum), 0) 
                FROM clients c 
                WHERE c.advisor_id = ad.advisor_id
            ),
            client_count = (
                SELECT COUNT(*) 
                FROM clients c 
                WHERE c.advisor_id = ad.advisor_id
            )
        """
        
        try:
            cursor.execute(update_clients_query)
            cursor.execute(update_advisors_query)
            self.connection.commit()
            print("Updated summary totals")
        except mysql.connector.Error as err:
            print(f"Error updating totals: {err}")
            self.connection.rollback()
        finally:
            cursor.close()
    
    def generate_all_data(self):
        """Generate all sample data"""
        print("Generating sample data...")
        
        # Generate core data
        advisors = self.generate_advisors(25)
        print(f"Generated {len(advisors)} advisors")
        
        clients = self.generate_clients(advisors)
        print(f"Generated {len(clients)} clients")
        
        accounts = self.generate_accounts(clients)
        print(f"Generated {len(accounts)} accounts")
        
        performance_data = self.generate_performance_data(accounts)
        print(f"Generated {len(performance_data)} performance records")
        
        # Insert data into database
        print("\nInserting data into database...")
        self.insert_data('advisors', advisors)
        self.insert_data('clients', clients)
        self.insert_data('accounts', accounts)
        self.insert_data('account_performance', performance_data)
        
        # Update summary totals
        self.update_summary_totals()
        
        print("\nData generation complete!")
        
        # Print some statistics
        cursor = self.connection.cursor()
        
        # Total AUM
        cursor.execute("SELECT SUM(total_aum) FROM advisors")
        total_aum = cursor.fetchone()[0] or 0
        
        # High risk clients
        cursor.execute("SELECT COUNT(*) FROM clients WHERE attrition_score > 0.7")
        high_risk_clients = cursor.fetchone()[0] or 0
        
        # High risk advisors
        cursor.execute("SELECT COUNT(*) FROM advisors WHERE attrition_score > 0.7")
        high_risk_advisors = cursor.fetchone()[0] or 0
        
        cursor.close()
        
        print(f"\n=== DATA SUMMARY ===")
        print(f"Total AUM: ${total_aum:,.2f}")
        print(f"High-risk clients (>0.7): {high_risk_clients}")
        print(f"High-risk advisors (>0.7): {high_risk_advisors}")


def main():
    # Database configuration
    db_config = {
        'host': 'localhost',
        'user': 'retainx_user',
        'password': 'password',
        'database': 'retainx_dashboard'
    }
    
    generator = DataGenerator(db_config)
    
    if generator.connect():
        generator.generate_all_data()
        generator.close()
    else:
        print("Failed to connect to database")

if __name__ == "__main__":
    main()