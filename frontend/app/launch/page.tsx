'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { connectWallet, getPublicKey } from '@/lib/stellar';
import { deployToken, formatAmount, toStroops } from '@/lib/contract';

export default function Launch() {
  const router = useRouter();
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'connect' | 'form' | 'deploying' | 'success'>('connect');
  
  const [formData, setFormData] = useState({
    name: '',
    symbol: '',
    decimals: '7',
    totalSupply: '',
  });
  const [salt, setSalt] = useState('');
  const [deployedAddress, setDeployedAddress] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    checkWallet();
  }, []);

  async function checkWallet() {
    try {
      const pk = await getPublicKey();
      if (pk) {
        setPublicKey(pk);
        setStep('form');
      }
    } catch (e) {
      console.log('No wallet connected');
    }
  }

  async function handleConnect() {
    try {
      const pk = await connectWallet();
      setPublicKey(pk);
      setStep('form');
    } catch (e: any) {
      setError(e.message || 'Failed to connect wallet');
    }
  }

  function generateSalt(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  useEffect(() => {
    setSalt(generateSalt());
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.symbol || !formData.totalSupply) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.symbol !== formData.symbol.toUpperCase()) {
      setError('Token symbol must be uppercase');
      return;
    }

    setStep('deploying');
    deployToken(
      formData.name,
      formData.symbol.toUpperCase(),
      parseInt(formData.decimals),
      parseFloat(formData.totalSupply),
      salt
    )
      .then((address) => {
        setDeployedAddress(address);
        setStep('success');
      })
      .catch((e: any) => {
        setError(e.message || 'Deployment failed');
        setStep('form');
      });
  }

  function handleCopy(address: string) {
    navigator.clipboard.writeText(address);
  }

  if (step === 'connect') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card max-w-md w-full text-center">
          <h1 className="text-2xl font-bold mb-4">Connect Your Wallet</h1>
          <p className="text-gray-600 mb-6">
            Connect your Freighter wallet to deploy tokens on Stellar.
          </p>
          
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
          
          <button onClick={handleConnect} className="btn-primary w-full">
            Connect Freighter Wallet
          </button>
        </div>
      </div>
    );
  }

  if (step === 'deploying') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card max-w-md w-full text-center">
          <div className="text-4xl mb-4">⏳</div>
          <h1 className="text-2xl font-bold mb-2">Deploying Your Token</h1>
          <p className="text-gray-600">
            Please wait while we deploy your token to the Stellar network...
          </p>
        </div>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card max-w-md w-full text-center">
          <div className="text-4xl mb-4">✅</div>
          <h1 className="text-2xl font-bold mb-2">Token Deployed!</h1>
          <p className="text-gray-600 mb-6">
            Your token has been successfully deployed to the Stellar network.
          </p>
          
          <div className="bg-gray-100 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-500 mb-1">Contract Address</p>
            <div className="flex items-center justify-between">
              <code className="text-sm break-all">{deployedAddress}</code>
              <button
                onClick={() => handleCopy(deployedAddress)}
                className="ml-2 text-stellar-600 hover:text-stellar-700 text-sm"
              >
                Copy
              </button>
            </div>
          </div>
          
          <div className="flex space-x-4">
            <Link href={`/token/${deployedAddress}`} className="flex-1">
              <button className="btn-primary w-full">
                View Token
              </button>
            </Link>
            <Link href="/launch" className="flex-1">
              <button className="btn-secondary w-full">
                Deploy Another
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Deploy Your Token
          </h1>
          <p className="text-gray-600">
            Fill in the details below to launch your SEP-0041 compliant token.
          </p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6 max-w-2xl mx-auto">
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          <div className="card">
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Token Name *
                  </label>
                  <input
                    type="text"
                    maxLength={32}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="My Token"
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Token Symbol * (uppercase)
                  </label>
                  <input
                    type="text"
                    maxLength={12}
                    value={formData.symbol}
                    onChange={(e) => setFormData({ ...formData, symbol: e.target.value.toUpperCase() })}
                    placeholder="MTK"
                    className="input-field uppercase"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Decimals
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={18}
                    value={formData.decimals}
                    onChange={(e) => setFormData({ ...formData, decimals: e.target.value })}
                    className="input-field"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Default is 7 (same as XLM)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Supply *
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={formData.totalSupply}
                    onChange={(e) => setFormData({ ...formData, totalSupply: e.target.value })}
                    placeholder="1000000"
                    className="input-field"
                    required
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Enter in human-readable units (not stroops)
                  </p>
                </div>

                <button type="submit" className="btn-primary w-full">
                  Deploy Token
                </button>
              </div>
            </form>
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Preview</h2>
            
            {formData.name || formData.symbol ? (
              <div className="space-y-4">
                <div className="bg-stellar-50 p-6 rounded-lg text-center">
                  <div className="text-3xl font-bold text-stellar-600 mb-2">
                    {formData.name || 'Token Name'}
                  </div>
                  <div className="text-xl text-stellar-500">
                    ({formData.symbol || 'SYM'})
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Decimals:</span>
                    <span className="font-medium">{formData.decimals}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Total Supply:</span>
                    <span className="font-medium">
                      {formData.totalSupply 
                        ? formatAmount(toStroops(parseFloat(formData.totalSupply) || 0, parseInt(formData.decimals) || 7), parseInt(formData.decimals) || 7)
                        : '0'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                Fill in the form to see a preview
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}