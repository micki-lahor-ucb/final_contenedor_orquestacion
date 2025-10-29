<template>
  <div id="app">
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary">
      <div class="container">
        <router-link class="navbar-brand" to="/">
          📝 To-Do List
        </router-link>
        <div class="navbar-nav ms-auto">
          <template v-if="isAuthenticated">
            <!-- Notificaciones -->
            <div class="nav-item dropdown me-3">
              <button
                class="btn btn-outline-light position-relative"
                type="button"
                data-bs-toggle="dropdown"
                @click="fetchNotifications"
              >
                🔔
                <span
                  v-if="unreadCount > 0"
                  class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                >
                  {{ unreadCount }}
                </span>
              </button>
              <ul class="dropdown-menu dropdown-menu-end" style="min-width: 300px;">
                <li class="dropdown-header">
                  <div class="d-flex justify-content-between align-items-center">
                    <span>Notificaciones</span>
                    <small class="text-muted">{{ notifications.length }} total</small>
                  </div>
                </li>
                <li><hr class="dropdown-divider"></li>
                <li v-if="notifications.length === 0" class="dropdown-item-text text-muted text-center">
                  No hay notificaciones
                </li>
                <li v-for="notification in notifications.slice(0, 5)" :key="notification.id">
                  <a
                    class="dropdown-item"
                    :class="{ 'fw-bold': !notification.read }"
                    href="#"
                    @click="markAsRead(notification.id)"
                  >
                    <div class="d-flex justify-content-between">
                      <span>{{ notification.message }}</span>
                      <small class="text-muted">{{ formatDate(notification.createdAt) }}</small>
                    </div>
                  </a>
                </li>
                <li v-if="notifications.length > 5"><hr class="dropdown-divider"></li>
                <li v-if="notifications.length > 5" class="dropdown-item-text text-center">
                  <small class="text-muted">Y {{ notifications.length - 5 }} más...</small>
                </li>
              </ul>
            </div>

            <span class="navbar-text me-3">
              Hola, {{ user.name }}!
            </span>
            <div class="btn-group">
              <button class="btn btn-outline-light" @click="logout">
                Cerrar Sesión
              </button>
              <button class="btn btn-outline-warning" @click="clearSession" title="Limpiar sesión y localStorage">
                🧹
              </button>
            </div>
          </template>
          <template v-else>
            <router-link class="nav-link" to="/login">Iniciar Sesión</router-link>
            <router-link class="nav-link" to="/register">Registrarse</router-link>
          </template>
        </div>
      </div>
    </nav>

    <main class="container mt-4">
      <router-view />
    </main>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'

export default {
  name: 'App',
  computed: {
    ...mapGetters('auth', ['isAuthenticated', 'user']),
    ...mapGetters('notifications', ['notifications', 'unreadCount'])
  },
  methods: {
    ...mapActions('auth', ['logout']),
    ...mapActions('notifications', ['fetchNotifications', 'markAsRead']),

    formatDate (dateString) {
      return new Date(dateString).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    },
    clearSession () {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      delete this.$axios.defaults.headers.common.Authorization
      this.$router.push('/login')
    }
  }
}
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
}
</style>
