import { initAuthUI } from "../utils/auth-guard.js";
import { ServiceFactory } from "../factories/ServiceFactory.js";
import { Toast } from "../components/Toast.js";

const authService = ServiceFactory.getService("auth");

async function init() {
    // Redireciona para o painel se já estiver autenticado
    await initAuthUI(false, true);

    const form = document.getElementById("login-form");
    const errorContainer = document.getElementById("error-container");
    const errorMessage = document.getElementById("error-message");
    const submitBtn = document.getElementById("submit-btn");

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            
            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;

            if (errorContainer) errorContainer.style.display = "none";
            
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Entrando...';
            }

            try {
                await authService.login(email, password);
                Toast.success("Login realizado com sucesso!");
                window.location.href = "/dashboard.html";
            } catch (error) {
                console.error("Login error:", error);
                
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Entrar na Partida';
                }

                const msg = "E-mail ou senha incorretos. Verifique seus dados.";
                if (errorMessage && errorContainer) {
                    errorMessage.textContent = msg;
                    errorContainer.style.display = "flex";
                }
                Toast.error("Erro ao autenticar. Verifique seus dados.");
            }
        });
    }
}

init();
