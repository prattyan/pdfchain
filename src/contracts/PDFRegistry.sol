// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title PDFRegistry
 * @dev A decentralized PDF document registry on Ethereum
 * Allows users to register, edit, and track PDF documents via IPFS hashes
 */
contract PDFRegistry {
    
    struct Document {
        string ipfsHash;
        string name;
        string description;
        address owner;
        uint256 timestamp;
        uint256 editCount;
        bool isNFT;
        uint256 tokenId;
    }

    struct EditHistory {
        string previousHash;
        string newHash;
        address editor;
        uint256 timestamp;
        string editNote;
    }

    // State variables
    mapping(uint256 => Document) public documents;
    mapping(uint256 => EditHistory[]) public editHistories;
    mapping(address => uint256[]) public userDocuments;
    mapping(string => uint256) public hashToDocId;
    
    uint256 public documentCount;
    uint256 public nftTokenCounter;

    // Events
    event DocumentRegistered(uint256 indexed docId, address indexed owner, string ipfsHash, string name);
    event DocumentEdited(uint256 indexed docId, address indexed editor, string oldHash, string newHash, string editNote);
    event DocumentMintedAsNFT(uint256 indexed docId, uint256 tokenId, address indexed owner);
    event OwnershipTransferred(uint256 indexed docId, address indexed from, address indexed to);

    // Modifiers
    modifier onlyOwner(uint256 docId) {
        require(documents[docId].owner == msg.sender, "Not the document owner");
        _;
    }

    modifier documentExists(uint256 docId) {
        require(docId > 0 && docId <= documentCount, "Document does not exist");
        _;
    }

    /**
     * @dev Register a new PDF document
     */
    function registerDocument(
        string memory _ipfsHash,
        string memory _name,
        string memory _description
    ) external returns (uint256) {
        require(bytes(_ipfsHash).length > 0, "IPFS hash required");
        require(bytes(_name).length > 0, "Document name required");
        
        documentCount++;
        uint256 docId = documentCount;

        documents[docId] = Document({
            ipfsHash: _ipfsHash,
            name: _name,
            description: _description,
            owner: msg.sender,
            timestamp: block.timestamp,
            editCount: 0,
            isNFT: false,
            tokenId: 0
        });

        userDocuments[msg.sender].push(docId);
        hashToDocId[_ipfsHash] = docId;

        emit DocumentRegistered(docId, msg.sender, _ipfsHash, _name);
        return docId;
    }

    /**
     * @dev Update document with new edited version
     */
    function editDocument(
        uint256 _docId,
        string memory _newIpfsHash,
        string memory _editNote
    ) external documentExists(_docId) onlyOwner(_docId) {
        Document storage doc = documents[_docId];
        string memory oldHash = doc.ipfsHash;

        EditHistory memory history = EditHistory({
            previousHash: oldHash,
            newHash: _newIpfsHash,
            editor: msg.sender,
            timestamp: block.timestamp,
            editNote: _editNote
        });

        editHistories[_docId].push(history);
        doc.ipfsHash = _newIpfsHash;
        doc.editCount++;
        hashToDocId[_newIpfsHash] = _docId;

        emit DocumentEdited(_docId, msg.sender, oldHash, _newIpfsHash, _editNote);
    }

    /**
     * @dev Mint document as NFT
     */
    function mintAsNFT(uint256 _docId) 
        external 
        documentExists(_docId) 
        onlyOwner(_docId) 
        returns (uint256) 
    {
        Document storage doc = documents[_docId];
        require(!doc.isNFT, "Already minted as NFT");

        nftTokenCounter++;
        doc.isNFT = true;
        doc.tokenId = nftTokenCounter;

        emit DocumentMintedAsNFT(_docId, nftTokenCounter, msg.sender);
        return nftTokenCounter;
    }

    /**
     * @dev Transfer document ownership
     */
    function transferOwnership(uint256 _docId, address _newOwner) 
        external 
        documentExists(_docId) 
        onlyOwner(_docId) 
    {
        require(_newOwner != address(0), "Invalid address");
        address oldOwner = documents[_docId].owner;
        documents[_docId].owner = _newOwner;
        userDocuments[_newOwner].push(_docId);
        
        emit OwnershipTransferred(_docId, oldOwner, _newOwner);
    }

    /**
     * @dev Get document details
     */
    function getDocument(uint256 _docId) 
        external 
        view 
        documentExists(_docId)
        returns (Document memory) 
    {
        return documents[_docId];
    }

    /**
     * @dev Get all documents for a user
     */
    function getUserDocuments(address _user) 
        external 
        view 
        returns (uint256[] memory) 
    {
        return userDocuments[_user];
    }

    /**
     * @dev Get edit history for a document
     */
    function getEditHistory(uint256 _docId) 
        external 
        view 
        documentExists(_docId)
        returns (EditHistory[] memory) 
    {
        return editHistories[_docId];
    }

    /**
     * @dev Get total number of documents
     */
    function getTotalDocuments() external view returns (uint256) {
        return documentCount;
    }
}
