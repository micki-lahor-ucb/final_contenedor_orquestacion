<template>
  <div class="row justify-content-center">
    <div class="col-md-6 col-lg-4">
      <div class="card">
        <div class="card-body">
          <h2 class="card-title text-center mb-4">Registrarse</h2>

          <form @submit.prevent="handleRegister">
            <div class="mb-3">
              <label for="name" class="form-label">Nombre</label>
              <input
                type="text"
                class="form-control"
                id="name"
                v-model="form.name"
                required
              >
            </div>

            <div class="mb-3">
              <label for="email" class="form-label">Email</label>
              <input
                type="email"
                class="form-control"
                id="email"
                v-model="form.email"
                required
              >
            </div>

            <div class="mb-3">
              <label for="password" class="form-label">Contraseña</label>
              <input
                type="password"
                class="form-control"
                id="password"
                v-model="form.password"
                required
                minlength="6"
              >
              <div class="form-text">Mínimo 6 caracteres</div>
            </div>

            <div class="mb-3">
              <label for="confirmPassword" class="form-label">Confirmar Contraseña</label>
              <input
                type="password"
                class="form-control"
                id="confirmPassword"
                v-model="form.confirmPassword"
                required
              >
            </div>

            <div v-if="error" class="alert alert-danger" role="alert">
              {{ error }}
            </div>

            <div class="d-grid">
              <button
                type="submit"
                class="btn btn-primary"
                :disabled="loading || !passwordsMatch"
              >
                <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                Registrarse
              </button>
            </div>
          </form>

          <div class="text-center mt-3">
            <p class="mb-0">
              ¿Ya tienes cuenta?
              <router-link to="/login">Inicia sesión aquí</router-link>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions } from 'vuex'

export default {
  name: 'Register',
  data () {
    return {
      form: {
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
      },
      loading: false,
      error: null
    }
  },
  computed: {
    passwordsMatch () {
      return this.form.password === this.form.confirmPassword && this.form.password.length >= 6
    }
  },
  methods: {
    ...mapActions('auth', ['register']),

    async handleRegister () {
      if (!this.passwordsMatch) {
        this.error = 'Las contraseñas no coinciden'
        return
      }

      this.loading = true
      this.error = null

      try {
        await this.register({
          name: this.form.name,
          email: this.form.email,
          password: this.form.password
        })
        this.$router.push('/')
      } catch (error) {
        this.error = error.message || 'Error al registrarse'
      } finally {
        this.loading = false
      }
    }
  }
}
</script>
