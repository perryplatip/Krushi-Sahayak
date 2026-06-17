import { ethers } from 'ethers';

async function verifyAccounts() {
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

    try {
        console.log("Fetching Ganache accounts...");
        const network = await provider.getNetwork();
        console.log(`Connected to Network: ${network.name} (Chain ID: ${network.chainId})`);

        const accounts = await provider.listAccounts();
        console.log(`\nFound ${accounts.length} unlocked accounts:`);

        for (let i = 0; i < Math.min(5, accounts.length); i++) {
            const address = await accounts[i].getAddress();
            const balance = await provider.getBalance(address);
            console.log(`[Account ${i}] ${address}`);
            console.log(`   Balance: ${ethers.formatEther(balance)} ETH`);
        }

    } catch (e) {
        console.log("Error connecting to Ganache:", e.message);
    }
}

verifyAccounts().catch(console.error);
