// qrcode/src/components/QRCodeGenerator.jsx 
// Imports go here.
import React, { useState, useRef } from 'react';
import QRCode from 'qrcode';
import { QRCodeSVG } from 'qrcode.react'; // Keep for display
import { RefreshCw, Download } from 'lucide-react';

// Define standard and high-quality default resolutions
const RESOLUTION_DEFAULTS = [
    { label: 'Screen/Web (500px)', value: 500 },
    { label: 'HD Print (1000px)', value: 1000 },
    { label: 'Projection (2000px)', value: 2000 },
    { label: 'High-Res (3000px)', value: 3000 },
];

// Built-in logo options
const BUILTIN_LOGOS = [
    { id: 'none', name: 'No Logo', svg: null },
    { id: 'heart', name: 'Heart', svg: '<svg viewBox="0 0 24 24" fill="red" xmlns="http://www.w3.org/2000/svg"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>' },
    { id: 'star', name: 'Star', svg: '<svg viewBox="0 0 24 24" fill="gold" xmlns="http://www.w3.org/2000/svg"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>' },
    { id: 'shield', name: 'Shield', svg: '<svg viewBox="0 0 24 24" fill="#3b82f6" xmlns="http://www.w3.org/2000/svg"><path d="M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1Z"/></svg>' },
    { id: 'check', name: 'Checkmark', svg: '<svg viewBox="0 0 24 24" fill="green" xmlns="http://www.w3.org/2000/svg"><path d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z"/></svg>' },
    { id: 'crown', name: 'Crown', svg: '<svg viewBox="0 0 24 24" fill="orange" xmlns="http://www.w3.org/2000/svg"><path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5M19 19C19 19.6 18.6 20 18 20H6C5.4 20 5 19.6 5 19V18H19V19Z"/></svg>' }
];

// QRCodeGenerator Functional Component.
const QRCodeGenerator = () => {
    // State Hooks go here. 
    const [qrValue, setQrValue] = useState(''); 
    const [logoUrl, setLogoUrl] = useState(''); 
    const [selectedBuiltinLogo, setSelectedBuiltinLogo] = useState('none'); // Default to no logo
    const [background, setBackground] = useState('white'); // 'white' or 'transparent'

    // Data actually used to generate the QR code
    const [displayValue, setDisplayValue] = useState(qrValue); 
    const [displayLogo, setDisplayLogo] = useState(''); 

    // download format state
    const [format, setFormat] = useState('png');

    // download resolution state (This holds the FINAL value for download)
    const [resolution, setResolution] = useState(RESOLUTION_DEFAULTS[2].value); // Default to 2000px
    
    // NEW STATE: Used only for the user's manual input field (handles temporary non-numeric text)
    const [customResolutionInput, setCustomResolutionInput] = useState(RESOLUTION_DEFAULTS[2].value.toString());

    // Ref for the QR code SVG element - FIX for download functionality
    const qrCodeRef = useRef(null);

    // Functions go here.

    // function for generating the QR code when the user clicks the generate button
    const handleGenerate = () => {
        const trimmedQrValue = qrValue.trim();

        // 1. Check if the QR value is not just empty spaces
        if (trimmedQrValue === '') {
            // 2. Alert the user to enter a valid link
            alert("Please enter a valid link to generate QR code. Also, don't try to submit empty spaces.");
            return;
        }

        // Determine which logo to use based on selection
        let finalLogo = '';
        if (selectedBuiltinLogo !== 'none') {
            const builtinLogo = BUILTIN_LOGOS.find(logo => logo.id === selectedBuiltinLogo);
            if (builtinLogo && builtinLogo.svg) {
                // Convert SVG string to data URL
                finalLogo = `data:image/svg+xml;base64,${btoa(builtinLogo.svg)}`;
            }
        } else if (logoUrl.trim()) {
            finalLogo = logoUrl.trim();
        }

        // 3. Update the display states using the trimmed values from the input states
        setDisplayValue(trimmedQrValue); 
        setDisplayLogo(finalLogo); 
    };

    // Handler for updating resolution from the dropdown
    const handleResolutionSelect = (e) => {
        const selectedValue = e.target.value;
        const numValue = parseInt(selectedValue, 10);
        
        // Only update if it's a number (prevents issues if "Select Resolution" is picked)
        if (!isNaN(numValue) && numValue > 0) {
            setResolution(numValue);
            setCustomResolutionInput(selectedValue); // Keep the custom input field synced
        }
    };

    // Handler for manual resolution input
    const handleCustomResolutionChange = (e) => {
        const value = e.target.value;
        setCustomResolutionInput(value);

        // Update the actual 'resolution' state only if the input is a valid positive number
        const numValue = parseInt(value, 10);
        if (!isNaN(numValue) && numValue > 0) {
            setResolution(numValue);
        } 
        // Note: No 'else' block needed here, as the resolution will hold the last valid number, preventing the download from using 0 or NaN.
    };

    // function for downloading the generated QR code
    const handleDownload = async () => {
        // Check if QR code has been generated first
        if (!displayValue) {
            alert('Please generate a QR code first before downloading.');
            return;
        }

        // CRITICAL FIX: Ensure resolution is a valid, positive number before continuing raster download
        const canvasSize = resolution;
        if (isNaN(canvasSize) || canvasSize <= 0) {
             alert(`Invalid resolution selected: ${resolution}. Please enter a positive number for the canvas size.`);
             // Set a default size if resolution is invalid
             setResolution(2000); 
             return;
        }

        const downloadFormat = format.toLowerCase();
        
        // --- SVG Download Logic ---
        if (downloadFormat === 'svg') {
            const svgElement = qrCodeRef.current;
            if (!svgElement) {
                alert('QR code element not found. Please generate a QR code first.');
                return;
            }

            const svgData = new XMLSerializer().serializeToString(svgElement);
            const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8'});
            const svgUrl = URL.createObjectURL(svgBlob);

            const downloadLink = document.createElement('a');
            downloadLink.href = svgUrl;
            downloadLink.download = 'qrcode.svg';

            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            URL.revokeObjectURL(svgUrl);
            return;
        }

        // --- Raster Image Download logic (PNG, JPEG, WEBP) using qrcode library ---
        try {
            // Create a canvas for the QR code
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Set canvas to the desired resolution
            canvas.width = canvasSize;
            canvas.height = canvasSize;

            // Determine background color based on settings
            const useWhiteBackground = 
                downloadFormat === 'jpeg' || 
                background === 'white' || 
                (downloadFormat === 'png' && background === 'white');

            if (useWhiteBackground) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            // Generate QR code directly to canvas with high resolution
            await QRCode.toCanvas(canvas, displayValue, {
                width: canvasSize,
                margin: 1,
                color: {
                    dark: '#1f2937', // QR code color
                    light: useWhiteBackground ? '#ffffff' : '#00000000' // White or transparent
                },
                errorCorrectionLevel: 'H'
            });

            // If there's a logo, create a clear space in the center and add the logo
            if (displayLogo) {
                await new Promise((resolve, reject) => {
                    const logoImg = new Image();
                    logoImg.crossOrigin = "anonymous";
                    logoImg.onload = () => {
                        // Calculate logo size (20% of canvas size)
                        const logoSize = canvasSize * 0.2;
                        const logoX = (canvasSize - logoSize) / 2;
                        const logoY = (canvasSize - logoSize) / 2;

                        // Create a clear white space in the center for the logo
                        ctx.fillStyle = useWhiteBackground ? '#ffffff' : '#00000000';
                        const clearAreaSize = logoSize * 1.4; // Slightly larger than logo for padding
                        const clearX = (canvasSize - clearAreaSize) / 2;
                        const clearY = (canvasSize - clearAreaSize) / 2;
                        
                        ctx.fillRect(clearX, clearY, clearAreaSize, clearAreaSize);

                        // Draw the logo in its natural shape (no circular clipping)
                        ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
                        resolve();
                    };
                    logoImg.onerror = () => {
                        console.warn('Logo failed to load, downloading QR code without logo');
                        resolve(); // Continue without logo
                    };
                    logoImg.src = displayLogo;
                });
            }

            // Convert to desired format and download
            const mimeType = `image/${downloadFormat === 'jpeg' ? 'jpeg' : downloadFormat}`;
            const dataUrl = canvas.toDataURL(mimeType, downloadFormat === 'jpeg' ? 0.92 : 1.0);

            const downloadLink = document.createElement('a');
            downloadLink.href = dataUrl;
            downloadLink.download = `qrcode_${canvasSize}px.${downloadFormat}`;
            
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);

        } catch (error) {
            console.error('Error generating QR code:', error);
            alert('Error generating QR code. Please try again.');
        }
    };

    // Tailwind Styles
    const containerClasses = "min-h-screen bg-gray-900 flex items-center justify-center p-4";
    const cardClasses = "bg-gray-800 p-8 md:p-10 rounded-xl shadow-2xl w-full max-w-md border border-gray-700 transform hover:shadow-indigo-500/50 transition duration-300";
    const inputClasses = "w-full p-3 bg-gray-700 text-white placeholder-gray-400 rounded-lg border border-gray-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-150";
    const qrDisplayClasses = "bg-white p-4 rounded-lg mx-auto shadow-inner border border-indigo-500";
    const buttonClasses = "flex-1 flex items-center justify-center space-x-2 px-4 py-3 font-semibold rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 transition duration-150 transform hover:scale-[1.02]";

    return (
        <div className={containerClasses}>
            <div className={cardClasses}>
                <h2 className="text-3xl font-bold text-indigo-500 mb-6 text-center tracking-wider">
                    QR Code Generator
                </h2>

                {/* Display Area */}
                <div className={qrDisplayClasses}>
                    {/* QR Code Display */}
                    <div className="mb-4"> 
                        <QRCodeSVG
                            ref={qrCodeRef}
                            value={displayValue || " "} 
                            size={250} 
                            level="H"
                            fgColor="#1f2937"
                            bgColor="#ffffff"
                            className="mx-auto"
                            imageSettings={displayLogo ? {
                                src: displayLogo, 
                                excavate: true, 
                                width: 60, 
                                height: 60, 
                            } : undefined}
                        />
                    </div>
                    
                    {/* Resolution Selection Group */}
                    <div className="flex space-x-2 mb-4"> 
                        {/* Resolution Defaults Selector */}
                        <select 
                            value={resolution} 
                            onChange={handleResolutionSelect}
                            className={`${inputClasses} flex-1`} 
                        >
                            <option value="" disabled>Select Resolution</option>
                            {RESOLUTION_DEFAULTS.map((res) => (
                                <option key={res.value} value={res.value}>
                                    {res.label}
                                </option>
                            ))}
                        </select>
                        
                        {/* Custom Resolution Input */}
                        <input
                            type="number"
                            placeholder="Custom px"
                            value={customResolutionInput}
                            onChange={handleCustomResolutionChange}
                            className={`${inputClasses} flex-1`}
                            min="100" 
                        />
                    </div>

                    {/* Download Format and Background Options */}
                    <div className="flex space-x-2 mb-4">
                        <select 
                            value={format} 
                            onChange={(e) => setFormat(e.target.value)}
                            className={`${inputClasses} flex-1`}
                        >
                            <option value="png">PNG</option>
                            <option value="jpeg">JPEG</option>
                            <option value="webp">WebP</option>
                            <option value="svg">SVG (Vector)</option>
                        </select>

                        {/* Background Selector (only show for PNG and WebP) */}
                        {(format === 'png' || format === 'webp') && (
                            <select 
                                value={background} 
                                onChange={(e) => setBackground(e.target.value)}
                                className={`${inputClasses} flex-1`}
                            >
                                <option value="white">White BG</option>
                                <option value="transparent">Transparent BG</option>
                            </select>
                        )}
                    </div>

                    {/* Built-in Logo Selector */}
                    <select 
                        value={selectedBuiltinLogo} 
                        onChange={(e) => setSelectedBuiltinLogo(e.target.value)}
                        className={`${inputClasses} mb-4`}
                    >
                        {BUILTIN_LOGOS.map((logo) => (
                            <option key={logo.id} value={logo.id}>
                                {logo.name}
                            </option>
                        ))}
                    </select>

                    {/* Custom Logo URL Input (only show if built-in logo is set to none) */}
                    {selectedBuiltinLogo === 'none' && (
                        <input
                            type="url"
                            className={`${inputClasses} mb-4`}
                            placeholder="Or enter custom logo URL (e.g., https://.../logo.png)"
                            value={logoUrl}
                            onChange={(e) => setLogoUrl(e.target.value)}
                        />
                    )}

                    <input
                        type="text"
                        className={`${inputClasses} mb-4`}
                        placeholder="1. Enter the URL or Text (QR Data)"
                        value={qrValue} 
                        onChange={(e) => setQrValue(e.target.value)}
                    />

                    {/* Action Buttons */}
                    <div className="flex space-x-4">
                        <button
                            onClick={handleGenerate}
                            className={`${buttonClasses} bg-indigo-600 text-white hover:bg-indigo-500 focus:ring-indigo-500`}
                        >
                            <RefreshCw size={18} />
                            <span>Generate</span>
                        </button>

                        <button
                            onClick={handleDownload}
                            className={`${buttonClasses} bg-gray-600 text-white hover:bg-gray-500 focus:ring-gray-500`}
                        >
                            <Download size={18} />
                            <span>Download ({format.toUpperCase()}, {resolution}px)</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QRCodeGenerator;