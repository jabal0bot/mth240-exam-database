-- Migration: Preserve source labels for mock midterm ingestion
-- Created: 2026-02-23
-- Description:
--   Adds source label columns to exam_questions so imported content can retain
--   original section/topic/difficulty labels while still mapping into normalized
--   schema columns used by product flows.

ALTER TABLE exam_questions ADD COLUMN source_section_label TEXT;
ALTER TABLE exam_questions ADD COLUMN source_topic_label TEXT;
ALTER TABLE exam_questions ADD COLUMN source_difficulty_label TEXT;
