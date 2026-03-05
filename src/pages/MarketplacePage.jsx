import { useState, useMemo } from 'react';
import { useWeb3 } from '../context/Web3Context';
import {
    Star, ExternalLink, Globe, Hash, CheckCircle,
    FileText, Copy, Zap, Award, TrendingUp, Clock,
    AlertCircle, RefreshCw, Sparkles, Eye, Shield
} from 'lucide-react';
import { toast } from 'react-toastify';
import { IPFS_GATEWAY, mockTransaction } from '../utils/web3Utils';
import './MarketplacePage.css';

// ── Helpers ──────────────────────────────────────────────────────────────────

const timeAgo = (ts) => {
    const diff = Math.floor(Date.now() / 1000) - ts;
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return `${Math.floor(diff / 604800)}w ago`;
};

const truncateHash = (hash, start = 8, end = 6) =>
    hash ? `${hash.slice(0, start)}...${hash.slice(-end)}` : '—';

// ── NFT Card ─────────────────────────────────────────────────────────────────

const NFTCard = ({ nft, onMint, isMinting }) => {
    const copyToClipboard = (text, label) => {
        navigator.clipboard.writeText(text).then(() =>
            toast.success(`${label} copied!`, { autoClose: 1500 })
        );
    };

    return (
        <div className="nft-card glass">
            {/* Preview */}
            <div className="nft-preview">
                <div className="nft-preview-inner">
                    <div className="nft-doc-icon">
                        <FileText size={38} strokeWidth={1.4} />
                    </div>
                    <div className="nft-doc-lines">
                        <div className="nft-line" style={{ width: '78%' }} />
                        <div className="nft-line" style={{ width: '62%' }} />
                        <div className="nft-line" style={{ width: '70%' }} />
                        <div className="nft-line" style={{ width: '50%' }} />
                    </div>
                    <div className="nft-verified-stamp">
                        <CheckCircle size={13} />
                        Ethereum Verified
                    </div>
                </div>

                {/* Token badge — only for minted NFTs */}
                {nft.isNFT && nft.tokenId && (
                    <div className="nft-token-badge">
                        <Star size={10} />
                        #{nft.tokenId}
                    </div>
                )}

                {/* Mint badge for un-minted docs */}
                {!nft.isNFT && (
                    <div className="nft-pending-badge">On-Chain Doc</div>
                )}
            </div>

            {/* Info */}
            <div className="nft-info">
                <div className="nft-header">
                    <div className="nft-badges-row">
                        {nft.isNFT
                            ? <span className="badge badge-yellow"><Star size={8} /> NFT</span>
                            : <span className="badge badge-green"><Shield size={8} /> Verified</span>
                        }
                        {nft.editNote && (
                            <span className="badge badge-cyan" title={nft.editNote}>
                                <Eye size={8} /> Note
                            </span>
                        )}
                    </div>
                    <h3 className="nft-name">{nft.name || 'Untitled Document'}</h3>
                </div>

                {nft.description && (
                    <p className="nft-description">{nft.description}</p>
                )}

                {/* Stats */}
                <div className="nft-stats">
                    <div className="nft-stat">📄 {nft.pageCount || 1} pages</div>
                    <div className="nft-stat">✏️ {nft.annotations || 0} annotations</div>
                    <div className="nft-stat">
                        <Clock size={10} /> {timeAgo(nft.timestamp)}
                    </div>
                </div>

                {/* Owner */}
                <div className="nft-owner-row">
                    <span className="owner-label">Owner</span>
                    <code className="owner-addr">{truncateHash(nft.owner, 6, 4)}</code>
                </div>

                {/* IPFS Hash */}
                <div className="nft-hash-row">
                    <Globe size={10} color="var(--cyan)" />
                    <span>ipfs://{truncateHash(nft.ipfsHash, 14, 4)}</span>
                    <button
                        className="hash-copy-btn"
                        onClick={() => copyToClipboard(nft.ipfsHash, 'IPFS hash')}
                        title="Copy IPFS hash"
                    >
                        <Copy size={9} />
                    </button>
                </div>
            </div>

            {/* Footer */}
            <div className="nft-footer">
                <div className="nft-actions">
                    <a
                        href={`${IPFS_GATEWAY}${nft.ipfsHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost btn-sm"
                        title="View on IPFS"
                    >
                        <Eye size={12} /> IPFS
                    </a>
                    <a
                        href={`https://sepolia.etherscan.io/tx/${nft.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost btn-sm"
                        title="View transaction"
                    >
                        <ExternalLink size={12} />
                    </a>

                    {/* Mint button for docs not yet minted as NFT */}
                    {!nft.isNFT && (
                        <button
                            className="btn btn-primary btn-sm"
                            onClick={() => onMint(nft)}
                            disabled={isMinting}
                        >
                            {isMinting
                                ? <><RefreshCw size={11} className="spin" /> Minting…</>
                                : <><Star size={11} /> Mint NFT</>
                            }
                        </button>
                    )}

                    {/* NFT token display */}
                    {nft.isNFT && nft.tokenId && (
                        <span className="badge badge-yellow" style={{ fontSize: 11 }}>
                            Token #{nft.tokenId}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

// ── Empty State ───────────────────────────────────────────────────────────────

const EmptyGallery = ({ setActivePage }) => (
    <div className="gallery-empty glass">
        <div className="gallery-empty-icon">
            <Sparkles size={52} strokeWidth={1.2} />
        </div>
        <h2 className="gallery-empty-title font-display">No NFTs Yet</h2>
        <p className="gallery-empty-desc">
            Your minted PDF NFTs will appear here. Upload a PDF, save it to the
            blockchain, then mint it as an NFT to see it in your gallery.
        </p>
        <div className="gallery-empty-steps">
            <div className="empty-step">
                <div className="step-num">1</div>
                <span>Upload &amp; edit a PDF</span>
            </div>
            <div className="step-arrow">→</div>
            <div className="empty-step">
                <div className="step-num">2</div>
                <span>Save to blockchain</span>
            </div>
            <div className="step-arrow">→</div>
            <div className="empty-step">
                <div className="step-num">3</div>
                <span>Mint as NFT</span>
            </div>
        </div>
        <button
            className="btn btn-primary btn-lg"
            onClick={() => setActivePage('editor')}
        >
            <Zap size={16} /> Start Creating
        </button>
    </div>
);

// ── Main Page ─────────────────────────────────────────────────────────────────

const MarketplacePage = ({ setActivePage }) => {
    const { documents, isConnected, account, updateDocument } = useWeb3();
    const [filter, setFilter] = useState('all');   // 'all' | 'nft' | 'doc'
    const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest'
    const [mintingId, setMintingId] = useState(null);

    // All blockchain documents (saved via "Save to Chain") — no static data
    const allDocs = useMemo(() => {
        let list = [...documents];
        if (filter === 'nft') list = list.filter(d => d.isNFT);
        if (filter === 'doc') list = list.filter(d => !d.isNFT);
        list.sort((a, b) =>
            sortBy === 'newest' ? b.timestamp - a.timestamp : a.timestamp - b.timestamp
        );
        return list;
    }, [documents, filter, sortBy]);

    const nftCount = useMemo(() => documents.filter(d => d.isNFT).length, [documents]);
    const docCount = documents.length;

    // Mint an existing on-chain document as an NFT
    const handleMint = async (doc) => {
        if (!isConnected) {
            toast.error('Connect your wallet to mint NFTs');
            return;
        }
        setMintingId(doc.id);
        try {
            toast.info('🎨 Minting NFT on Ethereum Sepolia…');
            await mockTransaction(3000);
            const tokenId = Math.floor(Math.random() * 99000) + 1000;
            updateDocument(doc.id, { isNFT: true, tokenId, mintedAt: Math.floor(Date.now() / 1000) });
            toast.success(`🎉 NFT Minted! Token #${tokenId}`, { autoClose: 4000 });
        } catch (err) {
            toast.error('Minting failed: ' + err.message);
        } finally {
            setMintingId(null);
        }
    };

    return (
        <div className="marketplace-page">
            {/* ── Header ── */}
            <div className="marketplace-header">
                <div>
                    <div className="badge badge-yellow" style={{ marginBottom: 12 }}>
                        <Star size={10} /> NFT Gallery
                    </div>
                    <h1 className="marketplace-title font-display">
                        PDF <span className="gradient-text-pink">NFT Gallery</span>
                    </h1>
                    <p className="marketplace-subtitle">
                        Your blockchain-verified PDF documents and NFTs — all stored on Ethereum &amp; IPFS
                    </p>
                </div>
                <button
                    className="btn btn-primary btn-lg"
                    onClick={() => setActivePage('editor')}
                >
                    <Zap size={16} /> Create &amp; Mint
                </button>
            </div>

            {/* ── Live Stats ── */}
            <div className="marketplace-stats">
                <div className="mkt-stat glass">
                    <Award size={20} color="var(--yellow)" />
                    <div>
                        <div className="mkt-stat-value">{nftCount}</div>
                        <div className="mkt-stat-label">NFTs Minted</div>
                    </div>
                </div>
                <div className="mkt-stat glass">
                    <FileText size={20} color="var(--cyan)" />
                    <div>
                        <div className="mkt-stat-value">{docCount}</div>
                        <div className="mkt-stat-label">Total Documents</div>
                    </div>
                </div>
                <div className="mkt-stat glass">
                    <Globe size={20} color="var(--green)" />
                    <div>
                        <div className="mkt-stat-value">IPFS</div>
                        <div className="mkt-stat-label">Decentralised Storage</div>
                    </div>
                </div>
                <div className="mkt-stat glass">
                    <TrendingUp size={20} color="var(--purple)" />
                    <div>
                        <div className="mkt-stat-value">{docCount - nftCount}</div>
                        <div className="mkt-stat-label">Ready to Mint</div>
                    </div>
                </div>
            </div>

            {/* ── Wallet Warning ── */}
            {!isConnected && documents.length === 0 && (
                <div className="wallet-notice glass">
                    <AlertCircle size={16} color="var(--yellow)" />
                    <span>Connect your wallet and save a PDF to the blockchain to see your NFTs here.</span>
                </div>
            )}

            {/* ── Filters + Sort (only if there are docs) ── */}
            {documents.length > 0 && (
                <div className="gallery-controls">
                    <div className="filter-tabs">
                        {[
                            { id: 'all', label: `All (${docCount})` },
                            { id: 'nft', label: `NFTs (${nftCount})` },
                            { id: 'doc', label: `Docs (${docCount - nftCount})` },
                        ].map(f => (
                            <button
                                key={f.id}
                                className={`category-tab ${filter === f.id ? 'active' : ''}`}
                                onClick={() => setFilter(f.id)}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setSortBy(s => s === 'newest' ? 'oldest' : 'newest')}
                    >
                        <RefreshCw size={12} />
                        {sortBy === 'newest' ? 'Newest first' : 'Oldest first'}
                    </button>
                </div>
            )}

            {/* ── NFT Grid or Empty State ── */}
            {documents.length === 0 ? (
                <EmptyGallery setActivePage={setActivePage} />
            ) : allDocs.length === 0 ? (
                <div className="mkt-empty glass">
                    <Star size={40} strokeWidth={1.2} />
                    <h3>No {filter === 'nft' ? 'NFTs' : 'documents'} found</h3>
                    {filter === 'nft' && (
                        <p>Mint one of your on-chain documents as an NFT to see it here.</p>
                    )}
                </div>
            ) : (
                <div className="nft-grid">
                    {allDocs.map(doc => (
                        <NFTCard
                            key={doc.id}
                            nft={doc}
                            onMint={handleMint}
                            isMinting={mintingId === doc.id}
                        />
                    ))}
                </div>
            )}

            {/* ── Bottom info ── */}
            <div className="marketplace-info glass">
                <div className="info-block">
                    <Globe size={16} color="var(--cyan)" />
                    <div>
                        <strong>IPFS Storage</strong>
                        <p>Documents permanently stored on the InterPlanetary File System</p>
                    </div>
                </div>
                <div className="info-block">
                    <Hash size={16} color="var(--purple)" />
                    <div>
                        <strong>Ethereum NFTs</strong>
                        <p>Each document can be minted as an ERC-721 token with on-chain ownership</p>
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
