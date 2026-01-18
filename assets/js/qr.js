// Variables globales pour stocker les images téléversées
window.currentLogo = null;
window.currentBgImage = null;
window.generatedQR = null;
window.uploadedQRFile = null;
window.currentQRContent = null;
window.currentQRType = 'url';

// Fonctions de gestion des téléversements
function initFileUploads() {
    console.log("Initialisation des téléversements...");
    
    // Gestion du téléversement du logo
    const logoUploadBtn = document.getElementById('logoUploadBtn');
    const logoUploadInput = document.getElementById('logoUpload');
    
    if (logoUploadBtn && logoUploadInput) {
        logoUploadBtn.addEventListener('click', function() {
            logoUploadInput.click();
        });
        
        logoUploadInput.addEventListener('change', function(e) {
            handleLogoUpload(e);
        });
    }
    
    // Gestion de l'image de fond
    const bgImageUpload = document.getElementById('bgImageUpload');
    if (bgImageUpload) {
        bgImageUpload.addEventListener('change', function(e) {
            handleBgImageUpload(e);
        });
    }
    
    // Gestion du toggle de l'image de fond
    const enableBgImage = document.getElementById('enableBgImage');
    if (enableBgImage) {
        enableBgImage.addEventListener('change', function() {
            const bgImageFields = document.getElementById('bgImageFields');
            if (bgImageFields) {
                bgImageFields.style.display = this.checked ? 'block' : 'none';
            }
        });
    }
    
    // Bouton de suppression du logo
    const removeLogoBtn = document.getElementById('removeLogo');
    if (removeLogoBtn) {
        removeLogoBtn.addEventListener('click', function() {
            removeLogo();
        });
    }
}

function handleLogoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    // Vérification de la taille (1MB max)
    if (file.size > 1 * 1024 * 1024) {
        showNotification('Le logo doit faire moins de 1MB', 'error');
        return;
    }
    
    // Vérification du type
    if (!file.type.match('image.*')) {
        showNotification('Veuillez choisir une image pour le logo', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(event) {
        window.currentLogo = event.target.result;
        
        // Mettre à jour l'aperçu
        const logoPreview = document.getElementById('logoPreview');
        if (logoPreview) {
            logoPreview.innerHTML = `<img src="${window.currentLogo}" alt="Logo" class="img-fluid rounded" style="max-height: 100px;">`;
        }
        
        // Afficher le bouton de suppression
        const removeLogoBtn = document.getElementById('removeLogo');
        if (removeLogoBtn) {
            removeLogoBtn.style.display = 'block';
        }
        
        // Afficher les options du logo
        const logoOptions = document.getElementById('logoOptions');
        if (logoOptions) {
            logoOptions.style.display = 'block';
        }
        
        showNotification('Logo ajouté avec succès', 'success');
        
        // Régénérer le QR code si existant
        if (window.generatedQR) {
            generateQRCode();
        }
    };
    
    reader.onerror = function(error) {
        console.error("Erreur lors du chargement du logo:", error);
        showNotification('Erreur lors du chargement du logo', 'error');
    };
    
    reader.readAsDataURL(file);
}

function handleBgImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    // Vérification de la taille (2MB max)
    if (file.size > 2 * 1024 * 1024) {
        showNotification('L\'image de fond doit faire moins de 2MB', 'error');
        return;
    }
    
    // Vérification du type
    if (!file.type.match('image.*')) {
        showNotification('Veuillez choisir une image valide', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(event) {
        window.currentBgImage = event.target.result;
        
        // Mettre à jour l'aperçu
        const bgImagePreview = document.getElementById('bgImagePreview');
        if (bgImagePreview) {
            bgImagePreview.innerHTML = `<img src="${window.currentBgImage}" alt="Background" class="img-fluid rounded" style="max-height: 100px;">`;
        }
        
        showNotification('Image de fond ajoutée avec succès', 'success');
        
        // Régénérer le QR code si existant
        if (window.generatedQR) {
            generateQRCode();
        }
    };
    
    reader.onerror = function(error) {
        console.error("Erreur lors du chargement de l'image de fond:", error);
        showNotification('Erreur lors du chargement de l\'image de fond', 'error');
    };
    
    reader.readAsDataURL(file);
}

// Fonction pour gérer le téléversement de fichiers pour les QR codes
function handleFileUploadForQR(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    console.log("Fichier sélectionné pour QR:", file.name, file.type, file.size);
    
    // Vérifications de taille selon le type
    const maxSizes = {
        'image': 5 * 1024 * 1024, // 5MB
        'audio': 10 * 1024 * 1024, // 10MB
        'video': 20 * 1024 * 1024, // 20MB
        'pdf': 10 * 1024 * 1024 // 10MB
    };
    
    const maxSize = maxSizes[window.currentQRType] || 5 * 1024 * 1024;
    
    if (file.size > maxSize) {
        showNotification(`Le fichier est trop volumineux. Maximum: ${Math.round(maxSize/1024/1024)}MB`, 'error');
        return;
    }
    
    // Stocker le fichier
    window.uploadedQRFile = file;
    
    // Mettre à jour l'aperçu
    const previewElement = document.getElementById('filePreview');
    if (previewElement) {
        if (window.currentQRType === 'image') {
            const reader = new FileReader();
            reader.onload = function(event) {
                previewElement.innerHTML = `
                    <div class="file-preview">
                        <img src="${event.target.result}" alt="Aperçu" class="img-fluid rounded" style="max-height: 150px;">
                        <div class="mt-2">
                            <p class="mb-1 small"><strong>${file.name}</strong></p>
                            <p class="mb-0 text-muted small">${(file.size / 1024).toFixed(2)} KB</p>
                        </div>
                    </div>
                `;
            };
            reader.readAsDataURL(file);
        } else {
            const fileIcon = {
                'audio': 'bi-file-music',
                'video': 'bi-file-play',
                'pdf': 'bi-file-earmark-pdf'
            }[window.currentQRType] || 'bi-file';
            
            previewElement.innerHTML = `
                <div class="file-preview text-center">
                    <i class="bi ${fileIcon} fs-1 text-primary"></i>
                    <div class="mt-2">
                        <p class="mb-1 small"><strong>${file.name}</strong></p>
                        <p class="mb-0 text-muted small">${(file.size / 1024).toFixed(2)} KB</p>
                    </div>
                </div>
            `;
        }
    }
    
    showNotification('Fichier téléversé avec succès', 'success');
}

function removeLogo() {
    window.currentLogo = null;
    
    // Réinitialiser l'aperçu
    const logoPreview = document.getElementById('logoPreview');
    if (logoPreview) {
        logoPreview.innerHTML = '<i class="bi bi-image text-muted fs-1"></i>';
    }
    
    // Cacher le bouton de suppression
    const removeLogoBtn = document.getElementById('removeLogo');
    if (removeLogoBtn) {
        removeLogoBtn.style.display = 'none';
    }
    
    // Cacher les options du logo
    const logoOptions = document.getElementById('logoOptions');
    if (logoOptions) {
        logoOptions.style.display = 'none';
    }
    
    // Réinitialiser le champ de fichier
    const logoUploadInput = document.getElementById('logoUpload');
    if (logoUploadInput) {
        logoUploadInput.value = '';
    }
    
    // Régénérer le QR code si existant
    if (window.generatedQR) {
        generateQRCode();
    }
    
    showNotification('Logo supprimé', 'info');
}

// Fonction pour adapter le champ d'entrée selon le type QR
function adaptFormFields() {
    const formFields = document.getElementById('formFields');
    if (!formFields) return;

    const fileTypes = ['image', 'audio', 'video', 'pdf'];
    
    if (fileTypes.includes(window.currentQRType)) {
        let accept = '';
        const labels = {
            'image': 'Image (JPG, PNG, GIF, SVG, WEBP)',
            'audio': 'Fichier audio (MP3, WAV, OGG)',
            'video': 'Fichier vidéo (MP4, AVI, MOV, WEBM)',
            'pdf': 'Document PDF'
        };
        
        if (window.currentQRType === 'image') accept = 'image/*';
        if (window.currentQRType === 'audio') accept = 'audio/*';
        if (window.currentQRType === 'video') accept = 'video/*';
        if (window.currentQRType === 'pdf') accept = 'application/pdf';

        formFields.innerHTML = `
            <div class="mb-4">
                <label class="form-label fw-bold">Téléverser un fichier ${labels[window.currentQRType]}</label>
                <div class="file-upload-area border rounded p-4 text-center mb-3">
                    <input type="file" class="form-control d-none" id="qrFileInput" accept="${accept}" required>
                    <div class="upload-placeholder" onclick="document.getElementById('qrFileInput').click()" style="cursor: pointer;">
                        <i class="bi bi-cloud-arrow-up fs-1 text-muted mb-3"></i>
                        <p class="mb-2 fw-medium">Cliquez pour téléverser</p>
                        <p class="text-muted small mb-0">
                            ${window.currentQRType === 'image' ? 'JPG, PNG, GIF, SVG, WEBP (max 5MB)' : 
                              window.currentQRType === 'audio' ? 'MP3, WAV, OGG (max 10MB)' :
                              window.currentQRType === 'video' ? 'MP4, AVI, MOV, WEBM (max 20MB)' :
                              'PDF (max 10MB)'}
                        </p>
                    </div>
                </div>
                
                <div id="filePreview" class="mt-3"></div>
                
                <div class="form-text mt-2">
                    <i class="bi bi-info-circle me-1"></i>
                    Le fichier sera encodé dans le QR code.
                </div>
            </div>
        `;
        
        // Ajouter l'événement de téléversement
        setTimeout(() => {
            const fileInput = document.getElementById('qrFileInput');
            if (fileInput) {
                fileInput.addEventListener('change', handleFileUploadForQR);
            }
        }, 100);
    } else {
        // Formulaires spécifiques pour chaque type
        formFields.innerHTML = getFormForType(window.currentQRType);
    }
}

// Fonction pour obtenir le formulaire spécifique pour chaque type
function getFormForType(type) {
    switch(type) {
        case 'url':
            return `
                <div class="mb-4">
                    <label class="form-label fw-bold">URL du site web</label>
                    <div class="input-group">
                        <span class="input-group-text bg-light">
                            <i class="bi bi-link-45deg"></i>
                        </span>
                        <input type="url" class="form-control" id="qrContent" 
                               placeholder="https://exemple.com" required>
                    </div>
                    <div class="form-text">
                        Entrez l'URL complète commençant par https:// ou http://
                    </div>
                </div>
            `;
            
        case 'tel':
            return `
                <div class="mb-4">
                    <label class="form-label fw-bold">Numéro de téléphone</label>
                    <div class="input-group">
                        <span class="input-group-text bg-light">
                            <i class="bi bi-telephone"></i>
                        </span>
                        <input type="tel" class="form-control" id="qrContent" 
                               placeholder="+221 77 123 45 67" required>
                    </div>
                    <div class="form-text">
                        Entrez le numéro avec l'indicatif pays (+221 pour le Sénégal)
                    </div>
                </div>
            `;
            
        case 'email':
            return `
                <div class="mb-4">
                    <label class="form-label fw-bold">Adresse email</label>
                    <div class="input-group">
                        <span class="input-group-text bg-light">
                            <i class="bi bi-envelope"></i>
                        </span>
                        <input type="email" class="form-control" id="qrEmail" 
                               placeholder="contact@exemple.com" required>
                    </div>
                    <div class="row mt-3">
                        <div class="col-md-6">
                            <label class="form-label">Sujet (optionnel)</label>
                            <input type="text" class="form-control" id="emailSubject" 
                                   placeholder="Sujet du message">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Message (optionnel)</label>
                            <input type="text" class="form-control" id="emailBody" 
                                   placeholder="Corps du message">
                        </div>
                    </div>
                </div>
            `;
            
        case 'whatsapp':
            return `
                <div class="mb-4">
                    <label class="form-label fw-bold">Numéro WhatsApp</label>
                    <div class="input-group">
                        <span class="input-group-text bg-light">
                            <i class="bi bi-whatsapp"></i>
                        </span>
                        <input type="tel" class="form-control" id="qrWhatsApp" 
                               placeholder="+221 77 123 45 67" required>
                    </div>
                    <div class="mt-3">
                        <label class="form-label">Message (optionnel)</label>
                        <textarea class="form-control" id="whatsappMessage" 
                                  rows="3" placeholder="Message pré-rempli..."></textarea>
                    </div>
                    <div class="form-text">
                        Entrez le numéro avec l'indicatif pays (+221 pour le Sénégal)
                    </div>
                </div>
            `;
            
        case 'vcard':
            return `
                <div class="mb-4">
                    <label class="form-label fw-bold">Informations de contact vCard</label>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Nom complet *</label>
                            <input type="text" class="form-control" id="vcardName" 
                                   placeholder="John Doe" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Téléphone *</label>
                            <input type="tel" class="form-control" id="vcardPhone" 
                                   placeholder="+221 77 123 45 67" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Email</label>
                            <input type="email" class="form-control" id="vcardEmail" 
                                   placeholder="contact@exemple.com">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Entreprise</label>
                            <input type="text" class="form-control" id="vcardCompany" 
                                   placeholder="Nom de l'entreprise">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Site web</label>
                            <input type="url" class="form-control" id="vcardWebsite" 
                                   placeholder="https://exemple.com">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Adresse</label>
                            <input type="text" class="form-control" id="vcardAddress" 
                                   placeholder="Adresse complète">
                        </div>
                    </div>
                </div>
            `;
            
        case 'wifi':
            return `
                <div class="mb-4">
                    <label class="form-label fw-bold">Configuration WiFi</label>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Nom du réseau (SSID) *</label>
                            <input type="text" class="form-control" id="wifiSSID" 
                                   placeholder="Nom du WiFi" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Mot de passe *</label>
                            <div class="input-group">
                                <input type="password" class="form-control" id="wifiPassword" 
                                       placeholder="Mot de passe" required>
                                <button class="btn btn-outline-secondary" type="button" 
                                        onclick="togglePasswordVisibility('wifiPassword')">
                                    <i class="bi bi-eye"></i>
                                </button>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Type de sécurité</label>
                            <select class="form-select" id="wifiEncryption">
                                <option value="WPA">WPA/WPA2</option>
                                <option value="WEP">WEP</option>
                                <option value="">Aucun (ouvert)</option>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Type de réseau</label>
                            <select class="form-select" id="wifiHidden">
                                <option value="false">Visible</option>
                                <option value="true">Caché</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-text mt-2">
                        Le QR code permettra de se connecter automatiquement au réseau WiFi
                    </div>
                </div>
            `;
            
        case 'text':
            return `
                <div class="mb-4">
                    <label class="form-label fw-bold">Texte à encoder</label>
                    <div class="input-group">
                        <span class="input-group-text bg-light">
                            <i class="bi bi-text-paragraph"></i>
                        </span>
                        <textarea class="form-control" id="qrText" rows="4" 
                                  placeholder="Entrez votre texte ici..." required></textarea>
                    </div>
                    <div class="form-text">
                        Le texte sera affiché tel quel lors du scan
                    </div>
                </div>
            `;
            
        case 'location':
            return `
                <div class="mb-4">
                    <label class="form-label fw-bold">Coordonnées GPS</label>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Latitude *</label>
                            <input type="text" class="form-control" id="locationLat" 
                                   placeholder="14.6928" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Longitude *</label>
                            <input type="text" class="form-control" id="locationLng" 
                                   placeholder="-17.4467" required>
                        </div>
                        <div class="col-12">
                            <label class="form-label">Titre (optionnel)</label>
                            <input type="text" class="form-control" id="locationTitle" 
                                   placeholder="Nom du lieu">
                        </div>
                        <div class="col-12">
                            <label class="form-label">Adresse (optionnel)</label>
                            <input type="text" class="form-control" id="locationAddress" 
                                   placeholder="Adresse complète">
                        </div>
                    </div>
                    <div class="form-text mt-2">
                        <button type="button" class="btn btn-sm btn-outline-primary" onclick="getCurrentLocation()">
                            <i class="bi bi-geo-alt me-1"></i>Utiliser ma position actuelle
                        </button>
                    </div>
                </div>
            `;
            
        case 'event':
            return `
                <div class="mb-4">
                    <label class="form-label fw-bold">Détails de l'événement</label>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label">Titre de l'événement *</label>
                            <input type="text" class="form-control" id="eventTitle" 
                                   placeholder="Réunion d'équipe" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Lieu</label>
                            <input type="text" class="form-control" id="eventLocation" 
                                   placeholder="Salle de conférence">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Date de début *</label>
                            <input type="datetime-local" class="form-control" id="eventStart" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Date de fin</label>
                            <input type="datetime-local" class="form-control" id="eventEnd">
                        </div>
                        <div class="col-12">
                            <label class="form-label">Description</label>
                            <textarea class="form-control" id="eventDescription" 
                                      rows="3" placeholder="Description de l'événement..."></textarea>
                        </div>
                    </div>
                    <div class="form-text mt-2">
                        Le QR code ajoutera l'événement au calendrier du scanner
                    </div>
                </div>
            `;
            
        default:
            return `
                <div class="mb-4">
                    <label class="form-label fw-bold">Contenu</label>
                    <div class="input-group">
                        <span class="input-group-text bg-light">
                            <i class="bi bi-link-45deg"></i>
                        </span>
                        <input type="text" class="form-control" id="qrContent" 
                               placeholder="Entrez le contenu..." required>
                    </div>
                </div>
            `;
    }
}

// Fonction pour obtenir la position actuelle
window.getCurrentLocation = function() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(function(position) {
            document.getElementById('locationLat').value = position.coords.latitude.toFixed(6);
            document.getElementById('locationLng').value = position.coords.longitude.toFixed(6);
            showNotification('Position actuelle récupérée', 'success');
        }, function(error) {
            showNotification('Erreur de géolocalisation: ' + error.message, 'error');
        });
    } else {
        showNotification('La géolocalisation n\'est pas supportée par votre navigateur', 'error');
    }
};

// Fonction pour basculer la visibilité du mot de passe
window.togglePasswordVisibility = function(inputId) {
    const input = document.getElementById(inputId);
    const button = input.nextElementSibling;
    const icon = button.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'bi bi-eye-slash';
    } else {
        input.type = 'password';
        icon.className = 'bi bi-eye';
    }
};

// Fonction pour formater le contenu selon le type
function getContentForQRType() {
    const type = window.currentQRType;
    
    switch(type) {
        case 'url':
            const url = document.getElementById('qrContent')?.value;
            if (!url) {
                showNotification('Veuillez entrer une URL', 'error');
                return null;
            }
            return url.startsWith('http') ? url : 'https://' + url;
            
        case 'tel':
            const tel = document.getElementById('qrContent')?.value;
            if (!tel) {
                showNotification('Veuillez entrer un numéro de téléphone', 'error');
                return null;
            }
            return 'tel:' + tel.replace(/\s/g, '');
            
        case 'email':
            const email = document.getElementById('qrEmail')?.value;
            if (!email) {
                showNotification('Veuillez entrer une adresse email', 'error');
                return null;
            }
            let emailContent = 'mailto:' + email;
            const subject = document.getElementById('emailSubject')?.value;
            const body = document.getElementById('emailBody')?.value;
            
            if (subject || body) {
                emailContent += '?';
                if (subject) emailContent += 'subject=' + encodeURIComponent(subject);
                if (subject && body) emailContent += '&';
                if (body) emailContent += 'body=' + encodeURIComponent(body);
            }
            return emailContent;
            
        case 'whatsapp':
            const phone = document.getElementById('qrWhatsApp')?.value;
            if (!phone) {
                showNotification('Veuillez entrer un numéro WhatsApp', 'error');
                return null;
            }
            let whatsappContent = 'https://wa.me/' + phone.replace(/\D/g, '');
            const message = document.getElementById('whatsappMessage')?.value;
            if (message) {
                whatsappContent += '?text=' + encodeURIComponent(message);
            }
            return whatsappContent;
            
        case 'vcard':
            const name = document.getElementById('vcardName')?.value;
            const vcardPhone = document.getElementById('vcardPhone')?.value;
            
            if (!name || !vcardPhone) {
                showNotification('Veuillez remplir au moins le nom et le téléphone', 'error');
                return null;
            }
            
            const vcard = [
                'BEGIN:VCARD',
                'VERSION:3.0',
                `FN:${name}`,
                `TEL:${vcardPhone.replace(/\s/g, '')}`
            ];
            
            const vcardEmail = document.getElementById('vcardEmail')?.value;
            if (vcardEmail) vcard.push(`EMAIL:${vcardEmail}`);
            
            const vcardCompany = document.getElementById('vcardCompany')?.value;
            if (vcardCompany) vcard.push(`ORG:${vcardCompany}`);
            
            const vcardWebsite = document.getElementById('vcardWebsite')?.value;
            if (vcardWebsite) vcard.push(`URL:${vcardWebsite}`);
            
            const vcardAddress = document.getElementById('vcardAddress')?.value;
            if (vcardAddress) vcard.push(`ADR:;;${vcardAddress};;;`);
            
            vcard.push('END:VCARD');
            return vcard.join('\n');
            
        case 'wifi':
            const ssid = document.getElementById('wifiSSID')?.value;
            const password = document.getElementById('wifiPassword')?.value;
            
            if (!ssid) {
                showNotification('Veuillez entrer le nom du réseau WiFi', 'error');
                return null;
            }
            
            const encryption = document.getElementById('wifiEncryption')?.value || 'nopass';
            const hidden = document.getElementById('wifiHidden')?.value === 'true';
            
            let wifiContent = `WIFI:S:${ssid};`;
            if (encryption && encryption !== 'nopass') {
                wifiContent += `T:${encryption};`;
                if (password) wifiContent += `P:${password};`;
            }
            if (hidden) wifiContent += 'H:true;';
            wifiContent += ';';
            
            return wifiContent;
            
        case 'text':
            const text = document.getElementById('qrText')?.value;
            if (!text) {
                showNotification('Veuillez entrer un texte', 'error');
                return null;
            }
            return text;
            
        case 'location':
            const lat = document.getElementById('locationLat')?.value;
            const lng = document.getElementById('locationLng')?.value;
            
            if (!lat || !lng) {
                showNotification('Veuillez entrer les coordonnées GPS', 'error');
                return null;
            }
            
            let locationContent = `geo:${lat},${lng}`;
            const locationTitle = document.getElementById('locationTitle')?.value;
            const locationAddress = document.getElementById('locationAddress')?.value;
            
            if (locationTitle || locationAddress) {
                locationContent += '?q=';
                if (locationTitle) locationContent += encodeURIComponent(locationTitle);
                if (locationAddress) {
                    if (locationTitle) locationContent += ' ';
                    locationContent += encodeURIComponent(locationAddress);
                }
            }
            
            return locationContent;
            
        case 'event':
            const eventTitle = document.getElementById('eventTitle')?.value;
            const eventStart = document.getElementById('eventStart')?.value;
            
            if (!eventTitle || !eventStart) {
                showNotification('Veuillez remplir au moins le titre et la date de début', 'error');
                return null;
            }
            
            const eventEnd = document.getElementById('eventEnd')?.value || eventStart;
            const eventLocation = document.getElementById('eventLocation')?.value || '';
            const eventDescription = document.getElementById('eventDescription')?.value || '';
            
            const eventContent = [
                'BEGIN:VEVENT',
                `SUMMARY:${eventTitle}`,
                `DTSTART:${formatDateTimeForICS(eventStart)}`,
                `DTEND:${formatDateTimeForICS(eventEnd)}`,
                eventLocation ? `LOCATION:${eventLocation}` : '',
                eventDescription ? `DESCRIPTION:${eventDescription.replace(/\n/g, '\\n')}` : '',
                'END:VEVENT'
            ].filter(line => line).join('\n');
            
            return eventContent;
            
        default:
            return null;
    }
}

// Fonction pour formater la date pour ICS
function formatDateTimeForICS(dateTimeString) {
    if (!dateTimeString) return '';
    const date = new Date(dateTimeString);
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

// Fonction de notification
function showNotification(message, type = 'info') {
    // Supprimer les notifications existantes
    document.querySelectorAll('.alert-notification').forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-notification alert-dismissible fade show position-fixed`;
    notification.style.cssText = `
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        max-width: 400px;
    `;
    
    const icons = {
        success: 'bi-check-circle',
        error: 'bi-x-circle',
        info: 'bi-info-circle',
        warning: 'bi-exclamation-triangle'
    };
    
    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="bi ${icons[type] || 'bi-info-circle'} me-2"></i>
            <span style="flex: 1;">${message}</span>
            <button type="button" class="btn-close btn-close-white ms-2" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Supprimer automatiquement après 3 secondes
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

// Fonction pour générer le QR code
function generateQRCode() {
    console.log("Génération du QR code... type:", window.currentQRType);

    const fileTypes = ['image', 'audio', 'video', 'pdf'];

    if (fileTypes.includes(window.currentQRType)) {
        // Vérifier si un fichier est téléversé
        if (!window.uploadedQRFile) {
            showNotification('Veuillez téléverser un fichier', 'error');
            return;
        }

        // Afficher un avertissement à l'utilisateur
        showNotification(
            "Attention : Le QR code généré pointera vers un lien local temporaire. Pour un QR code partageable, hébergez votre fichier et collez son URL dans le mode 'URL'.",
            "warning"
        );

        // Générer un lien local temporaire (fonctionne uniquement sur l'appareil courant)
        const objectUrl = URL.createObjectURL(window.uploadedQRFile);
        generateQRFromContent(objectUrl);

        // Libérer l'URL après un certain temps pour éviter les fuites mémoire
        setTimeout(() => {
            URL.revokeObjectURL(objectUrl);
        }, 60000);

    } else {
        // Pour les autres types
        const content = getContentForQRType();
        if (!content) {
            return;
        }

        showLoading(true);
        generateQRFromContent(content);
    }
}

// Fonction principale de génération de QR
function generateQRFromContent(content) {
    // Options de génération
    const options = {
        width: parseInt(document.getElementById('qrSize')?.value || 300),
        height: parseInt(document.getElementById('qrSize')?.value || 300),
        colorDark: document.getElementById('qrColor')?.value || '#000000',
        colorLight: document.getElementById('bgColor')?.value || '#ffffff',
        correctLevel: QRCode.CorrectLevel.M,
        margin: 1
    };
    
    // Effacer la preview précédente
    const qrPreview = document.getElementById('qrPreview');
    qrPreview.innerHTML = '';
    
    // Créer le canvas
    const canvas = document.createElement('canvas');
    qrPreview.appendChild(canvas);
    
    // Générer le QR code
    QRCode.toCanvas(canvas, content, options, function(error) {
        showLoading(false);

        if (error) {
            console.error('Erreur de génération:', error);
            showNotification('Erreur: ' + error.message, 'error');
            return;
        }

        window.generatedQR = canvas;

        // Appliquer le logo si présent
        if (window.currentLogo) {
            addLogoToQR(canvas);
        }

        // Activer les boutons d'export
        enableExportButtons();

        // Mettre à jour la preview scan
        updateScanPreview(content);

        // Ajouter à l'historique
        addQRToHistory(window.currentQRType, content, window.uploadedQRFile?.name);

        showNotification('QR code généré avec succès !', 'success');
    });
}

function showLoading(show) {
    const qrPreview = document.getElementById('qrPreview');
    if (!qrPreview) return;
    
    if (show) {
        qrPreview.innerHTML = `
            <div class="text-center py-4">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Chargement...</span>
                </div>
                <p class="mt-3 text-muted">Génération en cours...</p>
            </div>
        `;
    }
}

function updateScanPreview(content) {
    const scanPreview = document.getElementById('scanPreview');
    if (!scanPreview) return;
    
    const fileTypes = ['image', 'audio', 'video', 'pdf'];
    
    if (fileTypes.includes(window.currentQRType) && window.uploadedQRFile) {
        const fileIcon = {
            'image': 'bi-image',
            'audio': 'bi-file-music',
            'video': 'bi-file-play',
            'pdf': 'bi-file-earmark-pdf'
        }[window.currentQRType] || 'bi-file';
        
        scanPreview.innerHTML = `
            <div class="file-preview-scan text-center p-3">
                <i class="bi ${fileIcon} fs-1 text-primary mb-3"></i>
                <p class="fw-medium mb-2">Fichier ${window.currentQRType}</p>
                <p class="text-muted small mb-1"><strong>${window.uploadedQRFile.name}</strong></p>
                <p class="text-muted x-small mb-3">${(window.uploadedQRFile.size / 1024).toFixed(2)} KB</p>
            </div>
        `;
    } else {
        // Afficher un aperçu générique basé sur le type
        let previewHTML = '';
        switch(window.currentQRType) {
            case 'url':
                previewHTML = `
                    <div class="url-preview">
                        <div class="d-flex align-items-center mb-3">
                            <div class="url-icon bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3" 
                                 style="width: 40px; height: 40px;">
                                <i class="bi bi-link-45deg"></i>
                            </div>
                            <div>
                                <p class="fw-bold mb-0">Site Web</p>
                                <p class="text-muted small mb-0">${content.substring(0, 50)}${content.length > 50 ? '...' : ''}</p>
                            </div>
                        </div>
                    </div>
                `;
                break;
            case 'tel':
                previewHTML = `
                    <div class="tel-preview text-center p-3">
                        <i class="bi bi-telephone fs-1 text-primary mb-3"></i>
                        <p class="fw-medium mb-2">Appel téléphonique</p>
                        <p class="text-muted small mb-1">${content.replace('tel:', '')}</p>
                    </div>
                `;
                break;
            case 'email':
                previewHTML = `
                    <div class="email-preview text-center p-3">
                        <i class="bi bi-envelope fs-1 text-primary mb-3"></i>
                        <p class="fw-medium mb-2">Email</p>
                        <p class="text-muted small mb-1">${content.substring(7, content.indexOf('?')) || content.substring(7)}</p>
                    </div>
                `;
                break;
            case 'whatsapp':
                previewHTML = `
                    <div class="whatsapp-preview text-center p-3">
                        <i class="bi bi-whatsapp fs-1 text-success mb-3"></i>
                        <p class="fw-medium mb-2">Message WhatsApp</p>
                        <p class="text-muted small mb-1">${content.substring(13, content.indexOf('?')) || content.substring(13)}</p>
                    </div>
                `;
                break;
            case 'wifi':
                previewHTML = `
                    <div class="wifi-preview text-center p-3">
                        <i class="bi bi-wifi fs-1 text-primary mb-3"></i>
                        <p class="fw-medium mb-2">Connexion WiFi</p>
                        <p class="text-muted small mb-1">Scannez pour vous connecter</p>
                    </div>
                `;
                break;
            default:
                previewHTML = `
                    <div class="scan-preview-content text-center p-3">
                        <i class="bi bi-qr-code-scan text-primary fs-1 mb-3"></i>
                        <p class="fw-medium mb-2">Contenu scanné:</p>
                        <p class="text-muted small mb-0">${content.substring(0, 100)}${content.length > 100 ? '...' : ''}</p>
                    </div>
                `;
        }
        scanPreview.innerHTML = previewHTML;
    }
}

function addLogoToQR(canvas) {
    if (!window.currentLogo || !canvas) return;
    
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    
    // Taille du logo (1/5 du QR)
    const logoSize = Math.floor(size / 5);
    const logoX = (size - logoSize) / 2;
    const logoY = (size - logoSize) / 2;
    
    // Dessiner un fond blanc pour le logo
    ctx.fillStyle = document.getElementById('bgColor')?.value || '#ffffff';
    ctx.fillRect(logoX - 4, logoY - 4, logoSize + 8, logoSize + 8);
    
    // Créer et dessiner l'image du logo
    const img = new Image();
    img.onload = function() {
        ctx.drawImage(img, logoX, logoY, logoSize, logoSize);
    };
    img.src = window.currentLogo;
}

function enableExportButtons() {
    const buttons = [
        'downloadPNG', 'downloadSVG', 'downloadPDF',
        'shareWhatsApp', 'shareTelegram', 'copyLink',
        'embedCode', 'copyDataUrl', 'simulateScan', 'testQR'
    ];
    
    buttons.forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (btn) btn.disabled = false;
    });
}

function disableExportButtons() {
    const buttons = [
        'downloadPNG', 'downloadSVG', 'downloadPDF',
        'shareWhatsApp', 'shareTelegram', 'copyLink',
        'embedCode', 'copyDataUrl', 'simulateScan', 'testQR'
    ];
    
    buttons.forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (btn) btn.disabled = true;
    });
}

// Fonctions pour l'historique
function addQRToHistory(type, content, fileName = null) {
    const historyItem = {
        type: type,
        content: fileName || content.substring(0, 100) + (content.length > 100 ? '...' : ''),
        timestamp: new Date().toISOString(),
        title: getQRTypeTitle(type),
        icon: getQRTypeIcon(type),
        fileName: fileName
    };
    
    // Charger l'historique existant
    let history = [];
    try {
        const saved = localStorage.getItem('samaQR_history');
        if (saved) {
            history = JSON.parse(saved);
        }
    } catch (error) {
        console.error('Erreur de chargement de l\'historique:', error);
    }
    
    history.unshift(historyItem);
    if (history.length > 10) {
        history.pop();
    }
    
    // Sauvegarder
    try {
        localStorage.setItem('samaQR_history', JSON.stringify(history));
    } catch (error) {
        console.error('Erreur de sauvegarde de l\'historique:', error);
    }
    
    // Mettre à jour l'affichage
    updateHistoryDisplay(history);
}

function getQRTypeTitle(type) {
    const titles = {
        'url': 'QR Code pour URL/Site Web',
        'tel': 'QR Code pour Téléphone',
        'email': 'QR Code pour Email',
        'whatsapp': 'QR Code pour WhatsApp',
        'vcard': 'QR Code vCard',
        'wifi': 'QR Code pour WiFi',
        'text': 'QR Code pour Texte',
        'image': 'QR Code pour Image',
        'video': 'QR Code pour Vidéo',
        'audio': 'QR Code pour Audio',
        'pdf': 'QR Code pour PDF',
        'location': 'QR Code pour Localisation',
        'event': 'QR Code pour Événement'
    };
    return titles[type] || 'QR Code';
}

function getQRTypeIcon(type) {
    const icons = {
        'url': 'bi-link-45deg',
        'tel': 'bi-telephone',
        'email': 'bi-envelope',
        'whatsapp': 'bi-whatsapp',
        'vcard': 'bi-person-vcard',
        'wifi': 'bi-wifi',
        'text': 'bi-text-paragraph',
        'image': 'bi-image',
        'video': 'bi-play-circle',
        'audio': 'bi-music-note',
        'pdf': 'bi-file-earmark-pdf',
        'location': 'bi-geo-alt',
        'event': 'bi-calendar-event'
    };
    return icons[type] || 'bi-qr-code';
}

function updateHistoryDisplay(history) {
    const historyContainer = document.getElementById('qrHistory');
    if (!historyContainer) return;
    
    if (!history || history.length === 0) {
        historyContainer.innerHTML = `
            <div class="text-center text-muted py-3">
                <i class="bi bi-clock-history fs-4 mb-2"></i>
                <p class="small mb-0">Aucun QR code généré récemment</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    history.forEach((item, index) => {
        const time = new Date(item.timestamp).toLocaleTimeString('fr-FR', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        html += `
            <div class="history-item mb-2 p-2 border rounded">
                <div class="d-flex align-items-center justify-content-between">
                    <div class="d-flex align-items-center">
                        <div class="history-icon me-3 text-primary">
                            <i class="bi ${item.icon || 'bi-qr-code'}"></i>
                        </div>
                        <div>
                            <p class="fw-medium small mb-0">${item.title}</p>
                            <p class="text-muted x-small mb-0">${time} - ${item.content}</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    historyContainer.innerHTML = html;
}

// Écouteur pour changer le type QR
document.querySelectorAll('.qr-type-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const newType = this.dataset.type;
        
        // Réinitialiser les données de fichier si changement de type
        const fileTypes = ['image', 'audio', 'video', 'pdf'];
        if (fileTypes.includes(window.currentQRType) && window.currentQRType !== newType) {
            window.uploadedQRFile = null;
            window.currentQRContent = null;
            
            // Effacer la prévisualisation de fichier
            const filePreview = document.getElementById('filePreview');
            if (filePreview) {
                filePreview.innerHTML = '';
            }
        }
        
        window.currentQRType = newType;
        
        // Mettre à jour le style des boutons
        document.querySelectorAll('.qr-type-btn').forEach(b => {
            b.classList.remove('active');
        });
        this.classList.add('active');
        
        // Mettre à jour le titre et la description
        updateTitleAndDescription(newType);
        
        // Mettre à jour le formulaire
        adaptFormFields();
        
        // Réinitialiser la prévisualisation QR
        const qrPreview = document.getElementById('qrPreview');
        if (qrPreview) {
            qrPreview.innerHTML = `
                <div class="qr-placeholder">
                    <i class="bi bi-qr-code fs-1 text-muted"></i>
                    <p class="mt-3 text-muted">Votre QR code apparaîtra ici</p>
                </div>
            `;
        }
        
        // Désactiver les boutons d'export
        disableExportButtons();
        
        // Réinitialiser la preview scan
        const scanPreview = document.getElementById('scanPreview');
        if (scanPreview) {
            scanPreview.innerHTML = `
                <div class="scan-preview-content text-center p-3">
                    <i class="bi bi-phone text-muted fs-1 mb-3"></i>
                    <p class="mb-0 text-muted">Scannez pour voir ce qui s'affichera...</p>
                </div>
            `;
        }
    });
});

// Fonction pour mettre à jour le titre et la description
function updateTitleAndDescription(type) {
    const titles = {
        'url': 'QR Code pour URL/Site Web',
        'tel': 'QR Code pour Téléphone',
        'email': 'QR Code pour Email',
        'whatsapp': 'QR Code pour WhatsApp',
        'vcard': 'QR Code vCard',
        'wifi': 'QR Code pour WiFi',
        'text': 'QR Code pour Texte',
        'image': 'QR Code pour Image',
        'video': 'QR Code pour Vidéo',
        'audio': 'QR Code pour Audio',
        'pdf': 'QR Code pour PDF',
        'location': 'QR Code pour Localisation',
        'event': 'QR Code pour Événement'
    };
    
    const descriptions = {
        'url': 'Créez un QR code qui redirige vers votre site web, page spécifique ou application.',
        'tel': 'Créez un QR code qui permet d\'appeler directement un numéro.',
        'email': 'Créez un QR code qui ouvre l\'application email avec l\'adresse pré-remplie.',
        'whatsapp': 'Créez un QR code qui ouvre WhatsApp avec un message pré-rempli.',
        'vcard': 'Créez un QR code vCard avec toutes vos informations professionnelles.',
        'wifi': 'Créez un QR code qui permet de se connecter automatiquement au WiFi.',
        'text': 'Créez un QR code qui affiche un texte simple ou des données brutes.',
        'image': 'Créez un QR code qui contient directement une image téléversée.',
        'video': 'Créez un QR code qui contient directement une vidéo téléversée.',
        'audio': 'Créez un QR code qui contient directement un fichier audio téléversé.',
        'pdf': 'Créez un QR code qui contient directement un document PDF téléversé.',
        'location': 'Créez un QR code qui ouvre Google Maps avec une localisation précise.',
        'event': 'Créez un QR code qui ajoute un événement au calendrier.'
    };
    
    const titleElement = document.getElementById('qrTypeTitle');
    const descElement = document.getElementById('qrTypeDescription');
    
    if (titleElement) titleElement.textContent = titles[type] || 'QR Code';
    if (descElement) descElement.textContent = descriptions[type] || 'Créez un QR code personnalisé.';
}

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM chargé, initialisation...");
    initFileUploads();
    adaptFormFields();
    updateTitleAndDescription('url');

    // Ajouter un gestionnaire pour le formulaire
    const qrForm = document.getElementById('qrForm');
    if (qrForm) {
        qrForm.addEventListener('submit', function(e) {
            e.preventDefault();
            generateQRCode();
        });
    }
    
    // Initialiser les boutons d'export comme désactivés
    disableExportButtons();
    
    // Initialiser l'historique
    let history = [];
    try {
        const saved = localStorage.getItem('samaQR_history');
        if (saved) {
            history = JSON.parse(saved);
        }
    } catch (error) {
        console.error('Erreur de chargement de l\'historique:', error);
    }
    updateHistoryDisplay(history);
});