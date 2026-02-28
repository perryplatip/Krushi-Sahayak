-- 1. WAIT! This drops the entire table and ALL existing data.
-- Only run this if you are absolutely sure you want to start fresh.
DROP TABLE IF EXISTS public.schemes;

-- 2. Create the exact schemas needed for Krushi Sahayak 
-- including all the new Farmer Advanced Filtering columns.
CREATE TABLE public.schemes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    ministry TEXT,
    type TEXT, -- 'Central' or 'State'
    state TEXT, -- 'Maharashtra', 'Gujarat', etc (Null if Central)
    category TEXT,
    benefit_type TEXT,
    gender TEXT, -- 'Male', 'Female', 'All', 'Transgender'
    
    -- New Farmer Demographic Columns for Sidebar
    min_age INTEGER DEFAULT 0,
    max_age INTEGER DEFAULT 150,
    caste TEXT[], -- Array of strings e.g. ['General', 'OBC', 'SC', 'ST']
    residence TEXT[], -- Array e.g. ['Rural', 'Urban']
    is_differently_abled BOOLEAN DEFAULT false,
    employment_status TEXT[], -- Array e.g. ['Employed', 'Self-Employed/ Entrepreneur', 'Unemployed']
    occupation TEXT[], -- Array e.g. ['Farmer', 'Dairy Farmer', 'Agriculture Labour']
    
    -- Additional Metadata needed for rendering scheme detail cards
    application_mode TEXT, -- 'Online', 'Offline'
    application_url TEXT,
    eligibility TEXT,
    tags JSONB, -- Or TEXT[] depending on how you heavily query it. JSONB is safer.
    deadline TIMESTAMP WITH TIME ZONE,
    
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Essential indexing for performance if you reach 4000+ schemes
CREATE INDEX idx_schemes_category ON public.schemes(category);
CREATE INDEX idx_schemes_type ON public.schemes(type);
CREATE INDEX idx_schemes_ministry ON public.schemes(ministry);
