export type Scheme = {
    id: string;
    title: string;
    ministry: string;
    description: string;
    level: "Central" | "State" | "Both";
    state?: string;
    tags: string[];
    category: string;
};

export const mockSchemes: Scheme[] = [
    {
        id: "s1",
        title: "Post Matric Scholarship Students With Disabilities",
        ministry: "Ministry Of Social Justice and Empowerment",
        description: "A scholarship scheme by DoEPwD for students with disabilities pursuing a post-matric qualification from UGC/AICTE recognized universities, i.e. students of Class 11th, Class 12th, including Polytechnics, Post-Matriculation Diploma/Certificates and Bachelor's/Master's Degree/Diploma in India.",
        level: "Central",
        tags: ["Degree", "Diploma", "Graduation", "Persons With Disability", "Post-Graduation", "Post-Matric", "Scholarship", "Student"],
        category: "Education & Learning",
    },
    {
        id: "s2",
        title: "Skill Loan Scheme",
        ministry: "Ministry Of Skill Development And Entrepreneurship",
        description: "A Skill loan scheme by Ministry of Skill Development and Entrepreneurship to provide loan upto Rs. 1,50,000 to student who has secured admission in a course run by Industrial Training Institutes (ITIs), Polytechnics or in a school recognized by Central or State education Boards or in a college affiliated to recognized university, training partners affiliated to National Skill Development Corporation (NSDC)/Sector Skill Councils, State Skill Mission, State Skill Corporation.",
        level: "Central",
        tags: ["Industrial Training Institutes (ITIs)", "Polytechnics", "Skill Development", "Student"],
        category: "Education & Learning",
    },
    {
        id: "s3",
        title: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
        ministry: "Ministry of Agriculture and Farmers Welfare",
        description: "A central sector scheme that provides an income support of Rs 6,000 per year in three equal installments to all land holding farmer families.",
        level: "Central",
        tags: ["Cash Transfer", "Farmer", "Financial Assistance", "Direct Benefit Transfer"],
        category: "Agriculture, Rural & Environment",
    },
    {
        id: "s4",
        title: "Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana (AB-PMJAY)",
        ministry: "Ministry of Health & Family Welfare",
        description: "The world's largest health assurance scheme aiming to provide a health cover of Rs. 5 lakhs per family per year for secondary and tertiary care hospitalization to over 10.74 crores poor and vulnerable families.",
        level: "Central",
        tags: ["Health Insurance", "Cashless Treatment", "Hospitalization"],
        category: "Health & Wellness",
    },
    {
        id: "s5",
        title: "Chief Minister's Relief Fund",
        ministry: "State Government of Maharashtra",
        description: "Provides immediate relief to the people in distress. It offers financial assistance to the individuals affected by the major natural calamities like floods, droughts, fire accidents etc.",
        level: "State",
        state: "Maharashtra",
        tags: ["Financial Assistance", "Disaster Relief", "Medical Aid"],
        category: "Banking, Financial Services and Insurance",
    },
    {
        id: "s6",
        title: "YSR Rythu Bharosa",
        ministry: "State Government of Andhra Pradesh",
        description: "A program to financially assist farmers, providing Rs. 13,500 per farmer family per year, including the tenant farmers.",
        level: "State",
        state: "Andhra Pradesh",
        tags: ["Farmer", "Financial Assistance", "Agriculture"],
        category: "Agriculture, Rural & Environment",
    },
];
