import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import {
    isMetaMaskInstalled,
    connectWallet,
    getCurrentAccount,
    getBalance,
    getChainId,
    formatAddress,
    switchNetwork
} from '../utils/web3Utils';
import { CONTRACT_ABI, CONTRACT_ADDRESS, TARGET_NETWORK } from '../contracts/contractConfig';
import { toast } from 'react-toastify';

const Web3Context = createContext(null);

const STORAGE_KEY = 'pdfchain_documents';

// Load persisted documents from localStorage
const loadDocuments = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
};

// Save documents to localStorage
const saveDocuments = (docs) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
    } catch { /* quota exceeded, ignore */ }
};

export const useWeb3 = () => {
    const ctx = useContext(Web3Context);
    if (!ctx) throw new Error('useWeb3 must be inside Web3Provider');
    return ctx;
};

export const Web3Provider = ({ children }) => {
    const [account, setAccount] = useState(null);
    const [balance, setBalance] = useState('0');
    const [chainId, setChainId] = useState(null);
    const [isConnecting, setIsConnecting] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [contract, setContract] = useState(null);
    const [provider, setProvider] = useState(null);
    const [documents, setDocuments] = useState(loadDocuments);
    const [totalDocs, setTotalDocs] = useState(() => loadDocuments().length);
    const [networkName, setNetworkName] = useState('');

    // Persist documents whenever they change
    useEffect(() => {
        saveDocuments(documents);
    }, [documents]);

    const initProvider = useCallback(async () => {
        if (!isMetaMaskInstalled()) return;

        const web3Provider = new ethers.providers.Web3Provider(window.ethereum);
        setProvider(web3Provider);

        const signer = web3Provider.getSigner();

        if (CONTRACT_ADDRESS !== '0x0000000000000000000000000000000000000000') {
            const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
            setContract(contractInstance);
        }
    }, []);

    const loadAccountData = useCallback(async (addr) => {
        const bal = await getBalance(addr);
        const cid = await getChainId();
        setBalance(parseFloat(bal).toFixed(4));
        setChainId(cid);

        // Get network name
        if (cid === TARGET_NETWORK.chainId) {
            setNetworkName(TARGET_NETWORK.chainName);
        } else if (cid === '0x1') {
            setNetworkName('Ethereum Mainnet');
        } else {
            setNetworkName('Unknown Network');
        }
    }, []);

    const connect = useCallback(async () => {
        setIsConnecting(true);
        try {
            const addr = await connectWallet();
            setAccount(addr);
            setIsConnected(true);
            await loadAccountData(addr);
            await initProvider();
            toast.success(`Connected: ${formatAddress(addr)}`, { icon: '🦊' });
        } catch (err) {
            toast.error(err.message || 'Failed to connect wallet');
        } finally {
            setIsConnecting(false);
        }
    }, [loadAccountData, initProvider]);

    const disconnect = useCallback(() => {
        setAccount(null);
        setBalance('0');
        setIsConnected(false);
        setChainId(null);
        setContract(null);
        toast.info('Wallet disconnected');
    }, []);

    // Check if already connected on mount
    useEffect(() => {
        const checkConnection = async () => {
            const addr = await getCurrentAccount();
            if (addr) {
                setAccount(addr);
                setIsConnected(true);
                await loadAccountData(addr);
                await initProvider();
            }
        };
        checkConnection();
    }, [loadAccountData, initProvider]);

    // Listen for account/chain changes
    useEffect(() => {
        if (!window.ethereum) return;

        const handleAccountsChanged = (accounts) => {
            if (accounts.length === 0) {
                disconnect();
            } else {
                setAccount(accounts[0]);
                loadAccountData(accounts[0]);
            }
        };

        const handleChainChanged = (cid) => {
            setChainId(cid);
            window.location.reload();
        };

        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', handleChainChanged);

        return () => {
            window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
            window.ethereum.removeListener('chainChanged', handleChainChanged);
        };
    }, [disconnect, loadAccountData]);

    // Add a new document (persisted to localStorage)
    const addDocument = useCallback((doc) => {
        const newDoc = { ...doc, id: doc.id || (Date.now() + Math.random()) };
        setDocuments(prev => {
            const updated = [newDoc, ...prev];
            saveDocuments(updated);
            return updated;
        });
        setTotalDocs(prev => prev + 1);
    }, []);

    // Update an existing document (persisted to localStorage)
    const updateDocument = useCallback((id, updates) => {
        setDocuments(prev => {
            const updated = prev.map(d => d.id === id ? { ...d, ...updates } : d);
            saveDocuments(updated);
            return updated;
        });
    }, []);

    // Remove a document
    const removeDocument = useCallback((id) => {
        setDocuments(prev => {
            const updated = prev.filter(d => d.id !== id);
            saveDocuments(updated);
            return updated;
        });
        setTotalDocs(prev => Math.max(0, prev - 1));
    }, []);

    // Clear all documents
    const clearDocuments = useCallback(() => {
        setDocuments([]);
        setTotalDocs(0);
        saveDocuments([]);
    }, []);

    const isCorrectNetwork = chainId === TARGET_NETWORK.chainId;

    return (
        <Web3Context.Provider value={{
            account,
            balance,
            chainId,
            networkName,
            isConnecting,
            isConnected,
            isCorrectNetwork,
            contract,
            provider,
            documents,
            totalDocs,
            connect,
            disconnect,
            switchNetwork,
            addDocument,
            updateDocument,
            removeDocument,
            clearDocuments,
            formatAddress: (addr) => formatAddress(addr || account),
        }}>
            {children}
        </Web3Context.Provider>
    );
};
