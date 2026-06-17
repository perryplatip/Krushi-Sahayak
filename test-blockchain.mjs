import { createClient } from '@supabase/supabase-js';
import { ethers } from 'ethers';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function verifyOnChain() {
    console.log("=== BLOCKCHAIN VERIFICATION ===");

    // 1. Get latest application from DB
    const { data, error } = await supabase
        .from('applications')
        .select('*')
        .not('submitted_data->tx_hash', 'is', null) // Only get ones with tx_hash
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

    if (error || !data) {
        console.log("No blockchain applications found in DB yet.");
        return;
    }

    console.log(`\nFound Application in DB: ${data.id}`);
    console.log(`Associated Tx Hash: ${data.submitted_data.tx_hash}`);

    // 2. Connect to Ganache and Contract
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
    const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
    const artifactPath = path.resolve(process.cwd(), 'artifacts', 'ApplicationTracker.json');
    const { abi } = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));

    const contract = new ethers.Contract(contractAddress, abi, provider);

    // 3. Query the blockchain!
    console.log("\nQuerying Smart Contract on Ganache...");

    try {
        const [appHash, schemeId, applicantId, status, timestamp] = await contract.getApplication(data.id);

        console.log("\n✅ SUCCESS! Data retrieved directly from the Blockchain:");
        console.log("--------------------------------------------------");
        console.log(`Application Hash:   ${appHash}`);
        console.log(`Scheme ID:          ${schemeId}`);
        console.log(`Applicant ID:       ${applicantId}`);
        console.log(`Status:             ${status}`);
        console.log(`Timestamp:          ${new Date(Number(timestamp) * 1000).toLocaleString()}`);
        console.log("--------------------------------------------------");
        console.log("\nThis proves the application data is immutably stored on the local Ethereum ledger!");

    } catch (e) {
        console.log("Error querying blockchain. Did you restart Ganache?", e.message);
    }
}

verifyOnChain().catch(console.error);
