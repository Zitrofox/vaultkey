/*
PROYECTO: AppEventos
MODIFICADO POR: Edgar Ortiz
CONTACTO: edgar.yortiz@gmail.com| 
CELULAR: +34 613577608
FECHA: 2026-04-27
EDITADO CON: IA (Google Antigravity)
DESCRIPCION: Lógica del frontend para VaultKey, incluyendo gestión de bóveda y obtención de favicons.
HISTORIAL DE CAMBIOS:
2026-04-27 - MODIFICACION: Implementación de obtención dinámica de logotipos - Edgar Ortiz
==============================================================================
*/
const API_URL = 'http://localhost:5000/api';


// UI Elements
const authView = document.getElementById('auth-view');
const dashView = document.getElementById('dashboard-view');
const logoutBtn = document.getElementById('logout-btn');

// Auth elements
const authTitle = document.getElementById('auth-title');
const authForm = document.getElementById('auth-form');
const authSubmit = document.getElementById('auth-submit');
const authSwitchLink = document.getElementById('auth-switch-link');
const authError = document.getElementById('auth-error');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');

// Vault elements
const vaultList = document.getElementById('vault-list');
const newPwdBtn = document.getElementById('new-pwd-btn');
const newPwdFormContainer = document.getElementById('new-pwd-form-container');
const newPwdForm = document.getElementById('new-pwd-form');
const cancelNewPwd = document.getElementById('cancel-new-pwd');
const vaultError = document.getElementById('vault-error');

let isLoginMode = true;

// Init
function init() {
    const token = localStorage.getItem('vaultkey_token');
    if (token) {
        showDashboard();
    } else {
        showAuth();
    }
}

// View switching
function showAuth() {
    authView.classList.remove('hidden');
    dashView.classList.add('hidden');
    logoutBtn.classList.add('hidden');
}

function showDashboard() {
    authView.classList.add('hidden');
    dashView.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    loadVault();
}

// Auth Switching
authSwitchLink.addEventListener('click', (e) => {
    e.preventDefault();
    isLoginMode = !isLoginMode;
    authTitle.textContent = isLoginMode ? 'Login' : 'Registro';
    authSubmit.textContent = isLoginMode ? 'Entrar' : 'Registrarse';
    authSwitchLink.textContent = isLoginMode ? 'Regístrate' : 'Inicia Sesión';
    document.getElementById('auth-switch-text').childNodes[0].nodeValue = isLoginMode ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? ';
    authError.classList.add('hidden');
});

// Auth Submission
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = usernameInput.value;
    const password = passwordInput.value;
    const endpoint = isLoginMode ? '/auth/login' : '/auth/register';

    try {
        const res = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        
        if (!res.ok) throw new Error(data.msg || 'Error en autenticación');
        
        localStorage.setItem('vaultkey_token', data.token);
        usernameInput.value = '';
        passwordInput.value = '';
        authError.classList.add('hidden');
        showDashboard();
    } catch (err) {
        authError.textContent = err.message;
        authError.classList.remove('hidden');
    }
});

// Logout
logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('vaultkey_token');
    showAuth();
});

// Vault Form UI
newPwdBtn.addEventListener('click', () => {
    newPwdFormContainer.classList.remove('hidden');
    vaultError.classList.add('hidden');
});
cancelNewPwd.addEventListener('click', () => {
    newPwdFormContainer.classList.add('hidden');
    newPwdForm.reset();
});

// Load Vault
async function loadVault() {
    const token = localStorage.getItem('vaultkey_token');
    try {
        const res = await fetch(`${API_URL}/vault`, {
            headers: { 'x-auth-token': token }
        });
        if (res.status === 401) {
            localStorage.removeItem('vaultkey_token');
            showAuth();
            return;
        }
        const entries = await res.json();
        renderVault(entries);
    } catch (err) {
        console.error('Error loading vault', err);
    }
}

// [2026-04-27] ADD - Función para normalizar dominios y obtener logos - Edgar Ortiz
function getDomain(input) {
    let domain = input.toLowerCase().trim();
    
    // Si contiene espacios (ej. "Banco Santander")
    if (domain.includes(' ')) {
        // Casos especiales para bancos comunes en español
        if (domain.includes('santander')) return 'santander.com';
        if (domain.includes('bbva')) return 'bbva.com';
        if (domain.includes('caixa') || domain.includes('caixabank')) return 'caixabank.es';
        
        // Quitar espacios (bancosantander)
        domain = domain.replace(/\s+/g, '');
    }

    if (!domain.includes('.')) domain += '.com';
    try {
        if (!domain.startsWith('http')) domain = 'https://' + domain;
        const url = new URL(domain);
        domain = url.hostname.replace('www.', '');
    } catch(e) {}
    
    return domain;
}

function renderVault(entries) {
    vaultList.innerHTML = '';
    if (entries.length === 0) {
        vaultList.innerHTML = '<p style="text-align:center; color:#8b949e; padding: 20px;">Tu bóveda está vacía.</p>';
        return;
    }

    entries.forEach(entry => {
        // [2026-04-27] MOD - Obtención de logo mediante dominio normalizado - Edgar Ortiz
        const domain = getDomain(entry.website);
        // Usamos la API de Google Favicons ya que Clearbit está reportando caída de red o cierre de servicio público
        const logoUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
        const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(entry.website)}&background=random&color=fff&size=128`;

        const item = document.createElement('div');
        item.className = 'vault-item';
        // [2026-04-27] MOD - Inclusión de wrapper para logo y detalles - Edgar Ortiz
        item.innerHTML = `
            <div class="vault-content-wrapper">
                <div class="vault-brand">
                    <img src="${logoUrl}" alt="Logo" class="brand-logo" onerror="this.src='${fallbackUrl}'">
                </div>
                <div class="vault-info">
                    <h4>${entry.website}</h4>
                    <p>User: ${entry.username}</p>
                    <p>Pass: <span class="pwd-text">••••••••</span> 
                       <button class="pwd-reveal" data-pwd="${entry.password}">Mostrar</button>
                    </p>
                </div>
            </div>
            <button class="del-btn" data-id="${entry._id}">Eliminar</button>
        `;
        vaultList.appendChild(item);
    });

    // Add listeners for reveal and delete
    document.querySelectorAll('.pwd-reveal').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const span = e.target.previousElementSibling;
            if (span.textContent === '••••••••') {
                span.textContent = e.target.getAttribute('data-pwd');
                e.target.textContent = 'Ocultar';
            } else {
                span.textContent = '••••••••';
                e.target.textContent = 'Mostrar';
            }
        });
    });

    document.querySelectorAll('.del-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            if(confirm('¿Seguro que deseas eliminar esta credencial?')) {
                await deleteEntry(e.target.getAttribute('data-id'));
            }
        });
    });
}

// Add new entry
newPwdForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('vaultkey_token');
    const website = document.getElementById('vault-website').value;
    const username = document.getElementById('vault-username').value;
    const password = document.getElementById('vault-password').value;

    try {
        const res = await fetch(`${API_URL}/vault`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({ website, username, password })
        });
        if (!res.ok) throw new Error('Error al guardar credencial');
        
        newPwdForm.reset();
        newPwdFormContainer.classList.add('hidden');
        loadVault();
    } catch (err) {
        vaultError.textContent = err.message;
        vaultError.classList.remove('hidden');
    }
});

async function deleteEntry(id) {
    const token = localStorage.getItem('vaultkey_token');
    try {
        const res = await fetch(`${API_URL}/vault/${id}`, {
            method: 'DELETE',
            headers: { 'x-auth-token': token }
        });
        if (res.ok) loadVault();
    } catch(err) {
        console.error(err);
    }
}

// Start
init();
