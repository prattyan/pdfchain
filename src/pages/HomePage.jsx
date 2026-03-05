import { useWeb3 } from '../context/Web3Context';
import {
    FileText,
    Shield,
    Zap,
    Globe,
    ArrowRight,
    Lock,
    BarChart3,
    Users,
    CheckCircle,
    Star,
    Layers
} from 'lucide-react';
import './HomePage.css';

const StatCard = ({ value, label, sublabel }) => (
    <div className="stat-card glass">
        <div className="stat-value gradient-text">{value}</div>
        <div className="stat-label">{label}</div>
        {sublabel && <div className="stat-sublabel">{sublabel}</div>}
    </div>
);

const FeatureCard = ({ icon: Icon, title, desc, color, delay }) => (
    <div className="feature-card glass" style={{ animationDelay: `${delay}ms` }}>
        <div className="feature-icon" style={{ background: color }}>
            <Icon size={22} color="white" />
        </div>
        <h3 className="feature-title">{title}</h3>
        <p className="feature-desc">{desc}</p>
    </div>
);

const StepCard = ({ num, title, desc }) => (
    <div className="step-card">
        <div className="step-number">{num}</div>
        <div className="step-content">
            <h4>{title}</h4>
            <p>{desc}</p>
        </div>
    </div>
);

const HomePage = ({ setActivePage }) => {
    const { isConnected, connect, isConnecting, documents } = useWeb3();

    const features = [
        {
            icon: Shield,
            title: 'Blockchain Verified',
            desc: 'Every document edit is recorded immutably on the Ethereum blockchain with cryptographic proof.',
            color: 'linear-gradient(135deg, #6366f1, #4f46e5)',
        },
        {
            icon: Globe,
            title: 'IPFS Storage',
            desc: 'Documents stored on IPFS — decentralized, censorship-resistant, permanent storage.',
            color: 'linear-gradient(135deg, #06b6d4, #0284c7)',
        },
        {
            icon: Lock,
            title: 'Smart Contracts',
            desc: 'Automated document ownership and access control via Ethereum smart contracts.',
            color: 'linear-gradient(135deg, #ec4899, #be185d)',
        },
        {
            icon: Zap,
            title: 'PDF Editor',
            desc: 'Powerful in-browser PDF editor with annotations, signatures, text, and drawing tools.',
            color: 'linear-gradient(135deg, #f59e0b, #d97706)',
        },
        {
            icon: Layers,
            title: 'NFT Minting',
            desc: 'Mint your PDF documents as NFTs on Ethereum, proving authenticity and ownership.',
            color: 'linear-gradient(135deg, #10b981, #059669)',
        },
        {
            icon: BarChart3,
            title: 'Edit History',
            desc: 'Complete audit trail of all document edits stored transparently on-chain.',
            color: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
        },
    ];

    return (
        <div className="home-page">
            {/* Hero */}
            <section className="hero-section">
                <div className="hero-content">
                    <div className="hero-badge">
                        <span className="badge badge-purple">
                            <Star size={10} /> Web3 Powered
                        </span>
                    </div>

                    <h1 className="hero-title font-display">
                        Edit PDFs with
                        <br />
                        <span className="gradient-text">Ethereum Trust</span>
                    </h1>

                    <p className="hero-subtitle">
                        The first decentralized PDF editor with blockchain verification.
                        Edit, sign, and store documents with cryptographic proof of authenticity on Ethereum.
                    </p>

                    <div className="hero-actions">
                        {isConnected ? (
                            <button
                                className="btn btn-primary btn-lg"
                                onClick={() => setActivePage('editor')}
                            >
                                Open PDF Editor
                                <ArrowRight size={18} />
                            </button>
                        ) : (
                            <button
                                className="btn btn-primary btn-lg"
                                onClick={connect}
                                disabled={isConnecting}
                            >
                                {isConnecting ? (
                                    <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 3 }} /> Connecting...</>
                                ) : (
                                    <>Connect Wallet & Start <ArrowRight size={18} /></>
                                )}
                            </button>
                        )}
                        <button
                            className="btn btn-secondary btn-lg"
                            onClick={() => setActivePage('documents')}
                        >
                            <FileText size={18} />
                            View Documents
                        </button>
                    </div>

                    {/* Trust badges */}
                    <div className="trust-badges">
                        {['MetaMask', 'IPFS', 'Sepolia', 'ERC-721'].map(badge => (
                            <div key={badge} className="trust-badge">
                                <CheckCircle size={12} color="var(--green)" />
                                <span>{badge}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Hero Visual */}
                <div className="hero-visual">
                    <div className="hero-mockup glass-strong">
                        <div className="mockup-header">
                            <div className="mockup-dots">
                                <span></span><span></span><span></span>
                            </div>
                            <div className="mockup-title">document.pdf · Blockchain Verified</div>
                            <div className="badge badge-green" style={{ fontSize: '10px' }}>
                                <CheckCircle size={8} /> On-Chain
                            </div>
                        </div>
                        <div className="mockup-body">
                            {/* PDF Lines */}
                            <div className="pdf-line" style={{ width: '90%', height: 10 }}></div>
                            <div className="pdf-line" style={{ width: '75%' }}></div>
                            <div className="pdf-line" style={{ width: '85%' }}></div>
                            <div className="pdf-line" style={{ width: '60%' }}></div>

                            <div className="pdf-toolbar">
                                {['T', 'Aa', '✏️', '📐', '🖊️'].map((tool, i) => (
                                    <div key={i} className={`tool-btn ${i === 0 ? 'active' : ''}`}>{tool}</div>
                                ))}
                            </div>

                            <div className="pdf-line annotation" style={{ width: '70%' }}></div>
                            <div className="pdf-line" style={{ width: '80%' }}></div>

                            {/* IPFS Hash */}
                            <div className="pdf-hash">
                                <Globe size={10} color="var(--cyan)" />
                                <span>ipfs://Qmx3f9...aB2c</span>
                            </div>

                            {/* Blockchain stamp */}
                            <div className="blockchain-stamp">
                                <div className="stamp-icon">⛓️</div>
                                <div className="stamp-text">
                                    <div className="stamp-title">Ethereum Verified</div>
                                    <div className="stamp-hash">0x4f2a...9b1c</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Floating cards */}
                    <div className="float-card card-1 glass">
                        <Shield size={16} color="var(--purple)" />
                        <div>
                            <div className="float-label">Ownership</div>
                            <div className="float-value">Verified ✓</div>
                        </div>
                    </div>
                    <div className="float-card card-2 glass">
                        <Zap size={16} color="var(--cyan)" />
                        <div>
                            <div className="float-label">Block</div>
                            <div className="float-value">#19,204,582</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="stats-section">
                <StatCard value="100%" label="Decentralized" sublabel="No central server" />
                <StatCard value="∞" label="Edit History" sublabel="Immutable on-chain" />
                <StatCard value="0.001" label="ETH per tx" sublabel="Low gas fees" />
                <StatCard value="NFT" label="Mintable" sublabel="ERC-721 standard" />
            </section>

            {/* Features */}
            <section className="features-section">
                <div className="section-header">
                    <span className="badge badge-purple">Why PDFChain?</span>
                    <h2 className="section-title font-display">
                        Built for <span className="gradient-text">Web3 Creators</span>
                    </h2>
                    <p className="section-subtitle">
                        Everything you need for trustless, verifiable document management on Ethereum
                    </p>
                </div>
                <div className="features-grid">
                    {features.map((f, i) => (
                        <FeatureCard key={i} {...f} delay={i * 80} />
                    ))}
                </div>
            </section>

            {/* How it Works */}
            <section className="how-section">
                <div className="section-header">
                    <span className="badge badge-cyan">Simple Process</span>
                    <h2 className="section-title font-display">
                        How It <span className="gradient-text">Works</span>
                    </h2>
                </div>
                <div className="steps-grid">
                    <StepCard num="01" title="Connect Wallet" desc="Connect your MetaMask wallet to authenticate and pay gas fees on Ethereum Sepolia." />
                    <StepCard num="02" title="Upload PDF" desc="Upload your PDF file. It's securely uploaded to IPFS for decentralized storage." />
                    <StepCard num="03" title="Edit & Annotate" desc="Use the powerful editor to add text, signatures, highlights, drawings and more." />
                    <StepCard num="04" title="Save to Chain" desc="Save edits creates an IPFS hash and records the edit transaction on Ethereum." />
                </div>
            </section>

            {/* CTA */}
            <section className="cta-section">
                <div className="cta-card glass-strong">
                    <div className="cta-glow"></div>
                    <h2 className="cta-title font-display">
                        Ready to edit with <span className="gradient-text">blockchain trust</span>?
                    </h2>
                    <p className="cta-subtitle">Join the decentralized document revolution today</p>
                    <button
                        className="btn btn-primary btn-lg"
                        onClick={() => isConnected ? setActivePage('editor') : connect()}
                    >
                        {isConnected ? 'Open Editor' : 'Get Started Free'}
                        <ArrowRight size={18} />
                    </button>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
