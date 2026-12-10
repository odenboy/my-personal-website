const dateItems = document.querySelectorAll('.left_card .crd li');
const timeItems = document.querySelectorAll('.right_card .crd li');
const screenEl = document.getElementById('screen');
const chairContainer = document.getElementById('chair');
const detailsEl = document.getElementById('det');
const checkoutContainer = document.getElementById('checkout');
const ticketContainer = document.getElementById('ticket');
const backBtn = document.getElementById('back_btn');
const nextBtn = document.getElementById('next_btn');

const playBtn = document.getElementById('play_btn');
const playIcon = document.getElementById('play');
const bgVideo = document.getElementById('bg_video');

const checkoutMeta = document.getElementById('checkout_meta');
const checkoutSeats = document.getElementById('checkout_seats');
const ticketCountEl = document.getElementById('ticket_count');
const subtotalPriceEl = document.getElementById('subtotal_price');
const feePriceEl = document.getElementById('fee_price');
const discountRow = document.getElementById('discount_row');
const discountPriceEl = document.getElementById('discount_price');
const totalPriceEl = document.getElementById('total_price');
const promoInput = document.getElementById('promo_input');
const applyPromoBtn = document.getElementById('apply_promo');
const promoMsg = document.getElementById('promo_msg');
const confirmCheckoutBtn = document.getElementById('confirm_checkout');
const popup = document.getElementById("welcomePopup");
const closeBtn = document.getElementById("closePopupBtn");

// Close when clicking the button
closeBtn.addEventListener("click", () => {
  popup.style.display = "none";
});

// Optional: Close when clicking outside the pop-up box
popup.addEventListener("click", (event) => {
  if (event.target === popup) {
    popup.style.display = "none";
  }
});


let selectedDate = null;
let selectedTime = null;
let selectedType = '2D';
let selectedSeats = [];
let promoApplied = false;
let isPaid = false;
let currentStep = 'seats';

const rows = [
    { label: 'J', price: 800, booked: [2, 6, 9, 13, 18] },
    { label: 'H', price: 800, booked: [4, 7, 14, 15, 20] },
    { label: 'F', price: 560, booked: [5, 6, 12, 16, 19] },
    { label: 'E', price: 560, booked: [2, 8, 11, 14, 17] },
    { label: 'D', price: 560, booked: [3, 9, 13, 19, 20] },
    { label: 'C', price: 560, booked: [1, 2, 10, 11, 18] },
    { label: 'B', price: 430, booked: [5, 12, 15] },
    { label: 'A', price: 430, booked: [7, 16] }
];

playBtn.addEventListener('click', () => {
    if (bgVideo.paused) {
        bgVideo.play().then(() => {
            bgVideo.classList.add('playing');
            playIcon.classList.remove('fa-play');
            playIcon.classList.add('fa-pause');
        }).catch((err) => {
            console.error('Video failed to play:', err);
        });
    } else {
        bgVideo.pause();
        bgVideo.classList.remove('playing');
        playIcon.classList.remove('fa-pause');
        playIcon.classList.add('fa-play');
    }
});

function updateNavButtons() {
    if (currentStep === 'seats') {
        backBtn.classList.remove('show');
        if (selectedSeats.length > 0) {
            nextBtn.classList.add('show');
            nextBtn.disabled = false;
        } else {
            nextBtn.classList.remove('show');
        }
    } else if (currentStep === 'checkout') {
        backBtn.classList.add('show');
        nextBtn.classList.add('show');
        nextBtn.disabled = !(promoApplied || isPaid);
    } else if (currentStep === 'tickets') {
        backBtn.classList.add('show');
        nextBtn.classList.remove('show');
    }
}

function renderSeats() {
    chairContainer.innerHTML = '';
    selectedSeats = [];
    promoApplied = false;
    isPaid = false;
    promoInput.value = '';
    promoMsg.innerText = '';
    confirmCheckoutBtn.innerHTML = 'Pay & Unlock Next <i class="fa-solid fa-ticket"></i>';
    updateNavButtons();

    rows.forEach((rowData) => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'row';

        const leftLabel = document.createElement('span');
        leftLabel.innerText = rowData.label;
        rowDiv.appendChild(leftLabel);

        for (let i = 1; i <= 20; i++) {
            const seat = document.createElement('li');
            seat.innerText = rowData.price;

            if (rowData.booked.includes(i)) {
                seat.classList.add('booked');
            } else {
                seat.addEventListener('click', () => {
                    seat.classList.toggle('selected');
                    const seatId = `${rowData.label}-${i}`;

                    if (seat.classList.contains('selected')) {
                        selectedSeats.push({
                            id: seatId,
                            row: rowData.label,
                            number: i,
                            price: rowData.price
                        });
                    } else {
                        selectedSeats = selectedSeats.filter((s) => s.id !== seatId);
                    }
                    updateNavButtons();
                });
            }

            rowDiv.appendChild(seat);
        }

        const rightLabel = document.createElement('span');
        rightLabel.innerText = rowData.label;
        rowDiv.appendChild(rightLabel);

        chairContainer.appendChild(rowDiv);
    });
}

function updateCheckoutSummary() {
    checkoutMeta.innerText = `${selectedType} • ${selectedDate} May 2026 • ${selectedTime}`;
    checkoutSeats.innerHTML = selectedSeats
        .map((s) => `<span>Row ${s.row} • Seat ${s.number} ($${s.price})</span>`)
        .join('');

    const subtotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);
    const fee = selectedSeats.length * 15;
    const grossTotal = subtotal + fee;
    const discount = promoApplied ? grossTotal : 0;
    const finalTotal = grossTotal - discount;

    ticketCountEl.innerText = selectedSeats.length;
    subtotalPriceEl.innerText = `$${subtotal.toFixed(2)}`;
    feePriceEl.innerText = `$${fee.toFixed(2)}`;

    if (promoApplied) {
        discountRow.classList.add('show');
        discountPriceEl.innerText = `-$${discount.toFixed(2)}`;
    } else {
        discountRow.classList.remove('show');
    }

    totalPriceEl.innerText = `$${finalTotal.toFixed(2)}`;
    updateNavButtons();
}

function showSeatsView() {
    currentStep = 'seats';
    checkoutContainer.classList.remove('show');
    ticketContainer.classList.remove('show');
    screenEl.classList.add('show');
    chairContainer.classList.add('show');
    detailsEl.classList.add('show');
    updateNavButtons();
}

function showCheckoutView() {
    if (selectedSeats.length === 0) return;
    currentStep = 'checkout';
    screenEl.classList.remove('show');
    chairContainer.classList.remove('show');
    detailsEl.classList.remove('show');
    ticketContainer.classList.remove('show');
    updateCheckoutSummary();
    checkoutContainer.classList.add('show');
    updateNavButtons();
}

function showTicketsView() {
    if (!(promoApplied || isPaid) || selectedSeats.length === 0) return;
    currentStep = 'tickets';
    checkoutContainer.classList.remove('show');
    screenEl.classList.remove('show');
    chairContainer.classList.remove('show');
    detailsEl.classList.remove('show');

    ticketContainer.innerHTML = '';
    selectedSeats.forEach((seat, index) => {
        const ticketCode = `B${144 + index}302492026`;
        const ticDiv = document.createElement('div');
        ticDiv.className = 'tic';
        ticDiv.innerHTML = `
            <div class="barcode">
                <div class="card">
                    <h6>ROW ${seat.row}</h6>
                    <h6>${selectedDate} May 2026</h6>
                </div>
                <div class="card">
                    <h6>Seat ${seat.number}</h6>
                    <h6>${selectedTime}</h6>
                </div>
                <div class="bars"></div>
                <h5>${ticketCode}</h5>
                <h6>AMC CINEMA</h6>
            </div>
            <div class="tic_details">
                <div class="type">${selectedType}</div>
                <h5 class="pvr">AMC Cinema</h5>
                <h1>The Hunger Games: Sunrise on the Reaping</h1>
                <div class="seat_det">
                    <div class="seat_cr">
                        <h6>ROW</h6>
                        <h2>${seat.row}</h2>
                    </div>
                    <div class="seat_cr">
                        <h6>SEAT</h6>
                        <h2>${seat.number}</h2>
                    </div>
                    <div class="seat_cr">
                        <h6>DATE</h6>
                        <h2>${selectedDate} <span>May</span></h2>
                    </div>
                    <div class="seat_cr">
                        <h6>TIME</h6>
                        <h2>${selectedTime}</h2>
                    </div>
                </div>
            </div>
        `;
        ticketContainer.appendChild(ticDiv);
    });

    ticketContainer.classList.add('show');
    updateNavButtons();
}

function checkReadyForSeats() {
    if (selectedDate && selectedTime) {
        renderSeats();
        showSeatsView();
    }
}

dateItems.forEach((item) => {
    item.addEventListener('click', () => {
        dateItems.forEach((el) => el.querySelector('h6:nth-child(2)').classList.remove('h6_active'));
        const badge = item.querySelector('h6:nth-child(2)');
        badge.classList.add('h6_active');
        selectedDate = badge.innerText;
        checkReadyForSeats();
    });
});

timeItems.forEach((item) => {
    item.addEventListener('click', () => {
        timeItems.forEach((el) => el.querySelector('h6:nth-child(2)').classList.remove('h6_active'));
        const typeEl = item.querySelector('h6:nth-child(1)');
        const timeEl = item.querySelector('h6:nth-child(2)');
        timeEl.classList.add('h6_active');
        selectedType = typeEl.innerText;
        selectedTime = timeEl.innerText;
        checkReadyForSeats();
    });
});

applyPromoBtn.addEventListener('click', () => {
    if (promoInput.value.trim().toUpperCase() === 'FREE100') {
        promoApplied = true;
        promoMsg.style.color = '#adff2f';
        promoMsg.innerText = 'Promo applied! 100% discount unlocked.';
        updateCheckoutSummary();
    } else {
        promoMsg.style.color = '#fd6565';
        promoMsg.innerText = 'Invalid promo code. Try FREE100.';
    }
});

confirmCheckoutBtn.addEventListener('click', () => {
    isPaid = true;
    confirmCheckoutBtn.innerHTML = 'Paid! Click Next <i class="fa-solid fa-check"></i>';
    updateNavButtons();
});

nextBtn.addEventListener('click', () => {
    if (currentStep === 'seats') {
        showCheckoutView();
    } else if (currentStep === 'checkout') {
        showTicketsView();
    }
});

backBtn.addEventListener('click', () => {
    if (currentStep === 'tickets') {
        showCheckoutView();
    } else if (currentStep === 'checkout') {
        showSeatsView();
    }
});
