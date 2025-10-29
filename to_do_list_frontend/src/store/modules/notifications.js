import axios from 'axios'

const state = {
  notifications: [],
  loading: false,
  unreadCount: 0
}

const getters = {
  notifications: state => state.notifications,
  loading: state => state.loading,
  unreadCount: state => state.unreadCount,
  unreadNotifications: state => state.notifications.filter(n => !n.read)
}

const mutations = {
  SET_NOTIFICATIONS (state, notifications) {
    state.notifications = notifications
    state.unreadCount = notifications.filter(n => !n.read).length
  },
  ADD_NOTIFICATION (state, notification) {
    state.notifications.unshift(notification)
    if (!notification.read) {
      state.unreadCount++
    }
  },
  MARK_AS_READ (state, notificationId) {
    const notification = state.notifications.find(n => n.id === notificationId)
    if (notification && !notification.read) {
      notification.read = true
      state.unreadCount--
    }
  },
  SET_LOADING (state, loading) {
    state.loading = loading
  }
}

const actions = {
  async fetchNotifications ({ commit }) {
    commit('SET_LOADING', true)
    try {
      const response = await axios.get('/api/notifications')
      commit('SET_NOTIFICATIONS', response.data)
    } catch (error) {
      // Silently handle error
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async markAsRead ({ commit }, notificationId) {
    try {
      await axios.post(`/api/notifications/${notificationId}/mark-read`)
      commit('MARK_AS_READ', notificationId)
    } catch (error) {
      // Silently handle error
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
