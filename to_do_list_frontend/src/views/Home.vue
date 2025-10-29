<template>
  <div>
    <div class="row mb-4">
      <div class="col-md-8">
        <h1>Mis Tareas</h1>
      </div>
      <div class="col-md-4 text-end">
        <button class="btn btn-primary" @click="showAddModal = true">
          ➕ Nueva Tarea
        </button>
      </div>
    </div>

    <!-- Filtros -->
    <div class="row mb-3">
      <div class="col-md-12">
        <div class="btn-group" role="group">
          <button
            class="btn btn-outline-primary"
            :class="{ active: filter === 'all' }"
            @click="filter = 'all'"
          >
            Todas ({{ tasks.length }})
          </button>
          <button
            class="btn btn-outline-success"
            :class="{ active: filter === 'completed' }"
            @click="filter = 'completed'"
          >
            Completadas ({{ completedTasks.length }})
          </button>
          <button
            class="btn btn-outline-warning"
            :class="{ active: filter === 'pending' }"
            @click="filter = 'pending'"
          >
            Pendientes ({{ pendingTasks.length }})
          </button>
        </div>
      </div>
    </div>

    <!-- Lista de tareas -->
    <div v-if="loading" class="text-center">
      <div class="spinner-border" role="status">
        <span class="visually-hidden">Cargando...</span>
      </div>
    </div>

    <div v-else-if="filteredTasks.length === 0" class="text-center text-muted">
      <h4>No hay tareas</h4>
      <p>¡Crea tu primera tarea para comenzar!</p>
    </div>

    <div v-else class="row">
      <div v-for="task in filteredTasks" :key="task.id" class="col-md-6 col-lg-4 mb-3">
        <div class="card h-100" :class="{ 'border-success': task.completed }">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <h5 class="card-title" :class="{ 'text-decoration-line-through text-muted': task.completed }">
                {{ task.title }}
              </h5>
              <div class="dropdown">
                <button class="btn btn-sm btn-outline-secondary" type="button" data-bs-toggle="dropdown">
                  ⋮
                </button>
                <ul class="dropdown-menu">
                  <li><a class="dropdown-item" href="#" @click="editTask(task)">✏️ Editar</a></li>
                  <li v-if="!task.completed"><a class="dropdown-item text-success" href="#" @click="markTaskComplete(task.id)">✅ Completar</a></li>
                  <li v-if="task.completed"><a class="dropdown-item text-warning" href="#" @click="markTaskUncomplete(task.id)">⏳ Marcar Pendiente</a></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><a class="dropdown-item text-danger" href="#" @click="deleteTaskById(task.id)">🗑️ Eliminar</a></li>
                </ul>
              </div>
            </div>

            <p v-if="task.description" class="card-text text-muted">
              {{ task.description }}
            </p>

            <div class="d-flex justify-content-between align-items-center">
              <div>
                <span class="badge" :class="getPriorityClass(task.priority)">
                  {{ getPriorityText(task.priority) }}
                </span>
                <span v-if="task.dueDate" class="badge bg-info ms-1">
                  📅 {{ formatDate(task.dueDate) }}
                </span>
              </div>

              <div class="form-check">
                <input
                  class="form-check-input"
                  type="checkbox"
                  :checked="task.completed"
                  @change="toggleTaskStatus(task.id)"
                >
                <label class="form-check-label">
                  {{ task.completed ? 'Completada' : 'Pendiente' }}
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal para agregar/editar tarea -->
    <div class="modal fade" :class="{ show: showAddModal || showEditModal }" :style="{ display: (showAddModal || showEditModal) ? 'block' : 'none' }">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ editingTask ? 'Editar Tarea' : 'Nueva Tarea' }}
            </h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveTask">
              <div class="mb-3">
                <label class="form-label">Título *</label>
                <input
                  type="text"
                  class="form-control"
                  v-model="taskForm.title"
                  required
                >
              </div>

              <div class="mb-3">
                <label class="form-label">Descripción</label>
                <textarea
                  class="form-control"
                  rows="3"
                  v-model="taskForm.description"
                ></textarea>
              </div>

              <div class="row">
                <div class="col-md-6">
                  <div class="mb-3">
                    <label class="form-label">Prioridad</label>
                    <select class="form-select" v-model="taskForm.priority">
                      <option value="low">Baja</option>
                      <option value="medium">Media</option>
                      <option value="high">Alta</option>
                    </select>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="mb-3">
                    <label class="form-label">Fecha límite</label>
                    <input
                      type="date"
                      class="form-control"
                      v-model="taskForm.dueDate"
                    >
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">
              Cancelar
            </button>
            <button type="button" class="btn btn-primary" @click="saveTask">
              {{ editingTask ? 'Actualizar' : 'Crear' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Backdrop -->
    <div v-if="showAddModal || showEditModal" class="modal-backdrop fade show"></div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'

export default {
  name: 'Home',
  data () {
    return {
      filter: 'all',
      showAddModal: false,
      showEditModal: false,
      editingTask: null,
      taskForm: {
        title: '',
        description: '',
        priority: 'medium',
        dueDate: ''
      }
    }
  },
  computed: {
    ...mapGetters('tasks', ['tasks', 'loading', 'completedTasks', 'pendingTasks']),
    filteredTasks () {
      switch (this.filter) {
        case 'completed':
          return this.completedTasks
        case 'pending':
          return this.pendingTasks
        default:
          return this.tasks
      }
    }
  },
  async mounted () {
    await this.fetchTasks()
  },
  methods: {
    ...mapActions('tasks', ['fetchTasks', 'createTask', 'updateTask', 'toggleTask', 'markComplete', 'markUncomplete', 'deleteTask']),

    getPriorityClass (priority) {
      const classes = {
        low: 'bg-success',
        medium: 'bg-warning',
        high: 'bg-danger'
      }
      return classes[priority] || 'bg-secondary'
    },

    getPriorityText (priority) {
      const texts = {
        low: 'Baja',
        medium: 'Media',
        high: 'Alta'
      }
      return texts[priority] || 'Sin prioridad'
    },

    formatDate (dateString) {
      return new Date(dateString).toLocaleDateString('es-ES')
    },

    editTask (task) {
      this.editingTask = task
      this.taskForm = {
        title: task.title,
        description: task.description || '',
        priority: task.priority,
        dueDate: task.dueDate ? task.dueDate.split('T')[0] : ''
      }
      this.showEditModal = true
    },

    async saveTask () {
      try {
        if (this.editingTask) {
          await this.updateTask({
            id: this.editingTask.id,
            ...this.taskForm
          })
        } else {
          await this.createTask(this.taskForm)
        }
        this.closeModal()
      } catch (error) {
        alert('Error al guardar la tarea')
      }
    },

    async toggleTaskStatus (taskId) {
      try {
        const task = this.tasks.find(t => t.id === taskId)
        if (task) {
          if (task.completed) {
            await this.markUncomplete(taskId)
          } else {
            await this.markComplete(taskId)
          }
        }
      } catch (error) {
        alert('Error al actualizar la tarea')
      }
    },

    async markTaskComplete (taskId) {
      try {
        await this.markComplete(taskId)
      } catch (error) {
        alert('Error al marcar como completada')
      }
    },

    async markTaskUncomplete (taskId) {
      try {
        await this.markUncomplete(taskId)
      } catch (error) {
        alert('Error al marcar como pendiente')
      }
    },

    async deleteTaskById (taskId) {
      if (confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
        try {
          await this.deleteTask(taskId)
        } catch (error) {
          alert('Error al eliminar la tarea')
        }
      }
    },

    closeModal () {
      this.showAddModal = false
      this.showEditModal = false
      this.editingTask = null
      this.taskForm = {
        title: '',
        description: '',
        priority: 'medium',
        dueDate: ''
      }
    }
  }
}
</script>
