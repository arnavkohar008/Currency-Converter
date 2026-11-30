const API = "https://api.frankfurter.dev/v1";
let history = [];

try {
    let saved = localStorage.getItem("myCurrencyHistory");
    if (saved) {
        history = JSON.parse(saved);
    }
} catch (e) {
    history = [];
}

function showPage(id) {
    let pages = document.getElementsByClassName("page");
    for (let i = 0; i < pages.length; i++) {
        pages[i].style.display = "none";
    }
    document.getElementById(id).style.display = "block";

    if (id === "history") {
        showHistory();
    }
}

async function loadCurrencies() {
    let response = await fetch(API + "/currencies");
    let data = await response.json();

    let from = document.getElementById("fromCurrency");
    let to = document.getElementById("toCurrency");
    let fullList = document.getElementById("fullFormList");
    fullList.innerHTML = "";

    for (let code in data) {
        from.add(new Option(code, code));
        to.add(new Option(code, code));
        fullList.innerHTML += "<p><b>" + code + "</b> - " + data[code] + "</p>";
    }

    from.value = "USD";
    to.value = "INR";
}

function swap() {
    let from = document.getElementById("fromCurrency");
    let to = document.getElementById("toCurrency");
    let temp = from.value;
    from.value = to.value;
    to.value = temp;
}

async function convert() {
    let amount = Number(document.getElementById("amount").value);
    let from = document.getElementById("fromCurrency").value;
    let to = document.getElementById("toCurrency").value;
    let status = document.getElementById("status");

    if (!amount || amount <= 0) {
        status.textContent = "Please enter a valid amount.";
        return;
    }

    let rate = 1;
    if (from !== to) {
        let response = await fetch(API + "/latest?base=" + from + "&symbols=" + to);
        let data = await response.json();
        rate = data.rates[to];
    }

    let total = (amount * rate).toFixed(2);
    document.getElementById("result").textContent = total + " " + to;
    document.getElementById("rateInfo").textContent = "1 " + from + " = " + rate + " " + to;
    status.textContent = "";

    history.unshift(amount + " " + from + " = " + total + " " + to);
    history = history.slice(0, 5);

    try {
        localStorage.setItem("myCurrencyHistory", JSON.stringify(history));
    } catch (e) {}
}

function showHistory() {
    let list = document.getElementById("historyList");
    if (history.length === 0) {
        list.innerHTML = "<p>No history yet.</p>";
        return;
    }
    list.innerHTML = "";
    for (let i = 0; i < history.length; i++) {
        list.innerHTML += "<div class='history-item'>" + history[i] + "</div>";
    }
}

function clearHistory() {
    history = [];
    try {
        localStorage.removeItem("myCurrencyHistory");
    } catch (e) {}
    showHistory();
}

showPage("home");
loadCurrencies();