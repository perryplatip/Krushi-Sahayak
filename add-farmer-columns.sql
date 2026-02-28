-- Run this in your Supabase SQL Editor

-- 1. Add new columns for the Sidebar Filters
ALTER TABLE public.schemes
ADD COLUMN min_age INT DEFAULT 0,
ADD COLUMN max_age INT DEFAULT 100,
ADD COLUMN caste TEXT[],          -- Example: ['General', 'OBC', 'SC', 'ST'] or ['All']
ADD COLUMN residence TEXT[],      -- Example: ['Rural', 'Urban'] or ['Rural', 'Urban'] for Both
ADD COLUMN is_differently_abled BOOLEAN DEFAULT false,
ADD COLUMN employment_status TEXT[], -- Example: ['Unemployed', 'Employed', 'Self-Employed/ Entrepreneur']
ADD COLUMN occupation TEXT[];     -- Example: ['Farmer', 'Agriculture Labour', 'Dairy Farmer']

-- 2. Optional: If you wanted to see some quick dummy data after truncating, 
-- you could use an insert like this:
/*
INSERT INTO public.schemes (
  id, name, description, ministry, type, state, category, benefit_type, gender, 
  min_age, max_age, caste, residence, is_differently_abled, employment_status, occupation
) VALUES
(
  'dummy-1', 'Pradhan Mantri Kisan Samman Nidhi', 'Income support for farmers', 
  'Ministry of Agriculture & Farmers Welfare', 'Central', null, 'Financial', 'Cash', 'All',
  18, 100, ARRAY['All'], ARRAY['Rural'], false, ARRAY['Employed', 'Self-Employed/ Entrepreneur'], ARRAY['Farmer', 'Agriculture Labour']
),
(
  'dummy-2', 'Handicapped Farmers Equipment Subsidy', 'Subsidized farming tools for differently abled', 
  'Ministry of Agriculture & Farmers Welfare', 'State', 'Maharashtra', 'Equipment', 'In Kind', 'All',
  18, 60, ARRAY['All'], ARRAY['Rural', 'Urban'], true, ARRAY['All'], ARRAY['All']
);
*/
