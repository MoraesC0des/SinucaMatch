import { BaseComponent } from "../components/BaseComponent.js";
import { ComponentFactory } from "../factories/ComponentFactory.js";
import { ServiceFactory } from "../factories/ServiceFactory.js";
import { Router } from "../router.js";
import { Toast } from "../components/Toast.js";

export class RegisterPage extends BaseComponent {
    constructor(props) {
        super(props);
        this.authService = ServiceFactory.getService("auth");
        
        const role = this.props.query?.role === 'BAR' ? 'BAR' : 'USER';
        
        this.state = { 
            role, 
            error: null, 
            loading: false,
            selectedState: '',
            selectedCity: ''
        };

        // Cria o componente LocationSelector filho
        this.locationSelector = ComponentFactory.create("location-selector", {
            showAllOption: false,
            required: true,
            stateLabel: "Estado",
            cityLabel: "Cidade",
            onSelect: ({ state, city }) => {
                this.state.selectedState = state;
                this.state.selectedCity = city;
            }
        });
    }

    render() {
        const isUser = this.state.role === 'USER';
        const isBar = this.state.role === 'BAR';

        return `
            <div class="auth-container auth-container-padding">
                <div class="auth-card auth-card-wide">
                    <div class="auth-header">
                        <a href="#/" class="logo auth-logo">
                            <i class="fas fa-circle-nodes"></i>
                            SinucaMatch
                        </a>
                        <p class="auth-subtitle">Crie sua conta e entre no jogo.</p>
                    </div>

                    <h2 class="auth-title">Cadastro</h2>
                    
                    <div class="role-selector">
                        <button class="btn role-btn ${isUser ? 'role-btn-active' : ''}" id="select-user">
                            <i class="fas fa-cue"></i> Jogador
                        </button>
                        <button class="btn role-btn ${isBar ? 'role-btn-active' : ''}" id="select-bar">
                            <i class="fas fa-store"></i> Dono de Bar
                        </button>
                    </div>

                    <form id="register-form">
                        <div class="form-group">
                            <label><i class="fas fa-user"></i> Nome ${isBar ? 'do Estabelecimento' : 'Completo'}</label>
                            <input type="text" id="name" required placeholder="Como você quer ser chamado?">
                        </div>
                        
                        <div class="form-row-2col">
                            <div class="form-group">
                                <label><i class="fas fa-envelope"></i> E-mail</label>
                                <input type="email" id="email" required placeholder="seu@email.com">
                            </div>
                            <div class="form-group">
                                <label><i class="fas fa-lock"></i> Senha</label>
                                <input type="password" id="password" required placeholder="Mín. 6 dígitos">
                            </div>
                        </div>

                        ${this.registerChild("location-picker", this.locationSelector)}

                        <div class="form-row-1col">
                             ${isUser ? `
                                <div class="form-group">
                                    <label><i class="fas fa-medal"></i> Nível de Jogo</label>
                                    <select id="level">
                                        <option value="Iniciante">Iniciante</option>
                                        <option value="Intermediário">Intermediário</option>
                                        <option value="Avançado">Avançado</option>
                                        <option value="Profissional">Profissional</option>
                                    </select>
                                </div>
                            ` : `
                                <div class="form-group">
                                    <label><i class="fas fa-phone"></i> WhatsApp</label>
                                    <input type="text" id="phone" placeholder="(00) 00000-0000">
                                </div>
                            `}
                        </div>
                        
                        ${this.state.error ? `
                            <div class="auth-error">
                                <i class="fas fa-circle-exclamation"></i> ${this.state.error}
                            </div>
                        ` : ''}

                        <button type="submit" class="btn btn-primary btn-block btn-lg register-submit-btn" ${this.state.loading ? 'disabled' : ''}>
                            ${this.state.loading ? '<i class="fas fa-spinner fa-spin"></i> Criando conta...' : 'Criar minha Conta'}
                        </button>
                    </form>
                    
                    <p class="auth-footer">
                        Já tem um lugar na mesa? <br>
                        <a href="#/login" class="auth-footer-link">Faça login agora</a>
                    </p>
                </div>
            </div>
        `;
    }

    afterRender() {
        const selectUser = this.element.querySelector("#select-user");
        const selectBar = this.element.querySelector("#select-bar");
        const form = this.element.querySelector("#register-form");

        if (selectUser) {
            selectUser.addEventListener("click", () => {
                this.setState({ role: 'USER' });
            });
        }
        if (selectBar) {
            selectBar.addEventListener("click", () => {
                this.setState({ role: 'BAR' });
            });
        }

        if (form) {
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                const email = form.querySelector("#email").value;
                const password = form.querySelector("#password").value;
                const name = form.querySelector("#name").value;
                
                const state = this.state.selectedState;
                const city = this.state.selectedCity;
                
                if (!state || !city) {
                    Toast.warning("Por favor, selecione Estado e Cidade.");
                    return;
                }

                const profileData = { name, state, city };
                if (this.state.role === 'USER') {
                    profileData.level = form.querySelector("#level").value;
                } else {
                    profileData.phone = form.querySelector("#phone").value;
                }

                this.setState({ loading: true, error: null });
                try {
                    if (this.state.role === 'USER') {
                        await this.authService.registerUser(email, password, profileData);
                    } else {
                        await this.authService.registerBar(email, password, profileData);
                    }
                    Toast.success("Conta criada com sucesso!");
                    Router.navigate("/dashboard");
                } catch (error) {
                    console.error("Register error:", error);
                    this.setState({ loading: false, error: "Erro ao criar conta. Tente novamente." });
                    Toast.error("Erro ao realizar cadastro.");
                }
            });
        }
    }
}
