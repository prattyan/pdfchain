import { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import {
    Star,
    ExternalLink,
    Eye,
    Share2,
    TrendingUp,
    Award,
    Zap,
    Globe,
    Hash,
    CheckCircle,
    FileText,
    Copy
} from 'lucide-react';
import { toast } from 'react-toastify';
import { IPFS_GATEWAY } from '../utils/web3Utils';
import './MarketplacePage.css';

// Mock NFT gallery data for demo
const DEMO_NFTS = [
    {
        id: 'demo-1',
        name: 'Smart Contract Agreement #001',
        description: 'Official legal agreement recorded immutably on Ethereum blockchain.',
        tokenId: 42,
        owner: '0x742d35Cc6634C0532925a3b8D4C9E2dA9e59F014',
        ipfsHash: 'QmYwAPJzv5CZsnA1d3zjYP2MpFTsGFgMVeGj1R6fXgC3UR',
        txHash: '0x4f3c8e9ad1b2c7f6e5d4a8b7c6e5f4d3c2b1a9f8e7d6c5b4a3f2e1d0c9b8a7',
        pageCount: 12,
        annotations: 8,
        isNFT: true,
        timestamp: Math.floor(Date.now() / 1000) - 86400,
        price: '0.05',
        listed: true,
        category: 'Legal'
    },
    {
        id: 'demo-2',
        name: 'Research Paper: DeFi Protocols',
        description: 'Groundbreaking research on decentralized finance protocols and their implications.',
        tokenId: 107,
        owner: '0x1f2e3d4c5b6a7f8e9d0c1b2a3f4e5d6c7b8a9f0',
        ipfsHash: 'QmZ4tDuvesekSs4qM5ZBmyDfJsZLodAE3Nfv4Cy7bAaP8',
        txHash: '0xb2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
        pageCount: 24,
        annotations: 15,
        isNFT: true,
        timestamp: Math.floor(Date.now() / 1000) - 172800,
        price: '0.12',
        listed: true,
        category: 'Research'
    },
    {
        id: 'demo-3',
        name: 'NFT Whitepaper v2.0',
        description: 'Complete technical whitepaper for the next generation NFT standard ERC-4907.',
        tokenId: 258,
        owner: '0x9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0',
        ipfsHash: 'QmSomeHashThatLooksRealButIsntActuallyOnIPFS123',
        txHash: '0xc3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3',
        pageCount: 8,
        annotations: 3,
        isNFT: true,
        timestamp: Math.floor(Date.now() / 1000) - 259200,
        price: '0.08',
        listed: false,
        category: 'Technical'
    },
];

const categoryColors = {
    Legal: 'badge-purple',
    Research: 'badge-cyan',
    Technical: 'badge-green',
    Art: 'badge-pink',
    Other: 'badge-yellow'
};

const NFTCard = ({ nft }) => {
    const copyHash = () => {
        navigator.clipboard.writeText(nft.ipfsHash);
        toast.success('IPFS hash copied!');
    };

    const timeAgo = (ts) => {
        const diff = Math.floor(Date.now() / 1000) - ts;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        return `${Math.floor(diff / 86400)}d ago`;
    };

    return (
        <div className="nft-card glass">
            {/* NFT Preview */}
            <div className="nft-preview">
                <div className="nft-preview-inner">
                    <div className="nft-doc-icon">
                        <FileText size={36} strokeWidth={1.5} />
                    </div>
                    <div className="nft-doc-lines">
                        <div className="nft-line" style={{ width: '80%' }}></div>
                        <div className="nft-line" style={{ width: '65%' }}></div>
                        <div className="nft-line" style={{ width: '75%' }}></div>
                        <div className="nft-line" style={{ width: '55%' }}></div>
                    </div>
                    <div className="nft-verified-stamp">
                        <CheckCircle size={14} />
                        Ethereum Verified
                    </div>
                </div>
                <div className="nft-token-badge">
                    <Star size={10} />
                    #{nft.tokenId}
                </div>
                {nft.listed && (
                    <div className="nft-listed-badge">For Sale</div>
                )}
            </div>

            {/* NFT Info */}
            <div className="nft-info">
                <div className="nft-header">
                    <div>
                        <div className={`badge ${categoryColors[nft.category] || 'badge-purple'}`}>
                            {nft.category}
                        </div>
                        <h3 className="nft-name">{nft.name}</h3>
                    </div>
                </div>

                <p className="nft-description">{nft.description}</p>

                <div className="nft-stats">
                    <div className="nft-stat">📄 {nft.pageCount} pages</div>
                    <div className="nft-stat">✏️ {nft.annotations} annotations</div>
                    <div className="nft-stat">🕐 {timeAgo(nft.timestamp)}</div>
                </div>

                <div className="nft-hash-row">
                    <Globe size={10} color="var(--cyan)" />
                    <span>ipfs://{nft.ipfsHash.slice(0, 18)}...</span>
                    <button className="hash-copy-btn" onClick={copyHash}>
                        <Copy size={9} />
                    </button>
                </div>
            </div>

            {/* NFT Footer */}
            <div className="nft-footer">
                {nft.listed && (
                    <div className="nft-price">
                        <span className="price-label">Price</span>
                        <span className="price-value">{nft.price} ETH</span>
                    </div>
                )}
                <div className="nft-actions">
                    <a
                        href={`https://sepolia.etherscan.io/tx/${nft.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost btn-sm"
                    >
                        <ExternalLink size={12} />
                    </a>
                    {nft.listed && (
                        <button
                            className="btn btn-primary btn-sm"
                            onClick={() => toast.info('Connect wallet to purchase NFT documents')}
                        >
                            Buy Now
                        </button>
                    )}
                    {!nft.listed && (
                        <span className="badge badge-purple">Not Listed</span>
                    )}
                </div>
            </div>
        </div>
    );
};

const MarketplacePage = ({ setActivePage }) => {
    const { documents } = useWeb3();
    const [activeCategory, setActiveCategory] = useState('all');

    // Combine demo NFTs with user's minted NFTs
    const userNFTs = documents.filter(d => d.isNFT).map(d => ({
        ...d,
        category: 'Personal',
        listed: false,
        price: '0.01'
    }));

    const allNFTs = [...DEMO_NFTS, ...userNFTs];
    const filteredNFTs = activeCategory === 'all'
        ? allNFTs
        : allNFTs.filter(n => n.category === activeCategory);

    const categories = ['all', ...new Set(allNFTs.map(n => n.category))];
    const totalVolume = allNFTs.filter(n => n.listed).reduce((s, n) => s + parseFloat(n.price || 0), 0);

    return (
        <div className="marketplace-page">
            {/* Header */}
            <div className="marketplace-header">
                <div>
                    <div className="badge badge-yellow" style={{ marginBottom: 12 }}>
                        <Star size={10} /> NFT Gallery
                    </div>
                    <h1 className="marketplace-title font-display">
                        PDF <span className="gradient-text-pink">NFT Gallery</span>
                    </h1>
                    <p className="marketplace-subtitle">
                        Discover and collect blockchain-verified PDF documents minted as NFTs on Ethereum
                    </p>
                </div>
                <button className="btn btn-primary btn-lg" onClick={() => setActivePage('editor')}>
                    <Zap size={16} /> Create & Mint
                </button>
            </div>

            {/* Stats Row */}
            <div className="marketplace-stats">
                <div className="mkt-stat glass">
                    <Award size={20} color="var(--yellow)" />
                    <div>
                        <div className="mkt-stat-value">{allNFTs.length}</div>
                        <div className="mkt-stat-label">Total NFTs</div>
                    </div>
                </div>
                <div className="mkt-stat glass">
                    <TrendingUp size={20} color="var(--green)" />
                    <div>
                        <div className="mkt-stat-value">{totalVolume.toFixed(2)} ETH</div>
                        <div className="mkt-stat-label">Total Volume</div>
                    </div>
                </div>
                <div className="mkt-stat glass">
                    <Globe size={20} color="var(--cyan)" />
                    <div>
                        <div className="mkt-stat-value">IPFS</div>
                        <div className="mkt-stat-label">Decentralized Storage</div>
                    </div>
                </div>
                <div className="mkt-stat glass">
                    <CheckCircle size={20} color="var(--purple)" />
                    <div>
                        <div className="mkt-stat-value">100%</div>
                        <div className="mkt-stat-label">On-Chain Verified</div>
                    </div>
                </div>
            </div>

            {/* Category Filter */}
            <div className="category-tabs">
                {categories.map(cat => (
                    <button
                        key={cat}
                        className={`category-tab ${activeCategory === cat ? 'active' : ''}`}
                        onClick={() => setActiveCategory(cat)}
                    >
                        {cat === 'all' ? `All NFTs (${allNFTs.length})` : cat}
                    </button>
                ))}
            </div>

            {/* NFT Grid */}
            {filteredNFTs.length === 0 ? (
                <div className="mkt-empty glass">
                    <Star size={48} strokeWidth={1.2} />
                    <h3>No NFTs Available</h3>
                    <p>Be the first to mint a PDF NFT!</p>
                    <button className="btn btn-primary" onClick={() => setActivePage('editor')}>
                        <Zap size={16} /> Create PDF NFT
                    </button>
                </div>
            ) : (
                <div className="nft-grid">
                    {filteredNFTs.map(nft => (
                        <NFTCard key={nft.id} nft={nft} />
                    ))}
                </div>
            )}

            {/* Bottom Info */}
            <div className="marketplace-info glass">
                <div className="info-block">
                    <Globe size={16} color="var(--cyan)" />
                    <div>
                        <strong>IPFS Storage</strong>
                        <p>All documents permanently stored on the InterPlanetary File System</p>
                    </div>
                </div>
                <div className="info-block">
                    <Hash size={16} color="var(--purple)" />
                    <div>
                        <strong>Ethereum NFTs</strong>
                        <p>Each document minted as an ERC-721 token with on-chain ownership</p>
                    </div>
                </div>
                <div className="info-block">
                    <CheckCircle size={16} color="var(--green)" />
                    <div>
                        <strong>Verified Authenticity</strong>
                        <p>Every edit and transfer recorded immutably on the blockchain</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MarketplacePage;
