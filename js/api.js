/**
 * Data Source: Riot Games Data Dragon 
 */

const API_CONFIG = {
    VERSION: '14.2.1',
    BASE_URL: 'https://ddragon.leagueoflegends.com/cdn',
    LANG: 'en_US'
};

// Merkezi URL Yönetimi
export const API_URLS = {
    // Data Endpoints
    CHAMPIONS: `${API_CONFIG.BASE_URL}/${API_CONFIG.VERSION}/data/${API_CONFIG.LANG}/champion.json`,
    CHAMPION_DETAIL: (id) => `${API_CONFIG.BASE_URL}/${API_CONFIG.VERSION}/data/${API_CONFIG.LANG}/champion/${id}.json`,
    
    // Image Endpoints
    IMG_LOADING: (id) => `${API_CONFIG.BASE_URL}/img/champion/loading/${id}_0.jpg`, // Dikey kart resmi
    IMG_SQUARE: (id) => `${API_CONFIG.BASE_URL}/${API_CONFIG.VERSION}/img/champion/${id}.png`, // Kare ikon
    IMG_SPLASH: (id) => `${API_CONFIG.BASE_URL}/img/champion/splash/${id}_0.jpg`, // Tam ekran detay resmi
    IMG_PASSIVE: (filename) => `${API_CONFIG.BASE_URL}/${API_CONFIG.VERSION}/img/passive/${filename}`,
    IMG_SPELL: (spellId) => `${API_CONFIG.BASE_URL}/${API_CONFIG.VERSION}/img/spell/${spellId}.png`
};

/**
 * Tüm şampiyonların özet listesini çeker.
 * LocalStorage kullanarak önbellekleme yapar.
 */
export async function fetchChampions() {
    const CACHE_KEY = `lol_champions_${API_CONFIG.VERSION}`;
    
    // 1. Önbellek kontrolü
    const cachedData = localStorage.getItem(CACHE_KEY);
    if (cachedData) {
        return JSON.parse(cachedData);
    }

    // 2. API'den veri çekme
    try {
        const response = await fetch(API_URLS.CHAMPIONS);
        if (!response.ok) throw new Error(`API Error: ${response.status}`);

        const data = await response.json();
        
        // 3. Veriyi önbelleğe alma
        localStorage.setItem(CACHE_KEY, JSON.stringify(data.data));
        
        return data.data;
    } catch (error) {
        console.error('Failed to fetch champion list:', error);
        throw error;
    }
}

/**
 * Tek bir şampiyonun detaylı verilerini çeker.
 * Detay verileri çok büyük olduğu için genellikle cache'lenmez, anlık çekilir.
 */
export async function fetchChampionDetail(id) {
    try {
        const response = await fetch(API_URLS.CHAMPION_DETAIL(id));
        if (!response.ok) throw new Error(`Detail API Error: ${response.status}`);
        
        const data = await response.json();
        // Data Dragon yapısı: { data: { "Aatrox": { ... } } }
        return data.data[id];
    } catch (error) {
        console.error(`Failed to fetch details for ${id}:`, error);
        return null;
    }
}