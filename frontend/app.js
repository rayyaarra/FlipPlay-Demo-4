const API_BASE_URL = 'http://127.0.0.1:8000/api';

let currentUser = null;
let mediaData = [];
let editingMediaId = null;

// ==============================
// API FETCH
// ==============================

async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem('token');

    const headers = {
        Accept: 'application/json',
        ...options.headers
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });

    const result = await response.json().catch(() => ({}));

    if (response.status === 401 && endpoint !== '/auth/login') {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        currentUser = null;

        updateNavigation();
        showPage('loginPage');

        throw new Error('Sesi berakhir. Silakan login kembali.');
    }

    if (!response.ok) {
        throw {
            status: response.status,
            data: result
        };
    }

    return result;
}

// ==============================
// ELEMENT
// ==============================

const homePage = document.getElementById('homePage');
const loginPage = document.getElementById('loginPage');
const registerPage = document.getElementById('registerPage');
const studioPage = document.getElementById('studioPage');

// ==============================
// DARK MODE & LIGHT MODE
// ==============================

const themeToggle = document.getElementById('themeToggle');

// Mengambil tema yang tersimpan
function loadTheme() {
    const savedTheme = localStorage.getItem('theme');

    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    } else {
        document.body.classList.remove('dark-mode');
        themeToggle.textContent = '🌙';
    }
}

// Mengganti tema ketika tombol diklik
themeToggle.addEventListener('click', function () {
    document.body.classList.toggle('dark-mode');

    const isDarkMode = document.body.classList.contains('dark-mode');

    if (isDarkMode) {
        localStorage.setItem('theme', 'dark');
        themeToggle.textContent = '☀️';
    } else {
        localStorage.setItem('theme', 'light');
        themeToggle.textContent = '🌙';
    }
});

// ==============================
// PAGE NAVIGATION + ROLE GUARD
// ==============================

function showPage(pageId) {
    if (
        pageId === 'studioPage' &&
        (
            !localStorage.getItem('token') ||
            localStorage.getItem('role') !== 'creator'
        )
    ) {
        alert('Akses ditolak! Halaman ini hanya untuk creator.');
        pageId = 'homePage';
    }

    [homePage, loginPage, registerPage, studioPage]
        .forEach(page => page.classList.add('hidden'));

    document.getElementById(pageId).classList.remove('hidden');

    const navLinks = {
        homePage: 'homeLink',
        loginPage: 'loginNav',
        registerPage: 'registerNav',
        studioPage: 'studioLink'
    };

    Object.values(navLinks).forEach(id => {
        document.getElementById(id).classList.remove('active');
    });

    if (navLinks[pageId]) {
        document.getElementById(navLinks[pageId]).classList.add('active');
    }
}

// ==============================
// NAVIGATION
// ==============================

function updateNavigation() {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    document.getElementById('loginNav').classList.toggle('hidden', !!token);
    document.getElementById('registerNav').classList.toggle('hidden', !!token);
    document.getElementById('logoutBtn').classList.toggle('hidden', !token);

    document.getElementById('studioLink').classList.toggle(
        'hidden',
        !token || role !== 'creator'
    );
}

document.getElementById('homeLink').addEventListener('click', event => {
    event.preventDefault();
    showPage('homePage');
    loadMedia();
});

document.getElementById('loginNav').addEventListener('click', () => {
    showPage('loginPage');
});

document.getElementById('registerNav').addEventListener('click', () => {
    showPage('registerPage');
});

document.getElementById('studioLink').addEventListener('click', event => {
    event.preventDefault();

    if (localStorage.getItem('role') !== 'creator') {
        alert('Akses hanya untuk creator.');
        showPage('homePage');
        return;
    }

    showPage('studioPage');
    loadCreatorMedia();
});

// ==============================
// REGISTER
// ==============================

document.getElementById('registerForm').addEventListener('submit', async event => {
    event.preventDefault();

    const button = document.getElementById('registerBtn');
    const message = document.getElementById('registerMessage');

    document.getElementById('nameError').textContent = '';
    document.getElementById('emailError').textContent = '';
    document.getElementById('passwordError').textContent = '';

    button.disabled = true;
    message.textContent = 'Memproses registrasi...';

    const data = {
        name: document.getElementById('registerName').value,
        email: document.getElementById('registerEmail').value,
        password: document.getElementById('registerPassword').value
    };

    try {
        await apiFetch('/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        message.textContent = 'Registrasi berhasil. Silakan login.';
        event.target.reset();

    } catch (error) {
        if (error.status === 422) {
            const errors = error.data.errors || {};

            document.getElementById('nameError').textContent =
                errors.name?.[0] || '';

            document.getElementById('emailError').textContent =
                errors.email?.[0] || '';

            document.getElementById('passwordError').textContent =
                errors.password?.[0] || '';
        } else {
            message.textContent =
                error.data?.message || 'Registrasi gagal.';
        }
    } finally {
        button.disabled = false;
    }
});

// ==============================
// LOGIN
// ==============================

document.getElementById('loginForm').addEventListener('submit', async event => {
    event.preventDefault();

    const button = document.getElementById('loginBtn');
    const message = document.getElementById('loginMessage');

    button.disabled = true;
    message.textContent = 'Sedang login...';

    const data = {
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value
    };

    try {
        const result = await apiFetch('/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        localStorage.setItem('token', result.access_token);

        await checkUser();

        message.textContent = 'Login berhasil.';
        event.target.reset();

        updateNavigation();
        showPage('homePage');
        await loadMedia();

    } catch (error) {
        message.textContent =
            error.data?.message || error.message || 'Login gagal.';
    } finally {
        button.disabled = false;
    }
});

// ==============================
// CHECK USER
// ==============================

async function checkUser() {
    const result = await apiFetch('/auth/me');

    currentUser = result.user;

    localStorage.setItem('role', currentUser.role);

    updateNavigation();

    return currentUser;
}

// ==============================
// LOAD MEDIA
// ==============================

async function loadMedia() {
    const container = document.getElementById('mediaList');

    container.innerHTML = '<p>Memuat konten...</p>';

    try {
        const result = await apiFetch('/media');

        mediaData = result.data || [];

        if (mediaData.length === 0) {
            container.innerHTML = '<p>Belum ada konten.</p>';
            return;
        }

        container.innerHTML = mediaData.map(media => `
            <div class="media-card">
                ${media.thumbnail_url
                    ? `<img src="${media.thumbnail_url}" alt="${escapeHTML(media.judul)}">`
                    : ''
                }

                <h3>${escapeHTML(media.judul)}</h3>
                <p>Jenis: ${escapeHTML(media.jenis)}</p>
                <p>Genre: ${escapeHTML(media.genre)}</p>
            </div>
        `).join('');

    } catch (error) {
        container.innerHTML = `
            <p>Gagal memuat konten:
            ${escapeHTML(error.data?.message || error.message || '')}</p>
            <button onclick="loadMedia()">Coba Lagi</button>
        `;
    }
}

// ==============================
// CREATOR MEDIA
// ==============================

async function loadCreatorMedia() {
    const container = document.getElementById('creatorMediaList');

    container.innerHTML = '<p>Memuat konten...</p>';

    try {
        const result = await apiFetch('/media');

        mediaData = result.data || [];

        if (mediaData.length === 0) {
            container.innerHTML = '<p>Belum ada media.</p>';
            return;
        }

        container.innerHTML = mediaData.map(media => `
            <div class="media-card">
                ${media.thumbnail_url
                    ? `
                        <a href="${media.thumbnail_url}" target="_blank" rel="noopener noreferrer">
                            <img
                                src="${media.thumbnail_url}"
                                alt="${escapeHTML(media.judul)}"
                                style="cursor: pointer;"
                            >
                        </a>
                    `
                    : ''
                }

                <h3>${escapeHTML(media.judul)}</h3>
                <p>Jenis: ${escapeHTML(media.jenis)}</p>
                <p>Genre: ${escapeHTML(media.genre)}</p>

                <button onclick="editMedia(${media.id})">Edit</button>
                <button class="delete-btn" onclick="deleteMedia(${media.id})">
                    Hapus
                </button>
            </div>
        `).join('');

    } catch (error) {
        container.innerHTML = `
            <p>Gagal memuat konten:
            ${escapeHTML(error.data?.message || error.message || '')}</p>
        `;
    }
}

// ==============================
// ADD & UPDATE MEDIA
// ==============================

document.getElementById('mediaForm').addEventListener('submit', async event => {
    event.preventDefault();

    const button = document.getElementById('mediaSubmitBtn');
    const message = document.getElementById('mediaMessage');

    clearMediaErrors();

    const title = document.getElementById('mediaTitle').value.trim();

    if (!title) {
        document.getElementById('titleError').textContent =
            'Judul wajib diisi.';

        document.getElementById('mediaTitle').focus();
        return;
    }

    const type = document.getElementById('mediaType').value.trim();

    if (!type) {
        document.getElementById('typeError').textContent =
            'Jenis wajib diisi.';

        document.getElementById('mediaType').focus();
        return;
    }

    const genre = document.getElementById('mediaGenre').value.trim();

    if (!genre) {
        document.getElementById('genreError').textContent =
            'Genre wajib diisi.';

        document.getElementById('mediaGenre').focus();
        return;
    }

    const formData = new FormData();

    formData.append('judul', document.getElementById('mediaTitle').value);
    formData.append('jenis', document.getElementById('mediaType').value);
    formData.append('genre', document.getElementById('mediaGenre').value);

    const thumbnail = document.getElementById('mediaThumbnail').files[0];

    if (thumbnail) {
        formData.append('thumbnail', thumbnail);
    }

    const isEditing = editingMediaId !== null;

    if (isEditing) {
        formData.append('_method', 'PATCH');
    }

    button.disabled = true;
    message.textContent = isEditing
        ? 'Sedang menyimpan perubahan...'
        : 'Sedang menambahkan konten...';

    try {
        if (isEditing) {
            await apiFetch(`/media/${editingMediaId}`, {
                method: 'POST',
                body: formData
            });
        } else {
            await apiFetch('/media', {
                method: 'POST',
                body: formData
            });
        }

        message.textContent = isEditing
            ? 'Konten berhasil diperbarui!'
            : 'Konten berhasil ditambahkan!';

        editingMediaId = null;
        event.target.reset();

        button.textContent = 'Tambahkan Konten';
        document.getElementById('cancelEditBtn').classList.add('hidden');

        await loadCreatorMedia();
        await loadMedia();

    } catch (error) {
        if (error.status === 422) {
            showMediaErrors(error.data.errors || {});
            message.textContent = 'Periksa kembali data yang dimasukkan.';
        } else if (error.status === 403) {
            message.textContent = 'Akses ditolak. Hanya creator yang boleh mengelola media.';
        } else {
            message.textContent =
                error.data?.message || 'Gagal menyimpan konten.';
        }
    } finally {
        button.disabled = false;
    }
});

// ==============================
// EDIT MEDIA
// ==============================

document.getElementById('cancelEditBtn').addEventListener('click', cancelEdit);

function editMedia(id) {
    const media = mediaData.find(item => item.id === id);

    if (!media) return;

    editingMediaId = id;

    document.getElementById('mediaTitle').value = media.judul;
    document.getElementById('mediaType').value = media.jenis;
    document.getElementById('mediaGenre').value = media.genre;

    document.getElementById('mediaSubmitBtn').textContent = 'Simpan Perubahan';

    document.getElementById('cancelEditBtn').classList.remove('hidden');

    document.getElementById('mediaForm').scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });
}

function cancelEdit() {
    editingMediaId = null;

    document.getElementById('mediaForm').reset();

    document.getElementById('mediaSubmitBtn').textContent = 'Tambahkan Konten';

    document.getElementById('cancelEditBtn').classList.add('hidden');
}

// ==============================
// DELETE MEDIA
// ==============================

async function deleteMedia(id) {
    const confirmation = confirm(
        'Apakah kamu yakin ingin menghapus media ini?'
    );

    if (!confirmation) return;

    try {
        await apiFetch(`/media/${id}`, {
            method: 'DELETE'
        });

        alert('Media berhasil dihapus.');

        await loadCreatorMedia();
        await loadMedia();

    } catch (error) {
        alert(error.data?.message || 'Gagal menghapus media.');
    }
}

// ==============================
// VALIDATION
// ==============================

function clearMediaErrors() {
    document.getElementById('titleError').textContent = '';
    document.getElementById('typeError').textContent = '';
    document.getElementById('genreError').textContent = '';
    document.getElementById('thumbnailError').textContent = '';
}

function showMediaErrors(errors) {
    document.getElementById('titleError').textContent =
        errors.judul?.[0] || '';

    document.getElementById('typeError').textContent =
        errors.jenis?.[0] || '';

    document.getElementById('genreError').textContent =
        errors.genre?.[0] || '';

    document.getElementById('thumbnailError').textContent =
        errors.thumbnail?.[0] || '';
}

// ==============================
// LOGOUT
// ==============================

document.getElementById('logoutBtn').addEventListener('click', async () => {
    try {
        await apiFetch('/auth/logout', {
            method: 'POST'
        });
    } catch (error) {
        console.error('Logout API:', error);
    } finally {
        localStorage.removeItem('token');
        localStorage.removeItem('role');

        currentUser = null;

        updateNavigation();
        showPage('homePage');
        await loadMedia();
    }
});

// ==============================
// HTML ESCAPE
// ==============================

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[character]);
}

// ==============================
// INITIALIZATION
// ==============================

async function initializeApp() {
    // Memuat tema sebelum aplikasi ditampilkan
    loadTheme();

    updateNavigation();

    if (localStorage.getItem('token')) {
        try {
            await checkUser();
        } catch (error) {
            console.error('Session tidak valid:', error);
        }
    }

    updateNavigation();
    showPage('homePage');
    await loadMedia();
}

initializeApp();