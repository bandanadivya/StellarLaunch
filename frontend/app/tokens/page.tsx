'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getTokenCount, getToken, TokenRecord } from '@/lib/contract';

const ITEMS_PER_PAGE = 20;

export default function Tokens() {
  const [tokens, setTokens] = useState<TokenRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterDeployer, setFilterDeployer] = useState('');

  useEffect(() => {
    loadTokens();
  }, [currentPage]);

  async function loadTokens() {
    setLoading(true);
    try {
      const count = await getTokenCount();
      setTotalCount(count);
      
      const allTokens: TokenRecord[] = [];
      const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
      const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, count);
      
      for (let i = startIndex; i < endIndex; i++) {
        try {
          const token = await getToken(i);
          allTokens.push(token);
        } catch (e) {
          console.log('Error fetching token', i);
        }
      }
      
      setTokens(allTokens);
    } catch (error) {
      console.error('Failed to load tokens:', error);
    } finally {
      setLoading(false);
    }
  }

  function truncateAddress(address: string): string {
    if (!address) return '';
    return `${address.slice(0, 8)}...${address.slice(-4)}`;
  }

  function formatDate(ledger: number): string {
    return new Date(ledger * 5000).toLocaleDateString();
  }

  const filteredTokens = filterDeployer
    ? tokens.filter(t => t.admin.toLowerCase().includes(filterDeployer.toLowerCase()))
    : tokens;

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            All Deployed Tokens
          </h1>
          <p className="text-gray-600">
            Browse all SEP-0041 compliant tokens deployed through StellarLaunch.
          </p>
        </div>

        <div className="mb-6">
          <input
            type="text"
            value={filterDeployer}
            onChange={(e) => setFilterDeployer(e.target.value)}
            placeholder="Filter by deployer address..."
            className="input-field max-w-md"
          />
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="text-xl text-gray-600">Loading tokens...</div>
          </div>
        ) : filteredTokens.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-xl text-gray-600">No tokens found.</div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-500">Name</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-500">Symbol</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-500">Decimals</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-500">Total Supply</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-500">Deployer</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-500">Deployed</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-500">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTokens.map((token, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="font-medium">{token.name}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="bg-stellar-100 text-stellar-700 px-2 py-1 rounded text-sm">
                          {token.symbol}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{token.decimals}</td>
                      <td className="py-3 px-4 text-right font-mono">
                        {token.total_supply.toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <a
                          href={`https://stellar.expert/explorer/testnet/account/${token.admin}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-stellar-600 hover:text-stellar-700 text-sm"
                          title={token.admin}
                        >
                          {truncateAddress(token.admin)}
                        </a>
                      </td>
                      <td className="py-3 px-4 text-gray-600 text-sm">
                        {formatDate(token.deployed_at)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Link href={`/token/${token.contract_id}`}>
                          <button className="text-stellar-600 hover:text-stellar-700 text-sm">
                            View
                          </button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center items-center mt-8 space-x-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 rounded border disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 rounded border disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}