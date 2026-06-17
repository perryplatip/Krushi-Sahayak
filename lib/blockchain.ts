import { ethers } from 'ethers';
import fs from 'fs';
import path from 'path';

export async function submitApplicationToBlockchain(applicationId: string, schemeId: string, applicantId: string, status: string, rawData: Record<string, any>) {
    try {
        const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
        if (!contractAddress) {
            console.error("Blockchain Disabled: NEXT_PUBLIC_CONTRACT_ADDRESS not found.");
            return null;
        }

        // 1. Generate an Application Hash for data integrity 
        // We hash the submitted JSON data directly so it can be proven later
        const applicationHash = ethers.id(JSON.stringify(rawData));

        // 2. Setup the Web3 Provider and Signer (Relayer)
        const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
        let wallet;
        if (process.env.RELAYER_PRIVATE_KEY) {
            wallet = new ethers.Wallet(process.env.RELAYER_PRIVATE_KEY, provider);
        } else {
            // Fallback to the first unlocked account on the local node (e.g. Ganache)
            wallet = await provider.getSigner(0);
        }

        // 3. Load the ABI 
        const artifactPath = path.resolve(process.cwd(), 'artifacts', 'ApplicationTracker.json');
        const { abi } = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));

        // 4. Connect to the Contract
        const contract = new ethers.Contract(contractAddress, abi, wallet);

        // 5. Submit Transaction with explicit gas to bypass estimation issues on local Ganache
        console.log("Submitting transaction to Ganache...", { applicationId, schemeId, applicantId, status });
        const tx = await contract.submitApplication(
            applicationId,
            applicationHash,
            schemeId,
            applicantId,
            status,
            { gasLimit: 500000, gasPrice: ethers.parseUnits("20", "gwei") }
        );

        console.log("Transaction sent! Waiting for confirmation. Hash:", tx.hash);
        const receipt = await tx.wait();

        return {
            transactionHash: receipt.hash,
            applicationHash
        };
    } catch (error) {
        console.error("Blockchain Integration Error:", error);
        return null;
    }
}
