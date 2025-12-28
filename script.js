const BASE_URL = "https://open.er-api.com/v6/latest";

const dropdowns = document.querySelectorAll(".drop-down select");
const btn = document.querySelector("form button");
const fromCurr = document.querySelector(".from select");
const toCurr = document.querySelector(".to select");
const msg = document.querySelector(".msg");

// Populate dropdowns with "Code - Country"
for (let select of dropdowns) {
    for (let currCode in countryList) {
        let newOption = document.createElement("option");
        let countryName = countryList[currCode].country;

        // Display "USD - United States" or just "USD" if name missing
        newOption.innerText = countryName ? `${currCode} - ${countryName}` : currCode;
        newOption.value = currCode;

        if (select.name === "from" && currCode === "USD") {
            newOption.selected = "selected";
        } else if (select.name === "to" && currCode === "INR") {
            newOption.selected = "selected";
        }
        select.append(newOption);
    }

    select.addEventListener("change", (evt) => {
        updateFlag(evt.target);
        // Also update conversion immediately when selection changes (optional, but good UX)
        // updateExchangeRate(); 
    });
}

const updateExchangeRate = async () => {
    let amount = document.querySelector(".amount input");
    let amtVal = amount.value;
    if (amtVal === "" || amtVal < 1) {
        amtVal = 1;
        amount.value = "1";
    }

    const fromCurrency = fromCurr.value;
    const toCurrency = toCurr.value;

    // Retrieve readable names from countryList
    // Fallback to code if name not found
    const fromInfo = countryList[fromCurrency];
    const toInfo = countryList[toCurrency];
    const fromName = fromInfo && fromInfo.name ? fromInfo.name : fromCurrency;
    const toName = toInfo && toInfo.name ? toInfo.name : toCurrency;

    if (fromCurrency === toCurrency) {
        msg.innerText = `1 ${fromName} = 1 ${toName}`;
        msg.style.color = "black";
        return;
    }

    // open.er-api.com supports fetching based on a specific currency
    // URL format: https://open.er-api.com/v6/latest/USD
    const URL = `${BASE_URL}/${fromCurrency}`;

    try {
        msg.innerText = "Getting exchange rate...";
        msg.style.color = "black";
        let response = await fetch(URL);

        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        let data = await response.json();
        let rate = data.rates[toCurrency];

        if (!rate) {
            throw new Error("Rate not found for this currency");
        }

        let finalAmount = (amtVal * rate).toFixed(2); // standard 2 decimal places

        msg.innerText = `${amtVal} ${fromName} = ${finalAmount} ${toName}`;
    } catch (error) {
        console.error(error);
        msg.innerText = "Error fetching exchange rate. Please force refresh or check connection.";
        msg.style.color = "red";
    }
};

const updateFlag = (element) => {
    let currCode = element.value;
    let info = countryList[currCode];
    // If we have a country code in our list, use it. Otherwise fallback or handle error.
    if (info && info.code) {
        let countryCode = info.code;
        let newSrc = `https://flagsapi.com/${countryCode}/flat/64.png`;
        let img = element.parentElement.querySelector("img");
        img.src = newSrc;
    }
};

btn.addEventListener("click", (evt) => {
    evt.preventDefault();
    updateExchangeRate();
});

window.addEventListener("load", () => {
    updateExchangeRate();
});
