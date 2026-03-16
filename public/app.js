const state = {
  token: localStorage.getItem("token") || "",
  user: JSON.parse(localStorage.getItem("user") || "null"),
  services: [],
  selectedService: null,
  paypalLoaded: false
};

const els = {
  authStatus: document.getElementById("authStatus"),
  servicesList: document.getElementById("servicesList"),
  registerForm: document.getElementById("registerForm"),
  loginForm: document.getElementById("loginForm"),
  logoutBtn: document.getElementById("logoutBtn"),
  userActions: document.getElementById("userActions"),
  sellerPanel: document.getElementById("sellerPanel"),
  adminPanel: document.getElementById("adminPanel"),
  sellerApplicationForm: document.getElementById("sellerApplicationForm"),
  myApplications: document.getElementById("myApplications"),
  createServiceForm: document.getElementById("createServiceForm"),
  myServices: document.getElementById("myServices"),
  pendingApplications: document.getElementById("pendingApplications"),
  usersList: document.getElementById("usersList"),
  checkoutPanel: document.getElementById("checkoutPanel"),
  checkoutTitle: document.getElementById("checkoutTitle"),
  checkoutPrice: document.getElementById("checkoutPrice"),
  paypalButtons: document.getElementById("paypalButtons"),
  closeCheckout: document.getElementById("closeCheckout")
};

function notify(message) {
  window.alert(message);
}

async function api(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(path, {
    ...options,
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

function setSession(token, user) {
  state.token = token;
  state.user = user;
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  updateVisibility();
}

function clearSession() {
  state.token = "";
  state.user = null;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  updateVisibility();
}

function updateVisibility() {
  if (!state.user) {
    els.authStatus.textContent = "Not logged in";
    els.userActions.classList.add("hidden");
    els.sellerPanel.classList.add("hidden");
    els.adminPanel.classList.add("hidden");
    return;
  }

  els.authStatus.textContent = `${state.user.name} (${state.user.role})`;

  els.userActions.classList.toggle("hidden", state.user.role !== "USER");
  els.sellerPanel.classList.toggle("hidden", !["SELLER", "ADMIN"].includes(state.user.role));
  els.adminPanel.classList.toggle("hidden", state.user.role !== "ADMIN");
}

function renderServices() {
  if (!state.services.length) {
    els.servicesList.innerHTML = "<p class=\"small\">No services available right now.</p>";
    return;
  }

  els.servicesList.innerHTML = state.services
    .map(
      (service) => `
      <article class="card">
        <span class="badge">${service.category}</span>
        <h3>${service.title}</h3>
        <p>${service.description}</p>
        <p><strong>Seller:</strong> ${service.seller_name}</p>
        <p><strong>Price:</strong> $${Number(service.price).toFixed(2)}</p>
        <div class="row">
          <button onclick="viewService(${service.id})">Details</button>
          ${state.user ? `<button onclick="startCheckout(${service.id})">Pay with PayPal</button>` : ""}
        </div>
      </article>
    `
    )
    .join("");
}

async function loadServices() {
  const services = await api("/api/services");
  state.services = services;
  renderServices();
}

window.viewService = async function viewService(serviceId) {
  try {
    const service = await api(`/api/services/${serviceId}`);
    notify(`${service.title}\n\n${service.description}\n\nSeller: ${service.seller_name}\nPrice: $${Number(service.price).toFixed(2)}`);
  } catch (error) {
    notify(error.message);
  }
};

async function loadMyApplications() {
  if (!state.user) return;
  try {
    const apps = await api("/api/applications/me");
    if (!apps.length) {
      els.myApplications.innerHTML = "<p class=\"small\">No seller applications yet.</p>";
      return;
    }

    els.myApplications.innerHTML = apps
      .map((app) => `<p class="small">Application #${app.id}: <strong>${app.status}</strong> (${new Date(app.created_at).toLocaleString()})</p>`)
      .join("");
  } catch (error) {
    els.myApplications.innerHTML = `<p class="small">${error.message}</p>`;
  }
}

async function loadMyServices() {
  if (!state.user || !["SELLER", "ADMIN"].includes(state.user.role)) return;
  try {
    const services = await api("/api/services/mine");
    if (!services.length) {
      els.myServices.innerHTML = "<p class=\"small\">No services created yet.</p>";
      return;
    }

    els.myServices.innerHTML = services
      .map(
        (service) => `
        <div class="card">
          <h3>${service.title}</h3>
          <p>${service.description}</p>
          <p><strong>Price:</strong> $${Number(service.price).toFixed(2)}</p>
          <p class="small">Status: ${service.is_active ? "Active" : "Inactive"}</p>
          <div class="row">
            <button class="danger" onclick="removeService(${service.id})">Remove</button>
          </div>
        </div>
      `
      )
      .join("");
  } catch (error) {
    els.myServices.innerHTML = `<p class="small">${error.message}</p>`;
  }
}

window.removeService = async function removeService(serviceId) {
  if (!window.confirm("Remove this service?")) return;
  try {
    await api(`/api/services/${serviceId}`, { method: "DELETE" });
    notify("Service removed.");
    await loadMyServices();
    await loadServices();
  } catch (error) {
    notify(error.message);
  }
};

async function loadAdminData() {
  if (!state.user || state.user.role !== "ADMIN") return;

  try {
    const [applications, users] = await Promise.all([
      api("/api/admin/seller-applications?status=PENDING"),
      api("/api/admin/users")
    ]);

    els.pendingApplications.innerHTML = applications.length
      ? applications
          .map(
            (app) => `
          <div class="card">
            <p><strong>${app.name}</strong> (${app.email})</p>
            <p>${app.motivation || "No message"}</p>
            <div class="row">
              <button onclick="reviewApplication(${app.id}, 'APPROVE')">Approve</button>
              <button class="danger" onclick="reviewApplication(${app.id}, 'REJECT')">Reject</button>
            </div>
          </div>
        `
          )
          .join("")
      : "<p class=\"small\">No pending applications.</p>";

    els.usersList.innerHTML = users
      .map((user) => `<p class="small">#${user.id} ${user.name} (${user.email}) - <strong>${user.role}</strong></p>`)
      .join("");
  } catch (error) {
    els.pendingApplications.innerHTML = `<p class="small">${error.message}</p>`;
  }
}

window.reviewApplication = async function reviewApplication(applicationId, action) {
  try {
    await api(`/api/admin/seller-applications/${applicationId}`, {
      method: "PATCH",
      body: JSON.stringify({ action })
    });
    notify(`Application ${action.toLowerCase()}d.`);
    await loadAdminData();
  } catch (error) {
    notify(error.message);
  }
};

async function ensurePayPalLoaded() {
  if (state.paypalLoaded) return;

  const config = await api("/api/payments/config");
  if (!config.clientId) {
    throw new Error("PayPal is not configured on the server.");
  }

  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://www.paypal.com/sdk/js?client-id=${config.clientId}&currency=USD`;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Failed to load PayPal script."));
    document.head.appendChild(script);
  });

  state.paypalLoaded = true;
}

window.startCheckout = async function startCheckout(serviceId) {
  if (!state.user) {
    notify("Please login first.");
    return;
  }

  const service = state.services.find((item) => item.id === serviceId);
  if (!service) {
    notify("Service not found.");
    return;
  }

  state.selectedService = service;

  try {
    await ensurePayPalLoaded();

    els.checkoutTitle.textContent = `Pay for: ${service.title}`;
    els.checkoutPrice.textContent = `Amount: $${Number(service.price).toFixed(2)}`;
    els.checkoutPanel.classList.remove("hidden");
    els.paypalButtons.innerHTML = "";

    window.paypal
      .Buttons({
        createOrder: async () => {
          const data = await api("/api/payments/create-order", {
            method: "POST",
            body: JSON.stringify({ serviceId: service.id })
          });
          return data.orderId;
        },
        onApprove: async (data) => {
          await api("/api/payments/capture-order", {
            method: "POST",
            body: JSON.stringify({ paypalOrderId: data.orderID })
          });
          notify("Payment successful.");
          closeCheckout();
        },
        onError: (err) => {
          console.error(err);
          notify("PayPal payment failed.");
        }
      })
      .render("#paypalButtons");
  } catch (error) {
    notify(error.message);
  }
};

function closeCheckout() {
  els.checkoutPanel.classList.add("hidden");
  els.paypalButtons.innerHTML = "";
}

els.closeCheckout.addEventListener("click", closeCheckout);

els.registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(els.registerForm);
  const payload = Object.fromEntries(formData.entries());

  try {
    await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    notify("Registration successful. Now login.");
    els.registerForm.reset();
  } catch (error) {
    notify(error.message);
  }
});

els.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(els.loginForm);
  const payload = Object.fromEntries(formData.entries());

  try {
    const result = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    setSession(result.token, result.user);
    notify(`Welcome, ${result.user.name}`);
    els.loginForm.reset();
    await refreshRoleData();
  } catch (error) {
    notify(error.message);
  }
});

els.logoutBtn.addEventListener("click", () => {
  clearSession();
  notify("Logged out.");
});

els.sellerApplicationForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(els.sellerApplicationForm);
  const payload = Object.fromEntries(formData.entries());

  try {
    await api("/api/applications/seller", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    notify("Application submitted.");
    els.sellerApplicationForm.reset();
    await loadMyApplications();
  } catch (error) {
    notify(error.message);
  }
});

els.createServiceForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(els.createServiceForm);
  const payload = Object.fromEntries(formData.entries());

  try {
    await api("/api/services", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    notify("Service created.");
    els.createServiceForm.reset();
    await loadMyServices();
    await loadServices();
  } catch (error) {
    notify(error.message);
  }
});

async function refreshRoleData() {
  updateVisibility();
  await loadServices();

  if (state.user?.role === "USER") {
    await loadMyApplications();
  }

  if (["SELLER", "ADMIN"].includes(state.user?.role)) {
    await loadMyServices();
  }

  if (state.user?.role === "ADMIN") {
    await loadAdminData();
  }
}

(async function init() {
  updateVisibility();
  await loadServices();

  if (state.user) {
    await refreshRoleData();
  }
})();
