document.addEventListener("DOMContentLoaded", async () => {
  renderHeader("Settings");
  document.getElementById("balance-form").addEventListener("submit", handleSubmit);
  await loadHotel();
});

async function loadHotel() {
  try {
    const hotel = await Api.get("/hotel");
    document.getElementById("hotel-name").value = hotel.name || "";
    document.getElementById("hotel-address").value = hotel.address || "";
    document.getElementById("opening-balance").value = hotel.openingCashBalance;
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function handleSubmit(e) {
  e.preventDefault();
  try {
    await Api.put("/hotel/opening-balance", {
      openingCashBalance: Number(document.getElementById("opening-balance").value)
    });
    showToast("Opening balance saved", "success");
  } catch (err) {
    showToast(err.message, "error");
  }
}
