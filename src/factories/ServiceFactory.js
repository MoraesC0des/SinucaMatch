import { RepositoryFactory } from "./RepositoryFactory.js";
import { AuthService } from "../services/AuthService.js";
import { TableService } from "../services/TableService.js";
import { ReservationService } from "../services/ReservationService.js";

export class ServiceFactory {
    static #instances = new Map();

    static getService(type) {
        if (!this.#instances.has(type)) {
            let instance;
            switch (type) {
                case "auth":
                    instance = new AuthService(
                        RepositoryFactory.getRepository("user"),
                        RepositoryFactory.getRepository("bar")
                    );
                    break;
                case "table":
                    instance = new TableService(
                        RepositoryFactory.getRepository("table"),
                        RepositoryFactory.getRepository("reservation")
                    );
                    break;
                case "reservation":
                    instance = new ReservationService(
                        RepositoryFactory.getRepository("reservation"),
                        RepositoryFactory.getRepository("table")
                    );
                    break;
                default:
                    throw new Error(`Unknown service type: ${type}`);
            }
            this.#instances.set(type, instance);
        }
        return this.#instances.get(type);
    }
}
