import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js' // Pastikan baris ini ada
import './assets/portal.css'
import './components/blk/blk.css'
import './components/blk/blkAdmin.css'
import './components/koperasi/koperasi.css'
import './components/umkm/umkm.css'
import './components/umkm/admin/umkmAdmin.css'
import './components/sekretariat/sekretariat.css'
import './components/sekretariat/admin/sekretariatAdmin.css'
import './components/p3tk/p3tk.css'
import './components/p3tk/admin/p3tkAdmin.css'
import './components/phijs/phijs.css'
import './components/phijs/admin/phijsAdmin.css'
import './components/profil/profil.css'

const app = createApp(App)

app.use(router) // Wajib ada agar routing berfungsi
app.mount('#app')