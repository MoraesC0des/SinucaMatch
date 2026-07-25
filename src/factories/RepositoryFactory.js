import { 
    UserRepository, 
    BarRepository, 
    TableRepository, 
    ReservationRepository 
} from "../repositories/SpecificRepositories.js";

export class RepositoryFactory {
    static #instances = new Map();

    static getRepository(type) {
        if (!this.#instances.has(type)) {
            let instance;
            switch (type) {
                case "user": instance = new UserRepository(); break;
                case "bar": instance = new BarRepository(); break;
                case "table": instance = new TableRepository(); break;
                case "reservation": instance = new ReservationRepository(); break;
                default: throw new Error(`Unknown repository type: ${type}`);
            }
            this.#instances.set(type, instance);
        }
        return this.#instances.get(type);
    }
}
