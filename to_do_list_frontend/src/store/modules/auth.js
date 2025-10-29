import axios from 'axios'

const state = {
  token: localStorage.getItem('token') || null,
  user: JSON.parse(localStorage.getItem('user') || 'null')
}

const getters = {
  isAuthenticated: state => !!state.token,
  user: state => state.user
}

const mutations = {
  SET_TOKEN (state, token) {
    state.token = token
    localStorage.setItem('token', token)
  },
  SET_USER (state, user) {
    state.user = user
    localStorage.setItem('user', JSON.stringify(user))
  },
  CLEAR_AUTH (state) {
    state.token = null
    state.user = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
}

const actions = {
  async login ({ commit }, credentials) {
    try {
      const response = await axios.post('/api/auth/login', credentials)
      const { access_token, user } = response.data

      commit('SET_TOKEN', access_token)
      commit('SET_USER', user)

      // Configurar token en axios para futuras peticiones
      axios.defaults.headers.common.Authorization = `Bearer ${access_token}`

      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Error al iniciar sesión'
      throw new Error(errorMessage)
    }
  },

  async register ({ commit }, userData) {
    try {
      const response = await axios.post('/api/auth/register', userData)
      const { access_token, user } = response.data

      commit('SET_TOKEN', access_token)
      commit('SET_USER', user)

      // Configurar token en axios para futuras peticiones
      axios.defaults.headers.common.Authorization = `Bearer ${access_token}`

      return response.data
    } catch (error) {
      throw error.response?.data || error
    }
  },

  logout ({ commit }) {
    commit('CLEAR_AUTH')
    delete axios.defaults.headers.common.Authorization
    // Redirigir al login después de cerrar sesión
    if (typeof window !== 'undefined') {
      window.location.href = '/login'
    }
  },

  initAuth ({ commit, state }) {
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || 'null')

    if (token && user) {
      // Configurar token en axios para futuras peticiones
      axios.defaults.headers.common.Authorization = `Bearer ${token}`

      // Actualizar el estado del store
      commit('SET_TOKEN', token)
      commit('SET_USER', user)
    }
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
