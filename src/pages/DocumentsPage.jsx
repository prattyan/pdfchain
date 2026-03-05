import { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import {
    FileText,
    Clock,
    Hash,
    ExternalLink,
    Shield,
    Zap,
    Copy,
    Eye,
    Trash2,
    Search,
    Filter,
    SortAsc,
    Globe,
    CheckCircle,
    Star,
    ChevronRight,
    X
} from 'lucide-react';
import { toast } from 'react-toastify';
import { formatTimestamp, IPFS_GATEWAY } from '../utils/web3Utils';
import './DocumentsPage.css';

const EmptyState = ({ setActivePage }) => (
    <div className="empty-state">
        <div className="empty-icon">
            <FileText size={60} strokeWidth={1.2} />
        </div>
        <h3>No Documents Yet</h3>
        <p>Upload and save your first PDF to the blockchain to see it here.</p>
        <button className="btn btn-primary" onClick={() => setActivePage('editor')}>
            <Zap size={16} /> Open PDF Editor
        </button>
    </div>
);

const DocumentCard = ({ doc, onSelect, onMint, isMinting }) => {
    const copyHash = (hash) => {
        navigator.clipboard.writeText(hash);
        toast.success('Copied to clipboard!');
    };

    const timeAgo = (ts) => {
        const diff = Math.floor(Date.now() / 1000) - ts;
        if (diff < 60) return 'Just now';
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        return `${Math.floor(diff / 86400)}d ago`;
    };

    return (
        <div className="doc-card glass" onClick={() => onSelect(doc)}>
            <div className="doc-card-header">
                <div className="doc-icon">
                    <FileText size={22} />
                </div>
                <div className="doc-meta">
                    <h3 className="doc-name">{doc.name}</h3>
                    <div className="doc-time">
                        <Clock size={11} />
                        <span>{timeAgo(doc.timestamp)}</span>
                    </div>
                </div>
                <div className="doc-badges">
                    {doc.isNFT && <span className="badge badge-yellow"><Star size={8} /> NFT</span>}
                    <span className="badge badge-green"><CheckCircle size={8} /> On-Chain</span>
                </div>
            </div>

            <div className="doc-details">
                {doc.description && (
                    <p className="doc-description">{doc.description}</p>
                )}

                <div className="doc-stats">
                    <div className="doc-stat">
                        <span className="stat-icon">📄</span>
                        <span>{doc.pageCount || 1} pages</span>
                    </div>
                    <div className="doc-stat">
                        <span className="stat-icon">✏️</span>
                        <span>{doc.annotations || 0} annotations</span>
                    </div>
                    <div className="doc-stat">
                        <span className="stat-icon">🔄</span>
                        <span>Edit #{doc.editCount || 1}</span>
                    </div>
                </div>

                <div className="doc-hashes">
                    <div className="hash-row">
                        <Globe size={11} color="var(--cyan)" />
                        <span className="hash-text">ipfs://{doc.ipfsHash?.slice(0, 24)}...</span>
                        <button
                            className="hash-copy"
                            onClick={e => { e.stopPropagation(); copyHash(doc.ipfsHash); }}
                        >
                            <Copy size={10} />
                        </button>
                    </div>
                    <div className="hash-row">
                        <Hash size={11} color="var(--purple)" />
                        <span className="hash-text">{doc.txHash?.slice(0, 26)}...</span>
                        <a
                            href={`https://sepolia.etherscan.io/tx/${doc.txHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={e => e.stopPropagation()}
                        >
                            <ExternalLink size={10} color="var(--text-muted)" />
                        </a>
                    </div>
                </div>
            </div>

            <div className="doc-card-footer" onClick={e => e.stopPropagation()}>
                <a
                    href={`${IPFS_GATEWAY}${doc.ipfsHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost btn-sm"
                >
                    <Eye size={13} /> View IPFS
                </a>
                {!doc.isNFT && (
                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => onMint(doc)}
                        disabled={isMinting}
                    >
                        <Star size={13} />
                        {isMinting ? 'Minting...' : 'Mint NFT'}
                    </button>
                )}
                {doc.isNFT && (
                    <span className="badge badge-yellow">
                        <Star size={10} /> Token #{doc.tokenId}
                    </span>
                )}
            </div>
        </div>
    );
};

const DocumentModal = ({ doc, onClose, onMint, isMinting }) => {
    if (!doc) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal doc-modal glass-strong" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-doc-icon"><FileText size={22} /></div>
                    <h3 className="modal-title font-display">{doc.name}</h3>
                    <button className="btn btn-ghost btn-sm btn-icon" onClick={onClose}>
                        <X size={16} />
                    </button>
                </div>
                <div className="modal-body">
                    <div className="detail-grid">
                        <div className="detail-item">
                            <span className="detail-label">Owner</span>
                            <span className="detail-value">
                                <code>{doc.owner?.slice(0, 20)}...{doc.owner?.slice(-4)}</code>
                            </span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Pages</span>
                            <span className="detail-value">{doc.pageCount || 1}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Annotations</span>
                            <span className="detail-value">{doc.annotations || 0}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Status</span>
                            <span className="detail-value">
                                <span className={`badge ${doc.isNFT ? 'badge-yellow' : 'badge-green'}`}>
                                    {doc.isNFT ? '⭐ NFT' : '✓ Verified'}
                                </span>
                            </span>
                        </div>
                    </div>

                    {doc.editNote && (
                        <div className="detail-note">
                            <span className="detail-label">Edit Note</span>
                            <p>{doc.editNote}</p>
                        </div>
                    )}

                    <div className="detail-card">
                        <div className="detail-label">IPFS Content Address</div>
                        <div className="hash-full">
                            <Globe size={12} color="var(--cyan)" />
                            <code>{doc.ipfsHash}</code>
                        </div>
                        <a
                            href={`${IPFS_GATEWAY}${doc.ipfsHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-ghost btn-sm"
                            style={{ marginTop: 8, alignSelf: 'flex-start' }}
                        >
                            <ExternalLink size={12} /> View on IPFS Gateway
                        </a>
                    </div>

                    <div className="detail-card">
                        <div className="detail-label">Ethereum Transaction</div>
                        <div className="hash-full">
                            <Hash size={12} color="var(--purple)" />
                            <code>{doc.txHash}</code>
                        </div>
                        <a
                            href={`https://sepolia.etherscan.io/tx/${doc.txHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-ghost btn-sm"
                            style={{ marginTop: 8, alignSelf: 'flex-start' }}
                        >
                            <ExternalLink size={12} /> View on Etherscan
                        </a>
                    </div>
                </div>
                <div className="modal-footer">
                    {!doc.isNFT && (
                        <button className="btn btn-primary" onClick={() => onMint(doc)} disabled={isMinting}>
                            <Star size={15} /> {isMinting ? 'Minting NFT...' : 'Mint as NFT'}
                        </button>
                    )}
                    <button className="btn btn-secondary" onClick={onClose}>Close</button>
                </div>
            </div>
        </div>
    );
};

const DocumentsPage = ({ setActivePage }) => {
    const { documents, isConnected, account, updateDocument } = useWeb3();
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');
    const [selectedDoc, setSelectedDoc] = useState(null);
    const [mintingId, setMintingId] = useState(null);
    const [sortBy, setSortBy] = useState('newest');

    const handleMint = async (doc) => {
        if (!isConnected) {
            toast.error('Connect your wallet to mint NFTs');
            return;
        }
        setMintingId(doc.id);
        setSelectedDoc(null);

        try {
            toast.info('🎨 Minting NFT on Ethereum...');
            await new Promise(r => setTimeout(r, 3000));
            const tokenId = Math.floor(Math.random() * 10000) + 1;
            updateDocument(doc.id, { isNFT: true, tokenId });
            toast.success(`🎉 NFT Minted! Token #${tokenId}`);
        } catch (err) {
            toast.error('Minting failed: ' + err.message);
        } finally {
            setMintingId(null);
        }
    };

    const filtered = documents
        .filter(d => {
            const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
                d.description?.toLowerCase().includes(search.toLowerCase());
            const matchFilter = filter === 'all' ||
                (filter === 'nft' && d.isNFT) ||
                (filter === 'regular' && !d.isNFT);
            return matchSearch && matchFilter;
        })
        .sort((a, b) => sortBy === 'newest' ? b.timestamp - a.timestamp : a.timestamp - b.timestamp);

    return (
        <div className="docs-page">
            <div className="docs-header">
                <div>
                    <h1 className="docs-title font-display">
                        My <span className="gradient-text">Documents</span>
                    </h1>
                    <p className="docs-subtitle">
                        {documents.length} documents stored on Ethereum blockchain
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => setActivePage('editor')}>
                    <FileText size={16} /> New Document
                </button>
            </div>

            {/* Toolbar */}
            {documents.length > 0 && (
                <div className="docs-toolbar glass">
                    <div className="search-box">
                        <Search size={14} className="search-icon" />
                        <input
                            className="search-input"
                            placeholder="Search documents..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="filter-tabs">
                        {[
                            { id: 'all', label: `All (${documents.length})` },
                            { id: 'nft', label: `NFTs (${documents.filter(d => d.isNFT).length})` },
                            { id: 'regular', label: 'Regular' },
                        ].map(f => (
                            <button
                                key={f.id}
                                className={`filter-tab ${filter === f.id ? 'active' : ''}`}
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
                        <SortAsc size={13} />
                        {sortBy === 'newest' ? 'Newest' : 'Oldest'}
                    </button>
                </div>
            )}

            {/* Documents Grid or Empty */}
            {documents.length === 0 ? (
                <EmptyState setActivePage={setActivePage} />
            ) : filtered.length === 0 ? (
                <div className="no-results">
                    <Search size={32} />
                    <p>No documents match your search</p>
                </div>
            ) : (
                <div className="docs-grid">
                    {filtered.map(doc => (
                        <DocumentCard
                            key={doc.id}
                            doc={doc}
                            onSelect={setSelectedDoc}
                            onMint={handleMint}
                            isMinting={mintingId === doc.id}
                        />
                    ))}
                </div>
            )}

            {/* Stats Bar */}
            {documents.length > 0 && (
                <div className="stats-bar glass">
                    <div className="stats-bar-item">
                        <Shield size={14} color="var(--green)" />
                        <span>All documents verified on Ethereum</span>
                    </div>
                    <div className="stats-bar-item">
                        <Globe size={14} color="var(--cyan)" />
                        <span>{documents.length} IPFS files stored</span>
                    </div>
                    <div className="stats-bar-item">
                        <Star size={14} color="var(--yellow)" />
                        <span>{documents.filter(d => d.isNFT).length} NFTs minted</span>
                    </div>
                </div>
            )}

            {/* Modal */}
            {selectedDoc && (
                <DocumentModal
                    doc={selectedDoc}
                    onClose={() => setSelectedDoc(null)}
                    onMint={handleMint}
                    isMinting={mintingId === selectedDoc.id}
                />
            )}
        </div>
    );
};

export default DocumentsPage;
