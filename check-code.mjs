import { ethers } from 'ethers';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function checkCode() {
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
    const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
    console.log(`Checking bytecode at: ${contractAddress}`);

    const code = await provider.getCode(contractAddress);
    console.log(`Bytecode length: ${code.length}`);
    if (code === '0x') {
        console.log("❌ NO CONTRACT DETECTED AT THIS ADDRESS!");
    } else {
        console.log("✅ Contract bytecode exists!");
    }
}

checkCode().catch(console.error);
