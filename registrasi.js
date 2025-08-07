document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('register-form');
    const usernameInput = document.getElementById('reg-username');
    const emailInput = document.getElementById('reg-email');
    const passwordInput = document.getElementById('reg-password');
    const confirmPasswordInput = document.getElementById('reg-confirm-password');

    const modalOverlay = document.getElementById('message-modal-overlay');
    const modalTitle = document.getElementById('modal-title');
    const modalMessage = document.getElementById('modal-message');
    const modalCloseBtn = document.getElementById('modal-close-btn');

    // Fungsi untuk menampilkan modal pesan
    function showModal(title, message) {
        modalTitle.textContent = title;
        modalMessage.textContent = message;
        modalOverlay.classList.add('active');
    }

    // Fungsi untuk menyembunyikan modal pesan
    function hideModal() {
        modalOverlay.classList.remove('active');
    }

    // Event listener untuk tombol tutup modal
    modalCloseBtn.addEventListener('click', hideModal);
    modalOverlay.addEventListener('click', function(event) {
        if (event.target === modalOverlay) { // Tutup jika klik di luar konten modal
            hideModal();
        }
    });

    registerForm.addEventListener('submit', function(event) {
        event.preventDefault(); // Mencegah form untuk submit secara default (reload halaman)

        const username = usernameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        // --- VALIDASI SISI KLIEN ---

        // 1. Pastikan semua field terisi
        if (!username || !email || !password || !confirmPassword) {
            showModal('Pendaftaran Gagal', 'Semua kolom harus diisi.');
            return;
        }

        // 2. Validasi format email (sederhana)
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showModal('Pendaftaran Gagal', 'Format email tidak valid.');
            return;
        }

        // 3. Pastikan kata sandi cocok
        if (password !== confirmPassword) {
            showModal('Pendaftaran Gagal', 'Kata sandi dan konfirmasi kata sandi tidak cocok.');
            return;
        }

        // 4. Aturan kekuatan kata sandi (contoh: minimal 6 karakter)
        if (password.length < 6) {
            showModal('Pendaftaran Gagal', 'Kata sandi minimal harus 6 karakter.');
            return;
        }

        // --- SIMULASI DATABASE DENGAN localStorage ---
        // Mendapatkan daftar pengguna yang sudah terdaftar
        let users = JSON.parse(localStorage.getItem('registeredUsers')) || [];

        // 5. Cek apakah username atau email sudah terdaftar
        const userExists = users.some(user => user.username === username || user.email === email);
        if (userExists) {
            showModal('Pendaftaran Gagal', 'Nama pengguna atau email sudah terdaftar. Silakan gunakan yang lain.');
            return; // Hentikan proses jika user sudah ada
        }

        // --- JIKA SEMUA VALIDASI BERHASIL ---
        // Tambahkan pengguna baru ke daftar
        const newUser = {
            username: username,
            email: email,
            password: password // Dalam aplikasi nyata, jangan simpan password plain-text! Hash password!
        };
        users.push(newUser);

        // Simpan daftar pengguna yang diperbarui ke localStorage
        localStorage.setItem('registeredUsers', JSON.stringify(users));

        // Tampilkan pesan sukses dan arahkan ke halaman home
        showModal('Pendaftaran Berhasil!', 'Akun Anda berhasil dibuat.');
        // Setelah modal ditutup, arahkan ke halaman home
        modalCloseBtn.addEventListener('click', function handler() {
            window.location.href = 'home.html';
            modalCloseBtn.removeEventListener('click', handler); // Hapus event listener agar tidak duplikat
        });
        // Jika pengguna mengklik di luar modal, juga arahkan
        modalOverlay.addEventListener('click', function handler(event) {
            if (event.target === modalOverlay) {
                window.location.href = 'home.html';
                modalOverlay.removeEventListener('click', handler);
            }
        });
    });
});