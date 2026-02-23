-- Migration: Admin Dashboard Schema Updates
-- Phase 1.1: Database Schema Updates for Admin Features
-- Created: 2026-02-22
-- Description: Adds admin-related columns to users and contact_submissions tables

-- ============================================
-- Users Table - Admin Columns
-- ============================================

-- Add is_admin column to identify admin users
-- INTEGER (0 = false, 1 = true) for SQLite compatibility
ALTER TABLE users ADD COLUMN is_admin INTEGER DEFAULT 0;

-- Add admin_notes column for internal admin notes about users
ALTER TABLE users ADD COLUMN admin_notes TEXT;

-- ============================================
-- Contact Submissions Table - Reply Tracking
-- ============================================

-- Add replied_at timestamp (Unix epoch in milliseconds) for when admin replied
ALTER TABLE contact_submissions ADD COLUMN replied_at INTEGER;

-- Add replied_by to track which admin user sent the reply
ALTER TABLE contact_submissions ADD COLUMN replied_by TEXT;

-- Add reply_message to store the actual reply content
ALTER TABLE contact_submissions ADD COLUMN reply_message TEXT;

-- ============================================
-- Migration Notes
-- ============================================
-- These columns are added using ALTER TABLE ADD COLUMN which is
-- supported in SQLite 3.2.0+ (D1 compatible).
--
-- The DEFAULT 0 for is_admin ensures existing users are NOT admins.
-- NULL values for admin_notes indicate no notes have been added.
-- NULL values for reply columns indicate the submission has not been replied to.
--
-- To apply this migration:
-- 1. For local development: Run through wrangler d1 execute or local SQLite
-- 2. For production: Use wrangler d1 migrations apply
--
-- Example wrangler command:
-- wrangler d1 execute arkived-db --file=./worker/migrations/001_admin_dashboard_schema.sql
-- ============================================
