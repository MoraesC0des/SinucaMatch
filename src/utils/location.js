export const LocationService = {
    async getStates() {
        const response = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome');
        return await response.json();
    },

    async getCities(uf) {
        if (!uf) return [];
        const response = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios?orderBy=nome`);
        return await response.json();
    },

    async searchStreets(city, query) {
        if (!query || query.length < 3) return [];
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ', ' + city)}&addressdetails=1&limit=5`;
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'SinucaMatch'
            }
        });
        return await response.json();
    }
};
