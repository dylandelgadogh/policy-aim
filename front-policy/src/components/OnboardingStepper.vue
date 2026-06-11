<template>
  <div class="animated-fade-in stepper-container">
    
    <!-- Top Bar with Back Button -->
    <div class="stepper-top-bar">
      <button class="btn-back" @click="goToDashboard">
        <svg class="back-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
        Volver al Panel
      </button>
      <div class="stepper-title-center">
        <h2>Emisión Digital de Seguro de Vida</h2>
      </div>
      <div style="width: 120px;"></div> <!-- Spacer to center title -->
    </div>

    <!-- Interactive Stepper Progress Indicator -->
    <div class="stepper-progress-wrapper glass-card">
      <div class="stepper-steps">
        <div v-for="s in progressSteps" :key="s.num" class="step-indicator" :class="{ 'active': currentStepIndex === s.num, 'completed': currentStepIndex > s.num, 'failed': s.failed }">
          <div class="step-circle">
            <span v-if="currentStepIndex > s.num && !s.failed">✓</span>
            <span v-else-if="s.failed">✕</span>
            <span v-else>{{ s.num }}</span>
          </div>
          <span class="step-label">{{ s.label }}</span>
        </div>
      </div>
      <div class="progress-line-bg">
        <div class="progress-line-fill" :style="{ width: ((currentStepIndex - 1) / (progressSteps.length - 1)) * 100 + '%' }"></div>
      </div>
    </div>

    <!-- Stepper Forms Card -->
    <div class="stepper-card-content glass-card">

      <!-- STEP 1: SOLICITUD INICIAL (DRAFT) -->
      <div v-if="currentStepIndex === 1" class="step-fade-content">
        <div class="step-header">
          <h3>Paso 1: Parámetros del Seguro</h3>
          <p>Selecciona el producto y la cobertura para iniciar tu cotización de seguro de vida.</p>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label>Tipo de Documento</label>
            <select v-model="form.documentType" class="form-control">
              <option value="DNI">DNI (Documento Nacional de Identidad)</option>
              <option value="CE">CE (Carnet de Extranjería)</option>
            </select>
          </div>

          <div class="form-group">
            <label>Número de Documento</label>
            <input type="text" v-model="form.documentNumber" placeholder="Ej: 40506071" class="form-control font-mono" maxlength="8" />
            <div class="hint-text">
              <span class="text-primary font-semibold">Tip para capacitación:</span>
              <br/>• Termina en <strong class="text-secondary font-mono">00</strong> para simular rechazo de documentos.
            </div>
          </div>

          <div class="form-group">
            <label>Producto de Vida</label>
            <div class="product-cards-selector">
              <div class="product-card-option" :class="{ 'selected': form.productCode === 'VIDA_PREMIUM' }" @click="form.productCode = 'VIDA_PREMIUM'">
                <div class="product-card-header">
                  <h4>Vida Premium</h4>
                  <span class="p-badge">Recomendado</span>
                </div>
                <p>Excelente cobertura anual con acumulación, ideal para sumas aseguradas altas y protección total de beneficiarios.</p>
              </div>
              <div class="product-card-option" :class="{ 'selected': form.productCode === 'VIDA_PROTECCION' }" @click="form.productCode = 'VIDA_PROTECCION'">
                <div class="product-card-header">
                  <h4>Vida Protección</h4>
                </div>
                <p>Protección pura y directa de fallecimiento e invalidez accidental. Simple, ágil y de menor costo.</p>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label>Suma Asegurada Solicitada (Cobertura)</label>
            <div class="coverage-slider-container">
              <input type="range" v-model.number="form.requestedCoverage" min="100000" max="500000" step="50000" class="coverage-slider" />
              <div class="coverage-amount font-mono">
                US$ {{ formatNumber(form.requestedCoverage) }}
              </div>
            </div>
          </div>
        </div>

        <div class="step-footer-actions">
          <button class="btn btn-primary btn-large" @click="submitStep1" :disabled="submitting">
            <span v-if="submitting" class="spin-inline"></span>
            <span v-else>Continuar Cotización</span>
          </button>
        </div>
      </div>

      <!-- STEP 2: DATOS PERSONALES -->
      <div v-if="currentStepIndex === 2" class="step-fade-content">
        <div class="step-header">
          <h3>Paso 2: Información del Cliente</h3>
          <p>Completa tus datos personales para formalizar el expediente de la solicitud.</p>
        </div>

        <div class="form-grid">
          <div class="form-group col-span-2">
            <label>Nombre Completo (tal como figura en tu DNI)</label>
            <input type="text" v-model="form.fullName" placeholder="Juan Pérez Gómez" class="form-control" />
          </div>

          <div class="form-group">
            <label>Fecha de Nacimiento</label>
            <input type="date" v-model="form.birthDate" class="form-control font-mono" />
          </div>

          <div class="form-group">
            <label>Teléfono Celular</label>
            <input type="tel" v-model="form.phone" placeholder="999888771" class="form-control font-mono" />
          </div>

          <div class="form-group col-span-2">
            <label>Correo Electrónico</label>
            <input type="email" v-model="form.email" placeholder="juan.perez@email.com" class="form-control font-mono" />
          </div>
        </div>

        <div class="step-footer-actions">
          <button class="btn btn-secondary" @click="prevStep">Atrás</button>
          <button class="btn btn-primary" @click="submitStep2" :disabled="submitting">
            <span v-if="submitting" class="spin-inline"></span>
            <span v-else>Guardar y Continuar</span>
          </button>
        </div>
      </div>

      <!-- STEP 3: SUBIDA DE DOCUMENTOS -->
      <div v-if="currentStepIndex === 3" class="step-fade-content">
        <div class="step-header">
          <h3>Paso 3: Validación de Identidad y Salud</h3>
          <p>Sube las capturas de tus documentos para el análisis de tu expediente.</p>
        </div>

        <!-- Document Error Alert -->
        <div v-if="documentError" class="doc-error-card animated-fade-in">
          <div class="doc-error-icon">✕</div>
          <div class="doc-error-text">
            <h4>Documento Rechazado (DNI ilegible)</h4>
            <p>{{ documentError }}</p>
            <span class="text-muted text-xs">Código de error: DOCUMENT_REJECTED</span>
          </div>
        </div>

        <div class="documents-upload-grid">
          <!-- Doc 1: DNI -->
          <div class="doc-upload-box" :class="{ 'doc-failed': documentError }">
            <div class="doc-icon-wrapper">
              <svg class="doc-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="3" y="4" width="18" height="16" rx="2" ry="2"></rect>
                <line x1="7" y1="8" x2="17" y2="8"></line>
                <line x1="7" y1="12" x2="17" y2="12"></line>
                <line x1="7" y1="16" x2="13" y2="16"></line>
              </svg>
            </div>
            <h4>Documento de Identidad (DNI)</h4>
            <p class="text-muted text-xs">Sube la foto del anverso y reverso de tu documento de identidad vigente.</p>
            <div class="mock-file-attached font-mono">
              <span class="success-dot"></span> dni_document_capture.jpg (1.2 MB)
            </div>
          </div>

          <!-- Doc 2: Health Dec -->
          <div class="doc-upload-box">
            <div class="doc-icon-wrapper">
              <svg class="doc-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
              </svg>
            </div>
            <h4>Declaración Jurada de Salud</h4>
            <p class="text-muted text-xs">Cuestionario simplificado sobre preexistencias médicas firmado digitalmente.</p>
            <div class="mock-file-attached font-mono">
              <span class="success-dot"></span> declaracion_salud_firmada.pdf (420 KB)
            </div>
          </div>
        </div>

        <div class="step-footer-actions">
          <button class="btn btn-secondary" @click="prevStep" :disabled="submitting">Atrás</button>
          
          <!-- Special Action if Doc Rejected to try a different DNI -->
          <button v-if="documentError" class="btn btn-secondary border-warning text-warning" @click="resetToStep1ToChangeDNI">
            Cambiar DNI / Intentar de nuevo
          </button>

          <button class="btn btn-primary" @click="submitStep3" :disabled="submitting">
            <span v-if="submitting" class="spin-inline"></span>
            <span v-else>Validar y Evaluar</span>
          </button>
        </div>
      </div>

      <!-- STEP 4: EVALUACIÓN Y EMISIÓN -->
      <div v-if="currentStepIndex === 4" class="step-fade-content">
        
        <!-- Loading state while evaluation processes -->
        <div v-if="evaluationLoading" class="evaluation-loading-panel">
          <div class="spinner"></div>
          <h3>Procesando Solicitud asíncronamente...</h3>
          <p class="evaluation-phase-msg">{{ currentEvaluationMessage }}</p>
          
        </div>

        <!-- APPROVED & EMITTED STATE (Certificate-style digital policy!) -->
        <div v-else-if="evaluationResult && evaluationResult.decision === 'APPROVED'" class="certificate-wrapper animated-fade-in">
          <div class="certificate-container">
            <div class="cert-gold-border">
              <!-- Certificate Header -->
              <div class="cert-header">
                <svg class="cert-shield-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                <h2>PÓLIZA DE SEGURO DE VIDA INDIVIDUAL</h2>
                <div class="cert-policy-number font-mono">Póliza N°: {{ policy?.policyNumber }}</div>
              </div>

              <!-- Certificate Body -->
              <div class="cert-body">
                <p class="cert-intro">Por el presente documento, <strong>Interseguro Compañía de Seguros S.A.</strong> certifica que el asegurado se encuentra cubierto por las condiciones generales del producto de vida contratado.</p>
                
                <div class="cert-details-grid">
                  <div class="cert-detail-item">
                    <span class="cert-detail-label">ASEGURADO TITULAR</span>
                    <span class="cert-detail-value">{{ client?.fullName }}</span>
                  </div>
                  <div class="cert-detail-item">
                    <span class="cert-detail-label">DOCUMENTO DE IDENTIDAD</span>
                    <span class="font-mono cert-detail-value">{{ client?.documentType }} {{ client?.documentNumber }}</span>
                  </div>
                  <div class="cert-detail-item">
                    <span class="cert-detail-label">SUMA ASEGURADA SOLICITADA</span>
                    <span class="font-mono cert-detail-value font-semibold text-primary">US$ {{ formatNumber(policy?.coverageAmount) }}</span>
                  </div>
                  <div class="cert-detail-item">
                    <span class="cert-detail-label">PRIMA ANUAL NETA</span>
                    <span class="font-mono cert-detail-value text-success font-semibold">US$ {{ formatNumber(policy?.premiumAmount) }}</span>
                  </div>
                  <div class="cert-detail-item">
                    <span class="cert-detail-label">FECHA DE INICIO DE VIGENCIA</span>
                    <span class="font-mono cert-detail-value">{{ formatDate(policy?.startDate) }}</span>
                  </div>
                  <div class="cert-detail-item">
                    <span class="cert-detail-label">FECHA DE FIN DE VIGENCIA</span>
                    <span class="font-mono cert-detail-value">{{ formatDate(policy?.endDate) }}</span>
                  </div>
                </div>

                <!-- Footer Signatures -->
                <div class="cert-signatures-section">
                  <div class="cert-signature-box">
                    <div class="cert-sig-line">
                      <svg class="signature-svg" viewBox="0 0 100 40" fill="none" stroke="#6366f1" stroke-width="1.5">
                        <path d="M10 25c15-5 25-15 35-15s15 25 25 10 15-20 20-5" />
                      </svg>
                    </div>
                    <span>Firma Autorizada Interseguro</span>
                  </div>
                  <div class="cert-signature-box">
                    <div class="cert-sig-line digital-stamp">
                      <span class="font-mono text-muted text-xs">CONTRATO FIRMADO DIGITALMENTE VIA OTP</span>
                    </div>
                    <span>Firma del Asegurado</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="step-footer-actions print-actions-row">
            <button class="btn btn-secondary" @click="goToDashboard">Volver al Panel</button>
            <button class="btn btn-primary" @click="printCertificate">Imprimir Certificado</button>
          </div>
        </div>

        <!-- REJECTED STATE -->
        <div v-else-if="evaluationResult && evaluationResult.decision === 'REJECTED'" class="evaluation-failed-panel animated-fade-in">
          <div class="error-circle-large">✕</div>
          <h3>Solicitud Rechazada por Riesgo</h3>
          <p class="rejection-reason">{{ evaluationResult.rejectionReason }}</p>
          <div class="failed-info font-mono text-xs">
            <div><span class="text-muted">Puntaje Obtenido:</span> {{ evaluationResult.score }} pts</div>
            <div><span class="text-muted">Límite Requerido:</span> 60.00 pts</div>
            <div><span class="text-muted">ID Evaluación:</span> {{ evaluationResult.id }}</div>
          </div>
          <div class="step-footer-actions justify-center">
            <button class="btn btn-secondary" @click="goToDashboard">Volver al Panel</button>
            <button class="btn btn-primary" @click="restartOnboarding">Iniciar Otra Solicitud</button>
          </div>
        </div>

      </div>

    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import axios from 'axios';

export default defineComponent({
  name: 'OnboardingStepper',
  setup() {
    const router = useRouter();
    const route = useRoute();

    const currentStepIndex = ref(1);
    const submitting = ref(false);
    const documentError = ref('');
    
    // Evaluation loading and messages
    const evaluationLoading = ref(false);
    const isEvaluatingTimeout = ref(false);
    const currentEvaluationMessage = ref('Iniciando scoring crediticio...');

    // Entities returned by service
    const requestId = ref('');
    const client = ref<any>(null);
    const policy = ref<any>(null);
    const evaluationResult = ref<any>(null);

    const onboardingPort = '8080';
    const evaluationPort = '8081';

    const form = reactive({
      documentType: 'DNI',
      documentNumber: '',
      productCode: 'VIDA_PREMIUM',
      requestedCoverage: 150000,
      fullName: '',
      birthDate: '',
      phone: '',
      email: ''
    });

    const progressSteps = ref([
      { num: 1, label: 'Seguro', failed: false },
      { num: 2, label: 'Personales', failed: false },
      { num: 3, label: 'Documentos', failed: false },
      { num: 4, label: 'Evaluación', failed: false }
    ]);

    // Format numbers
    const formatNumber = (num: number) => {
      if (!num) return '0';
      return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const formatDate = (dateStr: string) => {
      if (!dateStr) return 'N/A';
      const d = new Date(dateStr);
      return d.toLocaleDateString('es-PE', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    const goToDashboard = () => {
      router.push('/');
    };

    const prevStep = () => {
      if (currentStepIndex.value > 1) {
        currentStepIndex.value--;
      }
    };

    // STEP 1: COTIZACIÓN INICIAL
    const submitStep1 = async () => {
      if (!form.documentNumber) {
        alert('Por favor ingrese su número de documento');
        return;
      }
      submitting.value = true;
      try {
        const response = await axios.post(`http://localhost:${onboardingPort}/api/onboarding/requests`, {
          documentType: form.documentType,
          documentNumber: form.documentNumber,
          productCode: form.productCode,
          requestedCoverage: form.requestedCoverage
        });

        requestId.value = response.data.request.id;
        client.value = response.data.client;
        
        currentStepIndex.value = 2;
      } catch (error) {
        console.error('Error al iniciar solicitud:', error);
        alert('Error al iniciar la solicitud de onboarding');
      } finally {
        submitting.value = false;
      }
    };

    // STEP 2: DATOS PERSONALES
    const submitStep2 = async () => {
      if (!form.fullName || !form.birthDate || !form.phone || !form.email) {
        alert('Por favor complete todos los campos');
        return;
      }
      submitting.value = true;
      try {
        const response = await axios.post(`http://localhost:${onboardingPort}/api/onboarding/requests/${requestId.value}/personal-data`, {
          fullName: form.fullName,
          birthDate: form.birthDate,
          email: form.email,
          phone: form.phone
        });

        client.value = response.data.client;
        currentStepIndex.value = 3;
      } catch (error) {
        console.error('Error al guardar datos personales:', error);
        alert('Error al guardar datos personales');
      } finally {
        submitting.value = false;
      }
    };

    // STEP 3: SUBIDA DE DOCUMENTOS (CON COMPROBACIÓN DE RECHAZO)
    const submitStep3 = async () => {
      submitting.value = true;
      documentError.value = '';
      try {
        const payload = {
          files: [
            { documentType: 'DNI', fileReference: `https://storage.interseguro.pe/dni_${form.documentNumber}.pdf` },
            { documentType: 'DECLARACION_SALUD', fileReference: `https://storage.interseguro.pe/salud_${form.documentNumber}.pdf` }
          ]
        };

        const response = await axios.post(`http://localhost:${onboardingPort}/api/onboarding/requests/${requestId.value}/documents`, payload);
        
        // Comprobar si el paso de DOCUMENTOS falló (simulado si DNI termina en 00)
        const steps = response.data.steps || [];
        const docsStep = steps.find((s: any) => s.stepName === 'DOCUMENTOS');
        
        if (docsStep && docsStep.status === 'FAILED') {
          documentError.value = docsStep.errorDetail || 'Documento ilegible debido a borrosidad extrema.';
          progressSteps.value[2].failed = true;
          submitting.value = false;
          return;
        }

        progressSteps.value[2].failed = false;
        
        // Si todo va bien, avanzar a evaluación
        currentStepIndex.value = 4;
        triggerEvaluation();
      } catch (error) {
        console.error('Error al procesar documentos:', error);
        alert('Error al enviar los documentos.');
      } finally {
        submitting.value = false;
      }
    };

    // STEP 4: EVALUACIÓN ASÍNCRONA & EMISIÓN
    const triggerEvaluation = async () => {
      evaluationLoading.value = true;
      isEvaluatingTimeout.value = false;
      currentEvaluationMessage.value = 'Iniciando scoring crediticio...';

      // 1. Iniciamos micro-loader secuencial para ilustrar fases del scoring
      setTimeout(() => {
        currentEvaluationMessage.value = 'Analizando declaración jurada de salud...';
      }, 1000);

      setTimeout(() => {
        currentEvaluationMessage.value = 'Calculando modelo predictivo de riesgo de vida...';
      }, 2000);

      // 2. Realizamos la llamada real
      try {
        // Enviar la petición al backend de MS-Evaluación (opcional si está apagado)
        await axios.post(`http://localhost:${evaluationPort}/api/evaluation/evaluate`, {
          requestId: requestId.value
        });
      } catch (error) {
        console.warn('MS-Evaluación no disponible directamente desde el cliente, se confiará en la contingencia de MS-Onboarding:', error);
      } finally {
        // En cualquier escenario, esperamos un segundo más y consultamos el estado consolidado en MS-Onboarding
        setTimeout(async () => {
          await pollRequestStatus();
        }, 2200);
      }
    };

    const pollRequestStatus = async () => {
      try {
        const response = await axios.get(`http://localhost:${onboardingPort}/api/onboarding/requests/${requestId.value}/status`);
        
        evaluationResult.value = response.data.evaluationResult;
        policy.value = response.data.policy;
        client.value = response.data.client;
        evaluationLoading.value = false;
      } catch (err) {
        console.error('Error consultando estado consolidado:', err);
        evaluationLoading.value = false;
      }
    };

    const resetToStep1ToChangeDNI = () => {
      currentStepIndex.value = 1;
      documentError.value = '';
      progressSteps.value[2].failed = false;
    };

    const restartOnboarding = () => {
      currentStepIndex.value = 1;
      documentError.value = '';
      evaluationResult.value = null;
      policy.value = null;
      requestId.value = '';
      Object.assign(form, {
        documentType: 'DNI',
        documentNumber: '',
        productCode: 'VIDA_PREMIUM',
        requestedCoverage: 150000,
        fullName: '',
        birthDate: '',
        phone: '',
        email: ''
      });
      progressSteps.value.forEach(s => s.failed = false);
    };

    onMounted(async () => {
      const idParam = route.params.id;
      if (idParam) {
        requestId.value = idParam as string;
        try {
          const response = await axios.get(`http://localhost:${onboardingPort}/api/onboarding/requests/${idParam}/status`);
          const data = response.data;
          if (data) {
            client.value = data.client;
            policy.value = data.policy;
            evaluationResult.value = data.evaluationResult;
            
            if (data.client) {
              form.documentType = data.client.documentType || 'DNI';
              form.documentNumber = data.client.documentNumber || '';
              form.fullName = data.client.fullName || '';
              form.birthDate = data.client.birthDate ? data.client.birthDate.split('T')[0] : '';
              form.phone = data.client.phone || '';
              form.email = data.client.email || '';
            }
            if (data.request) {
              form.productCode = data.request.productCode || 'VIDA_PREMIUM';
              form.requestedCoverage = data.request.requestedCoverage || 150000;
            }

            const steps = data.steps || [];
            const personalStep = steps.find((s: any) => s.stepName === 'DATOS_PERSONALES');
            const docsStep = steps.find((s: any) => s.stepName === 'DOCUMENTOS');
            const evalStep = steps.find((s: any) => s.stepName === 'EVALUACION');

            if (data.request.status === 'COMPLETED' || data.request.status === 'REJECTED' || data.request.status === 'CANCELLED') {
              currentStepIndex.value = 4;
            } else if (evalStep && (evalStep.status === 'IN_PROGRESS' || evalStep.status === 'FAILED')) {
              currentStepIndex.value = 4;
              evaluationLoading.value = true;
              currentEvaluationMessage.value = 'Consultando estado de evaluación...';
              pollRequestStatus();
            } else if (docsStep && (docsStep.status === 'IN_PROGRESS' || docsStep.status === 'FAILED')) {
              currentStepIndex.value = 3;
              if (docsStep.status === 'FAILED') {
                documentError.value = docsStep.errorDetail || 'Documento rechazado';
                progressSteps.value[2].failed = true;
              }
            } else if (personalStep && personalStep.status === 'IN_PROGRESS') {
              currentStepIndex.value = 2;
            } else {
              currentStepIndex.value = 1;
            }
          }
        } catch (err) {
          console.error('Error al cargar la solicitud por ID:', err);
        }
      }
    });

    const printCertificate = () => {
      window.print();
    };

    return {
      currentStepIndex,
      progressSteps,
      form,
      submitting,
      documentError,
      evaluationLoading,
      isEvaluatingTimeout,
      currentEvaluationMessage,
      requestId,
      client,
      policy,
      evaluationResult,
      formatNumber,
      formatDate,
      goToDashboard,
      prevStep,
      submitStep1,
      submitStep2,
      submitStep3,
      resetToStep1ToChangeDNI,
      restartOnboarding,
      printCertificate
    };
  }
});
</script>

<style scoped>
.stepper-container {
  padding: 32px;
  max-width: 960px;
  margin: 0 auto;
  min-height: 100vh;
}

.stepper-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.btn-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: color 0.2s;
}

.btn-back:hover {
  color: var(--text-primary);
}

.back-icon {
  width: 16px;
  height: 16px;
}

.stepper-title-center h2 {
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.3px;
}

/* Stepper progress indicator */
.stepper-progress-wrapper {
  padding: 24px;
  margin-bottom: 24px;
  position: relative;
}

.stepper-steps {
  display: flex;
  justify-content: space-between;
  position: relative;
  z-index: 2;
}

.step-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 90px;
}

.step-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: var(--bg-app);
  border: 2px solid var(--border-color);
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.3s;
}

.step-label {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
  text-align: center;
  white-space: nowrap;
}

.step-indicator.active .step-circle {
  border-color: var(--color-primary);
  color: var(--text-primary);
  box-shadow: 0 0 12px var(--color-primary-glow);
  background-color: rgba(99, 102, 241, 0.1);
}

.step-indicator.active .step-label {
  color: var(--text-primary);
  font-weight: 600;
}

.step-indicator.completed .step-circle {
  border-color: var(--color-success);
  color: var(--color-success);
  background-color: var(--color-success-glow);
}

.step-indicator.failed .step-circle {
  border-color: var(--color-danger);
  color: var(--color-danger);
  background-color: var(--color-danger-glow);
}

.step-indicator.failed .step-label {
  color: var(--color-danger);
}

.progress-line-bg {
  position: absolute;
  top: 42px;
  left: 60px;
  right: 60px;
  height: 2px;
  background-color: var(--border-color);
  z-index: 1;
}

.progress-line-fill {
  height: 100%;
  background-color: var(--color-primary);
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Stepper Card Content */
.stepper-card-content {
  padding: 40px;
  min-height: 480px;
}

.step-header {
  margin-bottom: 32px;
}

.step-header h3 {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 8px;
}

.step-header p {
  color: var(--text-secondary);
  font-size: 14px;
}

/* Forms layout */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.col-span-2 {
  grid-column: span 2;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.form-control {
  background-color: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 12px 16px;
  color: var(--text-primary);
  font-size: 14px;
  outline: none;
  transition: all 0.2s;
  width: 100%;
}

.form-control:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px var(--color-primary-glow);
}

select.form-control {
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 16px center;
  background-size: 16px;
}

.hint-text {
  font-size: 12.5px;
  color: var(--text-secondary);
  background-color: rgba(245, 158, 11, 0.04);
  border: 1px solid rgba(245, 158, 11, 0.15);
  padding: 12px;
  border-radius: 8px;
  line-height: 1.6;
}

/* Product Options Selector */
.product-cards-selector {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.product-card-option {
  border: 1px solid var(--border-color);
  background-color: rgba(255,255,255,0.01);
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.2s;
}

.product-card-option:hover {
  background-color: rgba(255,255,255,0.03);
  border-color: rgba(255,255,255,0.15);
}

.product-card-option.selected {
  border-color: var(--color-primary);
  background-color: var(--color-primary-glow);
  box-shadow: 0 4px 16px rgba(99, 102, 241, 0.1);
}

.product-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.product-card-header h4 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.p-badge {
  background-color: var(--color-secondary);
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 600;
}

.product-card-option p {
  font-size: 12.5px;
  color: var(--text-secondary);
  line-height: 1.5;
}

/* Coverage Slider */
.coverage-slider-container {
  display: flex;
  align-items: center;
  gap: 20px;
  background-color: rgba(0, 0, 0, 0.15);
  border: 1px solid var(--border-color);
  padding: 12px 20px;
  border-radius: 8px;
}

.coverage-slider {
  flex-grow: 1;
  cursor: pointer;
}

.coverage-amount {
  font-size: 16px;
  font-weight: 700;
  color: var(--color-primary);
  min-width: 140px;
  text-align: right;
}

/* Document upload styles */
.documents-upload-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 32px;
}

.doc-upload-box {
  border: 2px dashed var(--border-color);
  background-color: rgba(255,255,255,0.01);
  border-radius: 12px;
  padding: 32px 24px;
  text-align: center;
  transition: all 0.2s;
}

.doc-upload-box.doc-failed {
  border-color: var(--color-danger);
  background-color: var(--color-danger-glow);
}

.doc-icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.03);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}

.doc-svg-icon {
  width: 24px;
  height: 24px;
}

.doc-failed .doc-icon-wrapper {
  background-color: var(--color-danger);
  color: white;
}

.doc-upload-box h4 {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 6px;
}

.doc-upload-box p {
  margin-bottom: 16px;
  max-width: 240px;
  margin-left: auto;
  margin-right: auto;
}

.mock-file-attached {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background-color: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--border-color);
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  color: var(--text-primary);
}

.success-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--color-success);
  box-shadow: 0 0 6px var(--color-success);
}

.doc-error-card {
  display: flex;
  gap: 16px;
  background-color: var(--color-danger-glow);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 24px;
}

.doc-error-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: var(--color-danger);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  flex-shrink: 0;
}

.doc-error-text h4 {
  color: #fca5a5;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
}

.doc-error-text p {
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.5;
}

/* Evaluation loader panel */
.evaluation-loading-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 48px 0;
}

.evaluation-phase-msg {
  color: var(--text-secondary);
  font-size: 14px;
  margin-top: 12px;
  font-style: italic;
}

.evaluation-loading-panel h3 {
  font-size: 18px;
  margin-top: 24px;
}

.evaluation-timeout-warning {
  margin-top: 32px;
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(99, 102, 241, 0.05) 100%);
  border: 1px solid rgba(245, 158, 11, 0.25);
  border-radius: 12px;
  padding: 24px;
  max-width: 520px;
  text-align: left;
}

.warning-alert-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #fcd34d;
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 12px;
}

.alert-icon {
  width: 20px;
  height: 20px;
}

.evaluation-timeout-warning p {
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.mt-3 { margin-top: 12px; }

/* Certificate Emitted Styling */
.certificate-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.certificate-container {
  width: 100%;
  max-width: 720px;
  background-color: #fafbfc;
  color: #1e293b;
  border-radius: 4px;
  padding: 12px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.5);
  border: 1px solid #e2e8f0;
}

.cert-gold-border {
  border: 4px double #b45309; /* Deep Gold double border */
  padding: 32px 40px;
}

.cert-header {
  text-align: center;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 20px;
  margin-bottom: 24px;
}

.cert-shield-icon {
  width: 48px;
  height: 48px;
  color: #b45309; /* Gold */
  margin-bottom: 12px;
}

.cert-header h2 {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: #0f172a;
}

.cert-policy-number {
  font-size: 14px;
  font-weight: 600;
  color: #475569;
  margin-top: 6px;
}

.cert-intro {
  font-size: 13.5px;
  line-height: 1.6;
  text-align: center;
  color: #334155;
  margin-bottom: 24px;
}

.cert-details-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  border: 1px solid #e2e8f0;
  background-color: #f8fafc;
  padding: 20px;
  border-radius: 6px;
  margin-bottom: 32px;
}

.cert-detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cert-detail-label {
  font-size: 10.5px;
  color: #64748b;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.cert-detail-value {
  font-size: 14px;
  color: #0f172a;
}

.cert-signatures-section {
  display: flex;
  justify-content: space-between;
  margin-top: 32px;
}

.cert-signature-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 220px;
}

.cert-sig-line {
  width: 100%;
  height: 48px;
  border-bottom: 1px solid #cbd5e1;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  margin-bottom: 8px;
}

.signature-svg {
  width: 80px;
  height: 30px;
}

.digital-stamp {
  align-items: center;
  text-align: center;
}

.cert-signature-box span {
  font-size: 11px;
  color: #64748b;
  font-weight: 500;
}

.print-actions-row {
  margin-top: 24px;
  width: 100%;
}

/* Evaluation Failed / Rejection */
.evaluation-failed-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 32px 0;
}

.error-circle-large {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-color: var(--color-danger-glow);
  border: 2px solid var(--color-danger);
  color: var(--color-danger);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 20px;
  box-shadow: 0 0 16px var(--color-danger-glow);
}

.evaluation-failed-panel h3 {
  font-size: 20px;
  margin-bottom: 8px;
}

.rejection-reason {
  color: var(--text-secondary);
  font-size: 14.5px;
  max-width: 420px;
  line-height: 1.5;
  margin-bottom: 24px;
}

.failed-info {
  background-color: rgba(0,0,0,0.25);
  border: 1px solid var(--border-color);
  padding: 16px;
  border-radius: 8px;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 280px;
  margin-bottom: 32px;
}

.failed-info span {
  width: 120px;
  display: inline-block;
}

.justify-center {
  justify-content: center;
}

/* Stepper footer actions */
.step-footer-actions {
  display: flex;
  justify-content: space-between;
  border-top: 1px solid var(--border-color);
  padding-top: 24px;
  margin-top: 32px;
  gap: 12px;
}

.btn-large {
  padding: 12px 32px;
  font-size: 15px;
}

.border-warning {
  border-color: var(--color-warning) !important;
}

.step-fade-content {
  animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

@media print {
  body {
    background: white;
    color: black;
  }
  .stepper-container, .stepper-card-content {
    padding: 0;
  }
  .stepper-top-bar, .stepper-progress-wrapper, .print-actions-row {
    display: none !important;
  }
  .certificate-wrapper {
    margin-top: 0;
  }
  .certificate-container {
    box-shadow: none !important;
    border: none !important;
    width: 100% !important;
    max-width: 100% !important;
  }
}
</style>
