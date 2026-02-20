export const SCHEMES = [
    {
        "id": "pm-kisan",
        "name": "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
        "description": "Provides income support to all eligible landholding farmer families across the country to supplement their financial needs for procuring various inputs to ensure proper crop health and appropriate yields.",
        "type": "Central",
        "state": "All India",
        "category": "Financial",
        "benefitValue": "₹6000/year (in three equal installments of ₹2000)",
        "eligibility": [
            "All landholding farmer families owning cultivable land (subject to certain exclusion criteria)",
            "Small and marginal farmers"
        ],
        "documents": [
            "Aadhaar card",
            "Bank account details",
            "Land records",
            "Self-declaration"
        ]
    },
    {
        "id": "pmfby",
        "name": "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
        "description": "Provides comprehensive insurance cover against failure of crops, thereby helping in stabilising the income of farmers.",
        "type": "Central",
        "state": "All India",
        "category": "Insurance",
        "benefitValue": "Insurance cover for yield loss, post-harvest losses, and localized calamities. Premium rates: 1.5% for Rabi, 2% for Kharif, 5% for commercial/horticultural crops.",
        "eligibility": [
            "All farmers growing notified crops in notified areas",
            "Loanee farmers (compulsory)",
            "Non-loanee farmers (voluntary)"
        ],
        "documents": [
            "Application form",
            "Land records",
            "Bank account details",
            "Aadhaar card",
            "Proof of sowing/planting"
        ]
    },
    {
        "id": "kcc",
        "name": "Kisan Credit Card (KCC) Scheme",
        "description": "Aims to provide adequate and timely credit support to farmers for their cultivation needs, post-harvest expenses, produce marketing loans, consumption requirements, and working capital for allied activities.",
        "type": "Central",
        "state": "All India",
        "category": "Financial",
        "benefitValue": "Short-term credit for crop cultivation and other allied activities at concessional interest rates (up to ₹3 lakh at 4% interest with timely repayment).",
        "eligibility": [
            "Farmers - individuals/joint cultivators",
            "Tenant farmers, oral lessees, sharecroppers",
            "SHGs/Joint Liability Groups of farmers"
        ],
        "documents": [
            "Application form",
            "KYC documents (Aadhaar, PAN, Voter ID)",
            "Land records",
            "Passport size photographs"
        ]
    },
    {
        "id": "pmksy",
        "name": "Pradhan Mantri Krishi Sinchai Yojana (PMKSY)",
        "description": "Aims to expand cultivable area under assured irrigation, improve water use efficiency ('Per Drop More Crop'), and enhance on-farm water use efficiency.",
        "type": "Central",
        "state": "All India",
        "category": "Irrigation",
        "benefitValue": "Financial assistance for various irrigation technologies including drip, sprinkler, farm ponds, well construction, and watershed development.",
        "eligibility": [
            "Farmers owning cultivable land",
            "Farmer Producer Organizations (FPOs)",
            "Self Help Groups (SHGs)",
            "Co-operative Societies"
        ],
        "documents": [
            "Aadhaar card",
            "Land records",
            "Bank passbook",
            "Application form"
        ]
    },
    {
        "id": "e-nam",
        "name": "National Agriculture Market (e-NAM)",
        "description": "A pan-India electronic trading portal that networks the existing APMC mandis to create a unified national market for agricultural commodities.",
        "type": "Central",
        "state": "All India",
        "category": "Marketing",
        "benefitValue": "Better price discovery for farmers, access to a larger market for their produce, transparency in trade transactions.",
        "eligibility": [
            "Farmers selling their produce through APMC mandis integrated with e-NAM",
            "Traders and buyers registered on the platform"
        ],
        "documents": [
            "Aadhaar card",
            "Bank account details",
            "Land records (for produce authentication)",
            "Passbook/Receipts for produce"
        ]
    },
    {
        "id": "soil-health-card",
        "name": "Soil Health Card Scheme",
        "description": "Promotes soil testing in all parts of the country to issue Soil Health Cards to farmers, which contain crop-wise recommendations of nutrients and fertilizers required for individual farms.",
        "type": "Central",
        "state": "All India",
        "category": "Soil Health",
        "benefitValue": "Provides detailed information on soil nutrient status and recommendations for balanced fertilizer use, leading to reduced cost of cultivation and improved yields.",
        "eligibility": [
            "All farmers owning agricultural land"
        ],
        "documents": [
            "Aadhaar card",
            "Land records (Khasra No., Plot No.)",
            "Application form"
        ]
    },
    {
        "id": "pm-aasha",
        "name": "Pradhan Mantri Annadata Aay Sanrakshan Abhiyan (PM-AASHA)",
        "description": "Aims to ensure remunerative prices to farmers for their produce by complementing the existing schemes of procurement and price support.",
        "type": "Central",
        "state": "All India",
        "category": "Price Support",
        "benefitValue": "Price Support Scheme (PSS), Price Deficiency Payment Scheme (PDPS), and Private Procurement & Stockist Scheme (PPSS) components to ensure MSP for farmers.",
        "eligibility": [
            "Farmers growing notified crops eligible for MSP (especially pulses, oilseeds, copra)",
            "Farmers registered under the scheme"
        ],
        "documents": [
            "Aadhaar card",
            "Bank account details",
            "Land records",
            "Proof of crop sown"
        ]
    },
    {
        "id": "midh",
        "name": "Mission for Integrated Development of Horticulture (MIDH)",
        "description": "A Centrally Sponsored Scheme to promote holistic growth of the horticulture sector, covering fruits, vegetables, root and tuber crops, mushrooms, spices, flowers, aromatic plants, coconut, cashew, cocoa, and bamboo.",
        "type": "Central",
        "state": "All India",
        "category": "Horticulture",
        "benefitValue": "Financial assistance for planting material, cultivation, protected cultivation, infrastructure development, post-harvest management, and marketing of horticultural crops.",
        "eligibility": [
            "Farmers (small, marginal, large)",
            "Farmer Groups/FPOs",
            "Private entrepreneurs",
            "Self Help Groups"
        ],
        "documents": [
            "Aadhaar card",
            "Land records",
            "Bank account details",
            "Project proposal (for larger projects)"
        ]
    },
    {
        "id": "rkvy-raftaar",
        "name": "Rashtriya Krishi Vikas Yojana - RAFTAAR (RKVY-RAFTAAR)",
        "description": "Incentivizes states to increase public investment in agriculture and allied sectors, focusing on achieving food security and empowering farmers with risk mitigation.",
        "type": "Central",
        "state": "All India",
        "category": "Agriculture Development",
        "benefitValue": "Supports various agricultural activities including crop development, horticulture, animal husbandry, dairying, fisheries, seeds, farm mechanization, soil health, and marketing infrastructure through state plans.",
        "eligibility": [
            "Farmers (through state-specific schemes under RKVY)",
            "State Agriculture Departments and allied agencies"
        ],
        "documents": [
            "Aadhaar card (if benefiting directly)",
            "Land records (if applicable for specific components)",
            "Varies by specific sub-scheme"
        ]
    },
    {
        "id": "smam",
        "name": "Sub-Mission on Agricultural Mechanization (SMAM)",
        "description": "Aims to increase the reach of farm mechanization to small and marginal farmers and to regions where farm power availability is low.",
        "type": "Central",
        "state": "All India",
        "category": "Equipment",
        "benefitValue": "Financial assistance (subsidies) for the purchase of agricultural machinery and equipment, establishment of custom hiring centers, and promotion of high-tech farm equipment.",
        "eligibility": [
            "Farmers (especially small and marginal)",
            "Self Help Groups (SHGs)",
            "Farmers' Cooperative Societies (FCSs)",
            "Farmer Producer Organizations (FPOs)"
        ],
        "documents": [
            "Aadhaar card",
            "Land records",
            "Bank passbook",
            "Caste certificate (for SC/ST beneficiaries)"
        ]
    },
    {
        "id": "pm-kmy",
        "name": "Pradhan Mantri Kisan Maandhan Yojana (PM-KMY)",
        "description": "A voluntary and contributory pension scheme for small and marginal farmers to provide social security net in their old age.",
        "type": "Central",
        "state": "All India",
        "category": "Pension",
        "benefitValue": "Minimum assured pension of ₹3000 per month after attaining 60 years of age.",
        "eligibility": [
            "Small and marginal farmers (having cultivable land up to 2 hectares)",
            "Age between 18 to 40 years",
            "Not covered under any other statutory social security schemes"
        ],
        "documents": [
            "Aadhaar card",
            "Bank passbook",
            "Land records"
        ]
    },
    {
        "id": "aif",
        "name": "Agriculture Infrastructure Fund (AIF)",
        "description": "A medium-long term debt financing facility for investment in viable projects for post-harvest management infrastructure and community farming assets.",
        "type": "Central",
        "state": "All India",
        "category": "Infrastructure",
        "benefitValue": "Financial support (interest subvention of 3% per annum for loans up to ₹2 crore, credit guarantee coverage) for setting up cold storage, warehouses, primary processing units, etc.",
        "eligibility": [
            "Farmers, FPOs, PACS, Marketing Cooperative Societies",
            "SHGs, Joint Liability Groups (JLGs)",
            "Multipurpose Cooperative Societies",
            "Agri-entrepreneurs, Start-ups"
        ],
        "documents": [
            "Aadhaar card",
            "PAN card",
            "Bank loan application",
            "Project proposal/report",
            "Land/site documents"
        ]
    },
    {
        "id": "pkvy",
        "name": "Paramparagat Krishi Vikas Yojana (PKVY)",
        "description": "Promotes organic farming through a cluster approach and Participatory Guarantee Systems (PGS) of certification, aiming to improve soil health and organic matter content.",
        "type": "Central",
        "state": "All India",
        "category": "Organic Farming",
        "benefitValue": "Financial assistance for cluster formation, capacity building, input procurement, value addition, and marketing of organic produce.",
        "eligibility": [
            "Farmers forming clusters of 20 or more members, with at least 50 acres of land",
            "Farmers interested in organic cultivation"
        ],
        "documents": [
            "Aadhaar card",
            "Land records",
            "Bank account details",
            "Cluster formation documents"
        ]
    },
    {
        "id": "nfsm",
        "name": "National Food Security Mission (NFSM)",
        "description": "Aims to increase the production of rice, wheat, pulses, coarse cereals, and nutri-cereals through area expansion and productivity enhancement in a sustainable manner.",
        "type": "Central",
        "state": "All India",
        "category": "Food Security",
        "benefitValue": "Promotes improved farm practices, distribution of high-yielding varieties, efficient water use, plant protection measures, and nutrient management. Subsidies on critical inputs.",
        "eligibility": [
            "Farmers in selected districts for specific crop interventions"
        ],
        "documents": [
            "Aadhaar card",
            "Land records",
            "Bank passbook"
        ]
    },
    {
        "id": "iss-crop-loans",
        "name": "Interest Subvention Scheme (ISS) for Short Term Crop Loans",
        "description": "Provides interest subvention on short-term crop loans to farmers, ensuring availability of agricultural credit at a reduced interest rate.",
        "type": "Central",
        "state": "All India",
        "category": "Financial",
        "benefitValue": "Short-term crop loans up to ₹3 lakh available at 7% p.a., with an additional 3% subvention for prompt repaying farmers, effectively making the interest rate 4% p.a.",
        "eligibility": [
            "Farmers availing short-term crop loans from financial institutions"
        ],
        "documents": [
            "Loan application documents (as required by banks)",
            "KCC details",
            "Aadhaar card",
            "Land records"
        ]
    },
    {
        "id": "per-drop-more-crop",
        "name": "Per Drop More Crop (PDMC)",
        "description": "A component of PMKSY, focuses on enhancing water use efficiency at the farm level through micro-irrigation systems (drip and sprinkler irrigation).",
        "type": "Central",
        "state": "All India",
        "category": "Irrigation",
        "benefitValue": "Financial assistance (subsidies) for farmers to adopt drip and sprinkler irrigation systems, typically 55% for small/marginal farmers and 45% for others (subject to state variations).",
        "eligibility": [
            "All categories of farmers",
            "Farmers must have a water source"
        ],
        "documents": [
            "Aadhaar card",
            "Land records",
            "Bank passbook",
            "Water source proof (well, borewell, etc.)"
        ]
    },
    {
        "id": "nmeo-op",
        "name": "National Mission on Edible Oils – Oil Palm (NMEO-OP)",
        "description": "Aims to increase the area and productivity of oil palm, thereby reducing India's reliance on edible oil imports.",
        "type": "Central",
        "state": "Andaman & Nicobar Islands, North Eastern States, Telangana, Andhra Pradesh, Kerala, Tamil Nadu, Karnataka, Goa, Odisha, Gujarat, Chhattisgarh, Maharashtra, West Bengal",
        "category": "Crop Specific",
        "benefitValue": "Financial assistance for planting material, cultivation, intercropping, establishment of processing units, and price assurance for Fresh Fruit Bunches (FFBs).",
        "eligibility": [
            "Farmers interested in oil palm cultivation",
            "Land suitable for oil palm",
            "Farmer Producer Organizations (FPOs)"
        ],
        "documents": [
            "Aadhaar card",
            "Land records",
            "Bank account details",
            "Survey reports for land suitability"
        ]
    },
    {
        "id": "fpo-promotion",
        "name": "Formation & Promotion of 10,000 FPOs Scheme",
        "description": "Facilitates the formation and promotion of new Farmer Producer Organizations (FPOs) to enhance the farmer's access to technology, input, finance, and markets.",
        "type": "Central",
        "state": "All India",
        "category": "Farmer Empowerment",
        "benefitValue": "Financial support for FPO formation, equity grant, credit guarantee facility, and capacity building for FPO members and management.",
        "eligibility": [
            "Farmers willing to organize into FPOs",
            "Existing FPOs seeking support for growth"
        ],
        "documents": [
            "FPO registration documents",
            "Members' Aadhaar and land details",
            "Business plan"
        ]
    },
    {
        "id": "nlm",
        "name": "National Livestock Mission (NLM)",
        "description": "Aims to ensure quantitative and qualitative improvement in livestock production systems and capacity building of all stakeholders.",
        "type": "Central",
        "state": "All India",
        "category": "Animal Husbandry",
        "benefitValue": "Supports various initiatives for sheep, goat, pig, and poultry development, fodder and feed development, skill development, and entrepreneurship.",
        "eligibility": [
            "Farmers, livestock owners, entrepreneurs, FPOs, JLGs, SHGs involved in livestock activities"
        ],
        "documents": [
            "Aadhaar card",
            "Bank account details",
            "Project report (for entrepreneurs)",
            "Land records (if applicable)"
        ]
    },
    {
        "id": "nbm",
        "name": "National Bamboo Mission (NBM)",
        "description": "Promotes the growth of the bamboo sector in a holistic manner, covering research, planting material development, area expansion, processing, and marketing.",
        "type": "Central",
        "state": "All India",
        "category": "Allied Agriculture",
        "benefitValue": "Financial assistance for area expansion under bamboo, establishment of nurseries, skill development, establishment of bamboo processing units, and market linkages.",
        "eligibility": [
            "Farmers, SHGs, FPOs, entrepreneurs",
            "Landowners interested in bamboo cultivation"
        ],
        "documents": [
            "Aadhaar card",
            "Land records",
            "Bank account details",
            "Application for planting material/subsidy"
        ]
    }
];

export const MOCK_SCHEMES = SCHEMES;