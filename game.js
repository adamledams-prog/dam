// Éléments DOM
const welcomeScreen = document.getElementById('welcomeScreen');
const gameContainer = document.getElementById('gameContainer');
const difficultyButtons = document.querySelectorAll('.difficulty-button');
const helpButton = document.getElementById('helpButton');
const helpModal = document.getElementById('helpModal');
const closeButton = document.getElementById('closeButton');
const avatarButton = document.getElementById('avatarButton');
const avatarModal = document.getElementById('avatarModal');
const closeAvatarButton = document.getElementById('closeAvatarButton');
const modeButton = document.getElementById('modeButton');
const modeModal = document.getElementById('modeModal');
const closeModeButton = document.getElementById('closeModeButton');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Gestion du bouton d'aide
helpButton.addEventListener('click', () => {
    helpModal.style.display = 'flex';
    
    // Jouer les sons avec délai pour chaque section
    setTimeout(() => playPopSound(), 200);
    setTimeout(() => playPopSound(), 600);
    setTimeout(() => playPopSound(), 1000);
});

// Fonction pour jouer un son de "pop"
function playPopSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(300, audioContext.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.15);
}

closeButton.addEventListener('click', () => {
    helpModal.style.display = 'none';
});

helpModal.addEventListener('click', (e) => {
    if (e.target === helpModal) {
        helpModal.style.display = 'none';
    }
});

// Gestion du modal avatar
let equipButton, skinCards, selectedSkinNameDisplay;
let tempSelectedSkin = 'classic';

// Initialiser après le chargement du DOM
window.addEventListener('DOMContentLoaded', () => {
    equipButton = document.getElementById('equipButton');
    skinCards = document.querySelectorAll('.skin-card');
    selectedSkinNameDisplay = document.getElementById('selectedSkinName');
    
    // Initialiser tempSelectedSkin avec la valeur actuelle
    tempSelectedSkin = selectedSkin;
    
    // Équiper le skin sélectionné
    if (equipButton) {
        equipButton.addEventListener('click', () => {
            // Vérifier que le skin est déverrouillé
            if (unlockedSkins.includes(tempSelectedSkin)) {
                selectedSkin = tempSelectedSkin;
                localStorage.setItem('damsSelectedSkin', selectedSkin);
                updateSkinSelection();
                avatarModal.style.display = 'none';
                playPopSound();
                console.log('Skin équipé:', selectedSkin);
            } else {
                playErrorSound();
            }
        });
    }
    
    // Vérifier si on vient de la page modes
    const selectedMode = sessionStorage.getItem('selectedMode');
    if (selectedMode === 'special') {
        const difficulty = sessionStorage.getItem('difficulty');
        const speed = parseFloat(sessionStorage.getItem('speed'));
        const isDanger = sessionStorage.getItem('dangerMode') === 'true';
        const isUltraBoost = sessionStorage.getItem('ultraBoostMode') === 'true';
        const isHardcore2 = sessionStorage.getItem('hardcore2Mode') === 'true';
        
        sessionStorage.removeItem('selectedMode');
        sessionStorage.removeItem('difficulty');
        sessionStorage.removeItem('speed');
        sessionStorage.removeItem('dangerMode');
        sessionStorage.removeItem('ultraBoostMode');
        sessionStorage.removeItem('hardcore2Mode');
        
        // Réinitialiser les modes puis les activer si nécessaire
        dangerMode = isDanger;
        ultraBoostMode = isUltraBoost;
        hardcore2Mode = isHardcore2;
        isSpecialMode = true; // Marquer comme mode spécial (pas de récompenses)
        
        // Lancer le jeu avec la bonne vitesse et difficulté
        if (isHardcore2) {
            // Hardcore 2.0 utilise toujours la vitesse 6 comme Hardcore
            startGame(6, difficulty, false, true);
        } else {
            startGame(speed, difficulty, false, false);
        }
        return;
    }
    // Afficher les pièces
    updateCoinsDisplay();
    
    // Afficher les trophées
    updateTrophiesDisplay();
    
    // Mettre à jour l'état du bouton avatar
    updateAvatarButtonState();
    
    // Vérifier le mode mystère
    checkMysteryMode();
    
    // Vérifier les difficultés déverrouillées
    checkLockedDifficulties();
    
    // Vérifier les skins déverrouillés
    checkLockedSkins();
    
    // Initialiser l'affichage
    updateSkinSelection();
    
    // Sélectionner un skin
    skinCards.forEach(card => {
        card.addEventListener('click', () => {
            const skinName = card.getAttribute('data-skin');
            const coinCost = parseInt(card.getAttribute('data-coin-cost'));
            const isLocked = card.classList.contains('locked');
            
            // Si le skin est verrouillé, tenter de le débloquer avec des pièces
            if (isLocked && coinCost) {
                if (unlockSkin(skinName, coinCost)) {
                    // Anim success
                    card.style.animation = 'pulse 0.5s ease-in-out';
                    setTimeout(() => {
                        card.style.animation = '';
                        // Sélectionner automatiquement après achat
                        tempSelectedSkin = skinName;
                        updateSkinSelection();
                    }, 500);
                } else {
                    // Pas assez de trophées
                    card.style.animation = 'shake 0.5s ease-in-out';
                    setTimeout(() => {
                        card.style.animation = '';
                    }, 500);
                    playErrorSound();
                }
            } else if (!isLocked) {
                // Si déverrouillé, sélectionner
                tempSelectedSkin = skinName;
                updateSkinSelection();
                console.log('Skin sélectionné:', tempSelectedSkin);
            }
        });
    });
});

// Ouvrir le modal avatar
avatarButton.addEventListener('click', () => {
    // Vérifier si le joueur a au moins 5 trophées
    if (trophies < 5) {
        // Animation d'erreur et son
        avatarButton.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            avatarButton.style.animation = '';
        }, 500);
        playErrorSound();
        return;
    }
    
    avatarModal.style.display = 'flex';
    tempSelectedSkin = selectedSkin;
    updateSkinSelection();
    playPopSound();
});

// Bouton boutique
const shopButton = document.getElementById('shopButton');
if (shopButton) {
    shopButton.addEventListener('click', () => {
        window.location.href = 'boutique.html';
    });
}

// Fermer le modal avatar
closeAvatarButton.addEventListener('click', () => {
    avatarModal.style.display = 'none';
});

avatarModal.addEventListener('click', (e) => {
    if (e.target === avatarModal) {
        avatarModal.style.display = 'none';
    }
});

// Gestion du modal modes
modeButton.addEventListener('click', () => {
    window.location.href = 'modes.html';
});

closeModeButton.addEventListener('click', () => {
    modeModal.style.display = 'none';
});

modeModal.addEventListener('click', (e) => {
    if (e.target === modeModal) {
        modeModal.style.display = 'none';
    }
});

// Gestion du clic sur la carte du mode mystère
window.addEventListener('DOMContentLoaded', () => {
    const mysteryModeCard = document.getElementById('mysteryModeCard');
    if (mysteryModeCard) {
        mysteryModeCard.addEventListener('click', () => {
            if (trophies >= 30) {
                modeModal.style.display = 'none';
                welcomeScreen.style.display = 'none';
                gameContainer.style.display = 'flex';
                startGame(7, '❓ MODE .... ❓', false);
            } else {
                // Animation d'erreur et son
                mysteryModeCard.style.animation = 'shake 0.5s ease-in-out';
                setTimeout(() => {
                    mysteryModeCard.style.animation = '';
                }, 500);
                playErrorSound();
            }
        });
    }
});

// Mettre à jour l'affichage des pièces
function updateCoinsDisplay() {
    const coinCountElement = document.getElementById('coinCount');
    if (coinCountElement) {
        coinCountElement.textContent = coins;
        // Animation de gain
        coinCountElement.style.transform = 'scale(1.2)';
        setTimeout(() => {
            coinCountElement.style.transform = 'scale(1)';
        }, 200);
    }
}

// Mettre à jour l'affichage des trophées
function updateTrophiesDisplay() {
    const trophyCountElement = document.getElementById('trophyCount');
    if (trophyCountElement) {
        trophyCountElement.textContent = trophies;
        // Animation de gain
        trophyCountElement.style.transform = 'scale(1.2)';
        setTimeout(() => {
            trophyCountElement.style.transform = 'scale(1)';
        }, 200);
    }
    
    // Mettre à jour l'apparence du bouton avatar
    updateAvatarButtonState();
    
    // Afficher le mode mystère si 20+ trophées
    checkMysteryMode();
}

// Vérifier et afficher le mode mystère
function checkMysteryMode() {
    const mysteryModeCard = document.getElementById('mysteryModeCard');
    if (mysteryModeCard) {
        mysteryModeCard.style.display = 'block';
        
        if (trophies < 30) {
            mysteryModeCard.style.opacity = '0.5';
            mysteryModeCard.style.cursor = 'not-allowed';
            mysteryModeCard.title = 'Nécessite 30 trophées pour débloquer';
        } else {
            mysteryModeCard.style.opacity = '1';
            mysteryModeCard.style.cursor = 'pointer';
            mysteryModeCard.title = 'Cliquez pour jouer';
        }
    }
}

// Mettre à jour l'apparence du bouton avatar selon les trophées
function updateAvatarButtonState() {
    if (trophies < 5) {
        avatarButton.style.opacity = '0.5';
        avatarButton.style.cursor = 'not-allowed';
        avatarButton.title = 'Nécessite 5 trophées pour débloquer';
    } else {
        avatarButton.style.opacity = '1';
        avatarButton.style.cursor = 'pointer';
        avatarButton.title = 'Choisir votre avatar';
    }
}

// Ajouter des trophées
function addTrophies(amount) {
    trophies += amount;
    localStorage.setItem('damsTrophies', trophies);
    updateTrophiesDisplay();
    
    // Effet sonore
    playTrophySound();
}

// Son de trophée
function playTrophySound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1000, audioContext.currentTime + 0.1);
    oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.2);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
}

// Ajouter des pièces
function addCoins(amount) {
    coins += amount;
    localStorage.setItem('damsCoins', coins);
    updateCoinsDisplay();
    
    // Effet sonore
    playCoinSound();
}

// Son de pièce
function playCoinSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
}

// Son d'erreur
function playErrorSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.2);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
}

// Calculer les pièces gagnées selon le score et la difficulté
function calculateCoinsEarned(finalScore, difficulty) {
    // Pas de pièces en mode mystère
    if (difficulty === 'Mode ....') {
        return 0;
    }
    
    let coinsEarned = 0;
    
    if (difficulty === 'Facile') {
        if (finalScore >= 20) {
            coinsEarned = 2; // Seulement 2 pièces pour 20+ points
        } else if (finalScore >= 10) {
            coinsEarned = 1; // 1 pièce pour 10-19 points
        }
    } else if (difficulty === 'Moyen') {
        if (finalScore >= 20) {
            coinsEarned = 4; // Seulement 4 pièces pour 20+ points
        } else if (finalScore >= 10) {
            coinsEarned = 2; // 2 pièces pour 10-19 points
        }
    } else if (difficulty === 'Difficile') {
        if (finalScore >= 20) {
            coinsEarned = 6; // Seulement 6 pièces pour 20+ points
        } else if (finalScore >= 10) {
            coinsEarned = 3; // 3 pièces pour 10-19 points
        }
    } else if (difficulty === 'Impossible') {
        if (finalScore >= 20) {
            coinsEarned = 8; // Seulement 8 pièces pour 20+ points
        } else if (finalScore >= 10) {
            coinsEarned = 4; // 4 pièces pour 10-19 points
        }
    } else if (difficulty === '💀 HARDCORE 💀' || difficulty === 'Hardcore') {
        if (finalScore >= 20) {
            coinsEarned = 8; // Seulement 8 pièces pour 20+ points
        } else if (finalScore >= 10) {
            coinsEarned = 4; // 4 pièces pour 10-19 points
        }
    }
    
    return coinsEarned;
}

// Calculer les trophées gagnés selon le score et la difficulté
function calculateTrophiesEarned(finalScore, difficulty) {
    // Pas de trophées en mode mystère
    if (difficulty === 'Mode ....') {
        return 0;
    }
    
    let trophiesEarned = 0;
    
    if (finalScore >= 10) {
        if (difficulty === 'Facile') {
            trophiesEarned = 1;
        } else if (difficulty === 'Moyen') {
            trophiesEarned = 2;
        } else if (difficulty === 'Difficile') {
            trophiesEarned = 3;
        } else if (difficulty === 'Impossible') {
            trophiesEarned = 4;
        } else if (difficulty === '💀 HARDCORE 💀' || difficulty === 'Hardcore') {
            trophiesEarned = 5;
        }
    }
    
    return trophiesEarned;
}

// Mettre à jour l'affichage de la sélection
function updateSkinSelection() {
    if (!skinCards || skinCards.length === 0) return;
    
    skinCards.forEach(card => {
        card.classList.remove('active');
        const badge = card.querySelector('.equipped-badge');
        if (badge) badge.remove();
        
        if (card.getAttribute('data-skin') === tempSelectedSkin) {
            card.classList.add('active');
        }
        
        if (card.getAttribute('data-skin') === selectedSkin) {
            const newBadge = document.createElement('span');
            newBadge.className = 'equipped-badge';
            newBadge.textContent = '✓ Équipé';
            card.appendChild(newBadge);
        }
    });
    
    // Mettre à jour le nom affiché
    if (selectedSkinNameDisplay) {
        const skinNames = {
            'classic': 'Classique',
            'fire': 'Feu',
            'ice': 'Glace',
            'gold': 'Or',
            'rainbow': 'Arc-en-ciel',
            'shadow': 'Ombre',
            'electric': 'Électrique',
            'toxic': 'Toxique',
            'crystal': 'Cristal',
            'blood': 'Sang',
            'ocean': 'Océan',
            'lava': 'Lave'
        };
        
        selectedSkinNameDisplay.textContent = skinNames[tempSelectedSkin] || 'Classique';
    }
}

// Variables du jeu
let player = {
    x: 100,
    y: 0,
    width: 30,
    height: 30,
    speed: 5,
    gravity: 1,
    isOnGround: true,
    color: '#00ff00',
    trail: [] // Traînée du joueur
};

let obstacles = [];
let particles = []; // Particules d'effet
let powerUps = []; // Power-ups à collecter
let score = 0;
let gameSpeed = 3;
let baseGameSpeed = 3; // Vitesse de base choisie (ne change pas)
let difficultyName = ''; // Nom de la difficulté
let gameRunning = false;
let gameEnded = false; // Si le jeu est terminé (pour afficher l'écran de game over)
let gravityDirection = 1; // 1 = bas, -1 = haut
let worldRotation = 0; // Rotation du monde en degrés
let bgOffset = 0; // Défilement du fond
let lavaHeight = 0; // Hauteur de la lave
let lavaActive = false; // Si la lave est active
let gamePaused = false; // Si le jeu est en pause
let pauseMessage = ''; // Message de pause
let frozenTime = 0; // Temps de gel après le message
let shieldActive = false; // Si le bouclier est actif
let shieldTime = 0; // Temps restant du bouclier
let hammerActive = false; // Si le marteau est actif
let hammerRadius = 0; // Rayon de destruction du marteau
let slowMoActive = false; // Si le ralentissement du temps est actif
let slowMoTime = 0; // Temps restant du ralentissement
let ghostActive = false; // Si le mode fantôme est actif
let ghostTime = 0; // Temps restant du fantôme
let bombs = []; // Bombes actives
let hardcoreMode = false; // Mode Hardcore activé
let hardcore2Mode = false; // Mode Hardcore 2.0 activé
let selectedSkin = localStorage.getItem('damsSelectedSkin') || 'classic'; // Skin sélectionné
let dangerCircles = []; // Cercles rouges du mode danger
let dangerMode = false; // Mode danger activé
let ultraBoostMode = false; // Mode ultra boost activé
let isSpecialMode = false; // Si le jeu vient de modes.html (pas de récompenses)
let deathCount = 0; // Nombre de morts en mode normal
let rainbowHue = 0; // Pour l'effet arc-en-ciel
let coins = parseInt(localStorage.getItem('damsCoins')) || 0; // Pièces du joueur
let trophies = parseInt(localStorage.getItem('damsTrophies')) || 0; // Trophées du joueur
let unlockedDifficulties = JSON.parse(localStorage.getItem('damsUnlocked')) || ['Facile', 'Moyen']; // Difficultés déverrouillées
let unlockedSkins = JSON.parse(localStorage.getItem('damsSkins')) || ['classic']; // Skins déverrouillés

// Fonction pour obtenir la couleur selon le skin
function getPlayerColor() {
    switch(selectedSkin) {
        case 'classic':
            return '#00ff00';
        case 'fire':
            return '#ff4500';
        case 'ice':
            return '#00ffff';
        case 'gold':
            return '#ffd700';
        case 'rainbow':
            rainbowHue = (rainbowHue + 2) % 360;
            return `hsl(${rainbowHue}, 100%, 50%)`;
        case 'shadow':
            return '#2c2c2c';
        case 'electric':
            return '#ffff00';
        case 'toxic':
            return '#7fff00';
        case 'crystal':
            rainbowHue = (rainbowHue + 3) % 360;
            return `hsl(${(rainbowHue + 180) % 360}, 100%, 50%)`;
        case 'blood':
            return '#8b0000';
        case 'ocean':
            return '#1e90ff';
        case 'lava':
            return '#ff6600';
        default:
            return '#00ff00';
    }
}

// Vérifier les difficultés verrouillées
function checkLockedDifficulties() {
    const hardButton = document.getElementById('hardButton');
    const impossibleButton = document.getElementById('impossibleButton');
    const hardcoreButton = document.getElementById('hardcoreButton');
    
    if (hardButton) {
        const isUnlocked = unlockedDifficulties.includes('Difficile');
        const lockSpan = hardButton.querySelector('.button-lock');
        const textSpan = hardButton.querySelector('.button-text');
        
        if (isUnlocked) {
            hardButton.classList.remove('locked');
            if (lockSpan) lockSpan.style.display = 'none';
            if (textSpan) textSpan.textContent = 'Difficile';
        } else {
            hardButton.classList.add('locked');
            if (lockSpan) lockSpan.style.display = 'inline';
        }
    }
    
    if (impossibleButton) {
        const isUnlocked = unlockedDifficulties.includes('Impossible');
        const lockSpan = impossibleButton.querySelector('.button-lock');
        const textSpan = impossibleButton.querySelector('.button-text');
        
        if (isUnlocked) {
            impossibleButton.classList.remove('locked');
            if (lockSpan) lockSpan.style.display = 'none';
            if (textSpan) textSpan.textContent = 'Impossible';
        } else {
            impossibleButton.classList.add('locked');
            if (lockSpan) lockSpan.style.display = 'inline';
        }
    }
    
    if (hardcoreButton) {
        const isUnlocked = unlockedDifficulties.includes('Hardcore');
        const lockSpan = hardcoreButton.querySelector('.button-lock');
        const textSpan = hardcoreButton.querySelector('.button-text');
        
        if (isUnlocked) {
            hardcoreButton.classList.remove('locked');
            if (lockSpan) lockSpan.style.display = 'none';
            if (textSpan) textSpan.textContent = '💀 HARDCORE 💀';
        } else {
            hardcoreButton.classList.add('locked');
            if (lockSpan) lockSpan.style.display = 'inline';
        }
    }
    
    const hardcore2Button = document.getElementById('hardcore2Button');
    if (hardcore2Button) {
        const isUnlocked = unlockedDifficulties.includes('Hardcore2');
        const lockSpan = hardcore2Button.querySelector('.button-lock');
        const textSpan = hardcore2Button.querySelector('.button-text');
        
        if (isUnlocked) {
            hardcore2Button.classList.remove('locked');
            if (lockSpan) lockSpan.style.display = 'none';
            if (textSpan) textSpan.textContent = '💀💀 HARDCORE 2.0 💀💀';
        } else {
            hardcore2Button.classList.add('locked');
            if (lockSpan) lockSpan.style.display = 'inline';
        }
    }
}

// Vérifier les skins verrouillés
function checkLockedSkins() {
    if (!skinCards || skinCards.length === 0) return;
    
    skinCards.forEach(card => {
        const skinName = card.getAttribute('data-skin');
        const coinCost = parseInt(card.getAttribute('data-coin-cost'));
        const lockSpan = card.querySelector('.skin-lock');
        const skinPreview = card.querySelector('.skin-preview');
        const isUnlocked = unlockedSkins.includes(skinName);
        
        // Vérifier si le joueur a assez de pièces ET si le skin est débloqué
        if (coinCost && !isUnlocked) {
            card.classList.add('locked');
            // Rendre le logo visible et permettre les clics
            if (skinPreview) skinPreview.style.visibility = 'visible';
            card.style.pointerEvents = 'auto';
            card.style.opacity = '0.6';
            if (lockSpan) lockSpan.style.display = 'block';
        } else {
            card.classList.remove('locked');
            // Rendre le logo visible et activer les clics
            if (skinPreview) skinPreview.style.visibility = 'visible';
            card.style.pointerEvents = 'auto';
            card.style.opacity = '1';
            if (lockSpan) lockSpan.style.display = 'none';
        }
    });
}

// Débloquer un skin avec des pièces
function unlockSkin(skinName, coinCost) {
    if (coins >= coinCost && !unlockedSkins.includes(skinName)) {
        coins -= coinCost;
        localStorage.setItem('damsCoins', coins);
        unlockedSkins.push(skinName);
        localStorage.setItem('damsSkins', JSON.stringify(unlockedSkins));
        updateCoinsDisplay();
        checkLockedSkins();
        playCoinSound();
        return true;
    }
    return false;
}

// Débloquer une difficulté
function unlockDifficulty(difficultyName, cost) {
    if (trophies >= cost && !unlockedDifficulties.includes(difficultyName)) {
        // Ne pas retirer les trophées, juste vérifier qu'on en a assez
        unlockedDifficulties.push(difficultyName);
        localStorage.setItem('damsUnlocked', JSON.stringify(unlockedDifficulties));
        checkLockedDifficulties();
        playPopSound();
        return true;
    }
    return false;
}

// Démarrer le jeu avec la difficulté choisie
difficultyButtons.forEach(button => {
    button.addEventListener('click', () => {
        const cost = parseInt(button.getAttribute('data-trophy-cost'));
        const difficultyText = button.querySelector('.button-text') ? button.querySelector('.button-text').textContent : button.textContent;
        const isLocked = button.classList.contains('locked');
        
        // Si le bouton est verrouillé, tenter de débloquer
        if (isLocked && cost) {
            const diffName = button.id === 'hardButton' ? 'Difficile' : 
                           button.id === 'impossibleButton' ? 'Impossible' : 
                           button.id === 'hardcoreButton' ? 'Hardcore' : 'Hardcore2';
            if (unlockDifficulty(diffName, cost)) {
                // Animation de succès
                button.style.animation = 'pulse 0.5s ease-in-out';
                setTimeout(() => {
                    button.style.animation = '';
                }, 500);
            } else {
                // Pas assez de pièces - animation d'erreur
                button.style.animation = 'shake 0.5s ease-in-out';
                setTimeout(() => {
                    button.style.animation = '';
                }, 500);
                playErrorSound();
            }
            return;
        }
        
        // Si déverrouillé, lancer le jeu
        if (!isLocked) {
            const speed = parseInt(button.getAttribute('data-speed'));
            const isHardcore = button.getAttribute('data-hardcore') === 'true';
            const isHardcore2 = button.getAttribute('data-hardcore2') === 'true';
            const isMystery = button.getAttribute('data-mystery') === 'true';
            
            // Désactiver les modes spéciaux pour les parties lancées depuis index.html
            dangerMode = false;
            ultraBoostMode = false;
            isSpecialMode = false; // Récompenses activées pour index.html
            hardcore2Mode = isHardcore2;
            
            if (isMystery) {
                startGame(speed, difficultyText, false, false);
            } else if (isHardcore2) {
                startGame(speed, difficultyText, false, true);
            } else {
                startGame(speed, difficultyText, isHardcore, false);
            }
        }
    });
});

function startGame(speed, difficulty, isHardcore = false, isHardcore2 = false) {
    baseGameSpeed = speed;
    gameSpeed = speed;
    difficultyName = difficulty;
    hardcoreMode = isHardcore;
    hardcore2Mode = isHardcore2;
    
    // Vérifier si c'est le mode mystère
    const isMystery = difficulty === 'Mode ....' || difficulty === '❓ MODE .... ❓';
    
    if (isHardcore2) {
        difficultyName = 'Hardcore 2.0';
        deathCount = 0;
    } else if (isHardcore) {
        difficultyName = 'Hardcore';
        deathCount = 0; // Réinitialiser le compteur de morts
    } else if (isMystery) {
        difficultyName = 'Mode ....';
        deathCount = 0;
    }
    
    // Changer la couleur de fond selon la difficulté
    if (isHardcore2) {
        document.body.className = 'difficulty-hardcore';
    } else if (isHardcore) {
        document.body.className = 'difficulty-hardcore';
    } else if (isMystery) {
        document.body.className = 'difficulty-mode';
    } else {
        document.body.className = 'difficulty-' + difficulty.toLowerCase();
    }
    
    welcomeScreen.style.display = 'none';
    gameContainer.style.display = 'flex';
    initGame();
}

// Initialiser le jeu
function initGame() {
    canvas.width = 800;
    canvas.height = 600;
    
    // Positionner le joueur au sol
    player.y = canvas.height - player.height - 50;
    
    // Réinitialiser toutes les variables de jeu
    obstacles = [];
    particles = [];
    powerUps = [];
    bombs = [];
    dangerCircles = []; // Réinitialiser les cercles de danger
    score = 0;
    lavaHeight = 0;
    lavaActive = false;
    // Ne pas réinitialiser dangerMode ici car il est défini avant l'appel à initGame()
    shieldActive = false;
    shieldTime = 0;
    hammerActive = false;
    hammerRadius = 0;
    slowMoActive = false;
    slowMoTime = 0;
    ghostActive = false;
    ghostTime = 0;
    gravityDirection = 1;
    worldRotation = 0;
    bgOffset = 0;
    gamePaused = false;
    pauseMessage = '';
    frozenTime = 0;
    gameEnded = false;
    
    // Afficher le mode actif
    const modeDisplay = document.getElementById('modeDisplay');
    if (modeDisplay) {
        if (difficultyName === 'Hardcore 2.0') {
            modeDisplay.textContent = '💀💀 HARDCORE 2.0';
            modeDisplay.style.borderColor = 'rgba(255, 0, 0, 0.8)';
            modeDisplay.style.color = '#ff0000';
        } else if (difficultyName === 'Hardcore') {
            modeDisplay.textContent = '💀 HARDCORE';
            modeDisplay.style.borderColor = 'rgba(255, 0, 0, 0.6)';
            modeDisplay.style.color = '#ff0000';
        } else if (difficultyName === 'Mode ....') {
            modeDisplay.textContent = '❓ MODE ....';
            modeDisplay.style.borderColor = 'rgba(148, 0, 211, 0.6)';
            modeDisplay.style.color = '#9400d3';
        } else {
            modeDisplay.textContent = difficultyName;
            modeDisplay.style.borderColor = 'rgba(255, 255, 255, 0.3)';
            modeDisplay.style.color = '#fff';
        }
    }
    
    // Réinitialiser les attributs
    canvas.removeAttribute('data-hardcore-timeout');
    canvas.removeAttribute('data-coins-awarded');
    canvas.removeAttribute('data-trophies-awarded');
    
    gameRunning = true;
    gameLoop();
}

// Contrôles
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && gameRunning && !gamePaused) {
        switchGravity();
    }
});

canvas.addEventListener('click', () => {
    if (gameRunning && !gamePaused) {
        switchGravity();
    }
});

// Changer la gravité
function switchGravity() {
    gravityDirection *= -1;
    worldRotation += 180;
    
    // Créer des particules lors du changement
    createParticles(player.x + player.width / 2, player.y + player.height / 2, gravityDirection === 1 ? '#00ffff' : '#ff00ff');
}

// Créer des obstacles
function createObstacle() {
    // Adapter la fréquence selon la difficulté
    let spawnChance = 1;
    if (difficultyName === 'Facile') {
        spawnChance = 0.8; // 20% moins d'obstacles
    }
    
    // Mode Ultra Boost: -20% d'obstacles
    if (ultraBoostMode) {
        spawnChance *= 0.8;
    }
    
    // Mode Hardcore 2.0: +20% d'obstacles (10% + 10% supplémentaires)
    if (hardcore2Mode) {
        spawnChance *= 1.2;
    }
    
    // Ne pas créer l'obstacle si on rate le test de probabilité
    if (Math.random() > spawnChance) {
        return;
    }
    
    const height = Math.random() * 100 + 50;
    const isTop = Math.random() > 0.5;
    const colors = ['#ff4444', '#ff6b6b', '#ff8787'];
    
    obstacles.push({
        x: canvas.width,
        y: isTop ? 50 : canvas.height - height - 50,
        width: 40,
        height: height,
        color: colors[Math.floor(Math.random() * colors.length)],
        passed: false
    });
}

// Créer des particules
function createParticles(x, y, color) {
    for (let i = 0; i < 15; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            size: Math.random() * 4 + 2,
            color: color,
            life: 1
        });
    }
}

// Créer un power-up
function createPowerUp() {
    const types = ['shield', 'hammer', 'slowmo', 'ghost'];
    const type = types[Math.floor(Math.random() * types.length)];
    const yPos = Math.random() * (canvas.height - 200) + 100;
    
    powerUps.push({
        x: canvas.width,
        y: yPos,
        width: 30,
        height: 30,
        type: type,
        collected: false
    });
}

// Créer un cercle de danger (mode danger)
function createDangerCircle() {
    const radius = Math.random() * 20 + 20; // Rayon entre 20 et 40
    const yPos = Math.random() * (canvas.height - 200) + 100; // Position Y aléatoire
    
    dangerCircles.push({
        x: canvas.width,
        y: yPos,
        radius: radius,
        passed: false
    });
}

// Créer une bombe
function createBomb() {
    const yPos = Math.random() * (canvas.height - 200) + 100;
    
    bombs.push({
        x: canvas.width,
        y: yPos,
        width: 25,
        height: 25,
        timer: 2000, // 2 secondes avant explosion
        exploded: false
    });
}

// Mise à jour du jeu
function update() {
    if (!gameRunning || gamePaused) return;
    
    // Si le joueur est gelé, ne pas bouger
    if (frozenTime > 0) {
        frozenTime -= 16; // Environ 16ms par frame
        return;
    }
    
    // Vitesse effective (ralentie si slowmo actif)
    const effectiveSpeed = slowMoActive ? gameSpeed * 0.5 : gameSpeed;
    
    // Défilement du fond
    bgOffset -= effectiveSpeed * 0.5;
    
    // Ajouter à la traînée
    player.trail.push({ x: player.x, y: player.y });
    if (player.trail.length > 10) {
        player.trail.shift();
    }
    
    // Appliquer la gravité
    if (gravityDirection === 1) {
        // Gravité vers le bas
        if (player.y < canvas.height - player.height - 50 - lavaHeight) {
            player.y += player.gravity * 5;
        } else {
            player.y = canvas.height - player.height - 50 - lavaHeight;
            player.isOnGround = true;
        }
    } else {
        // Gravité vers le haut
        if (player.y > 50) {
            player.y -= player.gravity * 5;
        } else {
            player.y = 50;
            player.isOnGround = true;
        }
    }
    
    // Collision avec la lave
    if (lavaActive && player.y + player.height >= canvas.height - 50 - lavaHeight) {
        createParticles(player.x + player.width / 2, player.y + player.height / 2, '#ff6600');
        gameOver();
        return;
    }
    
    // Mettre à jour les particules
    particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life -= 0.02;
        particle.size *= 0.96;
        
        if (particle.life <= 0) {
            particles.splice(index, 1);
        }
    });
    
    // Mettre à jour les power-ups
    powerUps.forEach((powerUp, index) => {
        powerUp.x -= gameSpeed;
        
        // Collision avec le joueur
        if (!powerUp.collected &&
            player.x < powerUp.x + powerUp.width &&
            player.x + player.width > powerUp.x &&
            player.y < powerUp.y + powerUp.height &&
            player.y + player.height > powerUp.y) {
            
            powerUp.collected = true;
            
            if (powerUp.type === 'shield') {
                shieldActive = true;
                shieldTime = 4000; // 4 secondes
                createParticles(powerUp.x, powerUp.y, '#00ffff');
            } else if (powerUp.type === 'hammer') {
                hammerActive = true;
                hammerRadius = 200; // Rayon de 200 pixels autour du joueur
                createParticles(powerUp.x, powerUp.y, '#ffaa00');
                
                // Détruire immédiatement tous les obstacles dans le rayon
                destroyObstaclesAroundPlayer();
            }
        }
        
        // Supprimer les power-ups hors écran
        if (powerUp.x + powerUp.width < 0) {
            powerUps.splice(index, 1);
        }
    });
    
    // Créer de nouveaux power-ups (sauf en mode Hardcore et Hardcore 2.0)
    let powerUpChance = 0.002;
    if (ultraBoostMode) {
        powerUpChance = 0.0024; // +20% de chance
    }
    if (!hardcoreMode && !hardcore2Mode && Math.random() < powerUpChance) {
        createPowerUp();
    }
    
    // Créer de nouvelles bombes (sauf en mode Hardcore, Hardcore 2.0 et Ultra Boost)
    if (!hardcoreMode && !hardcore2Mode && !ultraBoostMode && Math.random() < 0.003) {
        createBomb();
    }
    
    // Décrémenter le temps du bouclier
    if (shieldActive) {
        shieldTime -= 16;
        if (shieldTime <= 0) {
            shieldActive = false;
        }
    }
    
    // Décrémenter le temps du slowmo
    if (slowMoActive) {
        slowMoTime -= 16;
        if (slowMoTime <= 0) {
            slowMoActive = false;
        }
    }
    
    // Décrémenter le temps du fantôme
    if (ghostActive) {
        ghostTime -= 16;
        if (ghostTime <= 0) {
            ghostActive = false;
        }
    }
    
    // Déplacer les obstacles
    obstacles.forEach((obstacle, index) => {
        obstacle.x -= effectiveSpeed;
        
        // Compter le score quand on passe l'obstacle
        if (!obstacle.passed && obstacle.x + obstacle.width < player.x) {
            obstacle.passed = true;
            score++;
            createParticles(obstacle.x, obstacle.y + obstacle.height / 2, '#ffff00');
            
            // Vérifier si on doit activer/monter la lave
            checkLavaEvent();
        }
        
        // Supprimer les obstacles hors écran
        if (obstacle.x + obstacle.width < 0) {
            obstacles.splice(index, 1);
        }
    });
    
    // Créer de nouveaux obstacles
    if (Math.random() < 0.02) {
        createObstacle();
    }
    
    // Créer des cercles de danger (mode danger uniquement)
    if (dangerMode && Math.random() < 0.015) {
        createDangerCircle();
    }
    
    // Collision
    obstacles.forEach((obstacle, index) => {
        // Si le marteau est actif, détruire les obstacles dans le rayon
        if (hammerActive) {
            const obstacleCenterX = obstacle.x + obstacle.width / 2;
            const obstacleCenterY = obstacle.y + obstacle.height / 2;
            const playerCenterX = player.x + player.width / 2;
            const playerCenterY = player.y + player.height / 2;
            
            const distance = Math.sqrt(
                Math.pow(obstacleCenterX - playerCenterX, 2) + 
                Math.pow(obstacleCenterY - playerCenterY, 2)
            );
            
            if (distance < hammerRadius) {
                createParticles(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, '#ffaa00');
                obstacles.splice(index, 1);
                return;
            }
        }
        
        if (player.x < obstacle.x + obstacle.width &&
            player.x + player.width > obstacle.x &&
            player.y < obstacle.y + obstacle.height &&
            player.y + player.height > obstacle.y) {
            
            if (shieldActive || ghostActive) {
                // Avec le bouclier ou fantôme, détruire/traverser l'obstacle
                if (shieldActive) {
                    createParticles(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, '#00ffff');
                    obstacles.splice(index, 1);
                }
                // Le fantôme traverse sans détruire
            } else {
                // Sans protection, game over
                createParticles(player.x + player.width / 2, player.y + player.height / 2, '#ff0000');
                gameOver();
            }
        }
    });
    
    // Déplacer et gérer les cercles de danger
    dangerCircles.forEach((circle, index) => {
        circle.x -= effectiveSpeed;
        
        // Compter le score quand on passe le cercle
        if (!circle.passed && circle.x + circle.radius < player.x) {
            circle.passed = true;
            score++;
            createParticles(circle.x, circle.y, '#ff0000');
        }
        
        // Supprimer les cercles hors écran
        if (circle.x + circle.radius < 0) {
            dangerCircles.splice(index, 1);
        }
    });
    
    // Collision avec les cercles de danger (mort instantanée)
    dangerCircles.forEach((circle, index) => {
        const playerCenterX = player.x + player.width / 2;
        const playerCenterY = player.y + player.height / 2;
        
        // Calculer la distance entre le centre du joueur et le centre du cercle
        const distance = Math.sqrt(
            Math.pow(circle.x - playerCenterX, 2) + 
            Math.pow(circle.y - playerCenterY, 2)
        );
        
        // Collision si la distance est inférieure à la somme des rayons
        // (rayon du cercle + la moitié de la diagonale du joueur)
        const playerRadius = Math.sqrt(player.width * player.width + player.height * player.height) / 2;
        
        if (distance < circle.radius + playerRadius) {
            if (shieldActive || ghostActive) {
                // Avec le bouclier, détruire le cercle
                if (shieldActive) {
                    createParticles(circle.x, circle.y, '#ff0000');
                    dangerCircles.splice(index, 1);
                }
                // Le fantôme traverse sans détruire
            } else {
                // Sans protection, game over
                createParticles(playerCenterX, playerCenterY, '#ff0000');
                gameOver();
            }
        }
    });
    
    // Décrémenter le rayon du marteau progressivement
    if (hammerActive) {
        hammerRadius -= 1.5; // Réduction progressive du rayon
        if (hammerRadius <= 0) {
            hammerActive = false;
            hammerRadius = 0;
            
            // Activer automatiquement le bouclier après le marteau
            shieldActive = true;
            shieldTime = 4000; // 4 secondes de bouclier
            createParticles(player.x + player.width / 2, player.y + player.height / 2, '#00ffff');
        }
    }
    
    // Détruire continuellement les obstacles touchés par la lave
    if (lavaActive) {
        destroyObstaclesByLava();
    }
}

// Vérifier et gérer les événements de lave
// Vérifier et gérer les événements de lave
function checkLavaEvent() {
    // Pas de lave en mode Ultra Boost
    if (ultraBoostMode) return;
    
    if (score === 10 || (score > 10 && score % 10 === 0)) {
        // Pause le jeu
        gamePaused = true;
        
        if (score === 10) {
            pauseMessage = 'LA LAVE ARRIVE !';
            lavaActive = true;
            // Hardcore 2.0: lave monte de 40 au lieu de 30
            lavaHeight = hardcore2Mode ? 40 : 30;
        } else {
            pauseMessage = 'LA LAVE MONTE !';
            // Hardcore 2.0: lave monte de 40 au lieu de 30
            lavaHeight += hardcore2Mode ? 40 : 30;
        }
        
        // Forcer la gravité vers le haut pour éviter la lave
        gravityDirection = -1;
        
        // Téléporter le joueur au-dessus de la lave s'il est dedans
        const lavaTop = canvas.height - 50 - lavaHeight;
        if (player.y + player.height > lavaTop) {
            player.y = lavaTop - player.height - 10; // 10 pixels au-dessus de la lave
        }
        
        // Reprendre après 2 secondes, puis geler 2 secondes
        setTimeout(() => {
            gamePaused = false;
            pauseMessage = '';
            frozenTime = 2000; // Geler pendant 2 secondes
            
            // Supprimer tous les obstacles qui sont trop proches (moins de 160 pixels à droite du joueur)
            obstacles = obstacles.filter(obstacle => obstacle.x > player.x + 160);
            
            // Détruire tous les obstacles touchés par la lave
            destroyObstaclesByLava();
        }, 2000);
    }
}

// Détruire les obstacles touchés par la lave
function destroyObstaclesByLava() {
    if (!lavaActive) return;
    
    const lavaTop = canvas.height - 50 - lavaHeight;
    
    // Filtrer les obstacles et créer des particules pour ceux qui sont détruits
    obstacles = obstacles.filter(obstacle => {
        // Vérifier si l'obstacle touche la lave
        const obstacleBottom = obstacle.position === 'top' ? obstacle.height : canvas.height - 50;
        const obstacleTop = obstacle.position === 'top' ? 0 : canvas.height - 50 - obstacle.height;
        
        // Si l'obstacle du bas touche la lave
        if (obstacle.position === 'bottom' && obstacleTop <= lavaTop) {
            // Créer des particules de destruction
            for (let i = 0; i < 15; i++) {
                particles.push({
                    x: obstacle.x + obstacle.width / 2,
                    y: obstacleTop,
                    vx: (Math.random() - 0.5) * 8,
                    vy: Math.random() * -8 - 2,
                    life: 1,
                    color: '#ff4500',
                    size: Math.random() * 4 + 2
                });
            }
            return false; // Détruire l'obstacle
        }
        
        return true; // Garder l'obstacle
    });
}

// Détruire tous les obstacles autour du joueur (pour le marteau)
function destroyObstaclesAroundPlayer() {
    const playerCenterX = player.x + player.width / 2;
    const playerCenterY = player.y + player.height / 2;
    
    obstacles = obstacles.filter(obstacle => {
        const obstacleCenterX = obstacle.x + obstacle.width / 2;
        const obstacleCenterY = obstacle.y + obstacle.height / 2;
        
        const distance = Math.sqrt(
            Math.pow(obstacleCenterX - playerCenterX, 2) + 
            Math.pow(obstacleCenterY - playerCenterY, 2)
        );
        
        if (distance < hammerRadius) {
            // Créer des particules de destruction
            for (let i = 0; i < 10; i++) {
                particles.push({
                    x: obstacleCenterX,
                    y: obstacleCenterY,
                    vx: (Math.random() - 0.5) * 8,
                    vy: (Math.random() - 0.5) * 8,
                    life: 1,
                    color: '#ffaa00',
                    size: Math.random() * 4 + 2
                });
            }
            return false; // Détruire l'obstacle
        }
        
        return true; // Garder l'obstacle
    });
}

// Dessiner le jeu
function draw() {
    // Fond animé dynamique selon la difficulté
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    
    if (difficultyName === 'Facile') {
        gradient.addColorStop(0, '#0a3d0a');
        gradient.addColorStop(0.5, '#0d5c0d');
        gradient.addColorStop(1, '#0a3d0a');
    } else if (difficultyName === 'Moyen') {
        gradient.addColorStop(0, '#3d2200');
        gradient.addColorStop(0.5, '#664200');
        gradient.addColorStop(1, '#3d2200');
    } else if (difficultyName === 'Difficile') {
        gradient.addColorStop(0, '#3d0000');
        gradient.addColorStop(0.5, '#660000');
        gradient.addColorStop(1, '#3d0000');
    } else if (difficultyName === 'Impossible') {
        gradient.addColorStop(0, '#1a0033');
        gradient.addColorStop(0.5, '#330066');
        gradient.addColorStop(1, '#1a0033');
    } else {
        gradient.addColorStop(0, '#0f0f23');
        gradient.addColorStop(0.5, '#1a1a3e');
        gradient.addColorStop(1, '#0f0f23');
    }
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Grille animée avec couleur selon difficulté
    let gridColor;
    if (difficultyName === 'Facile') {
        gridColor = 'rgba(0, 255, 0, 0.1)';
    } else if (difficultyName === 'Moyen') {
        gridColor = 'rgba(255, 165, 0, 0.1)';
    } else if (difficultyName === 'Difficile') {
        gridColor = 'rgba(255, 0, 0, 0.1)';
    } else if (difficultyName === 'Impossible') {
        gridColor = 'rgba(148, 0, 211, 0.1)';
    } else {
        gridColor = 'rgba(100, 100, 255, 0.1)';
    }
    
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i + (bgOffset % 40), 0);
        ctx.lineTo(i + (bgOffset % 40), canvas.height);
        ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }
    
    // Effets d'étoiles scintillantes
    if (Math.random() < 0.05) {
        const starX = Math.random() * canvas.width;
        const starY = Math.random() * canvas.height;
        ctx.fillStyle = 'rgba(255, 255, 255, ' + Math.random() + ')';
        ctx.beginPath();
        ctx.arc(starX, starY, Math.random() * 2, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Lignes de sol et plafond avec couleur selon difficulté
    let lineColor;
    if (difficultyName === 'Facile') {
        lineColor = '#00ff00';
    } else if (difficultyName === 'Moyen') {
        lineColor = '#ffa500';
    } else if (difficultyName === 'Difficile') {
        lineColor = '#ff0000';
    } else if (difficultyName === 'Impossible') {
        lineColor = '#9400d3';
    } else {
        lineColor = '#00ffff';
    }
    
    ctx.shadowBlur = 20;
    ctx.shadowColor = lineColor;
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 50);
    ctx.lineTo(canvas.width, 50);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(0, canvas.height - 50);
    ctx.lineTo(canvas.width, canvas.height - 50);
    ctx.stroke();
    ctx.shadowBlur = 0;
    
    // Dessiner la traînée du joueur avec dégradé
    player.trail.forEach((pos, index) => {
        const alpha = index / player.trail.length;
        const size = player.width * (0.5 + alpha * 0.5);
        const offset = (player.width - size) / 2;
        
        ctx.fillStyle = `rgba(0, 255, 0, ${alpha * 0.4})`;
        ctx.fillRect(pos.x + offset, pos.y + offset, size, size);
    });
    
    // Dessiner le joueur avec effet de lueur pulsante
    const pulseScale = 1 + Math.sin(Date.now() / 200) * 0.05;
    const pulseOffset = (player.width * pulseScale - player.width) / 2;
    
    // Si fantôme actif, rendre semi-transparent
    if (ghostActive) {
        ctx.globalAlpha = 0.5;
        
        // Effet de particules fantôme
        if (Math.random() < 0.3) {
            particles.push({
                x: player.x + Math.random() * player.width,
                y: player.y + Math.random() * player.height,
                vx: -2,
                vy: (Math.random() - 0.5) * 2,
                size: Math.random() * 3 + 1,
                color: '#ffffff',
                life: 0.5
            });
        }
    }
    
    // Si bouclier actif, ajouter un cercle protecteur
    if (shieldActive) {
        const shieldRadius = 25 + Math.sin(Date.now() / 100) * 3;
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 3;
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#00ffff';
        ctx.beginPath();
        ctx.arc(
            player.x + player.width / 2,
            player.y + player.height / 2,
            shieldRadius,
            0,
            Math.PI * 2
        );
        ctx.stroke();
        
        // Particules du bouclier
        for (let i = 0; i < 8; i++) {
            const angle = (Date.now() / 500 + i * Math.PI / 4) % (Math.PI * 2);
            const px = player.x + player.width / 2 + Math.cos(angle) * shieldRadius;
            const py = player.y + player.height / 2 + Math.sin(angle) * shieldRadius;
            ctx.fillStyle = 'rgba(0, 255, 255, 0.6)';
            ctx.beginPath();
            ctx.arc(px, py, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    // Si marteau actif, dessiner la zone de destruction
    if (hammerActive) {
        // Dessiner un cercle de destruction autour du joueur
        const playerCenterX = player.x + player.width / 2;
        const playerCenterY = player.y + player.height / 2;
        
        ctx.fillStyle = 'rgba(255, 170, 0, 0.2)';
        ctx.beginPath();
        ctx.arc(playerCenterX, playerCenterY, hammerRadius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(playerCenterX, playerCenterY, hammerRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
    }
    
    ctx.shadowBlur = 20;
    const currentColor = getPlayerColor();
    ctx.shadowColor = currentColor;
    
    // Aura externe
    const auraColor = selectedSkin === 'fire' ? 'rgba(255, 69, 0, 0.4)' : 
                      selectedSkin === 'ice' ? 'rgba(0, 255, 255, 0.4)' :
                      selectedSkin === 'gold' ? 'rgba(255, 215, 0, 0.4)' :
                      selectedSkin === 'shadow' ? 'rgba(44, 44, 44, 0.6)' :
                      selectedSkin === 'electric' ? 'rgba(255, 255, 0, 0.5)' :
                      selectedSkin === 'toxic' ? 'rgba(127, 255, 0, 0.4)' :
                      selectedSkin === 'blood' ? 'rgba(139, 0, 0, 0.5)' :
                      selectedSkin === 'ocean' ? 'rgba(30, 144, 255, 0.4)' :
                      selectedSkin === 'lava' ? 'rgba(255, 102, 0, 0.5)' :
                      'rgba(0, 255, 0, 0.3)';
    ctx.fillStyle = auraColor;
    ctx.fillRect(
        player.x - pulseOffset - 3, 
        player.y - pulseOffset - 3, 
        player.width * pulseScale + 6, 
        player.height * pulseScale + 6
    );
    
    // Corps principal
    ctx.fillStyle = currentColor;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Effets spéciaux selon le skin
    if (selectedSkin === 'fire') {
        // Particules de feu
        for (let i = 0; i < 3; i++) {
            particles.push({
                x: player.x + Math.random() * player.width,
                y: player.y + player.height,
                vx: (Math.random() - 0.5) * 2,
                vy: Math.random() * 2,
                life: 0.5,
                color: Math.random() > 0.5 ? '#ff4500' : '#ff8c00',
                size: Math.random() * 3 + 1
            });
        }
    } else if (selectedSkin === 'ice') {
        // Particules de glace
        if (Math.random() < 0.3) {
            particles.push({
                x: player.x + Math.random() * player.width,
                y: player.y + Math.random() * player.height,
                vx: (Math.random() - 0.5) * 3,
                vy: (Math.random() - 0.5) * 3,
                life: 0.7,
                color: '#00ffff',
                size: Math.random() * 2 + 1
            });
        }
    } else if (selectedSkin === 'gold') {
        // Paillettes dorées
        if (Math.random() < 0.2) {
            particles.push({
                x: player.x + Math.random() * player.width,
                y: player.y + Math.random() * player.height,
                vx: (Math.random() - 0.5) * 2,
                vy: -Math.random() * 2,
                life: 0.8,
                color: '#ffd700',
                size: Math.random() * 3 + 1
            });
        }
    } else if (selectedSkin === 'shadow') {
        // Fumée sombre
        if (Math.random() < 0.2) {
            particles.push({
                x: player.x + Math.random() * player.width,
                y: player.y + Math.random() * player.height,
                vx: (Math.random() - 0.5) * 1,
                vy: -Math.random() * 1.5,
                life: 1.0,
                color: 'rgba(44, 44, 44, 0.6)',
                size: Math.random() * 4 + 2
            });
        }
    } else if (selectedSkin === 'electric') {
        // Éclairs électriques
        for (let i = 0; i < 2; i++) {
            particles.push({
                x: player.x + Math.random() * player.width,
                y: player.y + Math.random() * player.height,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 0.3,
                color: Math.random() > 0.5 ? '#ffff00' : '#ffffff',
                size: Math.random() * 2 + 1
            });
        }
    } else if (selectedSkin === 'toxic') {
        // Bulles toxiques
        if (Math.random() < 0.25) {
            particles.push({
                x: player.x + Math.random() * player.width,
                y: player.y + player.height,
                vx: (Math.random() - 0.5) * 1.5,
                vy: Math.random() * 2 + 1,
                life: 0.6,
                color: Math.random() > 0.5 ? '#7fff00' : '#00ff00',
                size: Math.random() * 3 + 2
            });
        }
    } else if (selectedSkin === 'crystal') {
        // Particules arc-en-ciel scintillantes
        if (Math.random() < 0.3) {
            const crystalHue = Math.random() * 360;
            particles.push({
                x: player.x + Math.random() * player.width,
                y: player.y + Math.random() * player.height,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                life: 0.5,
                color: `hsl(${crystalHue}, 100%, 70%)`,
                size: Math.random() * 2 + 1
            });
        }
    } else if (selectedSkin === 'blood') {
        // Gouttes de sang
        if (Math.random() < 0.15) {
            particles.push({
                x: player.x + Math.random() * player.width,
                y: player.y + Math.random() * player.height,
                vx: (Math.random() - 0.5) * 1,
                vy: Math.random() * 2 + 1,
                life: 0.7,
                color: Math.random() > 0.5 ? '#8b0000' : '#ff0000',
                size: Math.random() * 3 + 1
            });
        }
    } else if (selectedSkin === 'ocean') {
        // Vagues bleues
        if (Math.random() < 0.25) {
            particles.push({
                x: player.x + Math.random() * player.width,
                y: player.y + Math.random() * player.height,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 1.5,
                life: 0.6,
                color: Math.random() > 0.5 ? '#1e90ff' : '#00bfff',
                size: Math.random() * 2 + 1
            });
        }
    } else if (selectedSkin === 'lava') {
        // Particules de lave (similaires au feu mais orange/rouge)
        for (let i = 0; i < 3; i++) {
            particles.push({
                x: player.x + Math.random() * player.width,
                y: player.y + player.height,
                vx: (Math.random() - 0.5) * 2,
                vy: Math.random() * 2,
                life: 0.5,
                color: Math.random() > 0.3 ? '#ff6600' : '#ff4500',
                size: Math.random() * 3 + 1
            });
        }
    }
    
    // Bordure brillante
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(player.x, player.y, player.width, player.height);
    
    // Croix interne
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.moveTo(player.x + player.width, player.y);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.stroke();
    
    ctx.shadowBlur = 0;
    
    // Indicateur de direction de gravité ultra amélioré
    const arrowColor = gravityDirection === 1 ? '#00ffff' : '#ff00ff';
    ctx.fillStyle = arrowColor;
    ctx.shadowBlur = 15;
    ctx.shadowColor = arrowColor;
    
    // Flèche principale
    ctx.beginPath();
    if (gravityDirection === 1) {
        // Flèche vers le bas
        ctx.moveTo(player.x + 15, player.y + player.height + 10);
        ctx.lineTo(player.x + 10, player.y + player.height + 20);
        ctx.lineTo(player.x + 20, player.y + player.height + 20);
    } else {
        // Flèche vers le haut
        ctx.moveTo(player.x + 15, player.y - 10);
        ctx.lineTo(player.x + 10, player.y - 20);
        ctx.lineTo(player.x + 20, player.y - 20);
    }
    ctx.fill();
    
    // Petites flèches supplémentaires pour l'effet
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    if (gravityDirection === 1) {
        ctx.moveTo(player.x + 15, player.y + player.height + 15);
        ctx.lineTo(player.x + 12, player.y + player.height + 23);
        ctx.lineTo(player.x + 18, player.y + player.height + 23);
    } else {
        ctx.moveTo(player.x + 15, player.y - 15);
        ctx.lineTo(player.x + 12, player.y - 23);
        ctx.lineTo(player.x + 18, player.y - 23);
    }
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    
    // Dessiner les particules avec plus d'effets
    particles.forEach(particle => {
        ctx.shadowBlur = 5;
        ctx.shadowColor = particle.color;
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = particle.life;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    
    // Dessiner les obstacles avec effet 3D
    obstacles.forEach(obstacle => {
        // Ombre de l'obstacle
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(obstacle.x + 5, obstacle.y + 5, obstacle.width, obstacle.height);
        
        // Corps de l'obstacle
        ctx.shadowBlur = 15;
        ctx.shadowColor = obstacle.color;
        ctx.fillStyle = obstacle.color;
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        
        // Dégradé interne
        const obstacleGradient = ctx.createLinearGradient(
            obstacle.x, obstacle.y, 
            obstacle.x + obstacle.width, obstacle.y + obstacle.height
        );
        obstacleGradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
        obstacleGradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
        ctx.fillStyle = obstacleGradient;
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        
        // Bordure brillante
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        ctx.shadowBlur = 0;
        
        // Motif diagonal sur l'obstacle
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 2;
        for (let i = 0; i < obstacle.height; i += 15) {
            ctx.beginPath();
            ctx.moveTo(obstacle.x, obstacle.y + i);
            ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + i + obstacle.width);
            ctx.stroke();
        }
        
        // Point de danger animé
        const dangerPulse = Math.sin(Date.now() / 100) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(255, 255, 0, ${dangerPulse})`;
        ctx.beginPath();
        ctx.arc(
            obstacle.x + obstacle.width / 2, 
            obstacle.y + obstacle.height / 2, 
            5, 0, Math.PI * 2
        );
        ctx.fill();
    });
    
    // Dessiner les cercles de danger (mode danger)
    dangerCircles.forEach(circle => {
        const pulse = Math.sin(Date.now() / 150) * 0.3 + 0.7;
        
        // Aura externe rouge pulsante
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#ff0000';
        ctx.fillStyle = `rgba(255, 0, 0, ${pulse * 0.3})`;
        ctx.beginPath();
        ctx.arc(circle.x, circle.y, circle.radius + 10, 0, Math.PI * 2);
        ctx.fill();
        
        // Cercle principal rouge avec dégradé
        const circleGradient = ctx.createRadialGradient(
            circle.x, circle.y, 0,
            circle.x, circle.y, circle.radius
        );
        circleGradient.addColorStop(0, '#ff4444');
        circleGradient.addColorStop(0.7, '#ff0000');
        circleGradient.addColorStop(1, '#aa0000');
        
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ff0000';
        ctx.fillStyle = circleGradient;
        ctx.beginPath();
        ctx.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Bordure rouge vif
        ctx.strokeStyle = '#ff6666';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Symbole de danger au centre (crâne simplifié)
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffffff';
        ctx.font = `${circle.radius * 0.8}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💀', circle.x, circle.y);
        
        ctx.shadowBlur = 0;
    });
    
    // Dessiner les power-ups
    powerUps.forEach(powerUp => {
        if (powerUp.collected) return;
        
        const bounce = Math.sin(Date.now() / 200 + powerUp.x / 50) * 5;
        const powerUpY = powerUp.y + bounce;
        
        if (powerUp.type === 'shield') {
            // Bouclier - Fond rempli
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#00ffff';
            ctx.fillStyle = 'rgba(0, 255, 255, 0.5)';
            ctx.beginPath();
            ctx.arc(
                powerUp.x + powerUp.width / 2,
                powerUpY + powerUp.height / 2,
                powerUp.width / 2,
                0,
                Math.PI * 2
            );
            ctx.fill();
            
            // Contour du bouclier
            ctx.strokeStyle = '#00ffff';
            ctx.lineWidth = 5;
            ctx.stroke();
            
            // Croix au centre - plus grosse
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(powerUp.x + 8, powerUpY + 15);
            ctx.lineTo(powerUp.x + 22, powerUpY + 15);
            ctx.moveTo(powerUp.x + 15, powerUpY + 8);
            ctx.lineTo(powerUp.x + 15, powerUpY + 22);
            ctx.stroke();
            
        } else if (powerUp.type === 'hammer') {
            // Marteau - plus visible
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#ffaa00';
            ctx.fillStyle = '#ffaa00';
            
            // Manche du marteau - plus gros
            ctx.fillRect(powerUp.x + 10, powerUpY + 5, 10, 20);
            
            // Tête du marteau - plus grosse
            ctx.fillRect(powerUp.x + 4, powerUpY, 22, 12);
            
            // Contour blanc épais
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.strokeRect(powerUp.x + 10, powerUpY + 5, 10, 20);
            ctx.strokeRect(powerUp.x + 4, powerUpY, 22, 12);
            
        } else if (powerUp.type === 'slowmo') {
            // Éclair - ralentissement du temps
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#9400d3';
            ctx.fillStyle = '#9400d3';
            
            // Éclair en zigzag
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#9400d3';
            ctx.beginPath();
            ctx.moveTo(powerUp.x + 15, powerUpY + 3);
            ctx.lineTo(powerUp.x + 10, powerUpY + 12);
            ctx.lineTo(powerUp.x + 18, powerUpY + 12);
            ctx.lineTo(powerUp.x + 12, powerUpY + 22);
            ctx.lineTo(powerUp.x + 20, powerUpY + 22);
            ctx.lineTo(powerUp.x + 15, powerUpY + 30);
            ctx.stroke();
            
            // Remplissage
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(powerUp.x + 15, powerUpY + 3);
            ctx.lineTo(powerUp.x + 10, powerUpY + 12);
            ctx.lineTo(powerUp.x + 18, powerUpY + 12);
            ctx.lineTo(powerUp.x + 12, powerUpY + 22);
            ctx.lineTo(powerUp.x + 20, powerUpY + 22);
            ctx.lineTo(powerUp.x + 15, powerUpY + 30);
            ctx.fill();
            
        } else if (powerUp.type === 'ghost') {
            // Fantôme
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#ffffff';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            
            // Corps du fantôme
            ctx.beginPath();
            ctx.arc(powerUp.x + 15, powerUpY + 12, 10, Math.PI, 0, false);
            ctx.lineTo(powerUp.x + 25, powerUpY + 28);
            ctx.lineTo(powerUp.x + 20, powerUpY + 24);
            ctx.lineTo(powerUp.x + 15, powerUpY + 28);
            ctx.lineTo(powerUp.x + 10, powerUpY + 24);
            ctx.lineTo(powerUp.x + 5, powerUpY + 28);
            ctx.closePath();
            ctx.fill();
            
            // Yeux
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(powerUp.x + 11, powerUpY + 14, 2, 0, Math.PI * 2);
            ctx.arc(powerUp.x + 19, powerUpY + 14, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.shadowBlur = 0;
    });
    
    // Dessiner les bombes
    bombs.forEach(bomb => {
        if (bomb.exploded) return;
        
        const pulse = Math.sin(Date.now() / 100) * 0.2 + 0.8;
        const bombColor = bomb.timer < 500 ? '#ff0000' : '#ff6600';
        
        ctx.shadowBlur = 15;
        ctx.shadowColor = bombColor;
        ctx.fillStyle = bombColor;
        
        // Corps de la bombe (cercle)
        ctx.beginPath();
        ctx.arc(bomb.x + bomb.width / 2, bomb.y + bomb.height / 2, bomb.width / 2 * pulse, 0, Math.PI * 2);
        ctx.fill();
        
        // Mèche
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bomb.x + bomb.width / 2, bomb.y);
        ctx.lineTo(bomb.x + bomb.width / 2 - 3, bomb.y - 8);
        ctx.stroke();
        
        // Étincelle
        const sparkle = Math.sin(Date.now() / 50);
        if (sparkle > 0) {
            ctx.fillStyle = '#ffff00';
            ctx.beginPath();
            ctx.arc(bomb.x + bomb.width / 2 - 3, bomb.y - 8, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Timer
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(Math.ceil(bomb.timer / 1000), bomb.x + bomb.width / 2, bomb.y + bomb.height / 2 + 4);
        
        ctx.shadowBlur = 0;
    });
    
    // Score avec effet de néon premium
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ffff00';
    
    // Fond du score
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(10, 5, 200, 45);
    
    ctx.fillStyle = '#ffff00';
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('Score: ' + score, 20, 35);
    ctx.shadowBlur = 0;
    
    // Difficulté avec badge coloré
    let badgeColor;
    if (difficultyName === 'Facile') {
        badgeColor = '#00ff00';
    } else if (difficultyName === 'Moyen') {
        badgeColor = '#ffa500';
    } else if (difficultyName === 'Difficile') {
        badgeColor = '#ff0000';
    } else if (difficultyName === 'Impossible') {
        badgeColor = '#9400d3';
    }
    
    // Badge de niveau
    ctx.fillStyle = badgeColor;
    ctx.shadowBlur = 15;
    ctx.shadowColor = badgeColor;
    ctx.fillRect(10, canvas.height - 75, 180, 35);
    ctx.shadowBlur = 0;
    
    ctx.fillStyle = '#000';
    ctx.font = 'bold 20px Arial';
    ctx.fillText('Niveau: ' + difficultyName, 20, canvas.height - 50);
    
    // Instructions avec style amélioré
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(0, canvas.height - 30, canvas.width, 30);
    
    ctx.font = '18px Arial';
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.shadowBlur = 5;
    ctx.shadowColor = '#000';
    ctx.fillText('ESPACE ou CLIC pour changer la gravité', canvas.width / 2, canvas.height - 10);
    ctx.shadowBlur = 0;
    
    // Dessiner la lave si active
    if (lavaActive && lavaHeight > 0) {
        // Animation de la lave
        const lavaY = canvas.height - 50 - lavaHeight;
        
        // Créer un dégradé pour la lave
        const lavaGradient = ctx.createLinearGradient(0, lavaY, 0, canvas.height - 50);
        lavaGradient.addColorStop(0, '#ff4500');
        lavaGradient.addColorStop(0.5, '#ff6600');
        lavaGradient.addColorStop(1, '#ff8800');
        
        // Ombre de la lave
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#ff4500';
        
        // Corps de la lave
        ctx.fillStyle = lavaGradient;
        ctx.fillRect(0, lavaY, canvas.width, lavaHeight);
        
        // Bulles de lave animées
        for (let i = 0; i < 20; i++) {
            const bubbleX = (i * 50 + bgOffset * 2) % canvas.width;
            const bubbleOffset = Math.sin(Date.now() / 200 + i) * 10;
            const bubbleY = lavaY + 20 + bubbleOffset;
            
            ctx.fillStyle = 'rgba(255, 200, 0, 0.6)';
            ctx.beginPath();
            ctx.arc(bubbleX, bubbleY, 5 + Math.sin(Date.now() / 100 + i) * 2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Surface de la lave ondulée
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = 0; x < canvas.width; x += 10) {
            const waveY = lavaY + Math.sin((x + bgOffset * 3) / 20) * 5;
            if (x === 0) {
                ctx.moveTo(x, waveY);
            } else {
                ctx.lineTo(x, waveY);
            }
        }
        ctx.stroke();
        
        ctx.shadowBlur = 0;
    }
    
    // Message de pause
    if (gamePaused && pauseMessage) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#ff4500';
        ctx.fillStyle = '#ff4500';
        ctx.font = 'bold 60px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(pauseMessage, canvas.width / 2, canvas.height / 2);
        
        // Flammes autour du texte
        for (let i = 0; i < 10; i++) {
            const angle = (Date.now() / 1000 + i) * Math.PI / 5;
            const radius = 150;
            const flameX = canvas.width / 2 + Math.cos(angle) * radius;
            const flameY = canvas.height / 2 + Math.sin(angle) * radius;
            
            ctx.fillStyle = `rgba(255, ${100 + Math.random() * 100}, 0, 0.8)`;
            ctx.beginPath();
            ctx.arc(flameX, flameY, 10 + Math.random() * 10, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.shadowBlur = 0;
    }
    
    // Indicateur de gel avec flèche
    if (frozenTime > 0 && !gamePaused) {
        // Overlay semi-transparent
        ctx.fillStyle = 'rgba(100, 150, 255, 0.2)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Texte "ATTENTION"
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#00ffff';
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 40px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('ATTENTION !', canvas.width / 2, canvas.height / 2 - 80);
        
        // Grande flèche montante animée
        const arrowBounce = Math.sin(Date.now() / 200) * 10;
        ctx.fillStyle = '#ff0000';
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 25;
        
        // Flèche principale vers le haut
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, canvas.height / 2 - 30 + arrowBounce);
        ctx.lineTo(canvas.width / 2 - 30, canvas.height / 2 + 10 + arrowBounce);
        ctx.lineTo(canvas.width / 2 - 15, canvas.height / 2 + 10 + arrowBounce);
        ctx.lineTo(canvas.width / 2 - 15, canvas.height / 2 + 50 + arrowBounce);
        ctx.lineTo(canvas.width / 2 + 15, canvas.height / 2 + 50 + arrowBounce);
        ctx.lineTo(canvas.width / 2 + 15, canvas.height / 2 + 10 + arrowBounce);
        ctx.lineTo(canvas.width / 2 + 30, canvas.height / 2 + 10 + arrowBounce);
        ctx.closePath();
        ctx.fill();
        
        // Texte sous la flèche
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 30px Arial';
        ctx.fillText('LA LAVE MONTE !', canvas.width / 2, canvas.height / 2 + 100);
        
        ctx.shadowBlur = 0;
    }
}

// Boucle de jeu
function gameLoop() {
    if (gameRunning) {
        update();
    }
    
    draw();
    
    if (gameEnded) {
        // Dessiner l'écran de game over par-dessus
        drawGameOver();
    }
    
    if (gameRunning || gameEnded) {
        requestAnimationFrame(gameLoop);
    }
}

// Game Over
function gameOver() {
    gameRunning = false;
    gameEnded = true;
    
    // Ne donner de récompenses que si ce n'est PAS un mode spécial
    if (!isSpecialMode) {
        // Calculer et ajouter les pièces gagnées
        const coinsEarned = calculateCoinsEarned(score, difficultyName);
        if (coinsEarned > 0 && !canvas.hasAttribute('data-coins-awarded')) {
            canvas.setAttribute('data-coins-awarded', 'true');
            addCoins(coinsEarned);
        }
        
        // Calculer et ajouter les trophées gagnés
        const trophiesEarned = calculateTrophiesEarned(score, difficultyName);
        if (trophiesEarned > 0 && !canvas.hasAttribute('data-trophies-awarded')) {
            canvas.setAttribute('data-trophies-awarded', 'true');
            addTrophies(trophiesEarned);
        }
    }
}

// Dessiner l'écran de game over
function drawGameOver() {
    // Overlay semi-transparent
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    if (hardcoreMode) {
        // Message spécial pour le mode Hardcore
        ctx.fillStyle = '#ff0000';
        ctx.font = 'bold 60px Poppins, Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 30;
        ctx.fillText('💀 HARDCORE MODE 💀', canvas.width / 2, canvas.height / 2 - 120);
        
        ctx.fillStyle = '#ff4444';
        ctx.font = 'bold 50px Poppins, Arial';
        ctx.fillText('GAME OVER DÉFINITIF !', canvas.width / 2, canvas.height / 2 - 60);
        
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffff00';
        ctx.font = '35px Poppins, Arial';
        ctx.fillText('Score final: ' + score, canvas.width / 2, canvas.height / 2 + 10);
        
        // Afficher les pièces gagnées
        const coinsEarned = calculateCoinsEarned(score, difficultyName);
        if (coinsEarned > 0) {
            ctx.fillStyle = '#ffd700';
            ctx.shadowColor = '#ffd700';
            ctx.shadowBlur = 15;
            ctx.font = 'bold 30px Poppins, Arial';
            ctx.fillText('🪙 +' + coinsEarned + ' pièces gagnées !', canvas.width / 2, canvas.height / 2 + 50);
        }
        
        // Afficher les trophées gagnés
        const trophiesEarned = calculateTrophiesEarned(score, difficultyName);
        if (trophiesEarned > 0) {
            ctx.fillStyle = '#ffaa00';
            ctx.shadowColor = '#ffaa00';
            ctx.shadowBlur = 15;
            ctx.font = 'bold 28px Poppins, Arial';
            ctx.fillText('🏆 +' + trophiesEarned + ' trophées !', canvas.width / 2, canvas.height / 2 + 85);
        }
        
        ctx.font = '24px Poppins, Arial';
        ctx.fillStyle = '#ff6666';
        ctx.shadowBlur = 0;
        ctx.fillText('Mode Hardcore = Une seule vie !', canvas.width / 2, canvas.height / 2 + 90);
        
        ctx.fillStyle = '#00ff00';
        ctx.shadowColor = '#00ff00';
        ctx.shadowBlur = 10;
        ctx.fillText('Retour au menu dans 5 secondes...', canvas.width / 2, canvas.height / 2 + 130);
        ctx.shadowBlur = 0;
        
        // Retour automatique au menu après 5 secondes
        if (gameEnded && !canvas.hasAttribute('data-hardcore-timeout')) {
            canvas.setAttribute('data-hardcore-timeout', 'true');
            setTimeout(() => {
                restartGame();
            }, 5000);
        }
    } else {
        // Message normal
        ctx.fillStyle = '#ff4444';
        ctx.font = 'bold 70px Poppins, Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 20;
        ctx.fillText('VOUS AVEZ PERDU !', canvas.width / 2, canvas.height / 2 - 80);
        
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffff00';
        ctx.font = '40px Poppins, Arial';
        ctx.fillText('Score: ' + score, canvas.width / 2, canvas.height / 2 - 10);
        
        // Afficher les pièces gagnées
        const coinsEarned = calculateCoinsEarned(score, difficultyName);
        if (coinsEarned > 0) {
            ctx.fillStyle = '#ffd700';
            ctx.shadowColor = '#ffd700';
            ctx.shadowBlur = 15;
            ctx.font = 'bold 32px Poppins, Arial';
            ctx.fillText('🪙 +' + coinsEarned + ' pièces gagnées !', canvas.width / 2, canvas.height / 2 + 30);
        }
        
        // Afficher les trophées gagnés
        const trophiesEarned = calculateTrophiesEarned(score, difficultyName);
        if (trophiesEarned > 0) {
            ctx.fillStyle = '#ffaa00';
            ctx.shadowColor = '#ffaa00';
            ctx.shadowBlur = 15;
            ctx.font = 'bold 30px Poppins, Arial';
            ctx.fillText('🏆 +' + trophiesEarned + ' trophées !', canvas.width / 2, canvas.height / 2 + 65);
        }
        
        ctx.font = '28px Poppins, Arial';
        ctx.fillStyle = '#00ff00';
        ctx.shadowColor = '#00ff00';
        ctx.shadowBlur = 10;
        ctx.fillText('Cliquez pour recommencer', canvas.width / 2, canvas.height / 2 + 80);
        ctx.shadowBlur = 0;
        
        // Attendre le clic pour recommencer (une seule fois)
        if (gameEnded && !canvas.hasAttribute('data-restart-ready')) {
            canvas.setAttribute('data-restart-ready', 'true');
            canvas.addEventListener('click', restartGame, { once: true });
            document.addEventListener('keydown', handleRestartKey, { once: true });
        }
    }
}

// Gérer la touche pour recommencer
function handleRestartKey(e) {
    if (e.code === 'Space' || e.code === 'Enter') {
        canvas.removeEventListener('click', restartGame);
        restartGame();
    }
}

// Recommencer le jeu
function restartGame() {
    // Retourner à l'écran d'accueil pour choisir à nouveau
    canvas.removeAttribute('data-restart-ready');
    canvas.removeAttribute('data-hardcore-timeout');
    gameEnded = false;
    hardcoreMode = false;
    hardcore2Mode = false;
    document.body.className = ''; // Réinitialiser la couleur de fond
    gameContainer.style.display = 'none';
    welcomeScreen.style.display = 'flex';
    
    // Réinitialiser les variables
    player.y = canvas.height - player.height - 50;
    player.trail = [];
    obstacles = [];
    particles = [];
    powerUps = [];
    bombs = [];
    dangerCircles = [];
    score = 0;
    gameSpeed = 3;
    baseGameSpeed = 3;
    difficultyName = '';
    gravityDirection = 1;
    worldRotation = 0;
    bgOffset = 0;
    lavaHeight = 0;
    lavaActive = false;
    gamePaused = false;
    pauseMessage = '';
    dangerMode = false;
    ultraBoostMode = false;
    isSpecialMode = false;
    frozenTime = 0;
    shieldActive = false;
    shieldTime = 0;
    hammerActive = false;
    hammerRadius = 0;
    slowMoActive = false;
    slowMoTime = 0;
    ghostActive = false;
    ghostTime = 0;
    gameRunning = false;
    
    // Mettre à jour l'affichage des pièces et trophées
    coins = parseInt(localStorage.getItem('damsCoins')) || 0;
    trophies = parseInt(localStorage.getItem('damsTrophies')) || 0;
    updateCoinsDisplay();
    updateTrophiesDisplay();
}
