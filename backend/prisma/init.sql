-- Initialize bank_app database
-- This file is automatically executed when the PostgreSQL container starts

-- Create database if it doesn't exist
-- Note: This will be handled by the DATABASE_URL environment variable

-- Create extensions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- The actual tables will be created by Prisma migrations
-- This file can be used for any additional initialization logic

