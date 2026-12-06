const API_URL = "";
const byId = (id) => document.getElementById(id);

let reservedDates = new Set();

async function fetchBookedDates() {
  try {
    const res = await fetch(`${API_URL}/api/booked-dates`);
    if (!res.ok) return;
    const data = await res.json();
    reservedDates = new Set(data.dates || []);
  } catch {
    // Ignore when offline
  }
}

byId("dateInput").addEventListener("change", () => {
  const chosen = byId("dateInput").value;
  if (!chosen) {
    byId("dateStatus").textContent = "";
    return;
  }
  byId("dateStatus").textContent = reservedDates.has(chosen)
    ? "Booking already exists on this date; call 9617664144 / 7999361647 to check slot."
    : "No booking recorded yet for this date.";
});

byId("bookingForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  byId("feedbackText").textContent = "Sending PIN to your Gmail...";

  const payload = {
    customer_name: byId("nameInput").value.trim(),
    phone: byId("phoneInput").value.trim(),
    email: byId("emailInput").value.trim(),
    event_date: byId("dateInput").value,
    service: byId("serviceInput").value,
    venue: byId("venueInput").value.trim(),
  };

  try {
    const res = await fetch(`${API_URL}/api/send-pin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Could not send PIN.");

    byId("verifyBox").classList.remove("hidden");
    byId("feedbackText").textContent = data.message;
  } catch (err) {
    byId("feedbackText").textContent = err.message;
  }
});

byId("confirmBtn").addEventListener("click", async () => {
  const email = byId("emailInput").value.trim();
  const pin = byId("pinInput").value.trim();

  try {
    const res = await fetch(`${API_URL}/api/verify-pin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, pin }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Verification failed.");

    byId("verifyBox").classList.add("hidden");
    byId("feedbackText").textContent = data.message;
    byId("bookingForm").reset();
    byId("pinInput").value = "";
    fetchBookedDates();
  } catch (err) {
    byId("feedbackText").textContent = err.message;
  }
});

byId("ownerBtn").addEventListener("click", () => {
  byId("ownerSection").classList.toggle("hidden");
});

byId("fetchBookingsBtn").addEventListener("click", async () => {
  const secret = byId("adminSecretInput").value.trim();
  const container = byId("recordsContainer");
  container.replaceChildren();

  try {
    const res = await fetch(`${API_URL}/api/owner/bookings`, {
      headers: { "X-Owner-Key": secret },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Access denied.");

    if (!data.bookings.length) {
      container.textContent = "No bookings found.";
      return;
    }

    for (const item of data.bookings) {
      const card = document.createElement("div");
      card.className = "record-card";
      card.textContent = `${item.ref_code} | ${item.event_date} | ${item.customer_name} (${item.phone}) | ${item.service} | Venue: ${item.venue}`;
      container.appendChild(card);
    }
  } catch (err) {
    container.textContent = err.message;
  }
});

fetchBookedDates();