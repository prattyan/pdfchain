import { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import {
    Wallet,
    LogOut,
    ChevronDown,
    ExternalLink,
    Copy,
    AlertTriangle,
    Zap
} from 'lucide-react';
import { toast } from 'react-toastify';
import './Navbar.css';

const Navbar = ({ activePage, setActivePage }) => {
    const {
        account,
        balance,
        networkName,
        isConnecting,
        isConnected,
        isCorrectNetwork,
        connect,
        disconnect,
        formatAddress,
        switchNetwork
    } = useWeb3();

    const [showDropdown, setShowDropdown] = useState(false);

    const copyAddress = () => {
        navigator.clipboard.writeText(account);
        toast.success('Address copied!');
        setShowDropdown(false);
    };

    const navItems = [
        { id: 'home', label: 'Home' },
        { id: 'editor', label: 'PDF Editor' },
        { id: 'documents', label: 'My Documents' },
        { id: 'marketplace', label: 'NFT Gallery' },
    ];

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                {/* Logo */}
                <div className="navbar-logo" onClick={() => setActivePage('home')}>
                    <div className="logo-icon">
                        <svg viewBox="0 0 32 32" fill="none">
                            <rect width="32" height="32" rx="10" fill="url(#grad)" />
                            <path d="M8 10h16M8 16h10M8 22h13" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                            <circle cx="24" cy="22" r="5" fill="url(#grad2)" stroke="white" strokeWidth="1.5" />
                            <path d="M22 22l1.5 1.5L25.5 20" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                            <defs>
                                <linearGradient id="grad" x1="0" y1="0" x2="32" y2="32">
                                    <stop stopColor="#6366f1" />
                                    <stop offset="1" stopColor="#06b6d4" />
                                </linearGradient>
                                <linearGradient id="grad2" x1="19" y1="17" x2="29" y2="27">
                                    <stop stopColor="#6366f1" />
                                    <stop offset="1" stopColor="#06b6d4" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>
                    <span className="logo-text">
                        <span className="gradient-text font-display">PDF</span>
                        <span className="logo-chain">Chain</span>
                    </span>
                </div>

                {/* Nav Links */}
                <div className="navbar-links">
                    {navItems.map(item => (
                        <button
                            key={item.id}
                            className={`nav-link ${activePage === item.id ? 'active' : ''}`}
                            onClick={() => setActivePage(item.id)}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                {/* Right side */}
                <div className="navbar-right">
                    {/* Network Badge */}
                    {isConnected && (
                        <div
                            className={`network-badge ${isCorrectNetwork ? 'correct' : 'wrong'}`}
                            onClick={!isCorrectNetwork ? switchNetwork : undefined}
                            title={!isCorrectNetwork ? 'Click to switch network' : networkName}
                        >
                            <div className="network-dot"></div>
                            <span>{isCorrectNetwork ? networkName : 'Wrong Network'}</span>
                            {!isCorrectNetwork && <AlertTriangle size={12} />}
                        </div>
                    )}

                    {/* Wallet Button */}
                    {isConnected ? (
                        <div className="wallet-wrapper">
                            <button
                                className="wallet-btn connected"
                                onClick={() => setShowDropdown(!showDropdown)}
                            >
                                <div className="wallet-avatar">
                                    {account?.slice(2, 4).toUpperCase()}
                                </div>
                                <div className="wallet-info">
                                    <span className="wallet-address">{formatAddress(account)}</span>
                                    <span className="wallet-balance">{balance} ETH</span>
                                </div>
                                <ChevronDown size={14} className={`chevron ${showDropdown ? 'open' : ''}`} />
                            </button>

                            {showDropdown && (
                                <div className="wallet-dropdown">
                                    <div className="dropdown-header">
                                        <div className="wallet-avatar large">
                                            {account?.slice(2, 4).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="dropdown-balance">{balance} ETH</p>
                                            <p className="dropdown-network">{networkName}</p>
                                        </div>
                                    </div>
                                    <div className="dropdown-divider"></div>
                                    <button className="dropdown-item" onClick={copyAddress}>
                                        <Copy size={14} />
                                        <span>Copy Address</span>
                                    </button>
                                    <a
                                        className="dropdown-item"
                                        href={`https://sepolia.etherscan.io/address/${account}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => setShowDropdown(false)}
                                    >
                                        <ExternalLink size={14} />
                                        <span>View on Etherscan</span>
                                    </a>
                                    <div className="dropdown-divider"></div>
                                    <button className="dropdown-item danger" onClick={() => { disconnect(); setShowDropdown(false); }}>
                                        <LogOut size={14} />
                                        <span>Disconnect</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button
                            className="btn btn-primary connect-btn"
                            onClick={connect}
                            disabled={isConnecting}
                        >
                            {isConnecting ? (
                                <>
                                    <div className="spinner" style={{ width: 14, height: 14 }}></div>
                                    Connecting...
                                </>
                            ) : (
                                <>
                                    <Wallet size={16} />
                                    Connect Wallet
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
