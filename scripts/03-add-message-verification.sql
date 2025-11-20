-- =====================================
-- MESSAGES TABLE - Add Verification Columns
-- =====================================

-- Add verified and corrected_text columns if they don't exist
ALTER TABLE messages
    ADD COLUMN IF NOT EXISTS verified BOOLEAN DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS corrected_text TEXT DEFAULT NULL;

-- Create index for verified status queries
CREATE INDEX IF NOT EXISTS idx_messages_verified ON messages(verified) WHERE verified IS NOT NULL;

-- Create index for AI messages
CREATE INDEX IF NOT EXISTS idx_messages_is_from_ai ON messages(is_from_ai) WHERE is_from_ai = true;

-- Add comment to columns
COMMENT ON COLUMN messages.verified IS 'Teacher verification status for AI-generated messages. NULL = pending, true = approved, false = rejected';
COMMENT ON COLUMN messages.corrected_text IS 'Teacher-corrected version of AI message content';

-- Grant necessary permissions (adjust based on your RLS setup)
-- This assumes you have RLS enabled and proper policies in place
