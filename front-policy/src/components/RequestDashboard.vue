<template>
  <div class="animated-fade-in dashboard-container">
    <!-- Header -->
    <header class="dashboard-header">
      <div class="header-left">
        <div class="brand-logo">
          <svg class="logo-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          <h1>Interseguro <span class="sub-brand">Life</span></h1>
        </div>
        <p class="header-subtitle">Plataforma de Onboarding & Emisión Digital de Pólizas</p>
      </div>
      <div class="header-right">
        <button class="btn btn-primary" @click="goToNewOnboarding">
          <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Nuevo Onboarding
        </button>
        <button class="btn btn-secondary" @click="refreshAll" :disabled="loading">
          <svg class="btn-icon" :class="{ 'spin-anim': loading }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
          </svg>
          Recargar
        </button>
      </div>
    </header>

    <!-- Main Grid Layout -->
    <div class="main-dashboard-grid">
      
      <!-- Left Panel: All Requests (Main List) -->
      <section class="requests-section glass-card">
        <div class="panel-header">
          <div class="title-with-count">
            <h2>Solicitudes de Clientes</h2>
            <span class="count-badge">{{ requests.length }}</span>
          </div>
          <div class="search-box">
            <input type="text" v-model="searchQuery" placeholder="Buscar por cliente o DNI..." />
          </div>
        </div>

        <div v-if="loading && requests.length === 0" class="loading-state">
          <div class="spinner"></div>
          <p>Cargando solicitudes...</p>
        </div>

        <div v-else-if="filteredRequests.length === 0" class="empty-state">
          <p>No se encontraron solicitudes.</p>
        </div>

        <div v-else class="table-container">
          <table class="requests-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>DNI / Doc</th>
                <th>Producto</th>
                <th>Suma Asegurada</th>
                <th>Progreso</th>
                <th>Estado</th>
                <th>Póliza Emitida</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="req in filteredRequests" :key="req.id" class="table-row-interactive">
                <td>
                  <div class="client-name-cell">
                    <span class="client-fullname">{{ req.client?.fullName || 'Cliente Borrador' }}</span>
                    <span class="client-email">{{ req.client?.email || 'N/A' }}</span>
                  </div>
                </td>
                <td class="font-mono">{{ req.client?.documentNumber || 'N/A' }}</td>
                <td>
                  <span class="product-tag">{{ formatProduct(req.productCode) }}</span>
                </td>
                <td class="font-mono">US$ {{ formatNumber(req.requestedCoverage) }}</td>
                <td>
                  <div class="progress-cell">
                    <div class="progress-bar-bg">
                      <div class="progress-bar-fill" :style="{ width: calculateProgress(req).percent + '%', backgroundColor: calculateProgress(req).color }"></div>
                    </div>
                    <span class="progress-text">{{ calculateProgress(req).percent }}%</span>
                  </div>
                </td>
                <td>
                  <span class="badge" :class="'badge-' + req.status.toLowerCase()">
                    <span v-if="req.status === 'IN_PROGRESS'" class="pulse-dot pulse-dot-warning"></span>
                    {{ formatStatus(req.status) }}
                  </span>
                </td>
                <td class="font-mono policy-number-cell">
                  <span v-if="req.policyNumber" class="policy-link-active">
                    <svg class="policy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                      <polyline points="14 2 14 8 20 8"></polyline>
                      <line x1="16" y1="13" x2="8" y2="13"></line>
                      <line x1="16" y1="17" x2="8" y2="17"></line>
                      <polyline points="10 9 9 9 8 9"></polyline>
                    </svg>
                    {{ req.policyNumber }}
                  </span>
                  <span v-else class="text-muted">—</span>
                </td>
                <td>
                  <button class="btn-table-action" @click="viewDetails(req.id)" title="Ver Detalle / Flujo">
                    Ver Detalle
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import moment from 'moment';

export default defineComponent({
  name: 'RequestDashboard',
  setup() {
    const router = useRouter();
    const requests = ref<any[]>([]);
    const loading = ref(false);
    const searchQuery = ref('');

    const onboardingPort = '8080';

    const fetchRequests = async () => {
      try {
        const response = await axios.get(`http://localhost:${onboardingPort}/api/onboarding/requests`);
        requests.value = response.data;
      } catch (error) {
        console.error('Error al obtener solicitudes:', error);
      }
    };

    const refreshAll = async () => {
      loading.value = true;
      await fetchRequests();
      loading.value = false;
    };

    const goToNewOnboarding = () => {
      router.push('/onboarding');
    };

    const viewDetails = (requestId: string) => {
      router.push(`/onboarding/${requestId}`);
    };

    // Filtros de búsqueda
    const filteredRequests = computed(() => {
      if (!searchQuery.value) return requests.value;
      const q = searchQuery.value.toLowerCase();
      return requests.value.filter(r => {
        const fullName = r.client?.fullName?.toLowerCase() || '';
        const docNum = r.client?.documentNumber || '';
        return fullName.includes(q) || docNum.includes(q);
      });
    });

    const formatProduct = (code: string) => {
      if (code === 'VIDA_PREMIUM') return 'Vida Premium';
      if (code === 'VIDA_PROTECCION') return 'Vida Protección';
      return code || 'Seguro de Vida';
    };

    const formatStatus = (status: string) => {
      if (status === 'DRAFT') return 'Borrador';
      if (status === 'IN_PROGRESS') return 'En Curso';
      if (status === 'COMPLETED') return 'Completado';
      if (status === 'REJECTED') return 'Rechazado';
      if (status === 'CANCELLED') return 'Cancelado';
      return status;
    };

    const formatNumber = (num: number) => {
      if (!num) return '0';
      return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const calculateProgress = (req: any) => {
      if (req.status === 'COMPLETED') return { percent: 100, color: 'var(--color-success)' };
      if (req.status === 'REJECTED') return { percent: 100, color: 'var(--color-danger)' };
      if (req.status === 'CANCELLED') return { percent: 0, color: 'var(--text-muted)' };

      // Contar pasos completados
      const steps = req.steps || [];
      const totalSteps = steps.length || 4;
      const completedSteps = steps.filter((s: any) => s.status === 'OK' || s.status === 'FAILED').length;
      
      const percent = Math.round((completedSteps / totalSteps) * 100);
      
      let color = 'var(--color-primary)';
      if (steps.some((s: any) => s.status === 'FAILED')) {
         color = 'var(--color-danger)';
      } else if (percent > 0 && percent < 100) {
        color = 'var(--color-warning)';
      }
      
      return { percent, color };
    };

    const formatTimeAgo = (dateStr: string) => {
      if (!dateStr) return 'Recientemente';
      return moment(dateStr).fromNow();
    };

    onMounted(() => {
      refreshAll();
    });

    return {
      requests,
      loading,
      searchQuery,
      filteredRequests,
      goToNewOnboarding,
      viewDetails,
      refreshAll,
      formatProduct,
      formatStatus,
      formatNumber,
      calculateProgress,
      formatTimeAgo
    };
  }
});
</script>

<style scoped>
.dashboard-container {
  padding: 32px;
  max-width: 1440px;
  margin: 0 auto;
  min-height: 100vh;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-svg {
  width: 32px;
  height: 32px;
  color: var(--color-primary);
  filter: drop-shadow(0 0 8px var(--color-primary-glow));
}

.dashboard-header h1 {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.sub-brand {
  color: var(--color-primary);
}

.header-subtitle {
  color: var(--text-secondary);
  font-size: 14px;
  margin-top: 4px;
}

.header-right {
  display: flex;
  gap: 12px;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  border: none;
}

.btn-primary {
  background-color: var(--color-primary);
  color: white;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

.btn-primary:hover {
  background-color: #4f46e5;
  box-shadow: 0 6px 16px rgba(99, 102, 241, 0.45);
}

.btn-secondary {
  background-color: rgba(255, 255, 255, 0.05);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.btn-secondary:hover:not(:disabled) {
  background-color: rgba(255, 255, 255, 0.1);
  border-color: var(--text-secondary);
}

.btn-success {
  background-color: var(--color-success);
  color: white;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.btn-success:hover:not(:disabled) {
  background-color: #059669;
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.45);
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
  border-radius: 6px;
}

.btn-icon {
  width: 16px;
  height: 16px;
}

/* Grid Layout */
.main-dashboard-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border-color);
}

.header-border {
  border-bottom: 1px solid var(--border-color);
}

.panel-header h2 {
  font-size: 18px;
  font-weight: 600;
}

.title-with-count {
  display: flex;
  align-items: center;
  gap: 8px;
}

.count-badge {
  background-color: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 12px;
  font-weight: 600;
}

.search-box input {
  background-color: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 8px 16px;
  color: var(--text-primary);
  font-size: 13px;
  width: 240px;
  outline: none;
  transition: all 0.2s;
}

.search-box input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px var(--color-primary-glow);
}

/* Tables Styling */
.table-container {
  overflow-x: auto;
  padding: 0 12px;
}

.requests-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 14px;
}

.requests-table th, .requests-table td {
  padding: 16px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
}

.requests-table th {
  color: var(--text-secondary);
  font-weight: 500;
  font-size: 13px;
}

.table-row-interactive {
  transition: background-color 0.2s;
}

.table-row-interactive:hover {
  background-color: rgba(255, 255, 255, 0.02);
}

.client-name-cell {
  display: flex;
  flex-direction: column;
}

.client-fullname {
  font-weight: 500;
  color: var(--text-primary);
}

.client-email {
  font-size: 12px;
  color: var(--text-muted);
}

.product-tag {
  background-color: rgba(168, 85, 247, 0.08);
  color: #c084fc;
  border: 1px solid rgba(168, 85, 247, 0.2);
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}

.progress-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 120px;
}

.progress-bar-bg {
  flex-grow: 1;
  background-color: rgba(255, 255, 255, 0.05);
  height: 6px;
  border-radius: 3px;
  overflow: hidden;
}

.progress-bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.progress-text {
  font-size: 12px;
  color: var(--text-secondary);
  width: 30px;
  text-align: right;
  font-weight: 500;
}

.policy-number-cell {
  color: var(--color-success);
}

.policy-link-active {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.policy-icon {
  width: 14px;
  height: 14px;
}

.btn-table-action {
  background-color: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-table-action:hover {
  background-color: var(--color-primary-glow);
  border-color: var(--color-primary);
  color: var(--text-primary);
}

/* Diagnostic Sidebar Panel */
.panel-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.warning-icon {
  width: 20px;
  height: 20px;
  color: var(--color-warning);
}

.diagnostic-status-pill {
  background-color: var(--color-danger-glow);
  color: var(--color-danger);
  border: 1px solid rgba(239, 68, 68, 0.2);
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.3px;
}

.diagnostic-status-pill.all-clear {
  background-color: var(--color-success-glow);
  color: var(--color-success);
  border-color: rgba(16, 185, 129, 0.2);
}

.sql-block-wrapper {
  margin: 20px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.sql-title-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: rgba(255,255,255,0.02);
  padding: 10px 16px;
  border-bottom: 1px solid var(--border-color);
  font-size: 12px;
  color: var(--text-secondary);
}

.sql-db {
  color: var(--color-secondary);
  font-size: 11px;
}

.diagnostic-clear-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 48px 24px;
}

.clear-circle {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-color: var(--color-success-glow);
  border: 2px solid var(--color-success);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-success);
  margin-bottom: 20px;
  box-shadow: 0 0 16px var(--color-success-glow);
}

.check-large {
  width: 32px;
  height: 32px;
}

.diagnostic-clear-state h3 {
  font-size: 18px;
  margin-bottom: 8px;
}

.diagnostic-clear-state p {
  color: var(--text-secondary);
  font-size: 14px;
  max-width: 280px;
  line-height: 1.5;
}

.diagnostic-alert-card {
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(245, 158, 11, 0.05) 100%);
  border: 1px solid rgba(239, 68, 68, 0.25);
  border-radius: 12px;
  padding: 16px;
  margin: 0 20px 20px;
}

.diagnostic-alert-card h3 {
  color: #fca5a5;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 6px;
}

.diagnostic-alert-card p {
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.5;
}

.diagnostic-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0 20px 20px;
  overflow-y: auto;
  max-height: 480px;
}

.timeout-item-card {
  background-color: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 16px;
  transition: all 0.2s;
}

.timeout-item-card:hover {
  background-color: rgba(255, 255, 255, 0.04);
  border-color: rgba(239, 68, 68, 0.3);
}

.timeout-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.timeout-client-name {
  font-weight: 500;
  font-size: 15px;
  color: var(--text-primary);
}

.timeout-subdetails {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
}

.separator {
  color: var(--text-muted);
}

.timeout-details-panel {
  background-color: rgba(0, 0, 0, 0.3);
  padding: 10px 12px;
  border-radius: 8px;
  border-left: 2px solid var(--color-danger);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* Animations */
.spin-anim {
  animation: spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite;
}

.spin-inline {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255,255,255,0.2);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.blink-slow {
  animation: blink 2s infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
}

.font-mono {
  font-family: ui-monospace, Consolas, SFMono-Regular, monospace;
}

.text-xs { font-size: 12px; }
.text-xs.text-danger { color: #f87171; }
.text-muted { color: var(--text-muted); }
</style>
