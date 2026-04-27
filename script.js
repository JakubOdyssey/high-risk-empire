let money = 0;
let clickValue = 1;
let passiveIncome = 0;

let boostActive = false;
let boostTime = 0;

let overdriveActive = false;
let overdriveTime = 0;

let currentEvent = null;
let offlineAmount = 0;

let prestigePoints = 0;
let prestigeBonus = 1;

let lastDaily = 0;
let dailyStreak = 0;

const moneyDisplay = document.getElementById("money");
const incomeDisplay = document.getElementById("income");
const prestigeInfo = document.getElementById("prestigeInfo");
const boostTimer = document.getElementById("boostTimer");
const overdriveTimer = document.getElementById("overdriveTimer");
const dailyInfo = document.getElementById("dailyInfo");
const businessList = document.getElementById("businessList");

const eventBox = document.getElementById("eventBox");
const eventTitle = document.getElementById("eventTitle");
const eventText = document.getElementById("eventText");

const businesses = [
    { name: "Street Stall", icon: "🌭", baseCost: 50, cost: 50, income: 1, owned: 0 },
    { name: "Car Wash", icon: "🚗", baseCost: 180, cost: 180, income: 5, owned: 0 },
    { name: "Private Gym", icon: "🏋️", baseCost: 650, cost: 650, income: 18, owned: 0 },
    { name: "Luxury Bar", icon: "🍸", baseCost: 2200, cost: 2200, income: 65, owned: 0 },
    { name: "Investment Office", icon: "📈", baseCost: 8000, cost: 8000, income: 240, owned: 0 }
];

loadGame();
calculateIncome();
renderBusinesses();
updateUI();

document.getElementById("clickBtn").onclick = (e) => {
    let value = clickValue * prestigeBonus;

    if (boostActive) value *= 5;
    if (overdriveActive) value *= 10;

    money += value;

    createFloatingText(e.clientX, e.clientY, "+$" + formatMoney(value));

    updateUI();
    saveGame();
};

function buyBusiness(i) {
    const business = businesses[i];

    if (money >= business.cost) {
        money -= business.cost;
        business.owned += 1;
        business.cost = Math.floor(business.cost * 1.35);

        calculateIncome();
        renderBusinesses();
        updateUI();
        saveGame();
    } else {
        createFloatingText(window.innerWidth / 2, 260, "Not enough cash");
    }
}

function calculateIncome() {
    passiveIncome = businesses.reduce((total, b) => {
        return total + (b.income * b.owned);
    }, 0);
}

function renderBusinesses() {
    businessList.innerHTML = "";

    businesses.forEach((business, index) => {
        const progress = Math.min((business.owned / 25) * 100, 100);

        const div = document.createElement("div");
        div.className = "business";

        div.innerHTML = `
            <div class="business-header">
                <h3>${business.icon} ${business.name}</h3>
                <strong>x${business.owned}</strong>
            </div>

            <p>Income: $${formatMoney(business.income)}/sec each</p>

            <div class="progress-bar">
                <div class="progress-fill" style="width:${progress}%"></div>
            </div>

            <button onclick="buyBusiness(${index})">
                Buy — $${formatMoney(business.cost)}
            </button>
        `;

        businessList.appendChild(div);
    });
}

setInterval(() => {
    let income = passiveIncome * prestigeBonus;

    if (boostActive) income *= 2;
    if (overdriveActive) income *= 10;

    money += income;
    updateUI();
}, 1000);

setInterval(() => {
    saveGame();
}, 5000);

function watchAd() {
    if (boostActive) {
        createFloatingText(window.innerWidth / 2, 220, "Boost already active");
        return;
    }

    boostActive = true;
    boostTime = 30;

    boostTimer.innerText = "BOOST ACTIVE: " + boostTime + "s";
    boostTimer.classList.add("boost-active");

    const interval = setInterval(() => {
        boostTime--;
        boostTimer.innerText = "BOOST ACTIVE: " + boostTime + "s";

        if (boostTime <= 0) {
            boostActive = false;
            boostTimer.innerText = "";
            boostTimer.classList.remove("boost-active");
            clearInterval(interval);
        }
    }, 1000);
}

function overdrive() {
    if (overdriveActive) {
        createFloatingText(window.innerWidth / 2, 220, "Overdrive already active");
        return;
    }

    overdriveActive = true;
    overdriveTime = 15;

    overdriveTimer.innerText = "OVERDRIVE ACTIVE: " + overdriveTime + "s";
    overdriveTimer.classList.add("overdrive-active");

    const interval = setInterval(() => {
        overdriveTime--;
        overdriveTimer.innerText = "OVERDRIVE ACTIVE: " + overdriveTime + "s";

        if (overdriveTime <= 0) {
            overdriveActive = false;
            overdriveTimer.innerText = "";
            overdriveTimer.classList.remove("overdrive-active");
            clearInterval(interval);
        }
    }, 1000);
}

function claimDaily() {
    const now = Date.now();
    const oneDay = 86400000;

    if (lastDaily && now - lastDaily < oneDay) {
        createFloatingText(window.innerWidth / 2, 220, "Already claimed");
        return;
    }

    lastDaily = now;
    dailyStreak++;

    const reward = 500 * dailyStreak;

    money += reward;

    createFloatingText(window.innerWidth / 2, 220, "+$" + formatMoney(reward));

    updateUI();
    saveGame();
}

setInterval(() => {
    if (!currentEvent && money > 250) {
        maybeTriggerEvent();
    }
}, 25000);

function maybeTriggerEvent() {
    currentEvent = {
        title: "⚠️ Critical Decision",
        text: "A huge opportunity appeared, but the risk is serious. Do you play safe or push harder?",
        safeCost: Math.floor(money * 0.1),
        riskReward: Math.floor(money * 0.4),
        riskLoss: Math.floor(money * 0.35)
    };

    eventTitle.innerText = currentEvent.title;
    eventText.innerText = currentEvent.text;
    eventBox.classList.remove("hidden");
}

function handleEventSafe() {
    if (!currentEvent) return;

    money -= currentEvent.safeCost;

    if (money < 0) money = 0;

    createFloatingText(window.innerWidth / 2, 260, "-$" + formatMoney(currentEvent.safeCost));
    closeEvent();
}

function handleEventRisk() {
    if (!currentEvent) return;

    const win = Math.random() < 0.55;

    if (win) {
        money += currentEvent.riskReward;
        createFloatingText(window.innerWidth / 2, 260, "+$" + formatMoney(currentEvent.riskReward));
    } else {
        money -= currentEvent.riskLoss;

        if (money < 0) money = 0;

        createFloatingText(window.innerWidth / 2, 260, "-$" + formatMoney(currentEvent.riskLoss));
    }

    closeEvent();
}

function avoidLossAd() {
    if (!currentEvent) return;

    createFloatingText(window.innerWidth / 2, 260, "Saved by Ad");
    closeEvent();
}

function closeEvent() {
    currentEvent = null;
    eventBox.classList.add("hidden");
    updateUI();
    saveGame();
}

function prestige() {
    if (money < 10000) {
        createFloatingText(window.innerWidth / 2, 260, "Need $10K");
        return;
    }

    const gained = Math.floor(Math.sqrt(money / 1000));

    prestigePoints += gained;
    prestigeBonus = 1 + prestigePoints * 0.05;

    money = 0;
    clickValue = 1;

    businesses.forEach(business => {
        business.owned = 0;
        business.cost = business.baseCost;
    });

    calculateIncome();
    renderBusinesses();
    updateUI();
    saveGame();

    createFloatingText(window.innerWidth / 2, 260, "+" + gained + " Prestige");
}

function saveGame() {
    const saveData = {
        money,
        clickValue,
        businesses,
        prestigePoints,
        prestigeBonus,
        lastDaily,
        dailyStreak,
        lastSaved: Date.now()
    };

    localStorage.setItem("highRiskEmpireSave", JSON.stringify(saveData));
}

function loadGame() {
    const saved = localStorage.getItem("highRiskEmpireSave");

    if (!saved) return;

    const data = JSON.parse(saved);

    money = data.money || 0;
    clickValue = data.clickValue || 1;
    prestigePoints = data.prestigePoints || 0;
    prestigeBonus = data.prestigeBonus || 1;
    lastDaily = data.lastDaily || 0;
    dailyStreak = data.dailyStreak || 0;

    if (data.businesses) {
        data.businesses.forEach((savedBusiness, index) => {
            if (businesses[index]) {
                businesses[index].cost = savedBusiness.cost || businesses[index].baseCost;
                businesses[index].owned = savedBusiness.owned || 0;
            }
        });
    }

    calculateIncome();

    if (data.lastSaved) {
        const secondsOffline = Math.floor((Date.now() - data.lastSaved) / 1000);
        const offlineIncome = Math.min(secondsOffline, 7200) * passiveIncome * prestigeBonus;

        if (offlineIncome > 0) {
            showOfflinePopup(offlineIncome);
        }
    }
}

function showOfflinePopup(amount) {
    offlineAmount = amount;
    document.getElementById("offlineText").innerText =
        "You earned $" + formatMoney(amount) + " while you were away.";

    document.getElementById("offlinePopup").classList.remove("hidden");
}

function claimOffline() {
    money += offlineAmount;
    closeOffline();
}

function doubleOffline() {
    money += offlineAmount * 2;
    closeOffline();
}

function closeOffline() {
    document.getElementById("offlinePopup").classList.add("hidden");
    offlineAmount = 0;
    updateUI();
    saveGame();
}

function resetGame() {
    localStorage.removeItem("highRiskEmpireSave");
    location.reload();
}

function updateUI() {
    moneyDisplay.innerText = "$" + formatMoney(money);
    incomeDisplay.innerText = "$" + formatMoney(passiveIncome * prestigeBonus) + "/sec";
    prestigeInfo.innerText =
        "Prestige Points: " + prestigePoints + " | Bonus: x" + prestigeBonus.toFixed(2);

    if (lastDaily && Date.now() - lastDaily < 86400000) {
        dailyInfo.innerText = "Daily claimed | Streak: " + dailyStreak;
    } else {
        dailyInfo.innerText = "Daily reward ready | Streak: " + dailyStreak;
    }
}

function createFloatingText(x, y, text) {
    const el = document.createElement("div");
    el.className = "floating-text";
    el.innerText = text;

    el.style.left = x + "px";
    el.style.top = y + "px";

    document.body.appendChild(el);

    setTimeout(() => {
        el.remove();
    }, 1000);
}

function formatMoney(amount) {
    amount = Math.floor(amount);

    if (amount >= 1000000000000) return (amount / 1000000000000).toFixed(2) + "T";
    if (amount >= 1000000000) return (amount / 1000000000).toFixed(2) + "B";
    if (amount >= 1000000) return (amount / 1000000).toFixed(2) + "M";
    if (amount >= 1000) return (amount / 1000).toFixed(1) + "K";

    return amount;
}