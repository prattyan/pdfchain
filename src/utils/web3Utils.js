import { ethers } from 'ethers';
import { CONTRACT_ABI, CONTRACT_ADDRESS, TARGET_NETWORK } from '../contracts/contractConfig';

// Check if MetaMask is installed
export const isMetaMaskInstalled = () => {
    return typeof window.ethereum !== 'undefined' && window.ethereum.isMetaMask;
};

// Connect wallet
export const connectWallet = async () => {
    if (!isMetaMaskInstalled()) {
        throw new Error('MetaMask is not installed. Please install MetaMask to use this dApp.');
    }

    const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
    });

    return accounts[0];
};

// Get current account
export const getCurrentAccount = async () => {
    if (!isMetaMaskInstalled()) return null;

    const accounts = await window.ethereum.request({
        method: 'eth_accounts'
    });

    return accounts.length > 0 ? accounts[0] : null;
};

// Get ETH balance
export const getBalance = async (address) => {
    if (!isMetaMaskInstalled()) return '0';

    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const balance = await provider.getBalance(address);
    return ethers.utils.formatEther(balance);
};

// Switch to target network
export const switchNetwork = async () => {
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: TARGET_NETWORK.chainId }]
        });
    } catch (error) {
        if (error.code === 4902) {
            await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [TARGET_NETWORK]
            });
        } else {
            throw error;
        }
    }
};

// Get contract instance
export const getContract = async () => {
    if (!isMetaMaskInstalled()) throw new Error('MetaMask not installed');

    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();

    if (CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
        // Return a mock contract for demo purposes
        return null;
    }

    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
};

// Get chain ID
export const getChainId = async () => {
    if (!isMetaMaskInstalled()) return null;
    const chainId = await window.ethereum.request({ method: 'eth_chainId' });
    return chainId;
};

// Format address
export const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

// Format timestamp
export const formatTimestamp = (timestamp) => {
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// IPFS Gateway
export const IPFS_GATEWAY = 'https://gateway.pinata.cloud/ipfs/';
export const IPFS_GATEWAY_2 = 'https://ipfs.io/ipfs/';

export const getIPFSUrl = (hash) => {
    return `${IPFS_GATEWAY}${hash}`;
};

// Mock blockchain transactions for demo (when no contract is deployed)
export const mockTransaction = async (delay = 2000) => {
    await new Promise(resolve => setTimeout(resolve, delay));
    const txHash = '0x' + Array.from({ length: 64 }, () =>
        Math.floor(Math.random() * 16).toString(16)
    ).join('');
    return {
        hash: txHash,
        wait: async () => ({ status: 1, transactionHash: txHash })
    };
};

// Upload to IPFS via Pinata (requires API keys in env)
export const uploadToIPFS = async (file, onProgress) => {
    // Simulate IPFS upload with a mock hash
    // In production, use Pinata SDK or NFT.Storage

    const fakeUpload = async () => {
        for (let i = 0; i <= 100; i += 10) {
            await new Promise(r => setTimeout(r, 200));
            if (onProgress) onProgress(i);
        }
        // Generate deterministic-looking hash from file name
        const hash = 'Qm' + btoa(file.name + file.size + Date.now())
            .replace(/[^a-zA-Z0-9]/g, '')
            .slice(0, 44);
        return hash;
    };

    return await fakeUpload();
};
