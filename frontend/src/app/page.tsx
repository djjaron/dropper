'use client';

import { useAccount, useContractRead, useContractWrite, useBalance } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { formatEther, parseEther } from 'viem';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/config/contract';
import { useEffect, useState } from 'react';
import StatsCard from '@/components/StatsCard';
import HowItWorks from '@/components/HowItWorks';

export default function Home() {
  const { address, isConnected } = useAccount();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Read token balance
  const { data: balance } = useContractRead({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'balanceOf',
    args: [address],
    watch: true,
  });

  // Read pending rewards
  const { data: pendingRewards } = useContractRead({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getPendingRewards',
    args: [address],
    watch: true,
  });

  // Read total BNB distributed
  const { data: totalDistributed } = useContractRead({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getTotalBNBDistributed',
    watch: true,
  });

  // Read contract BNB balance
  const { data: contractBalance } = useContractRead({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getContractBNBBalance',
    watch: true,
  });

  // Claim rewards
  const { write: claimRewards, isLoading: isClaiming } = useContractWrite({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'claimRewards',
  });

  const handleClaim = async () => {
    if (!claimRewards) return;
    try {
      await claimRewards();
    } catch (error) {
      console.error('Error claiming rewards:', error);
    }
  };

  if (!mounted) return null;

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <h1 className="text-3xl font-bold text-gradient">$IMG</h1>
          </div>
          <ConnectButton />
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-6xl font-bold mb-6 text-gradient">
          Infinite Money Glitch
        </h1>
        <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
          Earn passive BNB rewards automatically. Hold $IMG tokens and receive BNB directly to your wallet.
        </p>
        <div className="flex gap-4 justify-center mb-12">
          <a
            href="#"
            className="px-8 py-3 bg-primary text-dark font-bold rounded-lg hover:bg-yellow-400 transition"
          >
            Buy on PancakeSwap
          </a>
          <a
            href="#how-it-works"
            className="px-8 py-3 glass-card font-bold rounded-lg hover:bg-white/10 transition"
          >
            How It Works
          </a>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatsCard
            title="Total Supply"
            value="1,000,000,000"
            subtitle="IMG Tokens"
          />
          <StatsCard
            title="Tax Rate"
            value="5%"
            subtitle="On All Transactions"
          />
          <StatsCard
            title="Total BNB Distributed"
            value={totalDistributed ? formatEther(totalDistributed as bigint) : '0'}
            subtitle="BNB Rewards Paid"
          />
          <StatsCard
            title="Reward Pool"
            value={contractBalance ? formatEther(contractBalance as bigint) : '0'}
            subtitle="BNB Available"
          />
        </div>

        {/* User Dashboard */}
        {isConnected && address && (
          <div className="glass-card p-8 max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl font-bold mb-6">Your Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="text-left">
                <p className="text-gray-400 mb-2">Your $IMG Balance</p>
                <p className="text-3xl font-bold text-gradient">
                  {balance ? parseFloat(formatEther(balance as bigint)).toLocaleString() : '0'}
                </p>
              </div>
              <div className="text-left">
                <p className="text-gray-400 mb-2">Pending Rewards</p>
                <p className="text-3xl font-bold text-primary">
                  {pendingRewards ? parseFloat(formatEther(pendingRewards as bigint)).toFixed(6) : '0'} BNB
                </p>
              </div>
            </div>
            <button
              onClick={handleClaim}
              disabled={isClaiming || !pendingRewards || pendingRewards === BigInt(0)}
              className="w-full px-8 py-4 bg-primary text-dark font-bold rounded-lg hover:bg-yellow-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isClaiming ? 'Claiming...' : 'Claim BNB Rewards'}
            </button>
          </div>
        )}

        {/* How It Works */}
        <HowItWorks />

        {/* Tokenomics */}
        <section id="tokenomics" className="glass-card p-8 max-w-4xl mx-auto mb-12">
          <h2 className="text-3xl font-bold mb-6">Tokenomics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            <div>
              <h3 className="text-xl font-semibold text-primary mb-2">Token Details</h3>
              <ul className="space-y-2 text-gray-300">
                <li>• Name: Infinite Money Glitch</li>
                <li>• Symbol: $IMG</li>
                <li>• Total Supply: 1,000,000,000</li>
                <li>• Blockchain: BNB Smart Chain</li>
                <li>• Contract: {CONTRACT_ADDRESS.slice(0, 10)}...{CONTRACT_ADDRESS.slice(-8)}</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-primary mb-2">Tax Distribution</h3>
              <ul className="space-y-2 text-gray-300">
                <li>• 5% tax on all transactions</li>
                <li>• Auto-swapped to BNB</li>
                <li>• Distributed to holders</li>
                <li>• Claim anytime</li>
                <li>• No maximum wallet</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="text-gray-400 text-sm mt-20">
          <p>© 2024 Infinite Money Glitch. All rights reserved.</p>
          <p className="mt-2">Always DYOR. Cryptocurrency investments carry risk.</p>
        </footer>
      </section>
    </main>
  );
}
