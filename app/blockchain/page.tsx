"use client";

import { useState, useEffect, useCallback } from "react";
import { AlertTriangle, Box, CheckCircle2, Clock, Hash, RefreshCw, ServerCrash, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NetworkInfo {
    chainId: string;
    name: string;
    rpcUrl: string;
    contractAddress: string;
    currentBlock: number;
}

interface Block {
    number: number;
    hash: string | null;
    timestamp: number;
    txCount: number;
    miner: string;
}

interface ContractEvent {
    type: "ApplicationSubmitted" | "StatusUpdated";
    txHash: string;
    blockNumber: number;
    timestamp: number | null;
    applicationId: string;
    schemeId?: string;
    applicantId?: string;
    newStatus?: string;
}

interface RawTx {
    txHash: string;
    from: string;
    to: string | null;
    blockNumber: number;
    timestamp: number;
    isToCurrentContract: boolean;
    contractAddress: string | null;
    type: string;
}

interface ExplorerData {
    network: NetworkInfo;
    recentBlocks: Block[];
    transactions: ContractEvent[];
    allBlockTransactions: RawTx[];
    uniqueContractAddresses: string[];
}

function shortenHash(hash: string | null | undefined, chars = 8) {
    if (!hash) return "N/A";
    return `${hash.substring(0, chars + 2)}...${hash.substring(hash.length - 4)}`;
}

export default function BlockchainExplorerPage() {
    const [data, setData] = useState<ExplorerData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
    const [activeTab, setActiveTab] = useState<"events" | "all">("all");

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("/api/blockchain");
            const json = await res.json();
            if (!res.ok || json.ganacheDown) throw new Error(json.error || "Could not connect");
            setData(json);
            setLastRefreshed(new Date());
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : "An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const hasMismatch = data && data.uniqueContractAddresses.some(
        addr => addr.toLowerCase() !== data.network.contractAddress.toLowerCase()
    );

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono">
            {/* Header */}
            <div className="border-b border-purple-900/40 bg-[#0f0f1a]/80 backdrop-blur sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                            <Zap className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-white">Krushi Chain Explorer</h1>
                            <p className="text-xs text-purple-400">Local Ethereum Testnet — Powered by Ganache</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {lastRefreshed && (
                            <span className="text-xs text-gray-500">Updated: {lastRefreshed.toLocaleTimeString()}</span>
                        )}
                        <Button size="sm" variant="outline" className="border-purple-700 text-purple-400 hover:bg-purple-900/30" onClick={fetchData} disabled={loading}>
                            <RefreshCw className={`w-3 h-3 mr-2 ${loading ? "animate-spin" : ""}`} />
                            Refresh
                        </Button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
                {error && (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <ServerCrash className="w-16 h-16 text-red-500 mb-4 opacity-60" />
                        <h2 className="text-xl font-bold text-red-400 mb-2">Cannot Connect to Ganache</h2>
                        <p className="text-gray-500 text-sm max-w-md mb-4">Start Ganache with persistence so data survives restarts:</p>
                        <code className="bg-[#1a1a2e] border border-purple-900/50 rounded-lg px-6 py-3 text-green-400 text-sm">
                            npx ganache --db ./ganache-data --deterministic
                        </code>
                        <p className="text-xs text-gray-600 mt-3">Then redeploy: <code className="text-purple-400">node scripts/compile.js && node scripts/deploy.js</code></p>
                    </div>
                )}

                {loading && !error && (
                    <div className="space-y-4">
                        {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-[#1a1a2e] rounded-xl border border-purple-900/20 animate-pulse" />)}
                    </div>
                )}

                {data && !loading && (
                    <>
                        {/* Contract address mismatch warning */}
                        {hasMismatch && (
                            <div className="bg-amber-900/20 border border-amber-600/40 rounded-xl p-4 flex gap-3">
                                <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-sm font-bold text-amber-300 mb-1">⚠️ Contract Address Mismatch Detected</p>
                                    <p className="text-xs text-amber-500 mb-2">
                                        Transactions in recent blocks were sent to contract addresses different from the one your app is currently configured with. This is why they don&apos;t appear as &quot;Smart Contract Events&quot;.
                                    </p>
                                    <p className="text-xs text-amber-400 font-bold">Current configured address: <span className="text-white">{data.network.contractAddress}</span></p>
                                    <p className="text-xs text-amber-400 font-bold mt-1">Addresses found in blocks: {data.uniqueContractAddresses.map(a => <span key={a} className={`ml-1 ${a.toLowerCase() === data.network.contractAddress.toLowerCase() ? "text-green-400" : "text-red-400"}`}>{shortenHash(a, 10)}</span>)}</p>
                                    <p className="text-xs text-gray-500 mt-2">👉 Solution: Restart Next.js with <code className="text-green-400">npm run dev</code> to pick up the latest contract address, then submit a new application.</p>
                                </div>
                            </div>
                        )}

                        {/* Network Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-[#1a1a2e] rounded-xl border border-purple-900/30 p-4">
                                <span className="text-xs text-gray-500 uppercase">Network</span>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                                    <span className="text-sm font-bold text-green-400">LIVE</span>
                                </div>
                                <span className="text-xs text-gray-400">{data.network.name}</span>
                            </div>
                            <div className="bg-[#1a1a2e] rounded-xl border border-purple-900/30 p-4">
                                <span className="text-xs text-gray-500 uppercase">Chain ID</span>
                                <p className="text-xl font-bold text-purple-400 mt-1">{data.network.chainId}</p>
                                <span className="text-xs text-gray-400">Ganache Local</span>
                            </div>
                            <div className="bg-[#1a1a2e] rounded-xl border border-purple-900/30 p-4">
                                <span className="text-xs text-gray-500 uppercase">Latest Block</span>
                                <p className="text-xl font-bold text-blue-400 mt-1">#{data.network.currentBlock}</p>
                                <span className="text-xs text-gray-400">Blocks mined</span>
                            </div>
                            <div className="bg-[#1a1a2e] rounded-xl border border-purple-900/30 p-4">
                                <span className="text-xs text-gray-500 uppercase">All Txns</span>
                                <p className="text-xl font-bold text-amber-400 mt-1">{data.allBlockTransactions.length}</p>
                                <span className="text-xs text-gray-400">Across last 10 blocks</span>
                            </div>
                        </div>

                        {/* Contract Info */}
                        <div className="bg-[#1a1a2e] rounded-xl border border-purple-500/30 p-5">
                            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Smart Contract Address (ApplicationTracker)</p>
                            <p className="text-sm text-purple-300 font-mono bg-black/30 px-3 py-2 rounded-lg break-all">{data.network.contractAddress}</p>
                        </div>

                        {/* Recent Blocks */}
                        <div>
                            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <Box className="w-4 h-4" /> Recent Blocks
                            </h2>
                            <div className="bg-[#1a1a2e] rounded-xl border border-purple-900/20 overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-purple-900/20">
                                            <th className="text-left p-4 text-xs text-gray-500">Block</th>
                                            <th className="text-left p-4 text-xs text-gray-500 hidden md:table-cell">Hash</th>
                                            <th className="text-left p-4 text-xs text-gray-500">Txns</th>
                                            <th className="text-left p-4 text-xs text-gray-500 hidden md:table-cell">Time</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.recentBlocks.map((block) => (
                                            <tr key={block.number} className={`border-b border-purple-900/10 hover:bg-purple-900/10 transition-colors`}>
                                                <td className="p-4 font-bold text-blue-400">#{block.number}</td>
                                                <td className="p-4 text-gray-400 hidden md:table-cell text-xs">{shortenHash(block.hash, 12)}</td>
                                                <td className="p-4">
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${block.txCount > 0 ? "bg-green-900/30 text-green-400" : "bg-gray-800 text-gray-500"}`}>
                                                        {block.txCount} txn{block.txCount !== 1 ? "s" : ""}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-gray-500 text-xs hidden md:table-cell">{new Date(block.timestamp).toLocaleTimeString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Transactions Tabs */}
                        <div>
                            <div className="flex items-center gap-1 mb-3">
                                <button onClick={() => setActiveTab("all")} className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${activeTab === "all" ? "bg-purple-700 text-white" : "bg-[#1a1a2e] text-gray-400 hover:text-white"}`}>
                                    All Block Transactions ({data.allBlockTransactions.length})
                                </button>
                                <button onClick={() => setActiveTab("events")} className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${activeTab === "events" ? "bg-purple-700 text-white" : "bg-[#1a1a2e] text-gray-400 hover:text-white"}`}>
                                    Smart Contract Events ({data.transactions.length})
                                </button>
                            </div>

                            {activeTab === "all" && (
                                <div className="bg-[#1a1a2e] rounded-xl border border-purple-900/20 overflow-hidden">
                                    {data.allBlockTransactions.length === 0 ? (
                                        <div className="p-12 text-center text-gray-500 text-sm">No transactions found in the last 10 blocks.</div>
                                    ) : (
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b border-purple-900/20">
                                                    <th className="text-left p-4 text-xs text-gray-500">Tx Hash</th>
                                                    <th className="text-left p-4 text-xs text-gray-500 hidden md:table-cell">To (Contract)</th>
                                                    <th className="text-left p-4 text-xs text-gray-500">Matches Config?</th>
                                                    <th className="text-left p-4 text-xs text-gray-500 hidden md:table-cell">Block</th>
                                                    <th className="text-left p-4 text-xs text-gray-500 hidden lg:table-cell">Time</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {data.allBlockTransactions.map((tx) => (
                                                    <tr key={tx.txHash} className="border-b border-purple-900/10 hover:bg-purple-900/10 transition-colors">
                                                        <td className="p-4 font-mono text-xs text-purple-300">{shortenHash(tx.txHash)}</td>
                                                        <td className="p-4 font-mono text-xs text-gray-400 hidden md:table-cell">{shortenHash(tx.contractAddress, 10)}</td>
                                                        <td className="p-4">
                                                            {tx.isToCurrentContract ? (
                                                                <span className="flex items-center gap-1 text-xs text-green-400 font-bold">
                                                                    <CheckCircle2 className="w-3 h-3" /> Match ✓
                                                                </span>
                                                            ) : (
                                                                <span className="flex items-center gap-1 text-xs text-red-400 font-bold">
                                                                    <AlertTriangle className="w-3 h-3" /> Old Contract
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="p-4 text-blue-400 font-bold text-xs hidden md:table-cell">#{tx.blockNumber}</td>
                                                        <td className="p-4 text-gray-500 text-xs hidden lg:table-cell">{new Date(tx.timestamp).toLocaleString()}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            )}

                            {activeTab === "events" && (
                                <div className="bg-[#1a1a2e] rounded-xl border border-purple-900/20 overflow-hidden">
                                    {data.transactions.length === 0 ? (
                                        <div className="p-12 text-center">
                                            <Hash className="w-10 h-10 text-gray-700 mx-auto mb-3" />
                                            <p className="text-gray-400 text-sm font-bold">No events from the current contract yet.</p>
                                            <p className="text-gray-600 text-xs mt-1">Submit a new application from the app to record it on-chain.</p>
                                        </div>
                                    ) : (
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b border-purple-900/20">
                                                    <th className="text-left p-4 text-xs text-gray-500">Tx Hash</th>
                                                    <th className="text-left p-4 text-xs text-gray-500">Event</th>
                                                    <th className="text-left p-4 text-xs text-gray-500 hidden lg:table-cell">Application ID</th>
                                                    <th className="text-left p-4 text-xs text-gray-500 hidden md:table-cell">Block</th>
                                                    <th className="text-left p-4 text-xs text-gray-500 hidden md:table-cell">Time</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {data.transactions.map((tx) => (
                                                    <tr key={tx.txHash} className="border-b border-purple-900/10 hover:bg-purple-900/10 transition-colors">
                                                        <td className="p-4 font-mono text-xs text-purple-300">{shortenHash(tx.txHash)}</td>
                                                        <td className="p-4">
                                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${tx.type === "ApplicationSubmitted" ? "bg-purple-900/40 text-purple-300 border border-purple-700/40" : "bg-blue-900/40 text-blue-300 border border-blue-700/40"}`}>
                                                                {tx.type === "ApplicationSubmitted" ? "📝 Submitted" : "🔄 Status Updated"}
                                                            </span>
                                                        </td>
                                                        <td className="p-4 font-mono text-xs text-gray-400 hidden lg:table-cell">{shortenHash(tx.applicationId, 10)}</td>
                                                        <td className="p-4 text-blue-400 text-xs font-bold hidden md:table-cell">#{tx.blockNumber}</td>
                                                        <td className="p-4 text-gray-500 text-xs hidden md:table-cell">{tx.timestamp ? new Date(tx.timestamp).toLocaleString() : "N/A"}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Persistence tip */}
                        <div className="bg-amber-900/10 border border-amber-700/30 rounded-xl p-4 flex gap-3">
                            <Clock className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-sm font-bold text-amber-300 mb-1">Prevent Data Loss — Use Persistent Ganache</p>
                                <code className="block mt-1 bg-black/30 rounded-lg px-3 py-2 text-xs text-green-400">
                                    npx ganache --db ./ganache-data --deterministic
                                </code>
                                <p className="text-xs text-amber-600/80 mt-1">The <code className="text-purple-400">--db</code> flag saves the entire blockchain to disk. Data survives restarts.</p>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
