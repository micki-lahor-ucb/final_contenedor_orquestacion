import axios from 'axios'

const state = {
  tasks: [],
  loading: false
}

const getters = {
  tasks: state => state.tasks,
  loading: state => state.loading,
  completedTasks: state => state.tasks.filter(task => task.completed),
  pendingTasks: state => state.tasks.filter(task => !task.completed)
}

const mutations = {
  SET_TASKS (state, tasks) {
    state.tasks = tasks
  },
  ADD_TASK (state, task) {
    state.tasks.unshift(task)
  },
  UPDATE_TASK (state, updatedTask) {
    const index = state.tasks.findIndex(task => task.id === updatedTask.id)
    if (index !== -1) {
      state.tasks.splice(index, 1, updatedTask)
    }
  },
  REMOVE_TASK (state, taskId) {
    state.tasks = state.tasks.filter(task => task.id !== taskId)
  },
  SET_LOADING (state, loading) {
    state.loading = loading
  }
}

const actions = {
  async fetchTasks ({ commit }) {
    commit('SET_LOADING', true)
    try {
      const response = await axios.get('/api/tasks')
      commit('SET_TASKS', response.data)
    } catch (error) {
      // Silently handle error
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async createTask ({ commit }, taskData) {
    try {
      const response = await axios.post('/api/tasks', taskData)
      commit('ADD_TASK', response.data)
      return response.data
    } catch (error) {
      throw error.response?.data || error
    }
  },

  async updateTask ({ commit }, { id, ...taskData }) {
    try {
      const response = await axios.patch(`/api/tasks/${id}`, taskData)
      commit('UPDATE_TASK', response.data)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Error al actualizar la tarea'
      throw new Error(errorMessage)
    }
  },

  async toggleTask ({ commit }, taskId) {
    try {
      const response = await axios.patch(`/api/tasks/${taskId}/toggle`)
      commit('UPDATE_TASK', response.data)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Error al cambiar el estado de la tarea'
      throw new Error(errorMessage)
    }
  },

  async markComplete ({ commit }, taskId) {
    try {
      const response = await axios.patch(`/api/tasks/${taskId}/complete`)
      commit('UPDATE_TASK', response.data)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Error al marcar como completada'
      throw new Error(errorMessage)
    }
  },

  async markUncomplete ({ commit }, taskId) {
    try {
      const response = await axios.patch(`/api/tasks/${taskId}/uncomplete`)
      commit('UPDATE_TASK', response.data)
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Error al marcar como pendiente'
      throw new Error(errorMessage)
    }
  },

  async deleteTask ({ commit }, taskId) {
    try {
      await axios.delete(`/api/tasks/${taskId}`)
      commit('REMOVE_TASK', taskId)
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Error al eliminar la tarea'
      throw new Error(errorMessage)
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
