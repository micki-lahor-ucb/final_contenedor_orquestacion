import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './utils/axios' // Importar configuración de axios

const app = createApp(App)

app.use(store)
app.use(router)

// Inicializar autenticación
store.dispatch('auth/initAuth')

app.mount('#app')
