import { BaseComponent } from "./BaseComponent.js";
import { LocationService } from "../utils/location.js";

export class LocationSelector extends BaseComponent {
    constructor(props) {
        super(props);
        this.state = {
            states: [],
            cities: [],
            selectedState: props.selectedState || '',
            selectedCity: props.selectedCity || ''
        };
        this.loadStates();
    }

    async loadStates() {
        try {
            const states = await LocationService.getStates();
            this.setState({ states });
            if (this.state.selectedState) {
                await this.loadCities(this.state.selectedState);
            }
        } catch (error) {
            console.error("Error loading states:", error);
        }
    }

    async loadCities(uf) {
        try {
            const cities = await LocationService.getCities(uf);
            this.setState({ cities });
        } catch (error) {
            console.error("Error loading cities:", error);
        }
    }

    reset() {
        this.setState({
            selectedState: '',
            selectedCity: '',
            cities: []
        });
    }

    render() {
        const { states, cities, selectedState, selectedCity } = this.state;
        const required = this.props.required ? 'required' : '';
        const showAllOption = this.props.showAllOption !== false;

        const stateLabel = this.props.stateLabel || 'Estado';
        const cityLabel = this.props.cityLabel || 'Cidade';

        return `
            <div class="location-selector-container">
                <div class="form-group location-field">
                    <label>${stateLabel}</label>
                    <select id="state-dropdown" ${required}>
                        ${showAllOption ? '<option value="">Brasil (Todos)</option>' : '<option value="">Selecione...</option>'}
                        ${states.map(s => `<option value="${s.sigla}" ${selectedState === s.sigla ? 'selected' : ''}>${s.nome}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group location-field">
                    <label>${cityLabel}</label>
                    <select id="city-dropdown" ${required} ${!selectedState ? 'disabled' : ''}>
                        ${showAllOption ? '<option value="">Todas as Cidades</option>' : '<option value="">Selecione...</option>'}
                        ${cities.map(c => `<option value="${c.nome}" ${selectedCity === c.nome ? 'selected' : ''}>${c.nome}</option>`).join('')}
                    </select>
                </div>
            </div>
        `;
    }

    afterRender() {
        const stateDropdown = this.element.querySelector("#state-dropdown");
        const cityDropdown = this.element.querySelector("#city-dropdown");

        if (stateDropdown) {
            stateDropdown.addEventListener("change", async (e) => {
                const uf = e.target.value;
                this.state.selectedState = uf;
                this.state.selectedCity = '';
                
                if (this.props.onSelect) {
                    this.props.onSelect({ state: this.state.selectedState, city: this.state.selectedCity });
                }

                if (uf) {
                    await this.loadCities(uf);
                } else {
                    this.setState({ cities: [] });
                }
            });
        }

        if (cityDropdown) {
            cityDropdown.addEventListener("change", (e) => {
                const city = e.target.value;
                this.state.selectedCity = city;
                if (this.props.onSelect) {
                    this.props.onSelect({ state: this.state.selectedState, city: this.state.selectedCity });
                }
            });
        }
    }
}
