import { createRouter, createWebHistory } from 'vue-router'
import RequestDashboard from './components/RequestDashboard.vue'
import OnboardingStepper from './components/OnboardingStepper.vue'

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: RequestDashboard
  },
  {
    path: '/onboarding',
    name: 'OnboardingStepperNew',
    component: OnboardingStepper
  },
  {
    path: '/onboarding/:id',
    name: 'OnboardingStepperResume',
    component: OnboardingStepper
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
