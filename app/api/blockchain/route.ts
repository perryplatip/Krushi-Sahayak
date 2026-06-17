import { ethers } from 'ethers';
import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
        if (!contractAddress) {
            return NextResponse.json({ error: 'Contract address not configured' }, { status: 500 });
        }

        const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

        // Get network info
        const network = await provider.getNetwork();
        const blockNumber = await provider.getBlockNumber();

        // Load ABI
        const artifactPath = path.resolve(process.cwd(), 'artifacts', 'ApplicationTracker.json');
        const { abi } = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));

        const contract = new ethers.Contract(contractAddress, abi, provider);

        // -- 1. Get recent blocks WITH their raw transactions --
        const recentBlocks = [];
        const rawBlockTxns: any[] = [];

        for (let i = blockNumber; i > Math.max(0, blockNumber - 10); i--) {
            // includeTransactions: true fetches full tx data
            const block = await provider.getBlock(i, true);
            if (block) {
                recentBlocks.push({
                    number: block.number,
                    hash: block.hash,
                    timestamp: Number(block.timestamp) * 1000,
                    txCount: block.transactions.length,
                    miner: block.miner,
                });

                // Collect all txns across all blocks
                for (const tx of block.prefetchedTransactions) {
                    rawBlockTxns.push({
                        txHash: tx.hash,
                        from: tx.from,
                        to: tx.to,
                        blockNumber: block.number,
                        timestamp: Number(block.timestamp) * 1000,
                        isToCurrentContract: tx.to?.toLowerCase() === contractAddress.toLowerCase(),
                        contractAddress: tx.to,
                        type: 'RawTransaction',
                    });
                }
            }
        }

        // -- 2. Query Smart Contract events (for current contract) --
        let contractEvents: any[] = [];
        try {
            const submittedFilter = contract.filters.ApplicationSubmitted();
            const submittedEvents = await contract.queryFilter(submittedFilter, 0, 'latest');

            const statusFilter = contract.filters.ApplicationStatusUpdated();
            const statusEvents = await contract.queryFilter(statusFilter, 0, 'latest');

            const mappedSubmitted = await Promise.all(
                submittedEvents.map(async (event) => {
                    const block = await provider.getBlock(event.blockNumber);
                    const args = (event as any).args;
                    return {
                        type: 'ApplicationSubmitted',
                        txHash: event.transactionHash,
                        blockNumber: event.blockNumber,
                        timestamp: block ? Number(block.timestamp) * 1000 : null,
                        applicationId: args?.[0] || 'N/A',
                        schemeId: args?.[1] || 'N/A',
                        applicantId: args?.[2] || 'N/A',
                    };
                })
            );

            const mappedStatus = await Promise.all(
                statusEvents.map(async (event) => {
                    const block = await provider.getBlock(event.blockNumber);
                    const args = (event as any).args;
                    return {
                        type: 'StatusUpdated',
                        txHash: event.transactionHash,
                        blockNumber: event.blockNumber,
                        timestamp: block ? Number(block.timestamp) * 1000 : null,
                        applicationId: args?.[0] || 'N/A',
                        newStatus: args?.[1] || 'N/A',
                    };
                })
            );

            contractEvents = [...mappedSubmitted, ...mappedStatus];
        } catch (eventErr: any) {
            console.warn('Could not query contract events:', eventErr.message);
        }

        // -- 3. Find unique contract addresses across all block txns --
        const uniqueContractAddresses = [...new Set(
            rawBlockTxns
                .map(tx => tx.contractAddress)
                .filter(Boolean)
        )];

        return NextResponse.json({
            network: {
                chainId: network.chainId.toString(),
                name: 'Ganache Local Testnet',
                rpcUrl: 'http://127.0.0.1:8545',
                contractAddress,
                currentBlock: blockNumber,
            },
            recentBlocks,
            allBlockTransactions: rawBlockTxns.sort((a, b) => b.blockNumber - a.blockNumber),
            transactions: contractEvents.sort((a, b) => b.blockNumber - a.blockNumber),
            uniqueContractAddresses,
        });
    } catch (error: any) {
        console.error('Blockchain explorer error:', error);
        return NextResponse.json({ error: error.message, ganacheDown: true }, { status: 503 });
    }
}
