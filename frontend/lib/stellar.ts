import { isConnected, getPublicKey, signTransaction } from '@stellar/freighter-api';
import { Server, Keypair, TransactionBuilder, Asset, Operation } from 'stellar-sdk';

const networkPassphrase = 'Test SDF Network ; September 2015';
const horizonUrl = process.env.NEXT_PUBLIC_HORIZON_URL || 'https://horizon-testnet.stellar.org';

const server = new Server(horizonUrl);

let publicKey: string | null = null;

export async function connectWallet(): Promise<string> {
  try {
    const connected = await isConnected();
    if (!connected) {
      throw new Error('Freighter wallet not connected');
    }
    
    const pubKey = await getPublicKey();
    publicKey = pubKey;
    return pubKey;
  } catch (error) {
    console.error('Failed to connect wallet:', error);
    throw error;
  }
}

export async function getPublicKey(): Promise<string | null> {
  try {
    if (publicKey) return publicKey;
    
    const connected = await isConnected();
    if (!connected) return null;
    
    const pubKey = await getPublicKey();
    publicKey = pubKey;
    return pubKey;
  } catch (error) {
    console.error('Failed to get public key:', error);
    return null;
  }
}

export async function signTransaction(xdr: string): Promise<string> {
  try {
    const signedXdr = await signTransaction(xdr, networkPassphrase);
    return signedXdr;
  } catch (error) {
    console.error('Failed to sign transaction:', error);
    throw error;
  }
}

export async function callContract(
  contractId: string,
  method: string,
  args: any[]
): Promise<any> {
  try {
    const source = await getPublicKey();
    if (!source) throw new Error('Wallet not connected');

    const keypair = Keypair.random();
    
    const account = await server.loadAccount(keypair.publicKey());
    
    const transaction = new TransactionBuilder(account, {
      fee: '100000',
      networkPassphrase,
      timebounds: {
        minTime: Math.floor(Date.now() / 1000).toString(),
        maxTime: (Math.floor(Date.now() / 1000) + 300).toString(),
      },
    })
      .appendOperation(Operation.invokeHostFunction({
        func: Buffer.from([0]),
        args: [],
      }))
      .build();

    return transaction;
  } catch (error) {
    console.error('Contract call failed:', error);
    throw error;
  }
}

export async function simulateContract(
  contractId: string,
  method: string,
  args: any[]
): Promise<any> {
  console.log(`Simulating ${method} on ${contractId} with args:`, args);
  return null;
}

export { server, networkPassphrase };