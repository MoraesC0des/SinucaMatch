import { BaseComponent } from "../components/BaseComponent.js";
import { ServiceFactory } from "../factories/ServiceFactory.js";
import { Router } from "../router.js";
import { Toast } from "../components/Toast.js";

export class LoginPage extends BaseComponent {
    constructor(props) {
        super(props);
        this.authService = ServiceFactory.getService("auth");
        this.state = { error: null, loading: false };
    }

    render() {
        return `
            <div class="auth-container">
                <div class="auth-card">
                    <div class="auth-header">
                        <a href="#/" class="logo auth-logo">
                            <i class="fas fa-circle-nodes"></i>
                            SinucaMatch
                        </a>
                        <p class="auth-subtitle">Sua próxima partida começa aqui.</p>
                    </div>

                    <h2 class="auth-title">Acessar Conta</h2>
                    
                    <form id="login-form">
                        <div class="form-group">
                            <label><i class="fas fa-envelope"></i> E-mail</label>
                            <input type="email" id="email" required placeholder="seu@email.com">
                        </div>
                        <div class="form-group">
                            <label><i class="fas fa-lock"></i> Senha</label>
                            <input type="password" id="password" required placeholder="Sua senha secreta">
                        </div>
                        
                        ${this.state.error ? `
                            <div class="auth-error">
                                <i class="fas fa-circle-exclamation"></i> ${this.state.error}
                            </div>
                        ` : ''}

                        <button type="submit" class="btn btn-primary btn-block btn-lg" ${this.state.loading ? 'disabled' : ''}>
                            ${this.state.loading ? '<i class="fas fa-spinner fa-spin"></i> Entrando...' : 'Entrar na Partida'}
                        </button>
                    </form>
                    
                    <p class="auth-footer">
                        Ainda não faz parte da comunidade? <br>
                        <a href="#/register" class="auth-footer-link">Cadastre-se grátis</a>
                    </p>
                </div>
            </div>
        `;
    }

    afterRender() {
        const form = this.element.querySelector("#login-form");
        if (form) {
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                const email = form.querySelector("#email").value;
                const password = form.querySelector("#password").value;

                this.setState({ loading: true, error: null });
                try {
                    await this.authService.login(email, password);
                    Toast.success("Login realizado com sucesso!");
                    Router.navigate("/");
                } catch (error) {
                    console.error("Login error:", error);
                    this.setState({ loading: false, error: "E-mail ou senha incorretos. Verifique seus dados." });
                    Toast.error("Erro ao autenticar. Verifique seus dados.");
                }
            });
        }
    }
}
