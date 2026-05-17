'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getTokenCount, getToken, TokenRecord } from '@/lib/contract';
import { connectWallet, getPublicKey } from '@/lib/stellar';

export default function Home() {
  const [tokenCount, setTokenCount] = useState<number>(0);
  const [recentTokens, setRecentTokens] = useState<TokenRecord[]>([]);
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [uniqueDeployers, setUniqueDeployers] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const count = await getTokenCount();
      setTokenCount(count);

      const deployers = new Set<string>();
      const tokens: TokenRecord[] = [];
      
      for (let i = 0; i < Math.min(count, 5); i++) {
        try {
          const token = await getToken(i);
          tokens.push(token);
          deployers.add(token.admin);
        } catch (e) {
          console.log('Error fetching token', i);
        }
      }
      
      setRecentTokens(tokens);
      setUniqueDeployers(deployers.size);
      
      const pk = await getPublicKey();
      setPublicKey(pk);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  }

  function truncateAddress(address: string): string {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Launch Your Token on Stellar
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            No code required. Deploy SEP-0041 compliant tokens in under 2 minutes.
            Built on Soroban for the Stellar ecosystem.
          </p>
          
          <div className="flex justify-center space-x-4">
            <Link href="/launch">
              <button className="btn-primary text-lg">
                Launch Your Token
              </button>
            </Link>
            <Link href="/tokens">
              <button className="btn-secondary text-lg">
                Explore Tokens
              </button>
            </Link>
          </div>
        </div>

        <div className="mt-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How It Works
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="card text-center">
              <div className="text-4xl mb-4">🔗</div>
              <h3 className="text-xl font-semibold mb-2">1. Connect Wallet</h3>
              <p className="text-gray-600">
                Connect your Freighter wallet to get started. No account needed.
              </p>
            </div>
            
            <div className="card text-center">
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-xl font-semibold mb-2">2. Fill Form</h3>
              <p className="text-gray-600">
                Enter your token name, symbol, decimals, and total supply.
              </p>
            </div>
            
            <div className="card text-center">
              <div className="text-4xl mb-4">🚀</div>
              <h3 className="text-xl font-semibold mb-2">3. Deploy</h3>
              <p className="text-gray-600">
                Click deploy and receive your live contract address in seconds.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-20 bg-stellar-50 rounded-2xl p-8">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-stellar-600">
                {loading ? '...' : tokenCount}
              </div>
              <div className="text-gray-600 mt-2">Tokens Launched</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-stellar-600">
                {loading ? '...' : uniqueDeployers}
              </div>
              <div className="text-gray-600 mt-2">Unique Deployers</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-stellar-600">
                Testnet
              </div>
              <div className="text-gray-600 mt-2">Network</div>
            </div>
          </div>
        </div>

        {recentTokens.length > 0 && (
          <div className="mt-20">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
              Recent Tokens
            </h2>
            
            <div className="grid gap-4">
              {recentTokens.map((token, index) => (
                <div key={index} className="card flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold">{token.name}</h3>
                    <p className="text-gray-500">{token.symbol}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-600">
                      Supply: {token.total_supply.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500">
                      Deployer: {truncateAddress(token.admin)}
                    </p>
                  </div>
                  <Link href={`/token/${token.contract_id}`}>
                    <button className="btn-secondary text-sm">
                      View
                    </button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}