import { fetchChampionDetail, API_URLS } from './api.js';


const dom = {
    loader: document.getElementById('loadingSpinner'),
    content: document.getElementById('championDetail'),
    hero: document.getElementById('heroSection'),
    name: document.getElementById('charName'),
    title: document.getElementById('charTitle'),
    tags: document.getElementById('charTags'),
    lore: document.getElementById('charLore'),
    stats: document.getElementById('charStats'),
    abilityIcons: document.getElementById('abilityIcons'),
    spellName: document.getElementById('spellName'),
    spellDesc: document.getElementById('spellDesc')
};


const urlParams = new URLSearchParams(window.location.search);
const championId = urlParams.get('id');

async function initDetail() {
    if (!championId) {
        window.location.href = 'index.html'; // ID yoksa ana sayfaya at
        return;
    }

    const champion = await fetchChampionDetail(championId);

    if (!champion) {
        alert('Champion data could not be loaded.');
        return;
    }

    renderChampionDetails(champion);
    dom.loader.classList.add('hidden');
    dom.content.classList.remove('hidden');
}

function renderChampionDetails(char) {
  
    dom.hero.style.backgroundImage = `linear-gradient(to bottom, rgba(10,20,40,0.2), rgba(10,20,40,1)), url('${API_URLS.IMG_SPLASH(char.id)}')`;
    dom.name.textContent = char.name;
    dom.title.textContent = char.title;
    
  
    dom.tags.innerHTML = char.tags.map(tag => `<span class="role-badge">${tag}</span>`).join('');


    dom.lore.textContent = char.lore;

 
    dom.stats.innerHTML = `
        <li><span>Attack:</span> <div class="stat-bar"><div style="width:${char.info.attack * 10}%"></div></div></li>
        <li><span>Defense:</span> <div class="stat-bar"><div style="width:${char.info.defense * 10}%"></div></div></li>
        <li><span>Magic:</span> <div class="stat-bar"><div style="width:${char.info.magic * 10}%"></div></div></li>
        <li><span>Difficulty:</span> <div class="stat-bar"><div style="width:${char.info.difficulty * 10}%"></div></div></li>
    `;


    renderAbilities(char);
}

function renderAbilities(char) {
    let html = '';
    
    // Passive
    const passiveImg = API_URLS.IMG_PASSIVE(char.passive.image.full);
    html += `
        <div class="ability-icon active" data-type="passive">
            <img src="${passiveImg}" alt="Passive">
            <span class="key-bind">P</span>
        </div>
    `;

 
    const keys = ['Q', 'W', 'E', 'R'];
    char.spells.forEach((spell, index) => {
        html += `
            <div class="ability-icon" data-index="${index}">
                <img src="${API_URLS.IMG_SPELL(spell.id)}" alt="${spell.name}">
                <span class="key-bind">${keys[index]}</span>
            </div>
        `;
    });

    dom.abilityIcons.innerHTML = html;


    const icons = document.querySelectorAll('.ability-icon');
    

    updateAbilityDisplay(char.passive.name, char.passive.description);

    icons.forEach(icon => {
        icon.addEventListener('click', () => {
         
            icons.forEach(i => i.classList.remove('active'));
            icon.classList.add('active');

   
            if (icon.dataset.type === 'passive') {
                updateAbilityDisplay(char.passive.name, char.passive.description);
            } else {
                const spell = char.spells[icon.dataset.index];
                updateAbilityDisplay(spell.name, spell.description);
            }
        });
    });
}

function updateAbilityDisplay(name, desc) {
    dom.spellName.textContent = name;
    dom.spellDesc.innerHTML = desc; 
}

document.addEventListener('DOMContentLoaded', initDetail);