import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://rzdviqzjizawvlzgvdii.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ6ZHZpcXpqaXphd3Zsemd2ZGlpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0OTI2MTUsImV4cCI6MjA4OTA2ODYxNX0.sFs_iTkEuZ2yWCY8TDLmgAVToorBZKqp4CvHDb-pusQ'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
