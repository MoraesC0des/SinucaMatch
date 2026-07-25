export class Router {
    constructor(routes) {
        this.routes = routes;
        this.root = document.getElementById('app');
        this.currentPage = null;
        window.addEventListener('hashchange', () => this.handleRoute());
        this.handleRoute();
    }

    async handleRoute() {
        let fullPath = window.location.hash.slice(1) || '/';
        // Remove trailing slash if not root
        if (fullPath !== '/' && fullPath.endsWith('/')) {
            fullPath = fullPath.slice(0, -1);
        }

        const [path, queryString] = fullPath.split('?');
        const queryParams = Object.fromEntries(new URLSearchParams(queryString));
        
        let route = this.routes[path];
        let params = {};
        
        if (!route) {
            // Check for dynamic routes like /table/:id
            for (const key in this.routes) {
                if (key.includes(':')) {
                    const paramNames = (key.match(/:[^\s/]+/g) || []).map(n => n.slice(1));
                    const regexSource = '^' + key.replace(/:[^\s/]+/g, '([\\w-]+)') + '$';
                    const regex = new RegExp(regexSource);
                    const match = path.match(regex);
                    
                    if (match) {
                        route = this.routes[key];
                        paramNames.forEach((name, index) => {
                            params[name] = match[index + 1];
                        });
                        break;
                    }
                }
            }
        }

        if (!route) {
            console.warn(`Route not found: ${path}. Redirecting to home.`);
            route = this.routes['/'];
        }
        
        if (route) {
            // Check for route guards
            if (route.guard) {
                const canAccess = await route.guard();
                if (!canAccess) return; // Guard should handle the redirect
            }

            // Desmonta a página atual se ela existir
            if (this.currentPage) {
                this.currentPage.unmount();
            }

            const Page = route.component;
            const props = { ...(route.props || {}), params, query: queryParams };
            this.currentPage = new Page(props);
            
            // Clean root before mounting
            this.root.innerHTML = '';
            await this.currentPage.mount(this.root);
            
            window.scrollTo(0, 0);
        }
    }

    static navigate(path) {
        window.location.hash = path;
    }
}
