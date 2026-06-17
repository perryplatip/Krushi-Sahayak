import fs from 'fs';
import { ethers } from 'ethers';
import path from 'path';

async function main() {
    console.log("Connecting to local Hardhat node...");
    // Connect to the local hardhat node started via `npx hardhat node`
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

    // Get the first default account provided by Hardhat
    const signer = await provider.getSigner(0);
    const address = await signer.getAddress();
    console.log("Deploying from account:", address);

    // Load compiled artifact
    const artifactPath = path.resolve('artifacts', 'ApplicationTracker.json');
    if (!fs.existsSync(artifactPath)) {
        console.error("Please run npm run compile first!");
        process.exit(1);
    }

    const { abi, bytecode } = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));

    // Create contract factory
    const factory = new ethers.ContractFactory(abi, bytecode, signer);

    console.log("Deploying ApplicationTracker contract...");
    const contract = await factory.deploy();

    console.log("Waiting for deployment confirmation...");
    await contract.waitForDeployment();

    const contractAddress = await contract.getAddress();
    console.log(`ApplicationTracker deployed successfully to: ${contractAddress}`);

    // Save the address so the Next.js app knows where to point
    // Read existing .env.local and replace/add the CONTRACT_ADDRESS
    const envPath = path.resolve('.env.local');
    let envContent = '';
    if (fs.existsSync(envPath)) {
        envContent = fs.readFileSync(envPath, 'utf8');
    }
    const contractLine = `NEXT_PUBLIC_CONTRACT_ADDRESS=${contractAddress}`;
    if (envContent.includes('NEXT_PUBLIC_CONTRACT_ADDRESS=')) {
        // Replace existing line
        envContent = envContent.replace(/NEXT_PUBLIC_CONTRACT_ADDRESS=.*/g, contractLine);
        fs.writeFileSync(envPath, envContent.trimEnd() + '\n');
    } else {
        // Append new line
        fs.appendFileSync(envPath, `\n${contractLine}\n`);
    }
    console.log("Address saved to .env.local");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
