import { createStore } from 'vuex'
import auth from './modules/auth'
import tasks from './modules/tasks'
import notifications from './modules/notifications'

export default createStore({
  modules: {
    auth,
    tasks,
    notifications
  }
})
