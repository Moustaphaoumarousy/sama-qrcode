// Script pour la carte digitale futuriste

document.addEventListener('DOMContentLoaded', function() {
    // Variables
    let currentTheme = 'modern';
    let currentPhoto = null;
    
    // File upload avec drag & drop
    const uploadArea = document.getElementById('photoUploadArea');
    const photoInput = document.getElementById('cardPhoto');
    const photoPreview = document.getElementById('photoPreview');
    const uploadPlaceholder = uploadArea.querySelector('.upload-placeholder');
    const uploadPreview = uploadArea.querySelector('.upload-preview');
    
    // Gestion du drag & drop
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, unhighlight, false);
    });
    
    function highlight() {
        uploadArea.classList.add('drag-over');
    }
    
    function unhighlight() {
        uploadArea.classList.remove('drag-over');
    }
    
    // Gestion du drop
    uploadArea.addEventListener('drop', handleDrop, false);
    
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    }
    
    // Gestion du click
    uploadArea.addEventListener('click', () => {
        photoInput.click();
    });
    
    photoInput.addEventListener('change', function() {
        handleFiles(this.files);
    });
    
    function handleFiles(files) {
        if (files.length > 0) {
            const file = files[0];
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    currentPhoto = e.target.result;
                    photoPreview.src = currentPhoto;
                    uploadPlaceholder.classList.add('d-none');
                    uploadPreview.classList.remove('d-none');
                };
                reader.readAsDataURL(file);
            } else {
                alert('Veuillez sélectionner une image valide (PNG, JPG, SVG)');
            }
        }
    }
    
    // Gestion des thèmes
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentTheme = this.dataset.theme;
            updatePreview();
        });
    });
    
    // Gestion du formulaire
    const form = document.getElementById('digitalCardForm');
    const preview = document.getElementById('digitalCardPreview');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        generateCard();
    });
    
    // Mise à jour en temps réel
    const inputs = form.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            if (this.id !== 'cardPhoto') {
                updateMetrics();
            }
        });
    });
    
    function updateMetrics() {
        const name = document.getElementById('cardName').value;
        const phone = document.getElementById('cardPhone').value;
        const email = document.getElementById('cardEmail').value;
        const website = document.getElementById('cardWebsite').value;
        const address = document.getElementById('cardAddress').value;
        const linkedin = document.getElementById('cardLinkedin').value;
        const twitter = document.getElementById('cardTwitter').value;
        const facebook = document.getElementById('cardFacebook').value;
        const instagram = document.getElementById('cardInstagram').value;
        
        // Compter les contacts
        let contactCount = 0;
        if (phone) contactCount++;
        if (email) contactCount++;
        if (website) contactCount++;
        if (address) contactCount++;
        
        // Compter les réseaux sociaux
        let socialCount = 0;
        if (linkedin) socialCount++;
        if (twitter) socialCount++;
        if (facebook) socialCount++;
        if (instagram) socialCount++;
        
        // Mettre à jour les métriques
        document.getElementById('contactCount').textContent = contactCount;
        document.getElementById('socialCount').textContent = socialCount;
        document.getElementById('cardType').textContent = currentTheme.charAt(0).toUpperCase() + currentTheme.slice(1);
        
        // Activer/désactiver le QR code
        document.getElementById('qrStatus').textContent = name ? 'Actif' : 'Inactif';
        document.getElementById('qrStatus').style.color = name ? '#10b981' : '#ef4444';
    }
    
    function generateCard() {
        const name = document.getElementById('cardName').value;
        const job = document.getElementById('cardJob').value;
        const company = document.getElementById('cardCompany').value;
        const phone = document.getElementById('cardPhone').value;
        const email = document.getElementById('cardEmail').value;
        const website = document.getElementById('cardWebsite').value;
        const address = document.getElementById('cardAddress').value;
        const linkedin = document.getElementById('cardLinkedin').value;
        const twitter = document.getElementById('cardTwitter').value;
        const facebook = document.getElementById('cardFacebook').value;
        const instagram = document.getElementById('cardInstagram').value;
        const bio = document.getElementById('cardBio').value;
        const cardColor = document.getElementById('cardColor').value;
        
        if (!name) {
            alert('Veuillez remplir au moins le nom complet');
            return;
        }
        
        // Générer le vCard
        let vcard = [
            'BEGIN:VCARD',
            'VERSION:3.0',
            `FN:${name}`,
            `N:${name.split(' ').pop()};${name.split(' ')[0]};;;`,
            job ? `TITLE:${job}` : '',
            company ? `ORG:${company}` : '',
            phone ? `TEL;TYPE=CELL:${phone}` : '',
            email ? `EMAIL:${email}` : '',
            website ? `URL:${website}` : '',
            address ? `ADR:;;${address};;;` : '',
            linkedin ? `X-SOCIALPROFILE;TYPE=linkedin:${linkedin}` : '',
            twitter ? `X-SOCIALPROFILE;TYPE=twitter:${twitter}` : '',
            facebook ? `X-SOCIALPROFILE;TYPE=facebook:${facebook}` : '',
            instagram ? `X-SOCIALPROFILE;TYPE=instagram:${instagram}` : '',
            `REV:${new Date().toISOString()}`,
            'END:VCARD'
        ].filter(Boolean).join('\n');
        
        // Générer le QR code
        const qrContainer = document.createElement('div');
        QRCode.toCanvas(qrContainer, vcard, {
            width: 120,
            color: {
                dark: cardColor,
                light: "#ffffff",
            }
        }, function(error, canvas) {
            if (error) console.error(error);
        });
        
        // Créer la carte
        const socialLinks = [];
        if (linkedin) socialLinks.push({icon: 'linkedin', url: linkedin});
        if (twitter) socialLinks.push({icon: 'twitter', url: twitter});
        if (facebook) socialLinks.push({icon: 'facebook', url: facebook});
        if (instagram) socialLinks.push({icon: 'instagram', url: instagram});
        
        const cardHTML = `
            <div class="generated-card">
                ${currentPhoto ? `
                    <img src="${currentPhoto}" alt="${name}" class="card-avatar">
                ` : `
                    <div class="card-avatar d-flex align-items-center justify-content-center" 
                         style="background: ${cardColor}; color: white;">
                        <i class="bi bi-person fs-1"></i>
                    </div>
                `}
                
                <h3 class="card-name">${name}</h3>
                ${job ? `<div class="card-job">${job}</div>` : ''}
                ${company ? `<div class="card-company">${company}</div>` : ''}
                
                <div class="card-contacts">
                    ${phone ? `
                        <div class="card-contact-item">
                            <i class="bi bi-telephone"></i>
                            <span>${phone}</span>
                        </div>
                    ` : ''}
                    
                    ${email ? `
                        <div class="card-contact-item">
                            <i class="bi bi-envelope"></i>
                            <span>${email}</span>
                        </div>
                    ` : ''}
                    
                    ${website ? `
                        <div class="card-contact-item">
                            <i class="bi bi-globe"></i>
                            <a href="${website}" target="_blank">${website}</a>
                        </div>
                    ` : ''}
                    
                    ${address ? `
                        <div class="card-contact-item">
                            <i class="bi bi-geo-alt"></i>
                            <span>${address}</span>
                        </div>
                    ` : ''}
                </div>
                
                ${socialLinks.length > 0 ? `
                    <div class="card-social-links">
                        ${socialLinks.map(link => `
                            <a href="${link.url}" target="_blank" class="card-social-link">
                                <i class="bi bi-${link.icon}"></i>
                            </a>
                        `).join('')}
                    </div>
                ` : ''}
                
                ${bio ? `
                    <div class="card-bio mb-3">
                        <p class="text-muted">${bio}</p>
                    </div>
                ` : ''}
                
                <div class="card-qr">
                    <canvas id="generatedQRCode"></canvas>
                </div>
            </div>
        `;
        
        preview.innerHTML = cardHTML;
        
        // Générer le QR code
        setTimeout(() => {
            QRCode.toCanvas(
                document.getElementById('generatedQRCode'),
                vcard,
                {
                    width: 120,
                    color: {
                        dark: cardColor,
                        light: "#ffffff",
                    }
                }
            );
        }, 100);
        
        // Activer les boutons d'action
        document.querySelectorAll('#downloadCard, #downloadPDF, #shareCardWhatsapp, #shareEmail, #copyCardLink, #copyEmbedCode')
            .forEach(btn => btn.disabled = false);
        
        // Générer le code d'intégration
        const embedCode = `<div class="sama-card" data-name="${encodeURIComponent(name)}" data-theme="${currentTheme}"></div>`;
        document.getElementById('embedCode').value = embedCode;
        
        updateMetrics();
    }
    
    // Actions des boutons
    document.getElementById('downloadCard').addEventListener('click', function() {
        alert('Fonction de téléchargement PNG à implémenter');
    });
    
    document.getElementById('downloadPDF').addEventListener('click', function() {
        alert('Fonction de téléchargement PDF à implémenter');
    });
    
    document.getElementById('shareCardWhatsapp').addEventListener('click', function() {
        const name = document.getElementById('cardName').value;
        const text = `Voici ma carte digitale: ${name}`;
        const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank');
    });
    
    document.getElementById('shareEmail').addEventListener('click', function() {
        const name = document.getElementById('cardName').value;
        const subject = `Carte digitale - ${name}`;
        const body = `Bonjour,\n\nVoici ma carte digitale: ${name}\n\nCordialement`;
        window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
    
    document.getElementById('copyCardLink').addEventListener('click', function() {
        const link = window.location.href;
        navigator.clipboard.writeText(link).then(() => {
            alert('Lien copié dans le presse-papier !');
        });
    });
    
    document.getElementById('copyEmbedCode').addEventListener('click', function() {
        const embedCode = document.getElementById('embedCode').value;
        navigator.clipboard.writeText(embedCode).then(() => {
            alert('Code d\'intégration copié !');
        });
    });
    
    // Initialiser les métriques
    updateMetrics();
});
