// ABI for the PDFRegistry smart contract
// Deploy this contract on Ethereum Sepolia testnet or mainnet

export const CONTRACT_ABI = [
    {
        "inputs": [
            { "internalType": "string", "name": "_ipfsHash", "type": "string" },
            { "internalType": "string", "name": "_name", "type": "string" },
            { "internalType": "string", "name": "_description", "type": "string" }
        ],
        "name": "registerDocument",
        "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "uint256", "name": "_docId", "type": "uint256" },
            { "internalType": "string", "name": "_newIpfsHash", "type": "string" },
            { "internalType": "string", "name": "_editNote", "type": "string" }
        ],
        "name": "editDocument",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [{ "internalType": "uint256", "name": "_docId", "type": "uint256" }],
        "name": "mintAsNFT",
        "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "uint256", "name": "_docId", "type": "uint256" },
            { "internalType": "address", "name": "_newOwner", "type": "address" }
        ],
        "name": "transferOwnership",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [{ "internalType": "uint256", "name": "_docId", "type": "uint256" }],
        "name": "getDocument",
        "outputs": [
            {
                "components": [
                    { "internalType": "string", "name": "ipfsHash", "type": "string" },
                    { "internalType": "string", "name": "name", "type": "string" },
                    { "internalType": "string", "name": "description", "type": "string" },
                    { "internalType": "address", "name": "owner", "type": "address" },
                    { "internalType": "uint256", "name": "timestamp", "type": "uint256" },
                    { "internalType": "uint256", "name": "editCount", "type": "uint256" },
                    { "internalType": "bool", "name": "isNFT", "type": "bool" },
                    { "internalType": "uint256", "name": "tokenId", "type": "uint256" }
                ],
                "internalType": "struct PDFRegistry.Document",
                "name": "",
                "type": "tuple"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [{ "internalType": "address", "name": "_user", "type": "address" }],
        "name": "getUserDocuments",
        "outputs": [{ "internalType": "uint256[]", "name": "", "type": "uint256[]" }],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [{ "internalType": "uint256", "name": "_docId", "type": "uint256" }],
        "name": "getEditHistory",
        "outputs": [
            {
                "components": [
                    { "internalType": "string", "name": "previousHash", "type": "string" },
                    { "internalType": "string", "name": "newHash", "type": "string" },
                    { "internalType": "address", "name": "editor", "type": "address" },
                    { "internalType": "uint256", "name": "timestamp", "type": "uint256" },
                    { "internalType": "string", "name": "editNote", "type": "string" }
                ],
                "internalType": "struct PDFRegistry.EditHistory[]",
                "name": "",
                "type": "tuple[]"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "getTotalDocuments",
        "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "documentCount",
        "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "anonymous": false,
        "inputs": [
            { "indexed": true, "internalType": "uint256", "name": "docId", "type": "uint256" },
            { "indexed": true, "internalType": "address", "name": "owner", "type": "address" },
            { "indexed": false, "internalType": "string", "name": "ipfsHash", "type": "string" },
            { "indexed": false, "internalType": "string", "name": "name", "type": "string" }
        ],
        "name": "DocumentRegistered",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            { "indexed": true, "internalType": "uint256", "name": "docId", "type": "uint256" },
            { "indexed": true, "internalType": "address", "name": "editor", "type": "address" },
            { "indexed": false, "internalType": "string", "name": "oldHash", "type": "string" },
            { "indexed": false, "internalType": "string", "name": "newHash", "type": "string" },
            { "indexed": false, "internalType": "string", "name": "editNote", "type": "string" }
        ],
        "name": "DocumentEdited",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            { "indexed": true, "internalType": "uint256", "name": "docId", "type": "uint256" },
            { "indexed": false, "internalType": "uint256", "name": "tokenId", "type": "uint256" },
            { "indexed": true, "internalType": "address", "name": "owner", "type": "address" }
        ],
        "name": "DocumentMintedAsNFT",
        "type": "event"
    }
];

// IMPORTANT: Deploy the PDFRegistry.sol contract and paste the address here
// For Sepolia testnet deployment, use Remix IDE or Hardhat
export const CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000";

// Network configuration
export const NETWORKS = {
    sepolia: {
        chainId: "0xaa36a7",
        chainName: "Sepolia Testnet",
        nativeCurrency: { name: "SepoliaETH", symbol: "ETH", decimals: 18 },
        rpcUrls: ["https://rpc.sepolia.org"],
        blockExplorerUrls: ["https://sepolia.etherscan.io"]
    },
    mainnet: {
        chainId: "0x1",
        chainName: "Ethereum Mainnet",
        nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
        rpcUrls: ["https://mainnet.infura.io/v3/"],
        blockExplorerUrls: ["https://etherscan.io"]
    }
};

export const TARGET_NETWORK = NETWORKS.sepolia;
