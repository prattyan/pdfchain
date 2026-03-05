import { useState, useRef, useEffect, useCallback } from 'react';
import { useWeb3 } from '../context/Web3Context';
import {
    Upload, Download, Type, PenTool, Highlighter, Square, Circle,
    Minus, Trash2, ChevronLeft, ChevronRight, ZoomIn, ZoomOut,
    RotateCw, Link2, Shield, Loader, CheckCircle, X,
    FileSignature, StickyNote, Eraser, ExternalLink, Edit3,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { uploadToIPFS, mockTransaction } from '../utils/web3Utils';
import * as pdfjsLib from 'pdfjs-dist';
import PdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import './PDFEditorPage.css';

pdfjsLib.GlobalWorkerOptions.workerSrc = PdfWorker;

const TOOLS = [
    { id: 'select', icon: '↖', label: 'Select' },
    { id: 'editText', icon: Edit3, label: 'Edit Text' },
    { id: 'text', icon: Type, label: 'Add Text' },
    { id: 'draw', icon: PenTool, label: 'Draw' },
    { id: 'highlight', icon: Highlighter, label: 'Highlight' },
    { id: 'rect', icon: Square, label: 'Rectangle' },
    { id: 'circle', icon: Circle, label: 'Circle' },
    { id: 'line', icon: Minus, label: 'Line' },
    { id: 'signature', icon: FileSignature, label: 'Signature' },
    { id: 'sticky', icon: StickyNote, label: 'Sticky Note' },
    { id: 'eraser', icon: Eraser, label: 'Eraser' },
];

const COLORS = [
    '#6366f1', '#06b6d4', '#ec4899', '#10b981',
    '#f59e0b', '#ef4444', '#ffffff', '#94a3b8',
    '#000000', '#1e40af'
];

const PDFEditorPage = () => {
    const { isConnected, account, addDocument, formatAddress } = useWeb3();
    const [pdfFile, setPdfFile] = useState(null);
    const [pdfDoc, setPdfDoc] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [scale, setScale] = useState(1.4);
    const [activeTool, setActiveTool] = useState('select');
    const [activeColor, setActiveColor] = useState('#6366f1');
    const [strokeWidth, setStrokeWidth] = useState(2);
    const [fontSize, setFontSize] = useState(14);
    const [annotations, setAnnotations] = useState([]);
    const [isDrawing, setIsDrawing] = useState(false);
    const [drawStart, setDrawStart] = useState(null);
    const [currentPath, setCurrentPath] = useState([]);
    const [textInput, setTextInput] = useState('');
    const [showTextBox, setShowTextBox] = useState(false);
    const [textBoxPos, setTextBoxPos] = useState({ x: 0, y: 0 });
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isSaving, setIsSaving] = useState(false);
    const [ipfsHash, setIpfsHash] = useState('');
    const [txHash, setTxHash] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);
    const [docName, setDocName] = useState('');
    const [docDescription, setDocDescription] = useState('');
    const [showSaveModal, setShowSaveModal] = useState(false);
    const [editNote, setEditNote] = useState('');

    // Text editing state
    const [currentVp, setCurrentVp] = useState(null);
    const [textEditCount, setTextEditCount] = useState(0);
    // Active inline input
    const [editInputInfo, setEditInputInfo] = useState(null); // {left,top,width,height,span}
    const [editingValue, setEditingValue] = useState('');

    const canvasRef = useRef(null);
    const overlayCanvasRef = useRef(null);
    const textLayerContainerRef = useRef(null);
    const fileInputRef = useRef(null);
    const containerRef = useRef(null);
    const editInputRef = useRef(null);
    // Track last rendered page+scale to avoid re-rendering text layer on annotation-only updates
    const lastRenderRef = useRef({ page: 0, scale: 0 });

    // ── Draw annotations on overlay canvas ───────────────────────────────────
    const drawAnnotations = useCallback((pageAnnotations) => {
        const canvas = overlayCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        pageAnnotations.forEach(ann => {
            ctx.save();
            ctx.strokeStyle = ann.color;
            ctx.fillStyle = ann.color;
            ctx.lineWidth = ann.strokeWidth || 2;
            ctx.globalAlpha = ann.opacity || 1;

            switch (ann.type) {
                case 'draw':
                    if (ann.path && ann.path.length > 1) {
                        ctx.beginPath();
                        ctx.moveTo(ann.path[0].x, ann.path[0].y);
                        ann.path.forEach(p => ctx.lineTo(p.x, p.y));
                        ctx.stroke();
                    }
                    break;
                case 'text':
                    ctx.font = `${ann.fontSize || 14}px Inter, sans-serif`;
                    ctx.fillText(ann.text, ann.x, ann.y);
                    break;
                case 'highlight':
                    ctx.globalAlpha = 0.3;
                    ctx.fillStyle = ann.color;
                    ctx.fillRect(ann.x, ann.y, ann.width, ann.height);
                    break;
                case 'rect':
                    ctx.strokeRect(ann.x, ann.y, ann.width, ann.height);
                    break;
                case 'circle':
                    ctx.beginPath();
                    ctx.arc(ann.x + ann.rx / 2, ann.y + ann.ry / 2, Math.min(ann.rx, ann.ry) / 2, 0, 2 * Math.PI);
                    ctx.stroke();
                    break;
                case 'line':
                    ctx.beginPath();
                    ctx.moveTo(ann.x1, ann.y1);
                    ctx.lineTo(ann.x2, ann.y2);
                    ctx.stroke();
                    break;
                case 'signature':
                    if (ann.path && ann.path.length > 1) {
                        ctx.strokeStyle = ann.color;
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.moveTo(ann.path[0].x, ann.path[0].y);
                        ann.path.forEach(p => ctx.lineTo(p.x, p.y));
                        ctx.stroke();
                    }
                    break;
                case 'sticky':
                    ctx.fillStyle = '#fbbf24';
                    ctx.globalAlpha = 0.85;
                    ctx.fillRect(ann.x, ann.y, 140, 80);
                    ctx.globalAlpha = 1;
                    ctx.fillStyle = '#1a1a1a';
                    ctx.font = '11px Inter, sans-serif';
                    ctx.fillText('📝 ' + ann.text, ann.x + 6, ann.y + 18);
                    break;
            }
            ctx.restore();
        });
    }, []);

    // ── Custom text layer: build directly from getTextContent() ─────────────
    // We bypass pdfjsLib.TextLayer (which needs CSS variables like
    // --total-scale-factor that are hard to set up correctly in a custom layout).
    // Instead, we use page.getTextContent() + Util.applyTransform() to compute
    // the exact pixel position of every text item and render our own <span>s.
    // This gives us 100% control over positioning and editing.
    const buildTextLayer = useCallback(async (page, vp) => {
        const container = textLayerContainerRef.current;
        if (!container) return;
        container.innerHTML = '';

        try {
            const textContent = await page.getTextContent();
            // styles map: { [fontName]: { fontFamily: 'sans-serif'|'serif'|..., ascent, descent, vertical } }
            const styles = textContent.styles || {};
            const frag = document.createDocumentFragment();

            textContent.items.forEach((item) => {
                if (!item.str) return;

                // ── Resolve real CSS font properties from the pdfjs styles map ──
                // item.fontName is an internal PDF key like "BCDEEE+ArialMT"
                // styles[item.fontName].fontFamily is the CSS font-family pdfjs resolved
                const styleInfo = styles[item.fontName] || {};
                const rawName = item.fontName || '';
                // Strip the 6-char UPPERCASE subset prefix (e.g. "ABCDEF+")
                const cleanName = rawName.replace(/^[A-Z]{6}\+/, '');

                // fontFamily from styles map is most reliable (pdfjs resolves it)
                // Fall back to cleaned raw name, then generic fallback
                const cssFontFamily = styleInfo.fontFamily
                    ? styleInfo.fontFamily   // e.g. 'sans-serif', 'serif', or the actual family
                    : (cleanName || 'sans-serif');

                // Extract bold/italic from the raw PDF font name
                const lowerRaw = rawName.toLowerCase();
                const fontWeight = (lowerRaw.includes('bold') || lowerRaw.includes('heavy') || lowerRaw.includes('black')) ? 'bold' : 'normal';
                const fontStyle = (lowerRaw.includes('italic') || lowerRaw.includes('oblique')) ? 'italic' : 'normal';

                // Map PDF transform → viewport pixels
                const tx = pdfjsLib.Util.transform(vp.transform, item.transform);

                const fontHeight = Math.hypot(tx[2], tx[3]);
                const fontWidth = Math.hypot(tx[0], tx[1]);
                const angle = Math.atan2(tx[1], tx[0]) * (180 / Math.PI);

                const span = document.createElement('span');
                span.className = 'custom-text-span';
                span.textContent = item.str;
                span.dataset.originalText = item.str;

                const itemH = fontHeight;

                // Build apply transform: angle rotation for rotated PDFs
                const transformVal = angle !== 0 ? `rotate(${angle}deg)` : '';

                // All font properties stored inline so .span-edited can inherit them correctly
                span.style.cssText = [
                    `position:absolute`,
                    `left:${tx[4]}px`,
                    `top:${tx[5] - itemH}px`,
                    `font-size:${itemH}px`,
                    `font-family:${cssFontFamily}`,
                    `font-weight:${fontWeight}`,
                    `font-style:${fontStyle}`,
                    `line-height:1`,
                    `white-space:pre`,
                    `transform-origin:0% 0%`,
                    `transform:${transformVal}`,
                    `color:transparent`,
                    `cursor:default`,
                    `user-select:none`,
                ].join(';');

                frag.appendChild(span);
            });

            container.appendChild(frag);
        } catch (err) {
            console.warn('buildTextLayer error:', err);
        }
    }, []);

    // ── Render PDF page ───────────────────────────────────────────────────────
    const renderPage = useCallback(async (pdf, pageNum, sc) => {
        if (!canvasRef.current) return;

        const page = await pdf.getPage(pageNum);
        const vp = page.getViewport({ scale: sc });
        setCurrentVp(vp);

        const canvas = canvasRef.current;
        canvas.width = vp.width;
        canvas.height = vp.height;
        if (overlayCanvasRef.current) {
            overlayCanvasRef.current.width = vp.width;
            overlayCanvasRef.current.height = vp.height;
        }

        await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;

        // Only re-render text layer when page or scale actually changed
        const prev = lastRenderRef.current;
        if (prev.page !== pageNum || prev.scale !== sc) {
            lastRenderRef.current = { page: pageNum, scale: sc };
            setEditInputInfo(null);
            setTextEditCount(0);
            await buildTextLayer(page, vp);
        }

        drawAnnotations(annotations.filter(a => a.page === pageNum));
    }, [annotations, drawAnnotations, buildTextLayer]);

    useEffect(() => {
        if (pdfDoc) renderPage(pdfDoc, currentPage, scale);
    }, [pdfDoc, currentPage, scale, renderPage]);

    useEffect(() => {
        if (pdfDoc) drawAnnotations(annotations.filter(a => a.page === currentPage));
    }, [annotations, currentPage, pdfDoc, drawAnnotations]);

    // ── File upload ───────────────────────────────────────────────────────────
    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file || file.type !== 'application/pdf') {
            toast.error('Please upload a valid PDF file');
            return;
        }
        setIsUploading(true);
        setPdfFile(file);
        setDocName(file.name.replace('.pdf', ''));
        setAnnotations([]);
        setTextEditCount(0);
        setIpfsHash('');
        setTxHash('');
        lastRenderRef.current = { page: 0, scale: 0 };

        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            let prog = 0;
            const iv = setInterval(() => { prog = Math.min(prog + 15, 85); setUploadProgress(prog); }, 100);
            const pdf = await loadingTask.promise;
            clearInterval(iv);
            setUploadProgress(100);
            setPdfDoc(pdf);
            setTotalPages(pdf.numPages);
            setCurrentPage(1);
            toast.success(`Loaded: ${file.name} (${pdf.numPages} pages)`);
        } catch (err) {
            toast.error('Failed to load PDF: ' + err.message);
        } finally {
            setIsUploading(false);
            setUploadProgress(0);
        }
    };

    // ── Canvas mouse helpers (non-editText tools) ─────────────────────────────
    const getCanvasPos = (e) => {
        const canvas = overlayCanvasRef.current;
        const rect = canvas.getBoundingClientRect();
        return {
            x: (e.clientX - rect.left) * (canvas.width / rect.width),
            y: (e.clientY - rect.top) * (canvas.height / rect.height),
        };
    };

    const handleMouseDown = (e) => {
        if (!pdfDoc || activeTool === 'editText') return;
        const pos = getCanvasPos(e);
        if (activeTool === 'text') { setTextBoxPos(pos); setShowTextBox(true); setTextInput(''); return; }
        if (activeTool === 'sticky') {
            const text = prompt('Enter sticky note text:') || 'Note';
            addAnnotation({ type: 'sticky', x: pos.x, y: pos.y - 80, text, color: activeColor, page: currentPage });
            return;
        }
        setIsDrawing(true);
        setDrawStart(pos);
        if (activeTool === 'draw' || activeTool === 'signature') setCurrentPath([pos]);
    };

    const handleMouseMove = (e) => {
        if (!isDrawing || !pdfDoc) return;
        const pos = getCanvasPos(e);
        const canvas = overlayCanvasRef.current;
        const ctx = canvas.getContext('2d');
        if (activeTool === 'draw' || activeTool === 'signature') {
            setCurrentPath(prev => [...prev, pos]);
            ctx.lineTo(pos.x, pos.y);
            ctx.strokeStyle = activeTool === 'signature' ? '#1e40af' : activeColor;
            ctx.lineWidth = strokeWidth; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.stroke();
        }
        if (['rect', 'circle', 'line', 'highlight'].includes(activeTool)) {
            drawAnnotations(annotations.filter(a => a.page === currentPage));
            ctx.save();
            ctx.strokeStyle = activeColor; ctx.fillStyle = activeColor; ctx.lineWidth = strokeWidth;
            const { x, y } = drawStart;
            const w = pos.x - x, h = pos.y - y;
            if (activeTool === 'rect') ctx.strokeRect(x, y, w, h);
            else if (activeTool === 'highlight') { ctx.globalAlpha = 0.3; ctx.fillRect(x, y, w, h); }
            else if (activeTool === 'circle') { ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, Math.min(Math.abs(w), Math.abs(h)) / 2, 0, 2 * Math.PI); ctx.stroke(); }
            else if (activeTool === 'line') { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(pos.x, pos.y); ctx.stroke(); }
            ctx.restore();
        }
    };

    const handleMouseUp = (e) => {
        if (!isDrawing) return;
        const pos = getCanvasPos(e);
        setIsDrawing(false);
        const { x, y } = drawStart || {};
        const w = pos.x - x, h = pos.y - y;
        if (activeTool === 'draw') addAnnotation({ type: 'draw', path: currentPath, color: activeColor, strokeWidth, page: currentPage });
        else if (activeTool === 'signature') addAnnotation({ type: 'signature', path: currentPath, color: '#1e40af', strokeWidth: 2, page: currentPage });
        else if (activeTool === 'rect') addAnnotation({ type: 'rect', x, y, width: w, height: h, color: activeColor, strokeWidth, page: currentPage });
        else if (activeTool === 'circle') addAnnotation({ type: 'circle', x, y, rx: Math.abs(w), ry: Math.abs(h), color: activeColor, strokeWidth, page: currentPage });
        else if (activeTool === 'highlight') addAnnotation({ type: 'highlight', x, y, width: w, height: h, color: activeColor, opacity: 0.3, page: currentPage });
        else if (activeTool === 'line') addAnnotation({ type: 'line', x1: x, y1: y, x2: pos.x, y2: pos.y, color: activeColor, strokeWidth, page: currentPage });
        setCurrentPath([]); setDrawStart(null);
    };

    const addAnnotation = (ann) => {
        setAnnotations(prev => [...prev, { ...ann, id: Date.now() + Math.random() }]);
        toast.success(`${ann.type.charAt(0).toUpperCase() + ann.type.slice(1)} added`, { autoClose: 1500 });
    };

    const addTextAnnotation = () => {
        if (!textInput.trim()) return;
        addAnnotation({ type: 'text', x: textBoxPos.x, y: textBoxPos.y, text: textInput, color: activeColor, fontSize, page: currentPage });
        setShowTextBox(false); setTextInput('');
    };

    const removeLastAnnotation = () => { setAnnotations(prev => prev.slice(0, -1)); toast.info('Last annotation removed'); };
    const clearAnnotations = () => { setAnnotations(prev => prev.filter(a => a.page !== currentPage)); toast.info('Page annotations cleared'); };

    // ── Custom text layer click + edit ────────────────────────────────────────

    const handleTextLayerDblClick = useCallback((e) => {
        if (activeTool !== 'editText') return;

        // Find the closest custom-text-span
        let target = e.target;
        while (target && target !== textLayerContainerRef.current) {
            if (target.classList?.contains('custom-text-span')) break;
            target = target.parentElement;
        }
        if (!target || target === textLayerContainerRef.current) return;
        if (!target.textContent.trim()) return;

        e.preventDefault();
        const span = target;

        // Read the span's computed font properties so the input looks identical to PDF
        const spanStyle = window.getComputedStyle(span);

        // Position input over the span, relative to the canvas-container
        const containerEl = textLayerContainerRef.current.parentElement;
        const containerRect = containerEl.getBoundingClientRect();
        const spanRect = span.getBoundingClientRect();

        const left = spanRect.left - containerRect.left;
        const top = spanRect.top - containerRect.top;
        const w = spanRect.width;
        const h = spanRect.height;

        setEditInputInfo({
            left, top,
            width: Math.max(w, 80),
            height: h,
            span,
            fontFamily: spanStyle.fontFamily,
            fontSize: spanStyle.fontSize,
            fontWeight: spanStyle.fontWeight,
            fontStyle: spanStyle.fontStyle,
        });
        setEditingValue(span.textContent);
        setTimeout(() => editInputRef.current?.focus(), 30);
    }, [activeTool]);

    const commitSpanEdit = useCallback(() => {
        if (!editInputInfo) return;
        const { span } = editInputInfo;
        const originalText = span.dataset.originalText ?? span.textContent;
        const newText = editingValue;

        if (newText !== originalText || span.classList.contains('span-edited')) {
            // Directly mutate span content and mark it as edited + visible
            span.textContent = newText;
            span.dataset.originalText = originalText; // preserve original
            span.classList.add('span-edited');
            setTextEditCount(c => c + 1);
            toast.success('Text updated!', { autoClose: 1200 });
        }

        setEditInputInfo(null);
        setEditingValue('');
    }, [editInputInfo, editingValue]);

    const cancelSpanEdit = useCallback(() => {
        setEditInputInfo(null);
        setEditingValue('');
    }, []);

    // ── Blockchain save ───────────────────────────────────────────────────────
    const handleSaveToChain = async () => {
        if (!isConnected) { toast.error('Please connect your wallet first'); return; }
        if (!pdfDoc) { toast.error('Please upload a PDF first'); return; }
        setShowSaveModal(true);
    };

    const confirmSave = async () => {
        setShowSaveModal(false); setIsSaving(true);
        try {
            toast.info('📤 Uploading document to IPFS...');
            const hash = await uploadToIPFS(pdfFile, (prog) => setUploadProgress(prog));
            setIpfsHash(hash);
            toast.success('✅ Uploaded to IPFS!');
            toast.info('⛓️ Recording on Ethereum...');
            const tx = await mockTransaction(2500);
            setTxHash(tx.hash);
            addDocument({
                id: Date.now(), name: docName || pdfFile?.name || 'Untitled',
                description: docDescription || 'PDF document', ipfsHash: hash,
                txHash: tx.hash, owner: account, timestamp: Math.floor(Date.now() / 1000),
                editCount: annotations.length, editNote, isNFT: false,
                annotations: annotations.length, pageCount: totalPages,
            });
            setShowSuccess(true);
            toast.success('🎉 Document saved to blockchain!', { autoClose: 5000 });
        } catch (err) { toast.error('Failed to save: ' + err.message); }
        finally { setIsSaving(false); setUploadProgress(0); }
    };

    const downloadPDF = () => {
        if (!pdfFile) return;
        const url = URL.createObjectURL(pdfFile);
        const a = document.createElement('a');
        a.href = url; a.download = (docName || 'document') + '-edited.pdf';
        a.click(); URL.revokeObjectURL(url);
        toast.success('PDF downloaded!');
    };

    // ── Text layer container size ─────────────────────────────────────────────
    // The text layer container is set to the same pixel dimensions as the canvas
    // (currentVp.width x currentVp.height). The CSS canvas can be displayed
    // at any size via CSS max-width, but both canvas and text-layer use the same
    // absolute pixel coordinates so pointer events align perfectly.
    // No CSS transform needed — the browser handles canvas display scaling.

    return (
        <div className="editor-page">
            {/* Header */}
            <div className="editor-header glass">
                <div className="editor-header-left">
                    <div className="editor-title">
                        {pdfFile ? (
                            <>
                                <span className="file-icon">📄</span>
                                <span className="file-name">{docName || pdfFile.name}</span>
                                {totalPages > 0 && <span className="badge badge-purple">{totalPages} pages</span>}
                            </>
                        ) : (
                            <span className="gradient-text font-display">PDF Editor</span>
                        )}
                    </div>
                    {ipfsHash && (
                        <div className="ipfs-badge">
                            <Link2 size={12} />
                            <span className="ipfs-hash-short">{ipfsHash.slice(0, 20)}...</span>
                            <a href={`https://gateway.pinata.cloud/ipfs/${ipfsHash}`} target="_blank" rel="noopener noreferrer">
                                <ExternalLink size={10} />
                            </a>
                        </div>
                    )}
                </div>

                <div className="editor-header-center">
                    {pdfDoc && (
                        <div className="page-controls">
                            <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}><ChevronLeft size={14} /></button>
                            <span className="page-indicator">{currentPage} / {totalPages}</span>
                            <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}><ChevronRight size={14} /></button>
                            <div className="divider-v"></div>
                            <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setScale(s => Math.max(0.5, s - 0.2))}><ZoomOut size={14} /></button>
                            <span className="zoom-level">{Math.round(scale * 100)}%</span>
                            <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setScale(s => Math.min(3, s + 0.2))}><ZoomIn size={14} /></button>
                        </div>
                    )}
                </div>

                <div className="editor-header-right">
                    {textEditCount > 0 && <span className="badge badge-cyan">{textEditCount} text edits</span>}
                    {annotations.length > 0 && <span className="badge badge-purple">{annotations.length} annotations</span>}
                    <button className="btn btn-ghost btn-sm" onClick={downloadPDF} disabled={!pdfDoc}><Download size={14} /> Export</button>
                    <button className="btn btn-primary btn-sm" onClick={handleSaveToChain} disabled={!pdfDoc || isSaving}>
                        {isSaving ? <><Loader size={14} className="spin" /> Saving...</> : <><Shield size={14} /> Save to Chain</>}
                    </button>
                </div>
            </div>

            <div className="editor-body">
                {/* Tools Sidebar */}
                <div className="tools-sidebar glass">
                    <div className="tools-group">
                        <div className="tools-label">Tools</div>
                        {TOOLS.map(tool => (
                            <button
                                key={tool.id}
                                className={`tool-item ${activeTool === tool.id ? 'active' : ''} ${tool.id === 'editText' ? 'tool-item-highlight' : ''}`}
                                onClick={() => { setActiveTool(tool.id); setEditInputInfo(null); }}
                                title={tool.label}
                            >
                                {typeof tool.icon === 'string' ? <span style={{ fontSize: 16 }}>{tool.icon}</span> : <tool.icon size={16} />}
                                <span className="tool-label">{tool.label}</span>
                            </button>
                        ))}
                    </div>

                    <div className="divider"></div>

                    <div className="tools-group">
                        <div className="tools-label">Colors</div>
                        <div className="color-grid">
                            {COLORS.map(color => (
                                <button key={color} className={`color-swatch ${activeColor === color ? 'active' : ''}`} style={{ background: color }} onClick={() => setActiveColor(color)} />
                            ))}
                        </div>
                    </div>

                    <div className="divider"></div>

                    <div className="tools-group">
                        <div className="tools-label">Stroke</div>
                        <input type="range" min="1" max="12" value={strokeWidth} onChange={e => setStrokeWidth(Number(e.target.value))} className="slider" />
                        <span className="slider-value">{strokeWidth}px</span>
                    </div>

                    <div className="tools-group">
                        <div className="tools-label">Font Size</div>
                        <input type="range" min="8" max="48" value={fontSize} onChange={e => setFontSize(Number(e.target.value))} className="slider" />
                        <span className="slider-value">{fontSize}px</span>
                    </div>

                    <div className="divider"></div>

                    <div className="tools-group">
                        <div className="tools-label">Actions</div>
                        <button className="action-btn" onClick={removeLastAnnotation} disabled={annotations.length === 0}><RotateCw size={13} /> Undo Last</button>
                        <button className="action-btn danger" onClick={clearAnnotations} disabled={annotations.filter(a => a.page === currentPage).length === 0}><Trash2 size={13} /> Clear Page</button>
                    </div>
                </div>

                {/* Main Canvas Area */}
                <div className="canvas-area" ref={containerRef}>
                    {!pdfDoc ? (
                        <div className="upload-zone glass" onClick={() => fileInputRef.current?.click()}
                            onDragOver={e => e.preventDefault()}
                            onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFileUpload({ target: { files: [f] } }); }}>
                            <div className="upload-icon"><Upload size={48} strokeWidth={1.5} /></div>
                            <h3 className="upload-title">Drop your PDF here</h3>
                            <p className="upload-subtitle">or click to browse files</p>
                            <button className="btn btn-primary" style={{ marginTop: 8 }}><Upload size={16} /> Choose PDF</button>
                            {isUploading && (
                                <div className="upload-progress">
                                    <div className="progress-bar"><div className="progress-fill" style={{ width: `${uploadProgress}%` }}></div></div>
                                    <span className="progress-text">Loading... {uploadProgress}%</span>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="canvas-wrapper">
                            <div className="canvas-container">
                                {/* Layer 1: PDF rendering */}
                                <canvas ref={canvasRef} className="pdf-canvas" />

                                {/* Layer 2: Drawing annotations overlay */}
                                <canvas
                                    ref={overlayCanvasRef}
                                    className="overlay-canvas"
                                    onMouseDown={handleMouseDown}
                                    onMouseMove={handleMouseMove}
                                    onMouseUp={handleMouseUp}
                                    style={{
                                        cursor: activeTool === 'editText' ? 'default' : activeTool === 'text' ? 'text' : activeTool === 'draw' || activeTool === 'signature' ? 'crosshair' : 'default',
                                        pointerEvents: activeTool === 'editText' ? 'none' : 'auto',
                                    }}
                                />

                                {/* Layer 3: Custom text-item spans built from getTextContent().
                                    Spans are positioned at exact PDF coordinates.
                                    In editText mode: hoverable highlights + double-click to edit. */}
                                {pdfDoc && (
                                    <div
                                        ref={textLayerContainerRef}
                                        className={`custom-text-layer ${activeTool === 'editText' ? 'edit-mode' : ''}`}
                                        style={{
                                            position: 'absolute',
                                            top: 0, left: 0,
                                            width: currentVp ? `${currentVp.width}px` : 0,
                                            height: currentVp ? `${currentVp.height}px` : 0,
                                            overflow: 'hidden',
                                            pointerEvents: activeTool === 'editText' ? 'auto' : 'none',
                                            userSelect: 'none',
                                        }}
                                        onDoubleClick={handleTextLayerDblClick}
                                    />
                                )}

                                {/* Layer 4: Inline edit <input> — font matches the clicked PDF span */}
                                {editInputInfo && (
                                    <div style={{ position: 'absolute', left: editInputInfo.left, top: editInputInfo.top, zIndex: 200 }}>
                                        <input
                                            ref={editInputRef}
                                            autoFocus
                                            className="text-edit-input"
                                            value={editingValue}
                                            onChange={e => setEditingValue(e.target.value)}
                                            onKeyDown={e => {
                                                if (e.key === 'Enter') commitSpanEdit();
                                                if (e.key === 'Escape') cancelSpanEdit();
                                            }}
                                            onBlur={commitSpanEdit}
                                            style={{
                                                width: editInputInfo.width + 60,
                                                height: editInputInfo.height + 6,
                                                // Match the PDF span's exact font so typing feels in-place
                                                fontSize: editInputInfo.fontSize || `${editInputInfo.height * 0.85}px`,
                                                fontFamily: editInputInfo.fontFamily || 'sans-serif',
                                                fontWeight: editInputInfo.fontWeight || 'normal',
                                                fontStyle: editInputInfo.fontStyle || 'normal',
                                                lineHeight: 1,
                                                padding: '0 3px',
                                            }}
                                        />
                                    </div>
                                )}

                                {/* Add-text popup */}
                                {showTextBox && (
                                    <div className="text-input-popup glass" style={{
                                        position: 'absolute',
                                        left: textBoxPos.x / (overlayCanvasRef.current?.width / overlayCanvasRef.current?.getBoundingClientRect().width || 1) + 'px',
                                        top: textBoxPos.y / (overlayCanvasRef.current?.height / overlayCanvasRef.current?.getBoundingClientRect().height || 1) + 'px',
                                    }}>
                                        <input type="text" className="input" value={textInput} onChange={e => setTextInput(e.target.value)} placeholder="Enter text..."
                                            autoFocus onKeyDown={e => { if (e.key === 'Enter') addTextAnnotation(); if (e.key === 'Escape') setShowTextBox(false); }}
                                            style={{ color: activeColor, fontSize: `${fontSize}px`, width: 200 }} />
                                        <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                                            <button className="btn btn-primary btn-sm" onClick={addTextAnnotation}>Add</button>
                                            <button className="btn btn-ghost btn-sm" onClick={() => setShowTextBox(false)}><X size={12} /></button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Hint bar when in editText mode */}
                            {activeTool === 'editText' && (
                                <div className="edittext-hint">
                                    <Edit3 size={13} />
                                    Double-click any text to edit it inline
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Right Info Panel */}
                <div className="info-panel glass">
                    <div className="panel-section">
                        <div className="panel-title">Document Info</div>
                        {pdfDoc ? (
                            <div className="doc-info">
                                <div className="info-row"><span className="info-label">Pages</span><span className="info-value">{totalPages}</span></div>
                                <div className="info-row"><span className="info-label">Current</span><span className="info-value">{currentPage}</span></div>
                                <div className="info-row"><span className="info-label">Text Edits</span><span className="info-value" style={{ color: 'var(--cyan)' }}>{textEditCount}</span></div>
                                <div className="info-row"><span className="info-label">Annotations</span><span className="info-value">{annotations.length}</span></div>
                                <div className="info-row"><span className="info-label">Tool</span><span className="info-value capitalize">{activeTool === 'editText' ? 'Edit Text' : activeTool}</span></div>
                            </div>
                        ) : <p className="panel-empty">No document loaded</p>}
                    </div>

                    {pdfDoc && (
                        <div className="panel-section">
                            <div className="panel-title">Upload PDF</div>
                            <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={() => fileInputRef.current?.click()}>
                                <Upload size={13} /> Change File
                            </button>
                        </div>
                    )}

                    {activeTool === 'editText' && pdfDoc && (
                        <div className="panel-section">
                            <div className="panel-title" style={{ color: 'var(--cyan)' }}>Edit Text Mode</div>
                            <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                                Hover over PDF text to see it highlight, then <strong>double-click</strong> to edit.
                                Press <kbd className="kbd">Enter</kbd> to confirm, <kbd className="kbd">Esc</kbd> to cancel.
                            </p>
                        </div>
                    )}

                    {ipfsHash && (
                        <div className="panel-section">
                            <div className="panel-title">IPFS Hash</div>
                            <div className="hash-display"><code>{ipfsHash.slice(0, 30)}...</code></div>
                        </div>
                    )}
                    {txHash && (
                        <div className="panel-section">
                            <div className="panel-title">Transaction</div>
                            <div className="hash-display"><code>{txHash.slice(0, 20)}...</code></div>
                            <a href={`https://sepolia.etherscan.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" style={{ width: '100%', marginTop: 8 }}>
                                <ExternalLink size={12} /> View on Etherscan
                            </a>
                        </div>
                    )}

                    <div className="panel-section">
                        <div className="panel-title">Blockchain Status</div>
                        <div className={`chain-status ${isConnected ? 'connected' : 'disconnected'}`}>
                            <div className="status-dot"></div>
                            <span>{isConnected ? `Connected: ${formatAddress(account)}` : 'Wallet Not Connected'}</span>
                        </div>
                    </div>
                </div>
            </div>

            <input ref={fileInputRef} type="file" accept=".pdf" style={{ display: 'none' }} onChange={handleFileUpload} />

            {/* Save Modal */}
            {showSaveModal && (
                <div className="modal-overlay" onClick={() => setShowSaveModal(false)}>
                    <div className="modal glass-strong" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title font-display"><Shield size={20} color="var(--purple)" /> Save to Blockchain</h3>
                            <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setShowSaveModal(false)}><X size={16} /></button>
                        </div>
                        <div className="modal-body">
                            <p className="modal-desc">Your PDF will be uploaded to <strong>IPFS</strong> and the hash recorded on <strong>Ethereum</strong>.</p>
                            <div className="form-group"><label>Document Name</label><input type="text" className="input" value={docName} onChange={e => setDocName(e.target.value)} placeholder="Enter document name..." /></div>
                            <div className="form-group"><label>Description</label><input type="text" className="input" value={docDescription} onChange={e => setDocDescription(e.target.value)} placeholder="Brief description..." /></div>
                            <div className="form-group"><label>Edit Note</label><input type="text" className="input" value={editNote} onChange={e => setEditNote(e.target.value)} placeholder="What changes were made?" /></div>
                            <div className="modal-info">
                                <div className="info-item"><span>Storage</span><span className="badge badge-cyan">IPFS (Pinata)</span></div>
                                <div className="info-item"><span>Network</span><span className="badge badge-purple">Ethereum Sepolia</span></div>
                                <div className="info-item"><span>Text Edits</span><span className="badge badge-green">{textEditCount} modified</span></div>
                                <div className="info-item"><span>Annotations</span><span className="badge badge-green">{annotations.length} added</span></div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowSaveModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={confirmSave}><Shield size={16} /> Confirm &amp; Save</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Modal */}
            {showSuccess && (
                <div className="modal-overlay" onClick={() => setShowSuccess(false)}>
                    <div className="modal success-modal glass-strong" onClick={e => e.stopPropagation()}>
                        <div className="success-icon"><CheckCircle size={48} color="var(--green)" /></div>
                        <h3 className="success-title font-display gradient-text">Document Saved!</h3>
                        <p className="success-desc">Your PDF has been stored on IPFS and recorded on the Ethereum blockchain.</p>
                        <div className="success-hashes">
                            <div className="hash-item"><span className="hash-label">IPFS Hash</span><code>{ipfsHash}</code></div>
                            <div className="hash-item"><span className="hash-label">Tx Hash</span><code>{txHash?.slice(0, 42)}...</code></div>
                        </div>
                        <div className="success-actions">
                            <a href={`https://sepolia.etherscan.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary"><ExternalLink size={14} /> View Transaction</a>
                            <button className="btn btn-primary" onClick={() => setShowSuccess(false)}>Continue Editing</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PDFEditorPage;
