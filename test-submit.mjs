import { ethers } from 'ethers';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local', override: true });

async function testSubmit() {
    console.log("=== BLOCKCHAIN DIRECT SUBMISSION TEST ===");

    // Connect to Ganache
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
    const wallet = await provider.getSigner(0);
    const address = await wallet.getAddress();
    console.log(`✅ Using Ganache Account: ${address}`);

    // Load Contract address from env
    const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
    console.log(`✅ Target Smart Contract: ${contractAddress}`);

    const artifactPath = path.resolve(process.cwd(), 'artifacts', 'ApplicationTracker.json');
    const { abi } = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));

    const contract = new ethers.Contract(contractAddress, abi, wallet);

    // Dummy Data
    const dummyAppId = `test-app-${Date.now()}`;
    const dummyHash = ethers.id(JSON.stringify({ test: "data" }));
    const dummySchemeId = "scheme-123";
    const dummyApplicantId = "farmer-456";

    console.log(`\nSubmitting dummy application to contract...`);
    console.log(`App ID: ${dummyAppId}`);

    try {
        const tx = await contract.submitApplication(
            dummyAppId,
            dummyHash,
            dummySchemeId,
            dummyApplicantId,
            "Pending",
            { gasLimit: 500000, gasPrice: ethers.parseUnits("20", "gwei") }
        );
        console.log(`\nTransaction Sent! Hash: ${tx.hash}`);

        console.log(`Waiting for confirmation...`);
        const receipt = await tx.wait();
        console.log(`✅ Transaction Mined in Block ${receipt.blockNumber}`);

    } catch (e) {
        console.error("\n❌ FAILED TO SUBMIT TRANSACTION!");
        // Try to parse the custom error or revert reason
        if (e.reason) {
            console.error("Revert Reason:", e.reason);
        } else if (e.data) {
            console.error("Error Data:", e.data);
        } else if (e.info && e.info.error && e.info.error.message) {
            console.error("VM Exception:", e.info.error.message);
        } else {
            console.error(e);
        }
    }
}

testSubmit().catch(console.error);
