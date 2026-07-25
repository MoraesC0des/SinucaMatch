import { initAuthUI } from "../utils/auth-guard.js";
import { ServiceFactory } from "../factories/ServiceFactory.js";
import { LocationService } from "../utils/location.js";
import { Toast } from "../components/Toast.js";

const authService = ServiceFactory.getService("auth");

// Ler papel da URL caso venha de links (?role=BAR)
const urlParams = new URLSearchParams(window.location.search);
let currentRole = urlParams.get('role') === 'BAR' ? 'BAR' : 'USER';

async function init() {
    await initAuthUI(false, true);

    const form = document.getElementById("register-form");
    const selectUserBtn = document.getElementById("select-user");
    const selectBarBtn = document.getElementById("select-bar");
    
    const nameLabel = document.getElementById("name-label");
    const playerFields = document.getElementById("player-fields");
    const barFields = document.getElementById("bar-fields");
    
    const stateSelect = document.getElementById("state-select");
    const citySelect = document.getElementById("city-select");
    
    const errorContainer = document.getElementById("error-container");
    const errorMessage = document.getElementById("error-message");
    const submitBtn = document.getElementById("submit-btn");

    // Configuração inicial do papel
    setRole(currentRole);

    // Carregar os Estados do IBGE
    try {
        const states = await LocationService.getStates();
        states.forEach(s => {
            const opt = document.createElement("option");
            opt.value = s.sigla;
            opt.textContent = s.nome;
            stateSelect.appendChild(opt);
        });
    } catch (e) {
        console.error("Erro ao carregar estados:", e);
        Toast.error("Erro ao conectar ao serviço de cidades.");
    }

    // Toggle do papel (Dono de Bar / Jogador)
    if (selectUserBtn && selectBarBtn) {
        selectUserBtn.addEventListener("click", (e) => {
            e.preventDefault();
            setRole("USER");
        });
        selectBarBtn.addEventListener("click", (e) => {
            e.preventDefault();
            setRole("BAR");
        });
    }

    // Carregar Cidades quando Estado muda
    if (stateSelect) {
        stateSelect.addEventListener("change", async (e) => {
            const uf = e.target.value;
            citySelect.innerHTML = '<option value="">Selecione...</option>';
            
            if (uf) {
                citySelect.disabled = true;
                try {
                    const cities = await LocationService.getCities(uf);
                    cities.forEach(c => {
                        const opt = document.createElement("option");
                        opt.value = c.nome;
                        opt.textContent = c.nome;
                        citySelect.appendChild(opt);
                    });
                    citySelect.disabled = false;
                } catch (err) {
                    console.error(err);
                    Toast.error("Erro ao buscar cidades.");
                }
            } else {
                citySelect.disabled = true;
            }
        });
    }

    // Formulário de Cadastro
    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            
            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;
            const name = document.getElementById("name").value.trim();
            const state = stateSelect.value;
            const city = citySelect.value;

            if (!state || !city) {
                Toast.warning("Por favor, selecione seu Estado e Cidade.");
                return;
            }

            if (errorContainer) errorContainer.style.display = "none";
            
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Criando conta...';
            }

            const profileData = { name, state, city };
            if (currentRole === 'USER') {
                profileData.level = document.getElementById("level").value;
            } else {
                profileData.phone = document.getElementById("phone").value.trim();
            }

            try {
                if (currentRole === 'USER') {
                    await authService.registerUser(email, password, profileData);
                } else {
                    await authService.registerBar(email, password, profileData);
                }
                Toast.success("Cadastro realizado com sucesso!");
                window.location.href = "/dashboard.html";
            } catch (err) {
                console.error("Register error:", err);
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Criar minha Conta';
                }

                if (errorMessage && errorContainer) {
                    errorMessage.textContent = "Erro ao criar conta. Verifique os dados ou tente outro e-mail.";
                    errorContainer.style.display = "flex";
                }
                Toast.error("Erro ao realizar cadastro.");
            }
        });
    }

    function setRole(role) {
        currentRole = role;
        if (role === 'USER') {
            selectUserBtn.classList.add("role-btn-active");
            selectBarBtn.classList.remove("role-btn-active");
            playerFields.style.display = "block";
            barFields.style.display = "none";
            nameLabel.innerHTML = '<i class="fas fa-user"></i> Nome Completo';
            document.getElementById("phone").required = false;
        } else {
            selectBarBtn.classList.add("role-btn-active");
            selectUserBtn.classList.remove("role-btn-active");
            playerFields.style.display = "none";
            barFields.style.display = "block";
            nameLabel.innerHTML = '<i class="fas fa-store"></i> Nome do Estabelecimento';
            document.getElementById("phone").required = true;
        }
    }
}

init();
