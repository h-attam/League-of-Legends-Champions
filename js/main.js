import { fetchChampions, API_URLS } from './api.js';


const elements = {
    grid: document.getElementById('championGrid'),
    loader: document.getElementById('loadingSpinner'),
    error: document.getElementById('errorMessage'),
    searchInput: document.getElementById('searchInput'),
    roleFilter: document.getElementById('roleFilter')
};


let allChampions = []; // Tüm şampiyon verisini tutar


async function initApp() {
    try {
        toggleLoader(true);
        
        // Veriyi API.js üzerinden çek
        const championsData = await fetchChampions();
        
        // Objeyi array'e çevir (Filter işlemleri için daha kolay)
        allChampions = Object.values(championsData);
        
        // İlk render
        renderChampions(allChampions);
        
        toggleLoader(false);
    } catch (error) {
        toggleLoader(false);
        showError();
    }
}


function renderChampions(champions) {
    elements.grid.innerHTML = ''; // Grid'i temizle

    if (champions.length === 0) {
        elements.grid.innerHTML = '<p class="no-results">No champions found in the void.</p>';
        return;
    }
    
    const fragment = document.createDocumentFragment();
    
    champions.forEach(champion => {
        const card = createChampionCard(champion);
        fragment.appendChild(card);
    });
    
    elements.grid.appendChild(fragment);
}

function createChampionCard(champion) {
    const card = document.createElement('article');
    card.className = 'champion-card';
    // Erişilebilirlik ve SEO için ID
    card.setAttribute('data-id', champion.id);
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');

    // Görsel URL'ini API modülünden al (Kare ikon yerine Loading kartı daha şık durur)
    const imgUrl = API_URLS.IMG_LOADING(champion.id);

    card.innerHTML = `
        <div class="champion-card__image-wrapper">
            <img src="${imgUrl}" 
                 alt="${champion.name}" 
                 class="champion-card__image" 
                 loading="lazy">
            <div class="champion-card__overlay"></div>
        </div>
        <div class="champion-card__info">
            <h2 class="champion-card__name">${champion.name}</h2>
            <p class="champion-card__title">${champion.title}</p>
            <div class="champion-card__roles">
                ${champion.tags.map(tag => `<span class="role-icon">${tag}</span>`).join('')}
            </div>
        </div>
    `;
    
    // --- CLICK EVENT: Detay Sayfasına Yönlendirme ---
    card.addEventListener('click', () => {
        // URL parametresi olarak ID gönderiyoruz
        window.location.href = `detail.html?id=${champion.id}`;
    });

    // Klavye erişilebilirliği (Enter tuşu)
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            window.location.href = `detail.html?id=${champion.id}`;
        }
    });

    return card;
}


function handleFilters() {
    const searchTerm = elements.searchInput.value.toLowerCase();
    const selectedRole = elements.roleFilter.value;

    const filtered = allChampions.filter(champ => {
        // 1. İsim veya Başlık araması
        const matchesSearch = champ.name.toLowerCase().includes(searchTerm) || 
                              champ.title.toLowerCase().includes(searchTerm);
        
        // 2. Rol filtresi (API'de tags array'i içinde örn: ["Fighter", "Tank"])
        const matchesRole = selectedRole === 'all' || champ.tags.includes(selectedRole);

        return matchesSearch && matchesRole;
    });

    renderChampions(filtered);
}

// Debounce (Performans için arama gecikmesi)
let debounceTimer;
elements.searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(handleFilters, 300);
});

// Rol filtresi değiştiğinde anında çalış
elements.roleFilter.addEventListener('change', handleFilters);


function toggleLoader(show) {
    if (show) {
        elements.loader.classList.remove('hidden');
        elements.grid.classList.add('hidden');
    } else {
        elements.loader.classList.add('hidden');
        elements.grid.classList.remove('hidden');
    }
}

function showError() {
    elements.error.classList.remove('hidden');
    elements.loader.classList.add('hidden');
}

// Uygulamayı Başlat
document.addEventListener('DOMContentLoaded', initApp);