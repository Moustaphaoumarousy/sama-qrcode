// SamaQRCode - Fonctions avancées seulement
// La génération principale est gérée par qr.js

(function() {
    'use strict';

    // ========== INITIALISATION ==========
    function init() {
        console.log("Initialisation des fonctionnalités avancées...");
        
        // Initialiser les événements d'export
        initExportEvents();
        
        console.log("Fonctionnalités avancées initialisées");
    }

    // ========== EXPORT : BOUTONS & ACTIONS ==========
    function initExportEvents() {
        // Téléchargement PNG
        const downloadPNG = document.getElementById('downloadPNG');
        if (downloadPNG) {
            downloadPNG.addEventListener('click', downloadAsPNG);
        }
        
        // Téléchargement SVG
        const downloadSVG = document.getElementById('downloadSVG');
        if (downloadSVG) {
            downloadSVG.addEventListener('click', downloadAsSVG);
        }
        
        // Téléchargement PDF
        const downloadPDF = document.getElementById('downloadPDF');
        if (downloadPDF) {
            downloadPDF.addEventListener('click', downloadAsPDF);
        }
        
        // Partage WhatsApp
        const shareWhatsApp = document.getElementById('shareWhatsApp');
        if (shareWhatsApp) {
            shareWhatsApp.addEventListener('click', shareViaWhatsApp);
        }
        
        // Copie de lien
        const copyLink = document.getElementById('copyLink');
        if (copyLink) {
            copyLink.addEventListener('click', copyQRToClipboard);
        }
        
        // Code d'intégration
        const embedCode = document.getElementById('embedCode');
        if (embedCode) {
            embedCode.addEventListener('click', showEmbedCode);
        }
        
        // Copie Data URL
        const copyDataUrl = document.getElementById('copyDataUrl');
        if (copyDataUrl) {
            copyDataUrl.addEventListener('click', copyDataUrlToClipboard);
        }
        
        // Simulation de scan
        const simulateScan = document.getElementById('simulateScan');
        if (simulateScan) {
            simulateScan.addEventListener('click', simulateQRScan);
        }
        
        // Test QR
        const testQR = document.getElementById('testQR');
        if (testQR) {
            testQR.addEventListener('click', testQRCode);
        }
        
        // Effacer l'historique
        const clearHistory = document.getElementById('clearHistory');
        if (clearHistory) {
            clearHistory.addEventListener('click', clearQRHistory);
        }
    }

    // ========== EXPORT PNG ==========
    function downloadAsPNG() {
        if (!window.generatedQR) {
            showNotification('Aucun QR code à télécharger', 'error');
            return;
        }
        
        try {
            const link = document.createElement('a');
            link.download = `sama-qrcode-${window.currentQRType}-${Date.now()}.png`;
            link.href = window.generatedQR.toDataURL('image/png');
            link.click();
            
            showNotification('QR code téléchargé en PNG', 'success');
        } catch (error) {
            console.error('Erreur de téléchargement PNG:', error);
            showNotification('Erreur lors du téléchargement', 'error');
        }
    }

    // ========== EXPORT SVG ==========
    function downloadAsSVG() {
        if (!window.generatedQR) {
            showNotification('Aucun QR code à télécharger', 'error');
            return;
        }
        
        try {
            const qrDataURL = window.generatedQR.toDataURL('image/png');
            const size = window.generatedQR.width;
            
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
                <image href="${qrDataURL}" width="100%" height="100%"/>
            </svg>`;
            
            const blob = new Blob([svg], {type: 'image/svg+xml'});
            const url = URL.createObjectURL(blob);
            
            const link = document.createElement('a');
            link.download = `sama-qrcode-${window.currentQRType}-${Date.now()}.svg`;
            link.href = url;
            link.click();
            
            URL.revokeObjectURL(url);
            showNotification('QR code téléchargé en SVG', 'success');
        } catch (error) {
            console.error('Erreur de téléchargement SVG:', error);
            showNotification('Erreur lors du téléchargement', 'error');
        }
    }

    // ========== EXPORT PDF (fallback PNG) ==========
    function downloadAsPDF() {
        downloadAsPNG();
        showNotification('PDF exporté (format PNG)', 'info');
    }

    // ========== PARTAGE WHATSAPP ==========
    function shareViaWhatsApp() {
        if (!window.generatedQR) {
            showNotification('Aucun QR code à partager', 'error');
            return;
        }
        
        const qrDataURL = window.generatedQR.toDataURL('image/png');
        const message = encodeURIComponent('Voici mon QR code généré avec SamaQRCode!');
        const whatsappUrl = `https://wa.me/?text=${message}`;
        
        window.open(whatsappUrl, '_blank');
    }

    // ========== COPIE QR VERS CLIPBOARD ==========
    function copyQRToClipboard() {
        if (!window.generatedQR) {
            showNotification('Aucun QR code à copier', 'error');
            return;
        }
        
        window.generatedQR.toBlob(blob => {
            if (!blob) {
                showNotification('Erreur lors de la création de l\'image', 'error');
                return;
            }
            
            navigator.clipboard.write([
                new ClipboardItem({ 'image/png': blob })
            ]).then(() => {
                showNotification('QR code copié dans le presse-papier !', 'success');
            }).catch(err => {
                console.error('Erreur de copie:', err);
                
                // Fallback
                const dataUrl = window.generatedQR.toDataURL('image/png');
                const textArea = document.createElement('textarea');
                textArea.value = dataUrl;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                
                showNotification('URL du QR code copiée', 'success');
            });
        });
    }

    // ========== CODE D'INTÉGRATION ==========
    function showEmbedCode() {
        if (!window.generatedQR) {
            showNotification('Aucun QR code à intégrer', 'error');
            return;
        }
        
        const qrDataURL = window.generatedQR.toDataURL('image/png');
        const embedCode = `<img src="${qrDataURL}" alt="QR Code" width="200" height="200">`;
        
        const modal = document.createElement('div');
        modal.className = 'modal fade show d-block';
        modal.style.backgroundColor = 'rgba(0,0,0,0.5)';
        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Code d'intégration</h5>
                        <button type="button" class="btn-close" onclick="this.closest('.modal').remove()"></button>
                    </div>
                    <div class="modal-body">
                        <p class="text-muted mb-3">Copiez ce code pour intégrer le QR code dans votre site web:</p>
                        <textarea class="form-control" rows="4" readonly>${embedCode}</textarea>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-primary" onclick="copyEmbedCode('${embedCode.replace(/'/g, "\\'")}')">
                            <i class="bi bi-clipboard me-2"></i>Copier
                        </button>
                        <button type="button" class="btn btn-secondary" onclick="this.closest('.modal').remove()">Fermer</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    window.copyEmbedCode = function(code) {
        navigator.clipboard.writeText(code).then(() => {
            showNotification('Code copié !', 'success');
            document.querySelector('.modal').remove();
        });
    };

    // ========== COPIE DATA URL ==========
    function copyDataUrlToClipboard() {
        if (!window.generatedQR) {
            showNotification('Aucun QR code à copier', 'error');
            return;
        }
        
        const qrDataURL = window.generatedQR.toDataURL('image/png');
        navigator.clipboard.writeText(qrDataURL).then(() => {
            showNotification('URL des données copiée !', 'success');
        }).catch(err => {
            console.error('Erreur de copie:', err);
            showNotification('Erreur lors de la copie', 'error');
        });
    }

    // ========== SIMULATION SCAN ==========
    function simulateQRScan() {
        const scanPreview = document.getElementById('scanPreview');
        if (scanPreview) {
            scanPreview.classList.add('scanning');
            
            setTimeout(() => {
                scanPreview.classList.remove('scanning');
                showNotification('Scan simulé avec succès !', 'success');
            }, 1000);
        }
    }

    // ========== TEST QR ==========
    function testQRCode() {
        if (!window.generatedQR) {
            showNotification('Aucun QR code à tester', 'error');
            return;
        }
        
        const qrDataURL = window.generatedQR.toDataURL('image/png');
        window.open(qrDataURL, '_blank', 'width=400,height=400');
    }

    // ========== EFFACER HISTORIQUE ==========
    function clearQRHistory() {
        if (confirm('Voulez-vous vraiment effacer tout l\'historique ?')) {
            localStorage.removeItem('samaQR_history');
            
            // Mettre à jour l'affichage
            const historyContainer = document.getElementById('qrHistory');
            if (historyContainer) {
                historyContainer.innerHTML = `
                    <div class="text-center text-muted py-3">
                        <i class="bi bi-clock-history fs-4 mb-2"></i>
                        <p class="small mb-0">Aucun QR code généré récemment</p>
                    </div>
                `;
            }
            
            showNotification('Historique effacé', 'success');
        }
    }

    // ========== DÉMARRAGE ==========
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();