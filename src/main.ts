import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

const app = createApp(App)

// Pinia 스토어 설정
app.use(createPinia())

app.mount('#app')