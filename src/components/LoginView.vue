<template>
  <div class="lg-page">
    <button class="lg-back" type="button" @click="$router.push('/')">
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="19" y1="12" x2="5" y2="12" />
        <polyline points="12 19 5 12 12 5" />
      </svg>
      Kembali ke beranda
    </button>

    <main class="lg-card">
      <div class="lg-brand">
        <span class="lg-mark">D</span>
        <span class="lg-brand-text">Admin Diskopumker</span>
      </div>

      <h1 class="lg-title">Masuk ke portal</h1>
      <p class="lg-sub">Gunakan email dan password yang diberikan pengelola.</p>

      <div v-if="errorMessage" class="lg-alert" role="alert" aria-live="polite">
        {{ errorMessage }}
      </div>

      <form class="lg-form" @submit.prevent="handleLogin">
        <div class="lg-field">
          <label class="lg-label" for="email">Email</label>
          <input
            id="email"
            v-model="email"
            class="lg-input"
            type="email"
            name="email"
            autocomplete="username"
            placeholder="nama@banjarmasinkota.go.id"
            :disabled="loading"
            required
          />
        </div>

        <div class="lg-field">
          <label class="lg-label" for="password">Password</label>
          <input
            id="password"
            v-model="password"
            class="lg-input"
            type="password"
            name="password"
            autocomplete="current-password"
            placeholder="Masukkan password"
            :disabled="loading"
            required
          />
        </div>

        <p class="lg-hint">Lupa password tidak tersedia — hubungi pengelola akun.</p>

        <button class="lg-submit" type="submit" :disabled="loading">
          {{ loading ? 'Memproses...' : 'Masuk' }}
        </button>
      </form>
    </main>
  </div>
</template>

<script>
import { API_BASE } from '../config/api'

export default {
  name: 'LoginView',
  data() {
    return {
      email: '',
      password: '',
      loading: false,
      errorMessage: ''
    }
  },
  methods: {
    async handleLogin() {
      this.loading = true
      this.errorMessage = ''

      try {
        const response = await fetch(`${API_BASE}/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'ngrok-skip-browser-warning': 'true'
          },
          body: JSON.stringify({
            email: this.email,
            password: this.password
          })
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Login gagal, periksa email dan password.')
        }

        // Simpan token dan data user di local storage
        localStorage.setItem('access_token', data.access_token)
        localStorage.setItem('user', JSON.stringify(data.user))

        // Kontrak API (docs bab 21): role = super_admin | admin,
        // bidang = sekretariat | p3tk | blk | koperasi | phijs | umkm (null untuk super admin).
        const user = data.user || {}
        const userRole = String(user.role || '').toLowerCase()
        const userBidang = String(user.bidang || '').toLowerCase()

        const BIDANG_DASHBOARD = {
          sekretariat: '/admin/sekretariat',
          p3tk: '/admin/p3tk',
          phijs: '/admin/phijs',
          blk: '/admin/blk',
          koperasi: '/admin/koperasi',
          umkm: '/admin/umkm'
        }

        // Super admin memegang semua bidang → mendarat di halaman "Semua Modul",
        // bukan di salah satu dashboard bidang.
        let target = userRole === 'super_admin' ? '/admin/super' : BIDANG_DASHBOARD[userBidang] || ''

        // Cadangan untuk akun lama yang belum membawa role/bidang:
        // tebak modul dari nama peran atau email agar tidak berakhir di route kosong.
        if (!target) {
          const legacyRole = String(user.type ?? user.level ?? user.role_name ?? userRole).toLowerCase()
          const userEmail = this.email.toLowerCase()
          const has = (keys) => keys.some((key) => legacyRole.includes(key) || userEmail.includes(key))

          if (has(['super'])) target = '/admin/super'
          else if (has(['sekretariat'])) target = '/admin/sekretariat'
          else if (has(['phijs', 'hubungan industrial', 'jaminan sosial'])) target = '/admin/phijs'
          else if (has(['blk', 'balai latihan kerja'])) target = '/admin/blk'
          else if (has(['p3tk', 'pencaker', 'naker', 'tenaga kerja', 'pelatihan', 'penempatan', 'migran'])) target = '/admin/p3tk'
          else target = '/admin/umkm'
        }

        // Kalau tadi terlempar ke login karena membuka halaman admin tertentu,
        // kembalikan ke halaman itu.
        //
        // Khusus super admin: redirect ke DASHBOARD BIDANG (mis.
        // ?redirect=/admin/umkm karena sesi habis di sana) diabaikan, supaya
        // super admin selalu mulai dari dasbornya sendiri. Tautan dalam
        // (/admin/koperasi/data, /admin/users, ...) tetap dihormati.
        const redirect = String(this.$route.query.redirect || '')
        const BIDANG_ROOTS = new Set(Object.values(BIDANG_DASHBOARD))
        const safeToReturn = userRole === 'super_admin'
          ? redirect.startsWith('/admin') && !BIDANG_ROOTS.has(redirect)
          : redirect === target || redirect.startsWith(`${target}/`)
        this.$router.push(safeToReturn ? redirect : target)
      } catch (err) {
        this.errorMessage = err.message || 'Terjadi kesalahan koneksi ke server.'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
/* Halaman login: latar navy penuh, satu kartu terpusat.
   Netral memakai token portal agar seragam dengan halaman lain. */
.lg-page {
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 40px 24px;
  box-sizing: border-box;
  background:
    radial-gradient(900px 520px at 50% -10%, #1e3a5f 0%, rgba(30, 58, 95, 0) 62%),
    linear-gradient(165deg, #16243d 0%, #13233d 52%, #0f1c31 100%);
  font-family: var(--ds-sans);
  color: var(--ds-text);
}

.lg-back {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  width: min(100%, 460px);
  background: transparent;
  border: 0;
  padding: 0;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.62);
  cursor: pointer;
  transition: color 0.15s ease;
}

.lg-back:hover {
  color: #fff;
}

.lg-card {
  width: min(100%, 460px);
  background: var(--ds-surface);
  border-radius: var(--ds-radius-lg);
  box-shadow: var(--ds-shadow-lg);
  padding: 34px 36px 30px;
  box-sizing: border-box;
}

.lg-brand {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 26px;
}

.lg-mark {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: var(--ds-red);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.5px;
  flex-shrink: 0;
}

.lg-brand-text {
  font-size: 14px;
  font-weight: 700;
  color: var(--ds-ink);
  letter-spacing: -0.1px;
}

.lg-title {
  margin: 0;
  font-size: 27px;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.7px;
  color: var(--ds-ink);
}

.lg-sub {
  margin: 8px 0 0;
  font-size: 12px;
  line-height: 1.65;
  color: var(--ds-muted);
}

.lg-alert {
  margin-top: 18px;
  border-radius: var(--ds-radius-sm);
  border: 1px solid #f5d9d4;
  background: #fdf0ee;
  color: #9c3427;
  padding: 10px 12px;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.55;
}

.lg-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 22px;
}

.lg-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.lg-label {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.7px;
  text-transform: uppercase;
  color: #77808f;
}

.lg-input {
  width: 100%;
  height: 42px;
  border: 1px solid var(--ds-line-strong);
  border-radius: 8px;
  background: #fff;
  color: var(--ds-ink);
  font-family: inherit;
  font-size: 13px;
  padding: 0 12px;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.lg-input:focus {
  border-color: var(--ds-navy-soft);
  box-shadow: 0 0 0 3px rgba(30, 58, 95, 0.1);
}

.lg-input::placeholder {
  color: #a9ada6;
}

.lg-input:disabled {
  background: var(--ds-surface-muted);
  opacity: 0.75;
  cursor: not-allowed;
}

.lg-hint {
  margin: 0;
  font-size: 11px;
  line-height: 1.6;
  color: var(--ds-muted-2);
}

.lg-submit {
  width: 100%;
  height: 43px;
  margin-top: 2px;
  border: 0;
  border-radius: 8px;
  background: var(--ds-navy);
  color: #fff;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.1px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.lg-submit:hover:not(:disabled) {
  background: var(--ds-navy-soft);
}

.lg-submit:disabled {
  opacity: 0.72;
  cursor: not-allowed;
}

@media (max-width: 560px) {
  .lg-page {
    justify-content: flex-start;
    padding: 26px 16px 36px;
    gap: 14px;
  }

  .lg-card {
    padding: 26px 22px 24px;
    border-radius: var(--ds-radius);
  }

  .lg-title {
    font-size: 23px;
  }

  .lg-brand {
    margin-bottom: 20px;
  }
}
</style>
