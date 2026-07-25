import { initAuthUI } from "../utils/auth-guard.js";
import { ServiceFactory } from "../factories/ServiceFactory.js";
import { LocationService } from "../utils/location.js";
import { Toast } from "../components/Toast.js";

const tableService = ServiceFactory.getService("table");

let streetResults = [];

function renderStreetResults(results) {
    const streetResultsEl = document.getElementById("street-results");
    if (!streetResultsEl) return;

    streetResults = results;

    if (results.length === 0) {
        streetResultsEl.classList.remove("autocomplete-show");
        streetResultsEl.innerHTML = "";
        return;
    }

    streetResultsEl.classList.add("autocomplete-show");
    streetResultsEl.innerHTML = results.map(res => `
        <div class="street-item" data-name="${res.display_name}">
            ${res.display_name}
        </div>
    `).join("");
}

async function init() {
    const authData = await initAuthUI(true, false);
    if (!authData) return;

    const { user, role } = authData;

    if (role !== "BAR") {
        Toast.warning("Apenas proprietários de bar podem criar mesas.");
        window.location.href = "/dashboard.html";
        return;
    }

    const form = document.getElementById("new-table-form");
    const addressInput = document.getElementById("address");
    const streetResultsEl = document.getElementById("street-results");
    const errorMessage = document.getElementById("error-message");
    const submitBtn = document.getElementById("submit-btn");

    if (addressInput) {
        let timeout;
        addressInput.addEventListener("input", (e) => {
            clearTimeout(timeout);
            const query = e.target.value;

            if (query.length < 3) {
                renderStreetResults([]);
                return;
            }

            timeout = setTimeout(async () => {
                try {
                    const results = await LocationService.searchStreets(user.city, query);
                    renderStreetResults(results);
                } catch (error) {
                    console.error("Search error:", error);
                }
            }, 500);
        });
    }

    if (streetResultsEl) {
        streetResultsEl.addEventListener("click", (e) => {
            const item = e.target.closest(".street-item");
            if (item && addressInput) {
                addressInput.value = item.dataset.name;
                renderStreetResults([]);
            }
        });
    }

    document.addEventListener("click", (e) => {
        if (!e.target.closest(".form-group-flex-3-relative")) {
            renderStreetResults([]);
        }
    });

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();

            const tableData = {
                name: form.querySelector("#name").value.trim(),
                description: form.querySelector("#description").value.trim(),
                address: form.querySelector("#address").value.trim(),
                addressNumber: form.querySelector("#addressNumber").value.trim(),
                date: form.querySelector("#date").value,
                time: form.querySelector("#time").value,
                maxParticipants: parseInt(form.querySelector("#maxParticipants").value, 10),
                level: form.querySelector("#level").value,
                price: form.querySelector("#price").value || 0,
                city: user.city,
                state: user.state
            };

            if (errorMessage) errorMessage.style.display = "none";

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "Criando...";
            }

            try {
                await tableService.createTable(user.uid, tableData);
                Toast.success("Mesa criada com sucesso!");
                window.location.href = "/dashboard.html";
            } catch (error) {
                console.error("Create table error:", error);
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = "Criar Mesa";
                }
                if (errorMessage) {
                    errorMessage.textContent = error.message || "Erro ao criar mesa.";
                    errorMessage.style.display = "block";
                }
                Toast.error("Erro ao criar mesa.");
            }
        });
    }
}

init();
