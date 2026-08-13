// Admin JS for Gallery Management
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const loginSection = document.getElementById('login-section');
    const dashboardSection = document.getElementById('dashboard-section');
    const errorMsg = document.getElementById('login-error');
    const logoutBtn = document.getElementById('logout-btn');
    const adminGallery = document.getElementById('admin-gallery');
    const saveChangesBtn = document.getElementById('save-changes-btn');
    const saveStatus = document.getElementById('save-status');
    const addNewBtn = document.getElementById('add-new-btn');
    const uploadFormContainer = document.getElementById('upload-form-container');
    const uploadForm = document.getElementById('upload-form');
    const cancelUploadBtn = document.getElementById('cancel-upload');

    let currentImages = [];
    let token = localStorage.getItem('admin_token');

    // Check if already logged in
    if (token) {
        showDashboard();
        fetchImages();
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();

            if (data.success) {
                localStorage.setItem('admin_token', data.token);
                token = data.token;
                showDashboard();
                fetchImages();
            } else {
                errorMsg.textContent = data.error;
                errorMsg.style.display = 'block';
            }
        } catch (error) {
            // Fallback for local testing without node server
            console.warn('Backend not reachable, using local mock login.');
            if (username === 'admin' && password === 'admin123') {
                localStorage.setItem('admin_token', 'mock_token');
                token = 'mock_token';
                showDashboard();
                fetchImages();
            } else {
                errorMsg.textContent = 'Credenciales inválidas (Local Mock)';
                errorMsg.style.display = 'block';
            }
        }
    });

    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('admin_token');
        token = null;
        loginSection.style.display = 'block';
        dashboardSection.style.display = 'none';
        logoutBtn.style.display = 'none';
    });

    function showDashboard() {
        loginSection.style.display = 'none';
        dashboardSection.style.display = 'block';
        logoutBtn.style.display = 'block';
    }

    async function fetchImages() {
        try {
            const res = await fetch('/api/images');
            if (res.ok) {
                currentImages = await res.json();
            } else {
                throw new Error('API Error');
            }
        } catch (error) {
            console.warn('Backend not reachable, loading from fallback data or localStorage');
            const localData = localStorage.getItem('gallery_data');
            if (localData) {
                currentImages = JSON.parse(localData);
            } else {
                // Fallback default 1-17
                currentImages = [];
                for(let i=1; i<=17; i++) {
                    currentImages.push({ id: i, filename: `${i}.jpeg`, visible: true, order: i, alt: `Imagen ${i}` });
                }
            }
        }
        renderAdminGallery();
    }

    function renderAdminGallery() {
        adminGallery.innerHTML = '';
        currentImages.sort((a,b) => a.order - b.order).forEach((img, index) => {
            const div = document.createElement('div');
            div.className = 'admin-gallery-item';
            div.innerHTML = `
                <img src="img/${img.filename}" alt="${img.alt}">
                <div>
                    <input type="text" class="form-control" style="padding:5px; margin-bottom:5px;" value="${img.alt}" data-id="${img.id}" class="alt-input">
                </div>
                <div class="controls">
                    <label class="switch">
                        <input type="checkbox" class="visibility-toggle" data-id="${img.id}" ${img.visible ? 'checked' : ''}>
                        <span class="slider"></span>
                    </label>
                    <span style="font-size: 0.8rem; margin-left:10px;">${img.visible ? 'Visible' : 'Oculta'}</span>
                </div>
            `;
            adminGallery.appendChild(div);
        });

        // Add listeners
        document.querySelectorAll('.visibility-toggle').forEach(toggle => {
            toggle.addEventListener('change', (e) => {
                const id = parseInt(e.target.getAttribute('data-id'));
                const img = currentImages.find(i => i.id === id);
                if (img) img.visible = e.target.checked;
                const textSpan = e.target.parentElement.nextElementSibling;
                textSpan.textContent = e.target.checked ? 'Visible' : 'Oculta';
            });
        });

        document.querySelectorAll('.alt-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const id = parseInt(e.target.getAttribute('data-id'));
                const img = currentImages.find(i => i.id === id);
                if (img) img.alt = e.target.value;
            });
        });
    }

    saveChangesBtn.addEventListener('click', async () => {
        saveStatus.textContent = 'Guardando...';
        saveStatus.style.color = 'white';
        try {
            const res = await fetch('/api/images/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ images: currentImages })
            });
            if (res.ok) {
                saveStatus.textContent = '¡Cambios guardados!';
                saveStatus.style.color = '#2ecc71';
            } else {
                throw new Error('Error guardando');
            }
        } catch (error) {
            console.warn('Backend not reachable, saving to LocalStorage.');
            localStorage.setItem('gallery_data', JSON.stringify(currentImages));
            saveStatus.textContent = '¡Guardado localmente!';
            saveStatus.style.color = '#2ecc71';
        }
        setTimeout(() => saveStatus.textContent = '', 3000);
    });

    addNewBtn.addEventListener('click', () => {
        uploadFormContainer.style.display = uploadFormContainer.style.display === 'none' ? 'block' : 'none';
    });

    cancelUploadBtn.addEventListener('click', () => {
        uploadFormContainer.style.display = 'none';
        uploadForm.reset();
    });

    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fileInput = document.getElementById('image-file');
        const altInput = document.getElementById('image-alt');
        const statusDiv = document.getElementById('upload-status');

        if (!fileInput.files[0]) return;

        const formData = new FormData();
        formData.append('image', fileInput.files[0]);
        formData.append('alt', altInput.value);

        statusDiv.textContent = 'Subiendo...';
        
        try {
            const res = await fetch('/api/images/upload', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            
            if (data.success) {
                statusDiv.textContent = '¡Imagen subida exitosamente!';
                statusDiv.style.color = '#2ecc71';
                currentImages.push(data.image);
                renderAdminGallery();
                setTimeout(() => {
                    uploadFormContainer.style.display = 'none';
                    uploadForm.reset();
                    statusDiv.textContent = '';
                }, 2000);
            } else {
                throw new Error(data.error || 'Error subiendo imagen');
            }
        } catch (error) {
            statusDiv.textContent = 'Error: ' + error.message + ' (Nota: La subida real requiere el servidor Node.js corriendo)';
            statusDiv.style.color = 'red';
        }
    });

});
