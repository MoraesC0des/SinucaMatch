import { Navbar } from "../components/Navbar.js";
import { TableCard } from "../components/TableCard.js";
import { LocationSelector } from "../components/LocationSelector.js";
import { Toast } from "../components/Toast.js";

export class ComponentFactory {
    static create(type, props = {}) {
        switch (type) {
            case "navbar":
                return new Navbar(props);
            case "table-card":
                return new TableCard(props);
            case "location-selector":
                return new LocationSelector(props);
            case "toast":
                return new Toast(props);
            default:
                throw new Error(`Unknown component type: ${type}`);
        }
    }
}
