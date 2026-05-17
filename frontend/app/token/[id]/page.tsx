'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getTokenInfo, getBalance, mintTokens, transferAdmin, formatAmount, TokenInfo } from '@/lib/contract';
import { getPublicKey, connectWallet } from '@/lib/stellar';

export default function TokenExplorer() {
  const params = useParams();
  const contractId = params.id as string;
  
  const [tokenInfo, setTokenInfo] = useState<TokenInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [balanceAddress, setBalanceAddress] = useState('');
  const [balanceResult, setBalanceResult] = useState<string | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(false);
  
  const [mintTo, setMintTo] = useState('');
  const [mintAmount, setMintAmount] = useState('');
  const [newAdmin, setNewAdmin] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    loadTokenInfo();
    checkWallet();
  }, [contractId]);

  async function checkWallet() {
    try {
      const pk = await getPublicKey();
      setPublicKey(pk);
    } catch (e) {
      console.log('No wallet');
    }
  }

  async function loadTokenInfo() {
    try {
      const info = await getTokenInfo(contractId);
      setTokenInfo(info);
    } catch (e) {
      console.error('Failed to load token:', e);
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckBalance(e: React.FormEvent) {
    e.preventDefault();
    if (!balanceAddress) return;
    
    setBalanceLoading(true);
    try {
      const balance = await getBalance(contractId, balanceAddress);
      setBalanceResult(balance);
    } catch (e) {
      console.error('Failed to get balance:', e);
      setBalanceResult('Error');
    } finally {
      setBalanceLoading(false);
    }
  }

  async function handleMint(e: React.FormEvent) {
    e.preventDefault();
    if (!mintTo || !mintAmount) return;
    
    if (!publicKey) {
      try {
        await connectWallet();
        const pk = await getPublicKey();
        setPublicKey(pk);
      } catch (e) {
        setActionMessage('Failed to connect wallet');
        return;
      }
    }

    setActionLoading(true);
    setActionMessage('');
    try {
      await mintTokens(contractId, mintTo, parseFloat(mintAmount));
      setActionMessage('Tokens minted successfully!');
      setMintTo('');
      setMintAmount('');
    } catch (e: any) {
      setActionMessage(e.message || 'Minting failed');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleTransferAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!newAdmin) return;
    
    if (!publicKey) {
      try {
        await connectWallet();
        const pk = await getPublicKey();
        setPublicKey(pk);
      } catch (e) {
        setActionMessage('Failed to connect wallet');
        return;
      }
    }

    setActionLoading(true);
    setActionMessage('');
    try {
      await transferAdmin(contractId, newAdmin);
      setActionMessage('Admin transferred successfully!');
      setNewAdmin('');
      loadTokenInfo();
    } catch (e: any) {
      setActionMessage(e.message || 'Transfer failed');
    } finally {
      setActionLoading(false);
    }
  }

  function truncateAddress(address: string): string {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }

  function handleCopy(address: string) {
    navigator.clipboard.writeText(address);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading token info...</div>
      </div>
    );
  }

  const isAdmin = publicKey && tokenInfo && publicKey.toLowerCase() === tokenInfo.admin.toLowerCase();

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link href="/tokens" className="text-stellar-600 hover:text-stellar-700">
            ← Back to All Tokens
          </Link>
        </div>

        <div className="card mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {tokenInfo?.name || 'Unknown Token'}
              </h1>
              <p className="text-xl text-gray-500">{tokenInfo?.symbol || '???'}</p>
            </div>
            <a
              href={`https://stellar.expert/explorer/testnet/contract/${contractId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-stellar-600 hover:text-stellar-700 text-sm"
            >
              View on Stellar Expert ↗
            </a>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-sm font-medium text-gray-500 mb-1">Contract Address</h2>
              <div className="flex items-center bg-gray-100 rounded-lg p-3">
                <code className="text-sm break-all flex-1">{contractId}</code>
                <button
                  onClick={() => handleCopy(contractId)}
                  className="ml-2 text-stellar-600 hover:text-stellar-700 text-sm"
                >
                  Copy
                </button>
              </div>
            </div>
            
            <div>
              <h2 className="text-sm font-medium text-gray-500 mb-1">Admin Address</h2>
              <div className="flex items-center bg-gray-100 rounded-lg p-3">
                <code className="text-sm break-all flex-1">{tokenInfo?.admin || '???'}</code>
                <button
                  onClick={() => handleCopy(tokenInfo?.admin || '')}
                  className="ml-2 text-stellar-600 hover:text-stellar-700 text-sm"
                >
                  Copy
                </button>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-medium text-gray-500 mb-1">Decimals</h2>
              <p className="text-lg font-medium">{tokenInfo?.decimals ?? 7}</p>
            </div>

            <div>
              <h2 className="text-sm font-medium text-gray-500 mb-1">Total Supply</h2>
              <p className="text-lg font-medium">
                {tokenInfo?.totalSupply 
                  ? formatAmount(tokenInfo.totalSupply, tokenInfo.decimals || 7)
                  : '0'}
              </p>
            </div>
          </div>
        </div>

        <div className="card mb-8">
          <h2 className="text-xl font-semibold mb-4">Check Balance</h2>
          <form onSubmit={handleCheckBalance} className="flex gap-4">
            <input
              type="text"
              value={balanceAddress}
              onChange={(e) => setBalanceAddress(e.target.value)}
              placeholder="Enter Stellar address"
              className="input-field flex-1"
            />
            <button type="submit" className="btn-primary" disabled={balanceLoading}>
              {balanceLoading ? 'Checking...' : 'Check'}
            </button>
          </form>
          {balanceResult !== null && (
            <div className="mt-4 bg-gray-100 rounded-lg p-4">
              <p className="text-sm text-gray-500">Balance:</p>
              <p className="text-xl font-semibold">
                {formatAmount(parseInt(balanceResult) || 0, tokenInfo?.decimals || 7)}
              </p>
            </div>
          )}
        </div>

        {isAdmin && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-4 text-red-600">Admin Panel</h2>
            
            {actionMessage && (
              <div className={`mb-4 p-3 rounded-lg ${actionMessage.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {actionMessage}
              </div>
            )}

            <div className="space-y-6">
              <div>
                <h3 className="font-medium mb-2">Mint Tokens</h3>
                <form onSubmit={handleMint} className="flex gap-4">
                  <input
                    type="text"
                    value={mintTo}
                    onChange={(e) => setMintTo(e.target.value)}
                    placeholder="Recipient address"
                    className="input-field flex-1"
                  />
                  <input
                    type="number"
                    step="any"
                    value={mintAmount}
                    onChange={(e) => setMintAmount(e.target.value)}
                    placeholder="Amount"
                    className="input-field w-32"
                  />
                  <button type="submit" className="btn-primary" disabled={actionLoading}>
                    Mint
                  </button>
                </form>
              </div>

              <div>
                <h3 className="font-medium mb-2">Transfer Admin</h3>
                <form onSubmit={handleTransferAdmin} className="flex gap-4">
                  <input
                    type="text"
                    value={newAdmin}
                    onChange={(e) => setNewAdmin(e.target.value)}
                    placeholder="New admin address"
                    className="input-field flex-1"
                  />
                  <button type="submit" className="btn-secondary" disabled={actionLoading}>
                    Transfer
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Additional Features</h2>
          <div className="grid md:grid-cols-4 gap-4">
            <Link href={`/token/${contractId}/vesting`}>
              <div className="card text-center hover:border-stellar-500 border-2 border-transparent transition-all cursor-pointer">
                <div className="text-2xl mb-2">📅</div>
                <p className="font-medium">Vesting</p>
              </div>
            </Link>
            <Link href={`/token/${contractId}/airdrop`}>
              <div className="card text-center hover:border-stellar-500 border-2 border-transparent transition-all cursor-pointer">
                <div className="text-2xl mb-2">🎁</div>
                <p className="font-medium">Airdrop</p>
              </div>
            </Link>
            <Link href={`/token/${contractId}/analytics`}>
              <div className="card text-center hover:border-stellar-500 border-2 border-transparent transition-all cursor-pointer">
                <div className="text-2xl mb-2">📊</div>
                <p className="font-medium">Analytics</p>
              </div>
            </Link>
            <Link href={`/token/${contractId}/lock`}>
              <div className="card text-center hover:border-stellar-500 border-2 border-transparent transition-all cursor-pointer">
                <div className="text-2xl mb-2">🔒</div>
                <p className="font-medium">Lock</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}